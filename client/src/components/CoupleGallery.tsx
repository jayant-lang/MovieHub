import React, { useState } from 'react';
import { Heart, Sparkles, X, Pin, Eye, Calendar } from 'lucide-react';

export interface GalleryPhoto {
  id: string;
  title: string;
  caption: string;
  category: 'couple' | 'girlfriend' | 'boyfriend' | 'memories';
  url: string;
  stickerUrl: string;
  date?: string;
  rotation?: number;
}

export const ALL_COUPLE_PHOTOS: GalleryPhoto[] = [
  {
    id: 'photo-1',
    title: 'Blowing Kisses 💋',
    caption: 'A sweet kiss sent straight to my heart across the screen',
    category: 'girlfriend',
    url: '/photos/couple/photo_01_gf_kiss.jpg',
    stickerUrl: '/stickers/couple/sticker_01_gf_kiss.png',
    date: 'Sweetest Moment'
  },
  {
    id: 'photo-2',
    title: 'Dreamy Princess 🎀',
    caption: 'Lost in daydreams, looking effortlessly elegant in soft ribbons',
    category: 'girlfriend',
    url: '/photos/couple/photo_02_gf_ribbon.jpg',
    stickerUrl: '/stickers/couple/sticker_02_gf_ribbon.png',
    date: 'Afternoon Glow'
  },
  {
    id: 'photo-3',
    title: 'Cherry Blossom Date 💕',
    caption: 'Dinner together under blooming pink cherry blossoms, gazing into forever',
    category: 'couple',
    url: '/photos/couple/photo_03_couple_date.jpg',
    stickerUrl: '/stickers/couple/sticker_03_couple_date.png',
    date: 'Our Romantic Date'
  },
  {
    id: 'photo-4',
    title: 'Handsome in Glasses 👓',
    caption: 'Lost in deep thoughts with golden sunlit warmth on his face',
    category: 'boyfriend',
    url: '/photos/couple/photo_04_bf_glasses.jpg',
    stickerUrl: '/stickers/couple/sticker_04_bf_glasses.png',
    date: 'Golden Hour'
  },
  {
    id: 'photo-5',
    title: 'Desi Queen 👑✨',
    caption: 'Stunning royal blue anarkali suit with sparkling jhumkas and timeless grace',
    category: 'girlfriend',
    url: '/photos/couple/photo_05_gf_royal_blue.jpg',
    stickerUrl: '/stickers/couple/sticker_05_gf_royal_blue.png',
    date: 'Festive Evening'
  },
  {
    id: 'photo-6',
    title: 'Flower Beauty 💐',
    caption: 'Gentle smile in blossom dress that makes every single day brighter',
    category: 'girlfriend',
    url: '/photos/couple/photo_06_gf_floral_smile.jpg',
    stickerUrl: '/stickers/couple/sticker_06_gf_floral_smile.png',
    date: 'Spring Romance'
  },
  {
    id: 'photo-7',
    title: 'Little Sweetheart 🎀',
    caption: 'The adorable schoolgirl who grew up to be the love of my whole life',
    category: 'memories',
    url: '/photos/couple/photo_07_gf_childhood.jpg',
    stickerUrl: '/stickers/couple/sticker_07_gf_childhood.png',
    date: 'Childhood Memory'
  },
  {
    id: 'photo-8',
    title: 'Lovely Angel in Pink 🌸',
    caption: 'Sweetest close-up selfie in soft pink with that cute nose pin',
    category: 'girlfriend',
    url: '/photos/couple/photo_08_gf_pink_angel.jpg',
    stickerUrl: '/stickers/couple/sticker_08_gf_pink_angel.png',
    date: 'Cozy Morning'
  },
  {
    id: 'photo-9',
    title: 'Cutest Smile in Bloom 💖',
    caption: 'Framing her glowing cheeks with both hands, the most precious face on earth',
    category: 'girlfriend',
    url: '/photos/couple/photo_09_gf_cheeks_pose.jpg',
    stickerUrl: '/stickers/couple/sticker_09_gf_cheeks_pose.png',
    date: 'Pure Joy'
  },
  {
    id: 'photo-10',
    title: 'Pretty in Pink Gingham 🍓',
    caption: 'Fixing her hair with that irresistible sunshine radiance',
    category: 'girlfriend',
    url: '/photos/couple/photo_10_gf_gingham.jpg',
    stickerUrl: '/stickers/couple/sticker_10_gf_gingham.png',
    date: 'Sunny Afternoon'
  }
];

interface CoupleGalleryProps {
  onPinPhoto?: (photo: GalleryPhoto, asSticker: boolean) => void;
  isInsideRoom?: boolean;
}

