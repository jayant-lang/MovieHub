import React, { useState } from 'react';
import { Globe, X, Heart, Sparkles, Play, Tv } from 'lucide-react';
import { MovieSource } from '../types';

interface MovieSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectMovie: (source: MovieSource, videoId: string, title: string) => void;
  currentSource: MovieSource;
}

interface CuratedOption {
  title: string;
  category: string;
  source: MovieSource;
  videoId: string;
  thumbnail: string;
}

const CURATED_MOVIES: CuratedOption[] = [
  {
    title: 'La La Land - Dreamy Romance Trailer',
    category: 'Musical Romance 💃🕺',
    source: 'youtube',
    videoId: '0pdqf4P9MB8',
    thumbnail: 'https://images.unsplash.com/photo-1518173946687-a4c8a383392e?w=400&q=80'
  },
  {
    title: 'About Time - Time Travel Romance',
    category: 'Cozy Romance ⏳💕',
    source: 'youtube',
    videoId: '7OIFdWk83no',
    thumbnail: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=400&q=80'
  },
  {
    title: 'Pride & Prejudice - Rain & Ballroom Scene',
    category: 'Classic Period Romance 🌧️💍',
    source: 'youtube',
    videoId: 'o3QO5rXU5h8',
    thumbnail: 'https://images.unsplash.com/photo-1469371670807-013ccf25f16a?w=400&q=80'
  },
  {
    title: 'Romantic Sunset Date Night - Lo-Fi Chill',
    category: 'Aesthetic Music 🎧💖',
    source: 'youtube',
    videoId: 'jfKfPfyJRdk',
    thumbnail: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=80'
  }
];

