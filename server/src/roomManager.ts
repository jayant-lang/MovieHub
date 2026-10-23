import { Room, Participant, CustomizationItem, MovieState } from './types.js';

export class RoomManager {
  private rooms: Map<string, Room> = new Map();

  // Generate unique 6-digit numeric code
  private generateCode(): string {
    let code: string;
    let attempts = 0;
    do {
      code = Math.floor(100000 + Math.random() * 900000).toString();
      attempts++;
      if (attempts > 10000) {
        // Fallback safeguard
        code = (Date.now() % 900000 + 100000).toString();
        break;
      }
    } while (this.rooms.has(code));
    return code;
  }

  // Create initial cozy romantic decorations with couple photo cutouts & stickers
  private createInitialItems(): CustomizationItem[] {
    return [
      {
        id: 'initial-girlfriend-gingham',
        type: 'sticker',
        source: '/stickers/couple/sticker_10_gf_gingham.png',
        text: 'Pretty in Pink 🍓',
        x: 6,
        y: 12,
        width: 145,
        height: 185,
        rotation: -5,
        zIndex: 6,
        owner: 'shared',
        targetSide: 'shared'
      },
      {
        id: 'initial-girlfriend-cheeks',
        type: 'sticker',
        source: '/stickers/couple/sticker_09_gf_cheeks_pose.png',
        text: 'Cutest Smile 💖',
        x: 84,
        y: 12,
        width: 140,
        height: 180,
        rotation: 6,
        zIndex: 6,
        owner: 'user2',
        targetSide: 'user2'
      },
      {
        id: 'initial-quote-1',
        type: 'text',
        text: 'Two Hearts, One Screen 💕',
        color: '#fff0f3',
        fontSize: 18,
        x: 35,
        y: 8,
        width: 280,
        height: 40,
        rotation: 0,
        zIndex: 10,
        owner: 'shared',
        targetSide: 'shared'
      },
      {
        id: 'initial-boyfriend-glasses',
        type: 'sticker',
        source: '/stickers/couple/sticker_04_bf_glasses.png',
        text: 'Handsome in Glasses 👓',
        x: 6,
        y: 60,
        width: 145,
        height: 165,
        rotation: -4,
        zIndex: 5,
        owner: 'user1',
        targetSide: 'user1'
      },
      {
        id: 'initial-girlfriend-kiss',
        type: 'sticker',
        source: '/stickers/couple/sticker_01_gf_kiss.png',
        text: 'Blowing Kisses 💋',
        x: 84,
        y: 58,
        width: 140,
        height: 180,
        rotation: 5,
        zIndex: 5,
        owner: 'user2',
        targetSide: 'user2'
      },
      {
        id: 'initial-couple-date',
        type: 'sticker',
        source: '/stickers/couple/sticker_03_couple_date.png',
        text: 'Cherry Blossom Date 💕',
        x: 48,
        y: 84,
        width: 140,
        height: 175,
        rotation: 2,
        zIndex: 6,
        owner: 'shared',
        targetSide: 'shared'
      },
      {
        id: 'initial-heart-1',
        type: 'heart',
        text: '💖',
        color: '#ff4d6d',
        x: 18,
        y: 16,
        width: 50,
        height: 50,
        rotation: -10,
        zIndex: 4,
        owner: 'user1',
        targetSide: 'user1'
      },
      {
        id: 'initial-sticker-1',
        type: 'sticker',
        text: '✨',
        x: 80,
        y: 18,
        width: 45,
        height: 45,
        rotation: 15,
        zIndex: 4,
        owner: 'user2',
        targetSide: 'user2'
      },
      {
        id: 'initial-decor-lights',
        type: 'decor',
        text: '🏮',
        x: 8,
        y: 48,
        width: 45,
        height: 45,
        rotation: 0,
        zIndex: 4,
        owner: 'user1',
        targetSide: 'user1'
      }
    ];
  }

  // Create room
  public createRoom(hostData: {
    socketId: string;
    userId: string;
    name: string;
    avatar?: string;
  }): { room: Room; participant: Participant } {
    const code = this.generateCode();

    const hostParticipant: Participant = {
      socketId: hostData.socketId,
      userId: hostData.userId || `user-${Date.now()}`,
      name: hostData.name?.trim() || 'My Sweetheart',
      avatar: hostData.avatar || '🌸',
      role: 'host',
      isCameraOn: true,
      isMicOn: true,
      isFilterOn: false,
      audioMode: 'both',
      joinedAt: Date.now()
    };

    const initialMovie: MovieState = {
      source: 'youtube',
      videoId: '0pdqf4P9MB8',
      title: 'La La Land - Romantic Date Night Trailer 🍿',
      playbackState: 'paused',
      currentTime: 0,
      playbackRate: 1.0,
      lastUpdated: Date.now(),
      updatedBy: hostParticipant.name
    };

    const room: Room = {
      code,
      createdAt: Date.now(),
      lastActiveAt: Date.now(),
      participants: {
        user1: hostParticipant,
        user2: null
      },
      editingMode: 'shared',
      roomTheme: 'romantic-bedroom',
      items: this.createInitialItems(),
      movie: initialMovie
    };

    this.rooms.set(code, room);
    return { room, participant: hostParticipant };
  }