export const CoupleGallery: React.FC<CoupleGalleryProps> = ({ onPinPhoto, isInsideRoom = false }) => {
  const [filter, setFilter] = useState<'all' | 'couple' | 'girlfriend' | 'boyfriend' | 'memories'>('all');
  const [activePhoto, setActivePhoto] = useState<GalleryPhoto | null>(null);

  const filtered = ALL_COUPLE_PHOTOS.filter((p) => {
    if (filter === 'all') return true;
    return p.category === filter;
  });

  return (
    <div style={{ width: '100%', margin: '0 auto', padding: '16px 0' }}>
      {/* Header Banner */}
      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          background: 'rgba(254, 205, 211, 0.5)',
          padding: '6px 18px',
          borderRadius: 'var(--radius-full)',
          marginBottom: '10px',
          border: '1.5px solid rgba(251, 113, 133, 0.4)'
        }}>
          <Heart size={16} color="#e11d48" fill="#f43f5e" />
          <span style={{ fontSize: '0.88rem', fontWeight: 700, color: '#be123c', letterSpacing: '0.5px' }}>
            OUR PRECIOUS LOVE MEMORIES 💕
          </span>
          <Sparkles size={16} color="#fb7185" />
        </div>
        <h2 style={{
          fontFamily: 'var(--font-serif)',
          fontSize: '2rem',
          color: '#881337',
          fontWeight: 700,
          margin: '0 0 6px 0'
        }}>
          Our Love Story & Scrapbook
        </h2>
        <p style={{
          fontSize: '0.95rem',
          color: '#9f1239',
          fontStyle: 'italic',
          margin: 0
        }}>
          Every picture holds a thousand smiles and endless love 💖
        </p>
      </div>

      {/* Filter Tabs */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        flexWrap: 'wrap',
        marginBottom: '28px'
      }}>
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`couple-category-pill ${filter === 'all' ? 'active' : ''}`}
          style={{ padding: '7px 16px', fontSize: '0.84rem' }}
        >
          All Moments 💕 ({ALL_COUPLE_PHOTOS.length})
        </button>
        <button
          type="button"
          onClick={() => setFilter('couple')}
          className={`couple-category-pill ${filter === 'couple' ? 'active' : ''}`}
          style={{ padding: '7px 16px', fontSize: '0.84rem' }}
        >
          💑 Our Date ({ALL_COUPLE_PHOTOS.filter(p => p.category === 'couple').length})
        </button>
        <button
          type="button"
          onClick={() => setFilter('girlfriend')}
          className={`couple-category-pill ${filter === 'girlfriend' ? 'active' : ''}`}
          style={{ padding: '7px 16px', fontSize: '0.84rem' }}
        >
          🌸 My Princess ({ALL_COUPLE_PHOTOS.filter(p => p.category === 'girlfriend').length})
        </button>
        <button
          type="button"
          onClick={() => setFilter('boyfriend')}
          className={`couple-category-pill ${filter === 'boyfriend' ? 'active' : ''}`}
          style={{ padding: '7px 16px', fontSize: '0.84rem' }}
        >
          👓 Handsome Boy ({ALL_COUPLE_PHOTOS.filter(p => p.category === 'boyfriend').length})
        </button>
        <button
          type="button"
          onClick={() => setFilter('memories')}
          className={`couple-category-pill ${filter === 'memories' ? 'active' : ''}`}
          style={{ padding: '7px 16px', fontSize: '0.84rem' }}
        >
          🎀 Sweet Childhood ({ALL_COUPLE_PHOTOS.filter(p => p.category === 'memories').length})
        </button>
      </div>

      {/* Polaroid Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
        gap: '22px',
        padding: '0 8px'
      }}>
        {filtered.map((item, idx) => {
          const rotationAngle = ((idx % 5) - 2) * 2; // subtle -4 to +4 deg tilt
          return (
            <div
              key={item.id}
              onClick={() => setActivePhoto(item)}
              style={{
                background: '#ffffff',
                padding: '12px 12px 18px 12px',
                borderRadius: '8px',
                boxShadow: '0 8px 24px rgba(244, 63, 94, 0.12), 0 2px 6px rgba(0, 0, 0, 0.08)',
                border: '1px solid #fecdd3',
                cursor: 'pointer',
                transition: 'all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
                transform: `rotate(${rotationAngle}deg)`,
                position: 'relative',
                display: 'flex',
                flexDirection: 'column'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'scale(1.05) translateY(-6px) rotate(0deg)';
                e.currentTarget.style.boxShadow = '0 16px 36px rgba(244, 63, 94, 0.28)';
                e.currentTarget.style.zIndex = '10';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = `rotate(${rotationAngle}deg)`;
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(244, 63, 94, 0.12), 0 2px 6px rgba(0, 0, 0, 0.08)';
                e.currentTarget.style.zIndex = '1';
              }}
            >
              {/* Washi Tape Accent */}
              <div style={{
                position: 'absolute',
                top: '-8px',
                left: '50%',
                transform: 'translateX(-50%)',
                width: '60px',
                height: '16px',
                background: 'rgba(251, 113, 133, 0.65)',
                border: '1px dashed #f43f5e',
                borderRadius: '2px',
                opacity: 0.85
              }} />

              {/* Photo Image */}
              <div style={{
                width: '100%',
                height: '210px',
                overflow: 'hidden',
                borderRadius: '4px',
                background: '#fdf2f4',
                position: 'relative'
              }}>
                <img
                  src={item.url}
                  alt={item.title}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: 'block'
                  }}
                  loading="lazy"
                />

                {/* Sticker overlay badge */}
                <div style={{
                  position: 'absolute',
                  bottom: '6px',
                  right: '6px',
                  width: '44px',
                  height: '44px',
                  filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.25))'
                }}>
                  <img
                    src={item.stickerUrl}
                    alt="sticker preview"
                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  />
                </div>
              </div>

              {/* Polaroid Caption */}
              <div style={{ marginTop: '10px', textAlign: 'center' }}>
                <h4 style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '0.98rem',
                  fontWeight: 700,
                  color: '#881337',
                  margin: '0 0 3px 0',
                  lineHeight: 1.2
                }}>
                  {item.title}
                </h4>
                <p style={{
                  fontSize: '0.76rem',
                  color: '#be123c',
                  fontStyle: 'italic',
                  margin: 0,
                  lineHeight: 1.3
                }}>
                  {item.caption}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Lightbox Modal */}
      {activePhoto && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 7, 12, 0.85)',
          backdropFilter: 'blur(12px)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px'
        }}
        onClick={() => setActivePhoto(null)}
        >
          <div
            className="glass-panel"
            style={{
              maxWidth: '680px',
              width: '100%',
              background: '#ffffff',
              padding: '24px',
              borderRadius: '16px',
              position: 'relative',
              boxShadow: '0 25px 60px rgba(0,0,0,0.5)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setActivePhoto(null)}
              style={{
                position: 'absolute',
                top: '14px',
                right: '14px',
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: '#ffe4e6',
                border: 'none',
                color: '#e11d48',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 6px rgba(0,0,0,0.1)'
              }}
            >
              <X size={18} />
            </button>

            {/* Media side by side: Original photo + StickerBeam Die-cut */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '20px',
              alignItems: 'center',
              marginTop: '8px'
            }}>
              {/* Original Photo */}
              <div style={{
                background: '#fff',
                padding: '10px 10px 16px 10px',
                borderRadius: '10px',
                boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
                border: '1px solid #fecdd3'
              }}>
                <img
                  src={activePhoto.url}
                  alt={activePhoto.title}
                  style={{
                    width: '100%',
                    maxHeight: '340px',
                    objectFit: 'contain',
                    borderRadius: '6px'
                  }}
                />
                <div style={{ textAlign: 'center', marginTop: '8px', fontSize: '0.78rem', fontWeight: 600, color: '#9f1239' }}>
                  Original Photo Memory 📸
                </div>
              </div>

              {/* StickerBeam Die-Cut Cutout */}
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '16px',
                background: 'linear-gradient(135deg, #fff1f2, #ffe4e6)',
                borderRadius: '12px',
                border: '1.5px solid #fda4af'
              }}>
                <img
                  src={activePhoto.stickerUrl}
                  alt={activePhoto.title}
                  style={{
                    maxHeight: '260px',
                    maxWidth: '100%',
                    objectFit: 'contain',
                    filter: 'drop-shadow(0 12px 24px rgba(244, 63, 94, 0.35))'
                  }}
                />
                <div style={{
                  marginTop: '12px',
                  background: '#f43f5e',
                  color: '#fff',
                  padding: '4px 12px',
                  borderRadius: 'var(--radius-full)',
                  fontSize: '0.75rem',
                  fontWeight: 700
                }}>
                  StickerBeam Die-Cut Cutout ✨
                </div>
              </div>
            </div>

            {/* Description & Action */}
            <div style={{ textAlign: 'center', marginTop: '20px' }}>
              <h3 style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '1.4rem',
                color: '#881337',
                margin: '0 0 6px 0'
              }}>
                {activePhoto.title}
              </h3>
              <p style={{
                fontSize: '0.95rem',
                color: '#9f1239',
                fontStyle: 'italic',
                margin: '0 0 16px 0'
              }}>
                “{activePhoto.caption}”
              </p>

              {onPinPhoto && (
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn-romantic"
                    onClick={() => {
                      onPinPhoto(activePhoto, false);
                      setActivePhoto(null);
                    }}
                    style={{ padding: '8px 18px', fontSize: '0.88rem' }}
                  >
                    <Pin size={15} />
                    <span>Hang Photo on Room Wall 🖼️</span>
                  </button>

                  <button
                    type="button"
                    className="btn-romantic-secondary"
                    onClick={() => {
                      onPinPhoto(activePhoto, true);
                      setActivePhoto(null);
                    }}
                    style={{ padding: '8px 18px', fontSize: '0.88rem' }}
                  >
                    <Sparkles size={15} />
                    <span>Place Sticker Cutout in Room ✨</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