export const MovieSelectorModal: React.FC<MovieSelectorModalProps> = ({
  isOpen,
  onClose,
  onSelectMovie,
  currentSource
}) => {
  const [selectedSource, setSelectedSource] = useState<MovieSource>(currentSource);
  const [youtubeInput, setYoutubeInput] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [movieBoxInput, setMovieBoxInput] = useState('https://movieboxhd.net/');

  if (!isOpen) return null;

  // Extract YouTube ID from link or text
  const extractYoutubeId = (urlOrId: string): string => {
    const trimmed = urlOrId.trim();
    if (!trimmed) return '';
    if (trimmed.length === 11 && !trimmed.includes('/') && !trimmed.includes('.')) {
      return trimmed;
    }
    const match = trimmed.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
    return match ? match[1] : trimmed;
  };

  const handleApplyYoutube = () => {
    const videoId = extractYoutubeId(youtubeInput);
    if (!videoId) return;

    const title = customTitle.trim() || 'Custom Romantic Video 🍿';
    onSelectMovie('youtube', videoId, title);
    onClose();
  };

  const handleSelectMovieBoxHD = (urlOverride?: string) => {
    const target = urlOverride || movieBoxInput.trim() || 'https://movieboxhd.net/';
    onSelectMovie('movieboxhd', target, 'MovieBoxHD Stream Room 🎬');
    onClose();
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
        maxWidth: '580px',
        width: '100%',
        maxHeight: '90vh',
        overflowY: 'auto',
        padding: '28px 24px',
        position: 'relative',
        background: 'rgba(255, 255, 255, 0.94)'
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
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            color: '#e11d48',
            marginBottom: '4px'
          }}>
            <Heart size={18} fill="#f43f5e" />
            <span style={{ fontSize: '0.84rem', fontWeight: 700, letterSpacing: '1px' }}>
              COUPLE CINEMA
            </span>
          </div>
          <h2 style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '1.8rem',
            fontWeight: 700,
            color: '#881337',
            marginBottom: '4px'
          }}>
            What are we watching tonight? 🍿💕
          </h2>
          <p style={{ fontSize: '0.88rem', color: '#be123c' }}>
            Choose from YouTube or MovieBoxHD for perfectly synchronized streaming
          </p>
        </div>

        {/* Source Switch Tabs */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '12px',
          marginBottom: '24px'
        }}>
          {/* YOUTUBE TAB */}
          <button
            type="button"
            onClick={() => setSelectedSource('youtube')}
            style={{
              padding: '12px',
              borderRadius: 'var(--radius-md)',
              border: selectedSource === 'youtube' ? '2px solid #f43f5e' : '1.5px solid #fecdd3',
              background: selectedSource === 'youtube' ? '#ffe4e6' : '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              cursor: 'pointer',
              fontWeight: 600,
              color: selectedSource === 'youtube' ? '#be123c' : '#881337',
              transition: 'var(--transition-smooth)'
            }}
          >
            <Tv size={20} color="#f43f5e" />
            <span>YouTube</span>
          </button>

          {/* MOVIEBOXHD TAB */}
          <button
            type="button"
            onClick={() => setSelectedSource('movieboxhd')}
            style={{
              padding: '12px',
              borderRadius: 'var(--radius-md)',
              border: selectedSource === 'movieboxhd' ? '2px solid #f43f5e' : '1.5px solid #fecdd3',
              background: selectedSource === 'movieboxhd' ? '#ffe4e6' : '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              cursor: 'pointer',
              fontWeight: 600,
              color: selectedSource === 'movieboxhd' ? '#be123c' : '#881337',
              transition: 'var(--transition-smooth)'
            }}
          >
            <Globe size={20} color="#fb7185" />
            <span>MovieBoxHD</span>
          </button>
        </div>

        {/* YOUTUBE INPUT SECTION */}
        {selectedSource === 'youtube' && (
          <div>
            <div style={{ marginBottom: '18px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#881337', marginBottom: '6px' }}>
                Enter YouTube URL or Video ID:
              </label>
              <input
                type="text"
                value={youtubeInput}
                onChange={(e) => setYoutubeInput(e.target.value)}
                placeholder="e.g. https://www.youtube.com/watch?v=0pdqf4P9MB8"
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-md)',
                  border: '1.5px solid #fecdd3',
                  fontSize: '0.9rem',
                  outline: 'none',
                  background: '#fff',
                  marginBottom: '10px'
                }}
              />

              <input
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="Custom Title (optional, e.g. Our Movie Night)"
                style={{
                  width: '100%',
                  padding: '8px 14px',
                  borderRadius: 'var(--radius-md)',
                  border: '1.5px solid #fecdd3',
                  fontSize: '0.88rem',
                  outline: 'none',
                  background: '#fff'
                }}
              />

              <button
                type="button"
                className="btn-romantic"
                onClick={handleApplyYoutube}
                disabled={!youtubeInput.trim()}
                style={{ width: '100%', marginTop: '12px', padding: '10px' }}
              >
                <span>Load & Sync Video 🎬</span>
              </button>
            </div>

            {/* CURATED COUPLE SUGGESTIONS */}
            <div>
              <h4 style={{
                fontSize: '0.88rem',
                fontWeight: 700,
                color: '#9f1239',
                marginBottom: '10px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}>
                <Sparkles size={14} color="#f43f5e" />
                <span>Curated Romantic Date Picks</span>
              </h4>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                {CURATED_MOVIES.map((opt) => (
                  <div
                    key={opt.videoId}
                    onClick={() => {
                      onSelectMovie('youtube', opt.videoId, opt.title);
                      onClose();
                    }}
                    style={{
                      background: '#fff',
                      border: '1px solid #fecdd3',
                      borderRadius: 'var(--radius-md)',
                      overflow: 'hidden',
                      cursor: 'pointer',
                      transition: 'var(--transition-smooth)',
                      boxShadow: 'var(--shadow-sm)'
                    }}
                  >
                    <div style={{ height: '70px', overflow: 'hidden', position: 'relative' }}>
                      <img
                        src={opt.thumbnail}
                        alt={opt.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                      <div style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'rgba(0,0,0,0.3)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <Play size={20} color="#fff" fill="#fff" />
                      </div>
                    </div>
                    <div style={{ padding: '8px' }}>
                      <div style={{ fontSize: '0.74rem', color: '#f43f5e', fontWeight: 600 }}>
                        {opt.category}
                      </div>
                      <div style={{
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        color: '#881337',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}>
                        {opt.title}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* MOVIEBOXHD SECTION */}
        {selectedSource === 'movieboxhd' && (
          <div style={{
            background: 'linear-gradient(135deg, #fff1f2, #ffe4e6)',
            padding: '22px',
            borderRadius: 'var(--radius-lg)',
            border: '1.5px solid #fecdd3'
          }}>
            <div style={{ textAlign: 'center', marginBottom: '16px' }}>
              <Globe size={36} color="#f43f5e" style={{ marginBottom: '8px' }} />
              <h3 style={{ fontSize: '1.18rem', fontWeight: 700, color: '#881337', marginBottom: '4px' }}>
                MovieBoxHD & Web Movie Streaming 🎬
              </h3>
              <p style={{ fontSize: '0.84rem', color: '#be123c', lineHeight: 1.4 }}>
                Opens directly in your shared couple viewing window so you can search and watch movies together!
              </p>
            </div>

            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#881337', marginBottom: '6px' }}>
                MovieBoxHD or Movie Web Link:
              </label>
              <input
                type="text"
                value={movieBoxInput}
                onChange={(e) => setMovieBoxInput(e.target.value)}
                placeholder="https://movieboxhd.net/..."
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-md)',
                  border: '1.5px solid #fecdd3',
                  fontSize: '0.88rem',
                  outline: 'none',
                  background: '#fff'
                }}
              />
            </div>

            {/* Quick Pick: Ramaiya Vastavaiya */}
            <div style={{
              background: 'rgba(255, 255, 255, 0.75)',
              padding: '10px 12px',
              borderRadius: 'var(--radius-md)',
              border: '1px dashed #fb7185',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '16px'
            }}>
              <div>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#9f1239', display: 'block' }}>
                  Ramaiya Vastavaiya (MovieBoxHD) 🍿
                </span>
                <span style={{ fontSize: '0.72rem', color: '#e11d48' }}>
                  Direct Movie Link
                </span>
              </div>
              <button
                type="button"
                className="btn-romantic-secondary"
                onClick={() => handleSelectMovieBoxHD('https://movieboxhd.net/spa/videoPlayPage/movies/ramaiya-vastavaiya')}
                style={{ padding: '4px 10px', fontSize: '0.76rem' }}
              >
                <span>Load Movie 💕</span>
              </button>
            </div>

            <button
              type="button"
              className="btn-romantic"
              onClick={() => handleSelectMovieBoxHD()}
              style={{ width: '100%', padding: '12px' }}
            >
              <span>Open in Couple Screen 🍿</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
