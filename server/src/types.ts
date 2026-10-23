export type Role = 'host' | 'guest';

export interface Participant {
  socketId: string;
  userId: string;
  name: string;
  avatar: string;
  role: Role; // host = User 1, guest = User 2
  isCameraOn: boolean;
  isMicOn: boolean;
  isFilterOn: boolean;
  audioMode: 'voice' | 'movie' | 'both';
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
  x: number; // percentage (0-100) or pixels
  y: number; // percentage (0-100) or pixels
  width: number;
  height: number;
  rotation: number; // degrees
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
  currentTime: number; // seconds
  playbackRate: number;
  lastUpdated: number; // Date.now() timestamp
  updatedBy: string;
}

export interface Room {
  code: string; // 6-digit numeric string
  createdAt: number;
  lastActiveAt: number;
  participants: {
    user1: Participant | null;
    user2: Participant | null;
  };
  editingMode: 'individual' | 'shared';
  roomTheme: string;
  items: CustomizationItem[];
  movie: MovieState;
}
