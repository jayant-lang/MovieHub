import { io, Socket } from 'socket.io-client';
import { Room, Participant, CustomizationItem, MovieState } from '../types';

let socket: Socket | null = null;

export const getSocket = (): Socket => {
  if (!socket) {
    // In dev, Vite proxies /socket.io to localhost:3001
    // or we can connect to current window.location.origin
    socket = io(window.location.origin, {
      transports: ['websocket', 'polling'],
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 20,
      reconnectionDelay: 1000
    });

    socket.on('connect', () => {
      console.log('❤️ Socket connected with ID:', socket?.id);
    });

    socket.on('disconnect', (reason) => {
      console.log('💔 Socket disconnected:', reason);
    });
  }
  return socket;
};

export const socketService = {
  get socket() {
    return getSocket();
  },

  createRoom: (userData: { userId: string; name: string; avatar: string }): Promise<{
    success: boolean;
    roomCode?: string;
    user?: Participant;
    room?: Room;
    error?: string;
  }> => {
    return new Promise((resolve) => {
      const s = getSocket();
      s.emit('room:create', userData, (res: any) => {
        resolve(res);
      });
    });
  },

  joinRoom: (payload: {
    roomCode: string;
    userId: string;
    name: string;
    avatar: string;
  }): Promise<{
    success: boolean;
    user?: Participant;
    room?: Room;
    error?: string;
  }> => {
    return new Promise((resolve) => {
      const s = getSocket();
      s.emit('room:join', payload, (res: any) => {
        resolve(res);
      });
    });
  },

  getRoomState: (roomCode: string): Promise<{ success: boolean; room?: Room; error?: string }> => {
    return new Promise((resolve) => {
      const s = getSocket();
      s.emit('room:get-state', { roomCode }, (res: any) => {
        resolve(res);
      });
    });
  },

  updateParticipant: (roomCode: string, updates: Partial<Participant>) => {
    getSocket().emit('room:update-participant', { roomCode, updates });
  },

  updateMode: (roomCode: string, editingMode: 'individual' | 'shared') => {
    getSocket().emit('room:update-mode', { roomCode, editingMode });
  },

  updateTheme: (roomCode: string, theme: string) => {
    getSocket().emit('room:update-theme', { roomCode, theme });
  },

  broadcastActionStatus: (roomCode: string, action: string) => {
    getSocket().emit('room:action-status', { roomCode, action });
  },

  addItem: (roomCode: string, item: CustomizationItem) => {
    getSocket().emit('customization:add-item', { roomCode, item });
  },

  updateItem: (roomCode: string, itemId: string, updates: Partial<CustomizationItem>) => {
    getSocket().emit('customization:update-item', { roomCode, itemId, updates });
  },

  deleteItem: (roomCode: string, itemId: string) => {
    getSocket().emit('customization:delete-item', { roomCode, itemId });
  },

  syncItems: (roomCode: string, items: CustomizationItem[]) => {
    getSocket().emit('customization:sync-items', { roomCode, items });
  },

  changeMovieSource: (
    roomCode: string,
    payload: { source: 'youtube' | 'movieboxhd' | 'demo'; videoId: string; title: string }
  ) => {
    getSocket().emit('movie:change-source', { roomCode, ...payload });
  },

  updatePlayback: (
    roomCode: string,
    payload: { playbackState: 'playing' | 'paused' | 'buffering'; currentTime: number; playbackRate?: number }
  ) => {
    getSocket().emit('movie:playback', { roomCode, ...payload });
  },

  seekMovie: (roomCode: string, currentTime: number) => {
    getSocket().emit('movie:seek', { roomCode, currentTime });
  },

  requestMovieSync: (roomCode: string): Promise<MovieState> => {
    return new Promise((resolve) => {
      getSocket().emit('movie:request-sync', { roomCode }, (res: MovieState) => {
        resolve(res);
      });
    });
  },

  // WebRTC signaling helpers
  sendWebrtcReady: (roomCode: string) => {
    getSocket().emit('webrtc:ready', { roomCode });
  },

  sendWebrtcOffer: (roomCode: string, offer: RTCSessionDescriptionInit) => {
    getSocket().emit('webrtc:offer', { roomCode, offer });
  },

  sendWebrtcAnswer: (roomCode: string, answer: RTCSessionDescriptionInit) => {
    getSocket().emit('webrtc:answer', { roomCode, answer });
  },

  sendWebrtcCandidate: (roomCode: string, candidate: RTCIceCandidateInit) => {
    getSocket().emit('webrtc:candidate', { roomCode, candidate });
  }
};
