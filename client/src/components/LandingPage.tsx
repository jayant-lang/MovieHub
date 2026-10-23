import React, { useState } from 'react';
import { Heart, Sparkles, Film, ArrowRight, Copy, Check, Users } from 'lucide-react';
import confetti from 'canvas-confetti';
import { CoupleGallery } from './CoupleGallery';

interface LandingPageProps {
  onCreateRoom: (name: string, avatar: string) => Promise<void>;
  onJoinRoom: (code: string, name: string, avatar: string) => Promise<string | null>;
  initialRoomCode?: string;
  defaultName?: string;
  defaultAvatar?: string;
}

const AVATARS = ['🌸', '💖', '🍓', '🧸', '🐱', '🌹', '💫', '🐰', '🍒', '✨'];

export const LandingPage: React.FC<LandingPageProps> = ({
  onCreateRoom,
  onJoinRoom,
  initialRoomCode = '',
  defaultName = '',
  defaultAvatar = '🌸'
}) => {
  const [name, setName] = useState(defaultName || 'My Sweetheart');
  const [avatar, setAvatar] = useState(defaultAvatar || '🌸');
  const [roomCode, setRoomCode] = useState(initialRoomCode);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async () => {
    setError(null);
    if (!name.trim()) {
      setError('Please enter a cute nickname ❤️');
      return;
    }
    setIsLoading(true);
    try {
      // Trigger romantic confetti
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#f43f5e', '#fb7185', '#fda4af', '#fff1f2']
      });
      await onCreateRoom(name, avatar);
    } catch (err: any) {
      setError(err?.message || 'Failed to create room. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoin = async () => {
    setError(null);
    if (!name.trim()) {
      setError('Please enter a cute nickname ❤️');
      return;
    }
    const cleanCode = roomCode.trim().replace(/\D/g, '');
    if (cleanCode.length !== 6) {
      setError('Please enter a valid 6-digit room code 💕');
      return;
    }

    setIsLoading(true);
    try {
      const joinError = await onJoinRoom(cleanCode, name, avatar);
      if (joinError) {
        setError(joinError);
      } else {
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#f43f5e', '#fb7185', '#e11d48']
        });
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to join room.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'flex-start',
      padding: '40px 16px 60px 16px',
      position: 'relative',
      zIndex: 1,
      maxWidth: '1200px',
      margin: '0 auto'
    }}>
      {/* Top Hero Section: Our Couple Portrait */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        marginBottom: '32px',
        position: 'relative'
      }}>
        {/* Floating Sticker: Cherry Blossom Date (Top Left) */}
        <div style={{
          position: 'absolute',
          top: '-15px',
          left: '-85px',
          display: 'none',
          zIndex: 10,
          pointerEvents: 'none',
          animation: 'heartFloat 4s infinite ease-in-out'
        }} className="desktop-floating-sticker">
          <img
            src="/stickers/couple/sticker_03_couple_date.png"
            alt="Love in Bloom"
            style={{ width: '135px', filter: 'drop-shadow(0 10px 22px rgba(244, 63, 94, 0.35))' }}
          />
        </div>

        {/* Floating Sticker: Cutest Smile (Top Right) */}
        <div style={{
          position: 'absolute',
          top: '-15px',
          right: '-85px',
          display: 'none',
          zIndex: 10,
          pointerEvents: 'none',
          animation: 'heartFloat 3.5s infinite ease-in-out'
        }} className="desktop-floating-sticker">
          <img
            src="/stickers/couple/sticker_09_gf_cheeks_pose.png"
            alt="Cutest Smile"
            style={{ width: '125px', filter: 'drop-shadow(0 10px 22px rgba(244, 63, 94, 0.35))' }}
          />
        </div>

        {/* Couple Hero Card */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '14px',
          background: 'rgba(255, 255, 255, 0.88)',
          padding: '8px 20px 8px 10px',
          borderRadius: 'var(--radius-full)',
          boxShadow: '0 8px 30px rgba(244, 63, 94, 0.18)',
          border: '1.5px solid #fecdd3',
          marginBottom: '20px'
        }}>
          <img
            src="/photos/couple/photo_03_couple_date.jpg"
            alt="Jay & Princess Date"
            style={{
              width: '54px',
              height: '54px',
              borderRadius: '50%',
              objectFit: 'cover',
              border: '2.5px solid #f43f5e'
            }}
          />
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#881337', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span>Jay & His Princess 💕</span>
              <Sparkles size={15} color="#f43f5e" />
            </div>
            <div style={{ fontSize: '0.78rem', color: '#be123c', fontStyle: 'italic' }}>
              “Two hearts. One room. Endless love.”
            </div>
          </div>
        </div>
      </div>

      {/* Main Form Box & Surrounding Floating Cutouts */}
      <div style={{
        position: 'relative',
        width: '100%',
        maxWidth: '560px',
        marginBottom: '48px'
      }}>
        {/* Handsome in Glasses sticker (side left) */}
        <div style={{
          position: 'absolute',
          bottom: '30px',
          left: '-150px',
          zIndex: 10,
          display: 'none',
          pointerEvents: 'none',
          animation: 'heartFloat 4.2s infinite ease-in-out'
        }} className="desktop-floating-sticker">
          <img
            src="/stickers/couple/sticker_04_bf_glasses.png"
            alt="Handsome Boyfriend in Glasses"
            style={{ width: '135px', filter: 'drop-shadow(0 10px 22px rgba(244, 63, 94, 0.3))' }}
          />
        </div>

        {/* Blowing Kisses sticker (side right) */}
        <div style={{
          position: 'absolute',
          bottom: '25px',
          right: '-145px',
          zIndex: 10,
          display: 'none',
          pointerEvents: 'none',
          animation: 'heartFloat 3.8s infinite ease-in-out'
        }} className="desktop-floating-sticker">
          <img
            src="/stickers/couple/sticker_01_gf_kiss.png"
            alt="Blowing Kisses"
            style={{ width: '125px', filter: 'drop-shadow(0 10px 22px rgba(244, 63, 94, 0.35))' }}
          />
        </div>

        {/* Additional Floating Stickers scattered with romantic aesthetic */}
        {/* Desi Queen sticker (upper outer left) */}
        <div style={{
          position: 'absolute',
          top: '40px',
          left: '-230px',
          zIndex: 8,
          display: 'none',
          pointerEvents: 'none',
          animation: 'heartFloat 5s infinite ease-in-out'
        }} className="desktop-floating-sticker">
          <img
            src="/stickers/couple/sticker_05_gf_royal_blue.png"
            alt="Desi Queen"
            style={{ width: '110px', filter: 'drop-shadow(0 10px 20px rgba(244, 63, 94, 0.28))' }}
          />
        </div>

        {/* Pretty in Pink Gingham sticker (upper outer right) */}
        <div style={{
          position: 'absolute',
          top: '30px',
          right: '-225px',
          zIndex: 8,
          display: 'none',
          pointerEvents: 'none',
          animation: 'heartFloat 4.6s infinite ease-in-out'
        }} className="desktop-floating-sticker">
          <img
            src="/stickers/couple/sticker_10_gf_gingham.png"
            alt="Pretty in Pink"
            style={{ width: '120px', filter: 'drop-shadow(0 10px 20px rgba(244, 63, 94, 0.3))' }}
          />
        </div>

        {/* Dreamy Princess (mid left) */}
        <div style={{
          position: 'absolute',
          bottom: '-70px',
          left: '-90px',
          zIndex: 8,
          display: 'none',
          pointerEvents: 'none',
          animation: 'heartFloat 4.8s infinite ease-in-out'
        }} className="desktop-floating-sticker">
          <img
            src="/stickers/couple/sticker_02_gf_ribbon.png"
            alt="Dreamy Princess"
            style={{ width: '115px', filter: 'drop-shadow(0 10px 20px rgba(244, 63, 94, 0.28))' }}
          />
        </div>

        {/* Lovely Angel (mid right) */}
        <div style={{
          position: 'absolute',
          bottom: '-60px',
          right: '-85px',
          zIndex: 8,
          display: 'none',
          pointerEvents: 'none',
          animation: 'heartFloat 4.4s infinite ease-in-out'
        }} className="desktop-floating-sticker">
          <img
            src="/stickers/couple/sticker_08_gf_pink_angel.png"
            alt="Lovely Angel"
            style={{ width: '115px', filter: 'drop-shadow(0 10px 20px rgba(244, 63, 94, 0.28))' }}
          />
        </div>

        {/* Centered Landing Card */}
        <div className="glass-panel" style={{
          width: '100%',
          padding: '40px 32px',
          textAlign: 'center',
          position: 'relative',
          boxShadow: '0 20px 45px rgba(244, 63, 94, 0.15)'
        }}>
          {/* Cute Floating Header Badge */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'rgba(254, 205, 211, 0.5)',
            padding: '6px 18px',
            borderRadius: 'var(--radius-full)',
            marginBottom: '16px',
            border: '1px solid rgba(251, 113, 133, 0.4)'
          }}>
            <Heart size={16} color="#e11d48" fill="#f43f5e" className="animate-heart-float" />
            <span style={{ fontSize: '0.88rem', fontWeight: 700, color: '#be123c', letterSpacing: '0.5px' }}>
              OUR PRIVATE LOVE CINEMA
            </span>
            <Sparkles size={14} color="#fb7185" />
          </div>

          {/* Main Title */}
          <h1 style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '2.5rem',
            fontWeight: 700,
            color: '#881337',
            lineHeight: 1.15,
            marginBottom: '8px'
          }}>
            Watch Together ❤️
          </h1>

          <p style={{
            fontSize: '1.05rem',
            color: '#9f1239',
            fontStyle: 'italic',
            fontFamily: 'var(--font-serif)',
            marginBottom: '28px'
          }}>
            “No distance can keep our hearts apart.”
          </p>

        {/* User Nickname & Avatar Selection */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.6)',
          borderRadius: 'var(--radius-md)',
          padding: '16px',
          marginBottom: '28px',
          border: '1px solid rgba(254, 205, 211, 0.6)'
        }}>
          <label style={{
            display: 'block',
            fontSize: '0.85rem',
            fontWeight: 600,
            color: '#be123c',
            textAlign: 'left',
            marginBottom: '8px'
          }}>
            Your Cute Nickname & Avatar:
          </label>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. My Princess / Romeo"
              maxLength={20}
              style={{
                flex: 1,
                padding: '10px 14px',
                borderRadius: 'var(--radius-full)',
                border: '1.5px solid #fecdd3',
                fontSize: '0.95rem',
                outline: 'none',
                background: '#ffffff',
                color: '#881337',
                fontWeight: 500
              }}
            />
            <div style={{
              width: '44px',
              height: '44px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.4rem',
              background: '#fff',
              borderRadius: 'var(--radius-full)',
              border: '1.5px solid #fecdd3',
              boxShadow: 'var(--shadow-sm)'
            }}>
              {avatar}
            </div>
          </div>

          {/* Quick Avatar selection pills */}
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '8px',
            flexWrap: 'wrap'
          }}>
            {AVATARS.map((av) => (
              <button
                key={av}
                type="button"
                onClick={() => setAvatar(av)}
                style={{
                  background: avatar === av ? '#ffe4e6' : 'rgba(255, 255, 255, 0.7)',
                  border: avatar === av ? '2px solid #f43f5e' : '1px solid #fecdd3',
                  borderRadius: 'var(--radius-full)',
                  width: '34px',
                  height: '34px',
                  fontSize: '1.1rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transform: avatar === av ? 'scale(1.15)' : 'scale(1)',
                  transition: 'var(--transition-smooth)'
                }}
              >
                {av}
              </button>
            ))}
          </div>
        </div>

        {/* Error Notification */}
        {error && (
          <div style={{
            background: '#ffe4e6',
            border: '1.5px solid #fb7185',
            color: '#be123c',
            borderRadius: 'var(--radius-md)',
            padding: '10px 14px',
            fontSize: '0.9rem',
            fontWeight: 600,
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px'
          }}>
            <span>{error}</span>
          </div>
        )}

        {/* Two Primary Options */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr',
          gap: '24px'
        }}>
          {/* OPTION 1: CREATE ROOM */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(255, 241, 242, 0.8) 0%, rgba(255, 228, 230, 0.6) 100%)',
            padding: '24px',
            borderRadius: 'var(--radius-lg)',
            border: '1.5px solid rgba(251, 113, 133, 0.35)',
            boxShadow: 'var(--shadow-sm)'
          }}>
            <h3 style={{
              fontSize: '1.15rem',
              fontWeight: 700,
              color: '#9f1239',
              marginBottom: '6px'
            }}>
              Start a New Date
            </h3>
            <p style={{
              fontSize: '0.88rem',
              color: '#be123c',
              marginBottom: '16px'
            }}>
              Generate a private 6-digit room code and invite your love
            </p>
            <button
              type="button"
              className="btn-romantic"
              onClick={handleCreate}
              disabled={isLoading}
              style={{ width: '100%', fontSize: '1.05rem', padding: '14px 20px' }}
            >
              {isLoading ? (
                <span className="heart-loader">❤️</span>
              ) : (
                <>
                  <span>Create Room ❤️</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </div>

          {/* Divider */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            color: '#fda4af'
          }}>
            <div style={{ flex: 1, height: '1px', background: '#fecdd3' }} />
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#fb7185' }}>OR</span>
            <div style={{ flex: 1, height: '1px', background: '#fecdd3' }} />
          </div>

          {/* OPTION 2: JOIN ROOM */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.75)',
            padding: '24px',
            borderRadius: 'var(--radius-lg)',
            border: '1.5px solid #fecdd3',
            boxShadow: 'var(--shadow-sm)'
          }}>
            <h3 style={{
              fontSize: '1.15rem',
              fontWeight: 700,
              color: '#9f1239',
              marginBottom: '6px'
            }}>
              Join Partner's Room
            </h3>
            <p style={{
              fontSize: '0.88rem',
              color: '#be123c',
              marginBottom: '14px'
            }}>
              Enter the 6-digit room code your partner sent you
            </p>

            <div style={{ marginBottom: '14px' }}>
              <input
                type="text"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="Enter 6-digit Code (e.g. 482731)"
                maxLength={6}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-full)',
                  border: '2px solid #fda4af',
                  fontSize: '1.15rem',
                  letterSpacing: '4px',
                  textAlign: 'center',
                  fontWeight: 700,
                  outline: 'none',
                  color: '#881337',
                  background: '#ffffff',
                  boxShadow: 'inset 0 2px 4px rgba(244, 63, 94, 0.05)'
                }}
              />
            </div>

            <button
              type="button"
              className="btn-romantic-secondary"
              onClick={handleJoin}
              disabled={isLoading || roomCode.length !== 6}
              style={{
                width: '100%',
                fontSize: '1.02rem',
                padding: '13px 20px',
                borderColor: '#fb7185',
                color: '#e11d48'
              }}
            >
              {isLoading ? (
                <span className="heart-loader">💕</span>
              ) : (
                <>
                  <span>Join Room 💕</span>
                  <Users size={18} />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Footer romantic note */}
        <div style={{
          marginTop: '28px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px',
          fontSize: '0.85rem',
          color: '#be123c'
        }}>
          <Film size={15} />
          <span>Synchronized YouTube & MovieBoxHD • Real-time WebRTC Call • Custom Date Room</span>
        </div>
      </div>
    </div>

    {/* Our Love Story Gallery & Scrapbook */}
    <div style={{ width: '100%', marginTop: '32px', position: 'relative' }}>
      {/* Decorative side sticker: Floral Smile (left) */}
      <div style={{
        position: 'absolute',
        top: '-10px',
        left: '-70px',
        display: 'none',
        zIndex: 5,
        pointerEvents: 'none',
        animation: 'heartFloat 5.2s infinite ease-in-out'
      }} className="desktop-floating-sticker">
        <img
          src="/stickers/couple/sticker_06_gf_floral_smile.png"
          alt="Floral Smile"
          style={{ width: '110px', filter: 'drop-shadow(0 10px 20px rgba(244, 63, 94, 0.28))' }}
        />
      </div>

      {/* Decorative side sticker: Childhood Sweetheart (right) */}
      <div style={{
        position: 'absolute',
        top: '-10px',
        right: '-70px',
        display: 'none',
        zIndex: 5,
        pointerEvents: 'none',
        animation: 'heartFloat 4.9s infinite ease-in-out'
      }} className="desktop-floating-sticker">
        <img
          src="/stickers/couple/sticker_07_gf_childhood.png"
          alt="Childhood Sweetheart"
          style={{ width: '115px', filter: 'drop-shadow(0 10px 20px rgba(244, 63, 94, 0.28))' }}
        />
      </div>

      <CoupleGallery />
    </div>
  </div>
);
};
