import React, { useState } from 'react';
import { Share2, Copy, Check, X, Heart, Sparkles, Send } from 'lucide-react';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  roomCode: string;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  roomCode
}) => {
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  if (!isOpen) return null;

  const inviteUrl = `${window.location.origin}?room=${roomCode}`;
  const shareText = `Come watch something with me ❤️ Room: ${roomCode}\n${inviteUrl}`;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(roomCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(inviteUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'CoupleFlix Date Night ❤️',
          text: `Come watch something with me ❤️ Room: ${roomCode}`,
          url: inviteUrl
        });
      } catch (err) {
        console.log('Share canceled or error:', err);
      }
    } else {
      handleCopyLink();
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
        maxWidth: '480px',
        width: '100%',
        padding: '32px 24px',
        position: 'relative',
        background: 'rgba(255, 255, 255, 0.95)',
        textAlign: 'center'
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

        <div style={{
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #f43f5e, #fb7185)',
          color: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 14px auto',
          boxShadow: 'var(--shadow-glow)'
        }}>
          <Heart size={28} fill="#fff" />
        </div>

        <h3 style={{
          fontFamily: 'var(--font-serif)',
          fontSize: '1.7rem',
          fontWeight: 700,
          color: '#881337',
          marginBottom: '6px'
        }}>
          Invite Your Love 💕
        </h3>
        <p style={{ fontSize: '0.88rem', color: '#be123c', marginBottom: '22px' }}>
          Share your private 6-digit room code with your partner to begin your date
        </p>

        {/* 6-DIGIT ROOM CODE BADGE */}
        <div style={{
          background: 'rgba(255, 241, 242, 0.9)',
          border: '2px dashed #fb7185',
          borderRadius: 'var(--radius-lg)',
          padding: '18px',
          marginBottom: '20px'
        }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#be123c', display: 'block', marginBottom: '6px' }}>
            YOUR ROOM CODE:
          </span>
          <div style={{
            fontSize: '2.4rem',
            fontWeight: 800,
            letterSpacing: '8px',
            color: '#881337',
            marginBottom: '10px'
          }}>
            {roomCode}
          </div>

          <button
            type="button"
            onClick={handleCopyCode}
            className="btn-romantic-secondary"
            style={{ padding: '8px 16px', fontSize: '0.88rem' }}
          >
            {copiedCode ? <Check size={16} color="#15803d" /> : <Copy size={16} />}
            <span>{copiedCode ? 'Code Copied! ❤️' : 'Copy Code 📋'}</span>
          </button>
        </div>

        {/* Action Buttons: Native Share & Copy Link */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <button
            type="button"
            onClick={handleNativeShare}
            className="btn-romantic"
            style={{ width: '100%', padding: '12px' }}
          >
            <Share2 size={18} />
            <span>Share Room 💕</span>
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            className="btn-romantic-secondary"
            style={{ width: '100%', padding: '11px' }}
          >
            {copiedLink ? <Check size={16} color="#15803d" /> : <Send size={16} />}
            <span>{copiedLink ? 'Invite Link Copied! 💕' : 'Copy Direct Link 🔗'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
