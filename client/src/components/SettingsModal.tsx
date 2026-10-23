import React from 'react';
import { Settings, X, Palette, User, Video, Mic, LogOut, Heart } from 'lucide-react';
import { RoomTheme, Participant } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: Participant;
  onUpdateProfile: (name: string, avatar: string) => void;
  currentTheme: RoomTheme | string;
  onSelectTheme: (theme: RoomTheme) => void;
  isCameraOn: boolean;
  isMicOn: boolean;
  isFilterOn: boolean;
  onToggleCamera: () => void;
  onToggleMic: () => void;
  onToggleFilter: () => void;
  onLeaveRoom: () => void;
}

const THEMES: Array<{ id: RoomTheme; name: string; preview: string; description: string }> = [
  {
    id: 'romantic-bedroom',
    name: '🌸 Romantic Bedroom',
    preview: '#ffe4e6',
    description: 'Soft baby pinks, cozy pillows, and delicate fairy lights'
  },
  {
    id: 'starlight-terrace',
    name: '🌌 Starlight Terrace',
    preview: '#170826',
    description: 'Midnight violet sky with twinkling stars and soft balcony glow'
  },
  {
    id: 'candlelight-lounge',
    name: '🕯️ Candlelight Lounge',
    preview: '#2e121b',
    description: 'Intimate wine-red ambiance with flickering romantic candles'
  },
  {
    id: 'sunset-cottage',
    name: '🌅 Sunset Cottage',
    preview: '#fec5bb',
    description: 'Warm golden-hour pastels and beachfront evening breeze'
  }
];

const AVATAR_CHOICES = ['🌸', '💖', '🍓', '🧸', '🐱', '🌹', '💫', '🐰', '🍒', '✨'];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onUpdateProfile,
  currentTheme,
  onSelectTheme,
  isCameraOn,
  isMicOn,
  isFilterOn,
  onToggleCamera,
  onToggleMic,
  onToggleFilter,
  onLeaveRoom
}) => {
  const [name, setName] = React.useState(currentUser.name);
  const [avatar, setAvatar] = React.useState(currentUser.avatar);

  if (!isOpen) return null;

  const handleSaveProfile = () => {
    if (name.trim()) {
      onUpdateProfile(name.trim(), avatar);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(24, 12, 18, 0.75)',
      backdropFilter: 'blur(10px)',
      zIndex: 99999,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '16px'
    }}>
      <div className="glass-panel" style={{
        maxWidth: '540px',
        width: '100%',
        maxHeight: '90vh',
        overflowY: 'auto',
        padding: '28px 24px',
        position: 'relative',
        background: 'rgba(255, 255, 255, 0.95)'
      }}>
        <button
          type="button"
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: '#be123c'
          }}
        >
          <X size={20} />
        </button>

        <div style={{ textAlign: 'center', marginBottom: '22px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#e11d48', marginBottom: '4px' }}>
            <Settings size={18} />
            <span style={{ fontSize: '0.84rem', fontWeight: 700, letterSpacing: '1px' }}>
              ROOM PREFERENCES
            </span>
          </div>
          <h2 style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '1.7rem',
            fontWeight: 700,
            color: '#881337',
            marginBottom: '4px'
          }}>
            Room & Profile Settings
          </h2>
          <p style={{ fontSize: '0.86rem', color: '#be123c' }}>
            Customize your date environment, nickname, and camera preferences
          </p>
        </div>

        {/* PROFILE SECTION */}
        <div style={{
          background: 'rgba(254, 205, 211, 0.3)',
          padding: '16px',
          borderRadius: 'var(--radius-md)',
          marginBottom: '20px'
        }}>
          <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#881337', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <User size={16} />
            <span>Your Profile</span>
          </h4>

          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your cute nickname"
              maxLength={20}
              style={{
                flex: 1,
                padding: '8px 14px',
                borderRadius: 'var(--radius-full)',
                border: '1.5px solid #fecdd3',
                fontSize: '0.9rem',
                outline: 'none',
                background: '#fff'
              }}
            />
            <button
              type="button"
              className="btn-romantic-secondary"
              onClick={handleSaveProfile}
              style={{ padding: '6px 14px', fontSize: '0.85rem' }}
            >
              Update
            </button>
          </div>

          {/* Avatar pills */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {AVATAR_CHOICES.map((av) => (
              <button
                key={av}
                type="button"
                onClick={() => {
                  setAvatar(av);
                  onUpdateProfile(name.trim() || currentUser.name, av);
                }}
                style={{
                  width: '36px',
                  height: '36px',
                  fontSize: '1.2rem',
                  borderRadius: '50%',
                  border: avatar === av ? '2px solid #f43f5e' : '1px solid #fecdd3',
                  background: avatar === av ? '#ffe4e6' : '#fff',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                {av}
              </button>
            ))}
          </div>
        </div>

        {/* ROOM THEME SECTION */}
        <div style={{ marginBottom: '22px' }}>
          <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#881337', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Palette size={16} />
            <span>Room Background Atmosphere</span>
          </h4>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            {THEMES.map((th) => (
              <div
                key={th.id}
                onClick={() => onSelectTheme(th.id)}
                style={{
                  padding: '12px',
                  borderRadius: 'var(--radius-md)',
                  border: currentTheme === th.id ? '2px solid #f43f5e' : '1.5px solid #fecdd3',
                  background: currentTheme === th.id ? '#ffe4e6' : '#fff',
                  cursor: 'pointer',
                  transition: 'var(--transition-smooth)'
                }}
              >
                <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#881337', marginBottom: '4px' }}>
                  {th.name}
                </div>
                <div style={{ fontSize: '0.74rem', color: '#be123c', lineHeight: 1.3 }}>
                  {th.description}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* QUICK MEDIA TOGGLES */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '12px 16px',
          background: '#fff',
          borderRadius: 'var(--radius-md)',
          border: '1.5px solid #fecdd3',
          marginBottom: '20px'
        }}>
          <button
            type="button"
            onClick={onToggleCamera}
            className={`btn-romantic-secondary ${isCameraOn ? 'active' : ''}`}
            style={{ fontSize: '0.82rem', padding: '6px 12px' }}
          >
            <Video size={14} />
            <span>Camera: {isCameraOn ? 'ON' : 'OFF'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleMic}
            className={`btn-romantic-secondary ${isMicOn ? 'active' : ''}`}
            style={{ fontSize: '0.82rem', padding: '6px 12px' }}
          >
            <Mic size={14} />
            <span>Mic: {isMicOn ? 'ON' : 'OFF'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleFilter}
            className={`btn-romantic-secondary ${isFilterOn ? 'active' : ''}`}
            style={{ fontSize: '0.82rem', padding: '6px 12px' }}
          >
            <Heart size={14} />
            <span>Filter: {isFilterOn ? 'ON' : 'OFF'}</span>
          </button>
        </div>

        {/* LEAVE ROOM BUTTON */}
        <button
          type="button"
          onClick={onLeaveRoom}
          style={{
            width: '100%',
            padding: '12px',
            background: 'rgba(225, 29, 72, 0.1)',
            color: '#e11d48',
            border: '1.5px solid #fda4af',
            borderRadius: 'var(--radius-full)',
            fontWeight: 700,
            fontSize: '0.92rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px'
          }}
        >
          <LogOut size={16} />
          <span>Leave Room</span>
        </button>
      </div>
    </div>
  );
};
