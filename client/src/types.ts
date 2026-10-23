export type Role = 'host' | 'guest';

export type AudioMode = 'voice' | 'movie' | 'both';

export interface Participant {
  socketId: string;
  userId: string;
  name: string;
  avatar: string;
  role: Role; // host = User 1, guest = User 2
  isCameraOn: boolean;
  isMicOn: boolean;
  isFilterOn: boolean;
  audioMode: AudioMode;
  joinedAt: number;
}

export type CustomizationItemType = 'photo' | 'sticker' | 'heart' | 'text' | 'decor';
export type FrameStyle = 'polaroid' | 'gold' | 'neon' | 'vintage' | 'glow' | 'none';

export interface CustomizationItem {
  id: string;
  type: CustomizationItemType;
  source?: string;
  text?: string;
  color?: string;
  fontSize?: number;
  frameStyle?: FrameStyle;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
  owner: 'user1' | 'user2' | 'shared';
  targetSide: 'user1' | 'user2' | 'shared';
}

export type MovieSource = 'youtube' | 'movieboxhd' | 'demo';
export type PlaybackState = 'playing' | 'paused' | 'buffering';

export interface MovieState {
  source: MovieSource;
  videoId: string;
  title: string;
  playbackState: PlaybackState;
  currentTime: number;
  playbackRate: number;
  lastUpdated: number;
  updatedBy: string;
}

export type RoomTheme = 'romantic-bedroom' | 'starlight-terrace' | 'candlelight-lounge' | 'sunset-cottage';

export interface Room {
  code: string;
  createdAt: number;
  lastActiveAt: number;
  participants: {
    user1: Participant | null;
    user2: Participant | null;
  };
  editingMode: 'individual' | 'shared';
  roomTheme: RoomTheme | string;
  items: CustomizationItem[];
  movie: MovieState;
}

export interface UserSession {
  userId: string;
  name: string;
  avatar: string;
}