  // Join room
  public joinRoom(
    code: string,
    guestData: {
      socketId: string;
      userId: string;
      name: string;
      avatar?: string;
    }
  ): { room?: Room; participant?: Participant; error?: string } {
    const cleanCode = code.trim();
    const room = this.rooms.get(cleanCode);

    if (!room) {
      return { error: 'Hmm... we couldn\'t find that room 💔' };
    }

    // Check if user is reconnecting with the same userId
    if (room.participants.user1 && room.participants.user1.userId === guestData.userId) {
      room.participants.user1.socketId = guestData.socketId;
      room.participants.user1.name = guestData.name || room.participants.user1.name;
      room.lastActiveAt = Date.now();
      return { room, participant: room.participants.user1 };
    }

    if (room.participants.user2 && room.participants.user2.userId === guestData.userId) {
      room.participants.user2.socketId = guestData.socketId;
      room.participants.user2.name = guestData.name || room.participants.user2.name;
      room.lastActiveAt = Date.now();
      return { room, participant: room.participants.user2 };
    }

    // Check slot availability
    if (room.participants.user1 && room.participants.user2) {
      return { error: 'This room already has two people ❤️' };
    }

    let role: 'host' | 'guest' = 'guest';
    let slot: 'user1' | 'user2' = 'user2';

    if (!room.participants.user1) {
      role = 'host';
      slot = 'user1';
    } else {
      role = 'guest';
      slot = 'user2';
    }

    const guestParticipant: Participant = {
      socketId: guestData.socketId,
      userId: guestData.userId || `user-${Date.now()}`,
      name: guestData.name?.trim() || 'My Darling',
      avatar: guestData.avatar || '✨',
      role,
      isCameraOn: true,
      isMicOn: true,
      isFilterOn: false,
      audioMode: 'both',
      joinedAt: Date.now()
    };

    room.participants[slot] = guestParticipant;
    room.lastActiveAt = Date.now();

    return { room, participant: guestParticipant };
  }

  public getRoom(code: string): Room | undefined {
    return this.rooms.get(code);
  }

  public findRoomBySocketId(socketId: string): { room: Room; role: 'user1' | 'user2' } | undefined {
    for (const room of this.rooms.values()) {
      if (room.participants.user1?.socketId === socketId) {
        return { room, role: 'user1' };
      }
      if (room.participants.user2?.socketId === socketId) {
        return { room, role: 'user2' };
      }
    }
    return undefined;
  }

  public leaveRoom(socketId: string): { room?: Room; leftUser?: Participant; isEmpty: boolean } {
    const found = this.findRoomBySocketId(socketId);
    if (!found) {
      return { isEmpty: false };
    }

    const { room, role } = found;
    const leftUser = room.participants[role];
    room.participants[role] = null;
    room.lastActiveAt = Date.now();

    const isEmpty = !room.participants.user1 && !room.participants.user2;

    if (isEmpty) {
      // Schedule room deletion after 15 minutes of inactivity if both leave
      setTimeout(() => {
        const r = this.rooms.get(room.code);
        if (r && !r.participants.user1 && !r.participants.user2) {
          this.rooms.delete(room.code);
        }
      }, 15 * 60 * 1000);
    }

    return { room, leftUser: leftUser || undefined, isEmpty };
  }

  public updateParticipant(
    code: string,
    socketId: string,
    updates: Partial<Participant>
  ): Participant | undefined {
    const room = this.rooms.get(code);
    if (!room) return undefined;

    let target: Participant | null = null;
    if (room.participants.user1?.socketId === socketId) {
      target = room.participants.user1;
    } else if (room.participants.user2?.socketId === socketId) {
      target = room.participants.user2;
    }

    if (target) {
      Object.assign(target, updates);
      room.lastActiveAt = Date.now();
      return target;
    }
    return undefined;
  }

  public addItem(code: string, item: CustomizationItem): Room | undefined {
    const room = this.rooms.get(code);
    if (!room) return undefined;

    // Reasonably generous limit: up to 150 items per room
    if (room.items.length >= 150) {
      room.items.shift(); // remove oldest if overflowing
    }
    room.items.push(item);
    room.lastActiveAt = Date.now();
    return room;
  }

  public updateItem(
    code: string,
    itemId: string,
    updates: Partial<CustomizationItem>
  ): Room | undefined {
    const room = this.rooms.get(code);
    if (!room) return undefined;

    const item = room.items.find((i) => i.id === itemId);
    if (item) {
      Object.assign(item, updates);
      room.lastActiveAt = Date.now();
      return room;
    }
    return undefined;
  }

  public deleteItem(code: string, itemId: string): Room | undefined {
    const room = this.rooms.get(code);
    if (!room) return undefined;

    room.items = room.items.filter((i) => i.id !== itemId);
    room.lastActiveAt = Date.now();
    return room;
  }

  public syncItems(code: string, items: CustomizationItem[]): Room | undefined {
    const room = this.rooms.get(code);
    if (!room) return undefined;

    room.items = items.slice(0, 150);
    room.lastActiveAt = Date.now();
    return room;
  }

  public updateMovie(code: string, updates: Partial<MovieState>): MovieState | undefined {
    const room = this.rooms.get(code);
    if (!room) return undefined;

    Object.assign(room.movie, {
      ...updates,
      lastUpdated: Date.now()
    });
    room.lastActiveAt = Date.now();
    return room.movie;
  }

  public setEditingMode(code: string, mode: 'individual' | 'shared'): Room | undefined {
    const room = this.rooms.get(code);
    if (!room) return undefined;

    room.editingMode = mode;
    room.lastActiveAt = Date.now();
    return room;
  }

  public setRoomTheme(code: string, theme: string): Room | undefined {
    const room = this.rooms.get(code);
    if (!room) return undefined;

    room.roomTheme = theme;
    room.lastActiveAt = Date.now();
    return room;
  }
}

export const roomManager = new RoomManager();
