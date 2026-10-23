import React, { useState } from 'react';
import {
  Heart,
  Video,
  VideoOff,
  Mic,
  MicOff,
  Sparkles,
  Volume2,
  Film,
  Palette,
  Settings,
  LogOut,
  Copy,
  Check,
  Share2,
  Radio
} from 'lucide-react';
import { Participant, AudioMode } from '../types';

interface TopBarProps {
  roomCode: string;
  currentUser: Participant;
  partnerUser: Participant | null;
  isConnected: boolean;
  isCameraOn: boolean;
  isMicOn: boolean;
  isFilterOn: boolean;
  audioMode: AudioMode;
  isCustomizing: boolean;
  onOpenScrapbook: () => void;
  onToggleCamera: () => void;
  onToggleMic: () => void;
  onToggleFilter: () => void;
  onOpenAudioMixer: () => void;
  onOpenMovieSelector: () => void;
  onToggleCustomize: () => void;
  onOpenSettings: () => void;
  onOpenShare: () => void;
  onLeaveRoom: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  roomCode,
  currentUser,
  partnerUser,
  isConnected,
  isCameraOn,
  isMicOn,
  isFilterOn,
  audioMode,
  isCustomizing,
  onOpenScrapbook,
  onToggleCamera,
  onToggleMic,
  onToggleFilter,
  onOpenAudioMixer,
  onOpenMovieSelector,
  onToggleCustomize,
  onOpenSettings,
  onOpenShare,
  onLeaveRoom
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(roomCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <header className="glass-panel room-topbar" style={{
      position: 'sticky',
      top: '12px',
      margin: '12px 16px 16px 16px',
      padding: '10px 20px',
      zIndex: 50,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '12px',
      flexWrap: 'wrap'
    }}>
      {/* Brand & Room Code */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          textDecoration: 'none',
          userSelect: 'none'
        }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: 'var(--radius-full)',
            background: 'linear-gradient(135deg, #fb7185, #e11d48)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'var(--shadow-glow)'
          }}>
            <Heart size={20} color="#fff" fill="#fff" />
          </div>
          <div>
            <h1 style={{
              fontSize: '1.25rem',
              fontWeight: 800,
              fontFamily: 'var(--font-serif)',
              color: '#881337',
              lineHeight: 1
            }}>
              CoupleFlix
            </h1>
            <span style={{ fontSize: '0.72rem', color: '#be123c', fontWeight: 600 }}>
              Virtual Date Night
            </span>
          </div>
        </div>

        {/* Room Code Pill */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          background: 'rgba(255, 255, 255, 0.9)',
          padding: '6px 12px',
          borderRadius: 'var(--radius-full)',
          border: '1.5px solid #fecdd3',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <span style={{ fontSize: '0.78rem', color: '#be123c', fontWeight: 600 }}>Room:</span>
          <span style={{
            fontSize: '0.98rem',
            fontWeight: 800,
            letterSpacing: '1px',
            color: '#881337'
          }}>
            #{roomCode}
          </span>
          <button
            type="button"
            onClick={handleCopyCode}
            title="Copy 6-digit code"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: copied ? '#15803d' : '#e11d48',
              display: 'flex',
              alignItems: 'center',
              padding: '2px'
            }}
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
          </button>
        </div>

        {/* Share Button */}
        <button
          type="button"
          onClick={onOpenShare}
          className="btn-romantic-secondary"
          style={{ padding: '6px 12px', fontSize: '0.82rem' }}
          title="Share room invitation with your partner"
        >
          <Share2 size={14} />
          <span>Share 💕</span>
        </button>

        {/* Connection status indicator */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          fontSize: '0.8rem',
          fontWeight: 600,
          color: isConnected ? '#15803d' : '#b45309',
          background: isConnected ? 'rgba(34, 197, 94, 0.12)' : 'rgba(245, 158, 11, 0.12)',
          padding: '4px 10px',
          borderRadius: 'var(--radius-full)'
        }}>
          <span style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: isConnected ? '#22c55e' : '#f59e0b',
            boxShadow: isConnected ? '0 0 8px #22c55e' : 'none'
          }} />
          <span>{isConnected ? 'Connected' : 'Connecting...'}</span>
        </div>
      </div>

      {/* Central Couple Status */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        fontSize: '0.86rem',
        fontWeight: 600,
        color: '#9f1239'
      }}>
        <span>{currentUser.avatar} {currentUser.name}</span>
        <Heart size={14} color="#f43f5e" fill="#f43f5e" className="animate-heart-float" />
        {partnerUser ? (
          <span>{partnerUser.avatar} {partnerUser.name}</span>
        ) : (
          <span style={{ color: '#fb7185', fontStyle: 'italic', fontSize: '0.82rem' }}>
            Waiting for partner... 💌
          </span>
        )}
      </div>

      {/* Action Controls Toolbar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {/* Camera Toggle */}
        <button
          type="button"
          onClick={onToggleCamera}
          className={`btn-icon ${isCameraOn ? '' : 'danger'}`}
          title={isCameraOn ? 'Turn Camera Off' : 'Turn Camera On'}
        >
          {isCameraOn ? <Video size={18} /> : <VideoOff size={18} />}
        </button>

        {/* Mic Toggle */}
        <button
          type="button"
          onClick={onToggleMic}
          className={`btn-icon ${isMicOn ? '' : 'danger'}`}
          title={isMicOn ? 'Mute Microphone' : 'Unmute Microphone'}
        >
          {isMicOn ? <Mic size={18} /> : <MicOff size={18} />}
        </button>

        {/* ✨ Couple Filter Toggle */}
        <button
          type="button"
          onClick={onToggleFilter}
          className={`btn-icon ${isFilterOn ? 'active' : ''}`}
          title="✨ Couple Filter (Blush, Glowing Halo & Sparkles)"
          style={{
            position: 'relative'
          }}
        >
          <Sparkles size={18} />
          {isFilterOn && (
            <span style={{
              position: 'absolute',
              top: '-3px',
              right: '-3px',
              width: '10px',
              height: '10px',
              background: '#f43f5e',
              borderRadius: '50%',
              border: '2px solid #fff'
            }} />
          )}
        </button>

        {/* Audio Mode Mixer */}
        <button
          type="button"
          onClick={onOpenAudioMixer}
          className="btn-icon"
          title={`Audio Mode: ${audioMode.toUpperCase()}`}
        >
          <Volume2 size={18} />
        </button>

        {/* Movie Selector */}
        <button
          type="button"
          onClick={onOpenMovieSelector}
          className="btn-icon"
          title="Select Movie / Video (YouTube, MovieBoxHD)"
        >
          <Film size={18} />
        </button>

        {/* Our Scrapbook & 22 Memories Button */}
        <button
          type="button"
          onClick={onOpenScrapbook}
          className="btn-romantic-secondary"
          style={{
            padding: '6px 12px',
            fontSize: '0.8rem',
            fontWeight: 700,
            background: 'linear-gradient(135deg, #fff1f2, #ffe4e6)',
            borderColor: '#fda4af',
            color: '#be123c',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            boxShadow: '0 2px 8px rgba(244, 63, 94, 0.15)'
          }}
          title="Browse Our 22 Precious Memories 📖"
        >
          <Heart size={14} color="#e11d48" fill="#f43f5e" />
          <span>Our Story 💕 (22)</span>
        </button>

        {/* Room Customize Toggle */}
        <button
          type="button"
          onClick={onToggleCustomize}
          className={`btn-icon ${isCustomizing ? 'active' : ''}`}
          title={isCustomizing ? 'Close Customizer' : 'Customize Room 💕'}
        >
          <Palette size={18} />
        </button>

        {/* Settings */}
        <button
          type="button"
          onClick={onOpenSettings}
          className="btn-icon"
          title="Room & Profile Settings"
        >
          <Settings size={18} />
        </button>

        {/* Leave Room */}
        <button
          type="button"
          onClick={onLeaveRoom}
          className="btn-icon danger"
          title="Leave Room"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
};
