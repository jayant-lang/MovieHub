import React, { useEffect, useRef } from 'react';
import { Video, VideoOff, Mic, MicOff, Heart, Sparkles, User } from 'lucide-react';
import { Participant } from '../types';

interface VideoCallProps {
  currentUser: Participant;
  partnerUser: Participant | null;
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  isCameraOn: boolean;
  isMicOn: boolean;
  isFilterOn: boolean;
  onToggleCamera: () => void;
  onToggleMic: () => void;
  onToggleFilter: () => void;
  filteredCanvasRef?: React.RefObject<HTMLCanvasElement | null>;
}

export const VideoCall: React.FC<VideoCallProps> = ({
  currentUser,
  partnerUser,
  localStream,
  remoteStream,
  isCameraOn,
  isMicOn,
  isFilterOn,
  onToggleCamera,
  onToggleMic,
  onToggleFilter,
  filteredCanvasRef
}) => {
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);

  // Bind local stream
  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream]);

  // Bind remote stream
  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream]);

  return (
    <div className="glass-panel" style={{
      padding: '16px 20px',
      margin: '0 16px 20px 16px',
      borderRadius: 'var(--radius-lg)'
    }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        marginBottom: '14px'
      }}>
        <Heart size={16} color="#e11d48" fill="#f43f5e" className="animate-heart-float" />
        <h3 style={{
          fontSize: '1rem',
          fontWeight: 700,
          color: '#881337',
          letterSpacing: '1px',
          textTransform: 'uppercase'
        }}>
          ❤️ OUR ROOM CALL ❤️
        </h3>
        <Heart size={16} color="#e11d48" fill="#f43f5e" className="animate-heart-float" />
      </div>

      {/* Couple Video Feeds Grid */}
      <div className="video-call-grid" style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '16px'
      }}>
        {/* USER 1 / ME */}
        <div style={{
          position: 'relative',
          borderRadius: 'var(--radius-lg)',
          overflow: 'hidden',
          background: '#1a0e14',
          aspectRatio: '16 / 9',
          boxShadow: 'var(--shadow-md)',
          border: '2px solid rgba(251, 113, 133, 0.4)'
        }}>
          {isCameraOn ? (
            <>
              {/* If filter is active and canvas is available, render canvas */}
              {isFilterOn && filteredCanvasRef && (
                <canvas
                  ref={filteredCanvasRef}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: 'block'
                  }}
                />
              )}
              {/* Native video preview (hidden if filter canvas is rendered, or visible if filter is off) */}
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  transform: 'scaleX(-1)', // Mirror selfie
                  display: isFilterOn ? 'none' : 'block'
                }}
              />
            </>
          ) : (
            /* Camera Off Cute Avatar */
            <div style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'radial-gradient(circle, #381a24 0%, #1a0e14 100%)',
              color: '#ffe4e6'
            }}>
              <div style={{
                fontSize: '2.5rem',
                marginBottom: '6px',
                animation: 'heartFloat 2.5s infinite ease-in-out'
              }}>
                {currentUser.avatar}
              </div>
              <span style={{ fontSize: '0.82rem', color: '#fda4af', fontWeight: 600 }}>
                Camera is taking a little break 💗
              </span>
            </div>
          )}

          {/* User Badge Info Overlay */}
          <div style={{
            position: 'absolute',
            bottom: '8px',
            left: '8px',
            right: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'rgba(0, 0, 0, 0.55)',
            backdropFilter: 'blur(6px)',
            padding: '4px 10px',
            borderRadius: 'var(--radius-full)',
            color: '#fff',
            fontSize: '0.78rem'
          }}>
            <span style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
              {currentUser.avatar} {currentUser.name} (You)
            </span>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              {isFilterOn && (
                <span title="Filter Active" style={{ color: '#fb7185' }}>
                  <Sparkles size={13} />
                </span>
              )}
              {!isMicOn && (
                <span title="Microphone Muted" style={{ color: '#f43f5e' }}>
                  <MicOff size={13} />
                </span>
              )}
            </div>
          </div>
        </div>

        {/* USER 2 / PARTNER */}
        <div style={{
          position: 'relative',
          borderRadius: 'var(--radius-lg)',
          overflow: 'hidden',
          background: '#1a0e14',
          aspectRatio: '16 / 9',
          boxShadow: 'var(--shadow-md)',
          border: '2px solid rgba(251, 113, 133, 0.4)'
        }}>
          {partnerUser ? (
            partnerUser.isCameraOn && remoteStream ? (
              <video
                ref={remoteVideoRef}
                autoPlay
                playsInline
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover'
                }}
              />
            ) : (
              /* Partner Camera Off Avatar */
              <div style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'radial-gradient(circle, #381a24 0%, #1a0e14 100%)',
                color: '#ffe4e6'
              }}>
                <div style={{
                  fontSize: '2.5rem',
                  marginBottom: '6px',
                  animation: 'heartFloat 2.5s infinite ease-in-out'
                }}>
                  {partnerUser.avatar}
                </div>
                <span style={{ fontSize: '0.82rem', color: '#fda4af', fontWeight: 600 }}>
                  {partnerUser.name}'s camera is off 🌸
                </span>
              </div>
            )
          ) : (
            /* Waiting for Partner Empty State */
            <div style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'radial-gradient(circle, #2e1620 0%, #15090f 100%)',
              color: '#fda4af',
              padding: '16px',
              textAlign: 'center'
            }}>
              <Heart size={32} color="#f43f5e" className="animate-heart-float" style={{ marginBottom: '8px' }} />
              <p style={{ fontSize: '0.88rem', fontWeight: 600, color: '#ffe4e6', marginBottom: '4px' }}>
                Your room is waiting for someone special... 💕
              </p>
              <span style={{ fontSize: '0.75rem', color: '#fb7185' }}>
                Share your 6-digit room code with your love
              </span>
            </div>
          )}

          {/* Partner Info Overlay */}
          {partnerUser && (
            <div style={{
              position: 'absolute',
              bottom: '8px',
              left: '8px',
              right: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: 'rgba(0, 0, 0, 0.55)',
              backdropFilter: 'blur(6px)',
              padding: '4px 10px',
              borderRadius: 'var(--radius-full)',
              color: '#fff',
              fontSize: '0.78rem'
            }}>
              <span style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                {partnerUser.avatar} {partnerUser.name}
              </span>

              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                {partnerUser.isFilterOn && (
                  <span title="Partner Filter Active" style={{ color: '#fb7185' }}>
                    <Sparkles size={13} />
                  </span>
                )}
                {!partnerUser.isMicOn && (
                  <span title="Partner Muted" style={{ color: '#f43f5e' }}>
                    <MicOff size={13} />
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
