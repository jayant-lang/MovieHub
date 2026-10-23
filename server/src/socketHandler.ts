import { Server, Socket } from 'socket.io';
import { roomManager } from './roomManager.js';
import { CustomizationItem, MovieState, Participant } from './types.js';

export function setupSocketHandlers(io: Server) {
  io.on('connection', (socket: Socket) => {
    console.log(`[Socket Connected] ID: ${socket.id}`);

    // CREATE ROOM
    socket.on('room:create', (payload: { userId: string; name: string; avatar?: string }, callback) => {
      try {
        const { room, participant } = roomManager.createRoom({
          socketId: socket.id,
          userId: payload.userId,
          name: payload.name,
          avatar: payload.avatar
        });

        socket.join(`room-${room.code}`);
        console.log(`[Room Created] Code: ${room.code}, Host: ${participant.name}`);

        if (typeof callback === 'function') {
          callback({
            success: true,
            roomCode: room.code,
            user: participant,
            room
          });
        }
      } catch (err: any) {
        console.error('[Error room:create]', err);
        if (typeof callback === 'function') {
          callback({ success: false, error: 'Failed to create room' });
        }
      }
    });

    // JOIN ROOM
    socket.on(
      'room:join',
      (payload: { roomCode: string; userId: string; name: string; avatar?: string }, callback) => {
        try {
          const result = roomManager.joinRoom(payload.roomCode, {
            socketId: socket.id,
            userId: payload.userId,
            name: payload.name,
            avatar: payload.avatar
          });

          if (result.error || !result.room || !result.participant) {
            if (typeof callback === 'function') {
              callback({ success: false, error: result.error || 'Could not join room' });
            }
            return;
          }

          const room = result.room;
          const participant = result.participant;
          const roomKey = `room-${room.code}`;

          socket.join(roomKey);
          console.log(`[User Joined] Room: ${room.code}, User: ${participant.name} (${participant.role})`);

          // Notify partner in the room
          socket.to(roomKey).emit('room:partner-joined', {
            participant,
            room
          });

          // Also broadcast updated full room state
          io.to(roomKey).emit('room:state', room);

          if (typeof callback === 'function') {
            callback({
              success: true,
              user: participant,
              room
            });
          }
        } catch (err: any) {
          console.error('[Error room:join]', err);
          if (typeof callback === 'function') {
            callback({ success: false, error: 'Internal server error while joining room' });
          }
        }
      }
    );

    // GET ROOM STATE
    socket.on('room:get-state', (payload: { roomCode: string }, callback) => {
      const room = roomManager.getRoom(payload.roomCode);
      if (room && typeof callback === 'function') {
        callback({ success: true, room });
      } else if (typeof callback === 'function') {
        callback({ success: false, error: 'Room not found' });
      }
    });

    // UPDATE PARTICIPANT (Camera, Mic, Filter, AudioMode, etc.)
    socket.on(
      'room:update-participant',
      (payload: { roomCode: string; updates: Partial<Participant> }) => {
        const updated = roomManager.updateParticipant(payload.roomCode, socket.id, payload.updates);
        if (updated) {
          const room = roomManager.getRoom(payload.roomCode);
          socket.to(`room-${payload.roomCode}`).emit('room:partner-updated', {
            participant: updated,
            room
          });
        }
      }
    );

    // EDITING MODE ('individual' vs 'shared')
    socket.on(
      'room:update-mode',
      (payload: { roomCode: string; editingMode: 'individual' | 'shared' }) => {
        const room = roomManager.setEditingMode(payload.roomCode, payload.editingMode);
        if (room) {
          io.to(`room-${payload.roomCode}`).emit('room:mode-updated', {
            editingMode: payload.editingMode
          });
        }
      }
    );

    // THEME UPDATE
    socket.on('room:update-theme', (payload: { roomCode: string; theme: string }) => {
      const room = roomManager.setRoomTheme(payload.roomCode, payload.theme);
      if (room) {
        io.to(`room-${payload.roomCode}`).emit('room:theme-updated', {
          theme: payload.theme
        });
      }
    });

    // LIVE ACTION / CURSOR BROADCAST
    socket.on('room:action-status', (payload: { roomCode: string; action: string }) => {
      socket.to(`room-${payload.roomCode}`).emit('room:action-status', {
        action: payload.action,
        socketId: socket.id
      });
    });

    // CUSTOMIZATION: ADD ITEM
    socket.on(
      'customization:add-item',
      (payload: { roomCode: string; item: CustomizationItem }) => {
        const room = roomManager.addItem(payload.roomCode, payload.item);
        if (room) {
          io.to(`room-${payload.roomCode}`).emit('customization:item-added', payload.item);
        }
      }
    );

    // CUSTOMIZATION: UPDATE ITEM
    socket.on(
      'customization:update-item',
      (payload: { roomCode: string; itemId: string; updates: Partial<CustomizationItem> }) => {
        const room = roomManager.updateItem(payload.roomCode, payload.itemId, payload.updates);
        if (room) {
          // Send to everyone in room including sender to maintain guaranteed order
          io.to(`room-${payload.roomCode}`).emit('customization:item-updated', {
            itemId: payload.itemId,
            updates: payload.updates
          });
        }
      }
    );

    // CUSTOMIZATION: DELETE ITEM
    socket.on('customization:delete-item', (payload: { roomCode: string; itemId: string }) => {
      const room = roomManager.deleteItem(payload.roomCode, payload.itemId);
      if (room) {
        io.to(`room-${payload.roomCode}`).emit('customization:item-deleted', {
          itemId: payload.itemId
        });
      }
    });

    // CUSTOMIZATION: BULK SYNC (Undo / Redo)
    socket.on(
      'customization:sync-items',
      (payload: { roomCode: string; items: CustomizationItem[] }) => {
        const room = roomManager.syncItems(payload.roomCode, payload.items);
        if (room) {
          io.to(`room-${payload.roomCode}`).emit('customization:items-synced', room.items);
        }
      }
    );

    // MOVIE: CHANGE SOURCE
    socket.on(
      'movie:change-source',
      (payload: {
        roomCode: string;
        source: 'youtube' | 'movieboxhd' | 'demo';
        videoId: string;
        title: string;
      }) => {
        const updatedMovie = roomManager.updateMovie(payload.roomCode, {
          source: payload.source,
          videoId: payload.videoId,
          title: payload.title,
          currentTime: 0,
          playbackState: 'paused'
        });

        if (updatedMovie) {
          console.log(`[Movie Source Changed] Room ${payload.roomCode}: ${payload.title}`);
          io.to(`room-${payload.roomCode}`).emit('movie:state', updatedMovie);
        }
      }
    );

    // MOVIE: PLAYBACK STATE (Play / Pause / Buffering)
    socket.on(
      'movie:playback',
      (payload: {
        roomCode: string;
        playbackState: 'playing' | 'paused' | 'buffering';
        currentTime: number;
        playbackRate?: number;
      }) => {
        const updatedMovie = roomManager.updateMovie(payload.roomCode, {
          playbackState: payload.playbackState,
          currentTime: payload.currentTime,
          playbackRate: payload.playbackRate ?? 1.0
        });

        if (updatedMovie) {
          // Send to other participant in the room
          socket.to(`room-${payload.roomCode}`).emit('movie:playback-updated', {
            ...updatedMovie,
            sentAt: Date.now()
          });
        }
      }
    );

    // MOVIE: SEEK
    socket.on('movie:seek', (payload: { roomCode: string; currentTime: number }) => {
      const updatedMovie = roomManager.updateMovie(payload.roomCode, {
        currentTime: payload.currentTime
      });

      if (updatedMovie) {
        socket.to(`room-${payload.roomCode}`).emit('movie:seeked', {
          currentTime: payload.currentTime,
          sentAt: Date.now()
        });
      }
    });

    // MOVIE: REQUEST SYNC
    socket.on('movie:request-sync', (payload: { roomCode: string }, callback) => {
      const room = roomManager.getRoom(payload.roomCode);
      if (room && typeof callback === 'function') {
        callback(room.movie);
      }
    });

    // WEBRTC SIGNALING
    socket.on('webrtc:ready', (payload: { roomCode: string }) => {
      // Let the partner in the room know this client is ready to exchange offers/answers
      socket.to(`room-${payload.roomCode}`).emit('webrtc:ready', {
        from: socket.id
      });
    });

    socket.on('webrtc:offer', (payload: { roomCode: string; offer: any }) => {
      socket.to(`room-${payload.roomCode}`).emit('webrtc:offer', {
        from: socket.id,
        offer: payload.offer
      });
    });

    socket.on('webrtc:answer', (payload: { roomCode: string; answer: any }) => {
      socket.to(`room-${payload.roomCode}`).emit('webrtc:answer', {
        from: socket.id,
        answer: payload.answer
      });
    });

    socket.on('webrtc:candidate', (payload: { roomCode: string; candidate: any }) => {
      socket.to(`room-${payload.roomCode}`).emit('webrtc:candidate', {
        from: socket.id,
        candidate: payload.candidate
      });
    });

    // DISCONNECT
    socket.on('disconnect', () => {
      console.log(`[Socket Disconnected] ID: ${socket.id}`);
      const { room, leftUser } = roomManager.leaveRoom(socket.id);
      if (room && leftUser) {
        const roomKey = `room-${room.code}`;
        console.log(`[User Left] Room: ${room.code}, User: ${leftUser.name}`);
        io.to(roomKey).emit('room:partner-left', {
          participant: leftUser,
          room
        });
        io.to(roomKey).emit('room:state', room);
      }
    });
  });
}
