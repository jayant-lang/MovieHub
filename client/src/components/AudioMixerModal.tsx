import React from 'react';
import { Volume2, Mic, Film, X, Check, Sliders, ShieldCheck } from 'lucide-react';
import { AudioMode } from '../types';

interface AudioMixerModalProps {
  isOpen: boolean;
  onClose: () => void;
  audioMode: AudioMode;
  onSelectAudioMode: (mode: AudioMode) => void;
  voiceVolume: number;
  onVoiceVolumeChange: (vol: number) => void;
  movieVolume: number;
  onMovieVolumeChange: (vol: number) => void;
  echoCancellation: boolean;
  onToggleEchoCancellation: () => void;
  noiseSuppression: boolean;
  onToggleNoiseSuppression: () => void;
}

export const AudioMixerModal: React.FC<AudioMixerModalProps> = ({
  isOpen,
  onClose,
  audioMode,
  onSelectAudioMode,
  voiceVolume,
  onVoiceVolumeChange,
  movieVolume,
  onMovieVolumeChange,
  echoCancellation,
  onToggleEchoCancellation,
  noiseSuppression,
  onToggleNoiseSuppression
}) => {
  if (!isOpen) return null;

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
        maxWidth: '520px',
        width: '100%',
        padding: '28px 24px',
        position: 'relative',
        background: 'rgba(255, 255, 255, 0.95)'
      }}>
        {/* Close Button */}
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

        {/* Modal Header */}
        <div style={{ textAlign: 'center', marginBottom: '22px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#e11d48', marginBottom: '4px' }}>
            <Sliders size={18} />
            <span style={{ fontSize: '0.84rem', fontWeight: 700, letterSpacing: '1px' }}>
              COUPLE AUDIO MIXER
            </span>
          </div>
          <h2 style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '1.7rem',
            fontWeight: 700,
            color: '#881337',
            marginBottom: '4px'
          }}>
            Audio Listening Modes
          </h2>
          <p style={{ fontSize: '0.86rem', color: '#be123c' }}>
            Tailor the audio experience for intimate date night talking or focused cinema
          </p>
        </div>

        {/* EXACTLY 3 AUDIO MODES */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
          {/* MODE 1: VOICE ONLY */}
          <div
            onClick={() => onSelectAudioMode('voice')}
            style={{
              padding: '14px 18px',
              borderRadius: 'var(--radius-md)',
              border: audioMode === 'voice' ? '2px solid #f43f5e' : '1.5px solid #fecdd3',
              background: audioMode === 'voice' ? '#ffe4e6' : '#fff',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              transition: 'var(--transition-smooth)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: audioMode === 'voice' ? '#f43f5e' : '#fce7f3',
                color: audioMode === 'voice' ? '#fff' : '#e11d48',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Mic size={20} />
              </div>
              <div>
                <h4 style={{ fontSize: '0.96rem', fontWeight: 700, color: '#881337' }}>
                  1. 🎙 VOICE ONLY
                </h4>
                <p style={{ fontSize: '0.8rem', color: '#be123c' }}>
                  Hear each other clearly. Movie audio is muted.
                </p>
              </div>
            </div>
            {audioMode === 'voice' && <Check size={20} color="#e11d48" />}
          </div>

          {/* MODE 2: MOVIE ONLY */}
          <div
            onClick={() => onSelectAudioMode('movie')}
            style={{
              padding: '14px 18px',
              borderRadius: 'var(--radius-md)',
              border: audioMode === 'movie' ? '2px solid #f43f5e' : '1.5px solid #fecdd3',
              background: audioMode === 'movie' ? '#ffe4e6' : '#fff',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              transition: 'var(--transition-smooth)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: audioMode === 'movie' ? '#f43f5e' : '#fce7f3',
                color: audioMode === 'movie' ? '#fff' : '#e11d48',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Film size={20} />
              </div>
              <div>
                <h4 style={{ fontSize: '0.96rem', fontWeight: 700, color: '#881337' }}>
                  2. 🎬 MOVIE ONLY
                </h4>
                <p style={{ fontSize: '0.8rem', color: '#be123c' }}>
                  Movie audio plays at full clarity. Microphones muted from mix.
                </p>
              </div>
            </div>
            {audioMode === 'movie' && <Check size={20} color="#e11d48" />}
          </div>

          {/* MODE 3: BOTH (DEFAULT / RECOMMENDED) */}
          <div
            onClick={() => onSelectAudioMode('both')}
            style={{
              padding: '14px 18px',
              borderRadius: 'var(--radius-md)',
              border: audioMode === 'both' ? '2px solid #f43f5e' : '1.5px solid #fecdd3',
              background: audioMode === 'both' ? '#ffe4e6' : '#fff',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              transition: 'var(--transition-smooth)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: audioMode === 'both' ? '#f43f5e' : '#fce7f3',
                color: audioMode === 'both' ? '#fff' : '#e11d48',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Volume2 size={20} />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <h4 style={{ fontSize: '0.96rem', fontWeight: 700, color: '#881337' }}>
                    3. 🎙 + 🎬 BOTH
                  </h4>
                  <span style={{
                    fontSize: '0.7rem',
                    background: '#f43f5e',
                    color: '#fff',
                    padding: '2px 8px',
                    borderRadius: 'var(--radius-full)',
                    fontWeight: 700
                  }}>
                    Recommended
                  </span>
                </div>
                <p style={{ fontSize: '0.8rem', color: '#be123c' }}>
                  Simultaneously enjoy the movie soundtrack and romantic conversation.
                </p>
              </div>
            </div>
            {audioMode === 'both' && <Check size={20} color="#e11d48" />}
          </div>
        </div>

        {/* INDEPENDENT VOLUME SLIDERS */}
        <div style={{
          background: 'rgba(254, 205, 211, 0.35)',
          padding: '16px',
          borderRadius: 'var(--radius-md)',
          marginBottom: '20px'
        }}>
          {/* Partner Voice Volume */}
          <div style={{ marginBottom: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', fontWeight: 600, color: '#881337', marginBottom: '4px' }}>
              <span>Partner Voice Volume:</span>
              <span>{Math.round(voiceVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={voiceVolume}
              onChange={(e) => onVoiceVolumeChange(parseFloat(e.target.value))}
              disabled={audioMode === 'movie'}
              style={{ width: '100%', accentColor: '#f43f5e', cursor: 'pointer' }}
            />
          </div>

          {/* Movie Volume */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', fontWeight: 600, color: '#881337', marginBottom: '4px' }}>
              <span>Movie Player Volume:</span>
              <span>{Math.round(movieVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={movieVolume}
              onChange={(e) => onMovieVolumeChange(parseFloat(e.target.value))}
              disabled={audioMode === 'voice'}
              style={{ width: '100%', accentColor: '#f43f5e', cursor: 'pointer' }}
            />
          </div>
        </div>

        {/* AUDIO ENHANCEMENTS TOGGLES */}
        <div style={{ display: 'flex', gap: '16px', justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.84rem', color: '#881337', fontWeight: 600, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={echoCancellation}
              onChange={onToggleEchoCancellation}
              style={{ accentColor: '#f43f5e' }}
            />
            <span>Echo Cancellation</span>
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.84rem', color: '#881337', fontWeight: 600, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={noiseSuppression}
              onChange={onToggleNoiseSuppression}
              style={{ accentColor: '#f43f5e' }}
            />
            <span>Noise Suppression</span>
          </label>
        </div>
      </div>
    </div>
  );
};
