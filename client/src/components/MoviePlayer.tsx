import React, { useState, useEffect, useRef } from 'react';
import {
  Film,
  Play,
  Pause,
  Maximize2,
  Minimize2,
  ExternalLink,
  Search,
  Sparkles,
  Heart,
  Video,
  VideoOff,
  Mic,
  MicOff,
  RotateCcw,
  Tv,
  Globe,
  ShieldCheck,
  Compass
} from 'lucide-react';
import { MovieState, Participant, MovieSource } from '../types';

interface MoviePlayerProps {
  movieState: MovieState;
  onUpdatePlayback: (playbackState: 'playing' | 'paused' | 'buffering', currentTime: number) => void;
  onSeek: (currentTime: number) => void;
  onOpenSourceModal: () => void;
  onSelectMovie?: (source: MovieSource, videoId: string, title: string) => void;
  isExpanded: boolean;
  onToggleExpand: () => void;
  currentUser: Participant;
  partnerUser: Participant | null;
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  isCameraOn: boolean;
  isMicOn: boolean;
  isFilterOn: boolean;
  filteredCanvasRef?: React.RefObject<HTMLCanvasElement | null>;
  onToggleCamera: () => void;
  onToggleMic: () => void;
  effectiveVolume: number;
}

export const MoviePlayer: React.FC<MoviePlayerProps> = ({
  movieState,
  onUpdatePlayback,
  onSeek,
  onOpenSourceModal,
  onSelectMovie,
  isExpanded,
  onToggleExpand,
  currentUser,
  partnerUser,
  localStream,
  remoteStream,
  isCameraOn,
  isMicOn,
  onToggleCamera,
  onToggleMic,
  effectiveVolume
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Address bar input state
  const [urlInput, setUrlInput] = useState<string>(() => {
    if (movieState.source === 'movieboxhd') {
      return movieState.videoId.startsWith('http')
        ? movieState.videoId
        : 'https://movieboxhd.net/';
    }
    return `https://www.youtube.com/watch?v=${movieState.videoId}`;
  });

  // Current frame URL
  const [activeUrl, setActiveUrl] = useState<string>(() => {
    if (movieState.source === 'movieboxhd') {
      return movieState.videoId.startsWith('http')
        ? movieState.videoId
        : 'https://movieboxhd.net/';
    }
    return `https://www.youtube-nocookie.com/embed/${movieState.videoId}?autoplay=1&controls=1&enablejsapi=1&rel=0&playsinline=1`;
  });

  const [useProxy, setUseProxy] = useState<boolean>(true);
  const [isPopupShieldOn, setIsPopupShieldOn] = useState<boolean>(true);
  const [isTheaterMode, setIsTheaterMode] = useState<boolean>(true);
  const [showFloatingCams, setShowFloatingCams] = useState<boolean>(true);
  const [reloadKey, setReloadKey] = useState<number>(0);

  // Fullscreen toggle with native requestFullscreen support
  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        if (containerRef.current?.requestFullscreen) {
          await containerRef.current.requestFullscreen();
        } else {
          onToggleExpand();
        }
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else {
          onToggleExpand();
        }
      }
    } catch (err) {
      console.warn('Native fullscreen fallback to CSS expand:', err);
      onToggleExpand();
    }
  };

  useEffect(() => {
    const handleFsChange = () => {
      const isFs = !!document.fullscreenElement;
      if (isFs && !isExpanded) {
        onToggleExpand();
      } else if (!isFs && isExpanded) {
        onToggleExpand();
      }
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, [isExpanded, onToggleExpand]);

  // Listen for postMessage from proxy iframe (e.g. user clicked fullscreen inside MovieBox player)
  useEffect(() => {
    const handleFrameMessage = (e: MessageEvent) => {
      if (e.data && e.data.type === 'COUPLEFLIX_REQUEST_FULLSCREEN') {
        console.log('[CoupleFlix] Received fullscreen request from movie player');
        handleToggleFullscreen();
      }
    };
    window.addEventListener('message', handleFrameMessage);
    return () => window.removeEventListener('message', handleFrameMessage);
  }, [isExpanded]);

  // Toggle Cinema Theater Mode
  const handleToggleTheaterMode = () => {
    const next = !isTheaterMode;
    setIsTheaterMode(next);
    try {
      iframeRef.current?.contentWindow?.postMessage(
        { type: 'COUPLEFLIX_TOGGLE_THEATER', enabled: next },
        '*'
      );
    } catch (_) {}
  };

  // Floating PiP Camera Draggable Coordinates
  const [cam1Pos, setCam1Pos] = useState({ x: 24, y: 110 });
  const [cam2Pos, setCam2Pos] = useState({ x: 680, y: 110 });
  const [isDraggingCam, setIsDraggingCam] = useState<'cam1' | 'cam2' | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  // Position partner camera on the right side initially once container width is measured
  useEffect(() => {
    if (containerRef.current) {
      const width = containerRef.current.clientWidth;
      if (width > 420) {
        setCam2Pos({ x: Math.max(220, width - 215), y: 110 });
      }
    }
  }, []);

  const floatingLocalVideoRef = useRef<HTMLVideoElement>(null);
  const floatingRemoteVideoRef = useRef<HTMLVideoElement>(null);

  // Sync state when movieState changes from partner
  useEffect(() => {
    if (movieState.source === 'movieboxhd') {
      const target = movieState.videoId.startsWith('http')
        ? movieState.videoId
        : 'https://movieboxhd.net/';
      setUrlInput(target);
      setActiveUrl(target);
    } else {
      setUrlInput(`https://www.youtube.com/watch?v=${movieState.videoId}`);
      setActiveUrl(
        `https://www.youtube-nocookie.com/embed/${movieState.videoId}?autoplay=1&controls=1&enablejsapi=1&rel=0&playsinline=1`
      );
    }
  }, [movieState.source, movieState.videoId]);

  // Extract YouTube ID from link
  const extractYoutubeId = (urlOrId: string): string | null => {
    const trimmed = urlOrId.trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
      return trimmed;
    }
    const match = trimmed.match(
      /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/
    );
    return match ? match[1] : null;
  };

  // Handle URL submission from address bar
  const handleLoadUrl = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const raw = urlInput.trim();
    if (!raw) return;

    let target = raw;
    if (!/^https?:\/\//i.test(target)) {
      // Check if it's an 11-char YouTube ID
      if (/^[a-zA-Z0-9_-]{11}$/.test(target)) {
        const ytId = target;
        const embedUrl = `https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&controls=1&enablejsapi=1&rel=0&playsinline=1`;
        setActiveUrl(embedUrl);
        if (onSelectMovie) {
          onSelectMovie('youtube', ytId, 'YouTube Video 🍿');
        }
        return;
      }
      target = `https://${target}`;
    }

    const ytId = extractYoutubeId(target);
    if (ytId) {
      const embedUrl = `https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&controls=1&enablejsapi=1&rel=0&playsinline=1`;
      setActiveUrl(embedUrl);
      if (onSelectMovie) {
        onSelectMovie('youtube', ytId, 'YouTube Video 🍿');
      }
    } else {
      setActiveUrl(target);
      if (onSelectMovie) {
        onSelectMovie('movieboxhd', target, 'MovieBox / Web Movie 🎬');
      }
    }
    setReloadKey((prev) => prev + 1);
  };

  // Quick Switchers
  const handleSwitchToMovieBox = () => {
    const url = 'https://movieboxhd.net/';
    setUrlInput(url);
    setActiveUrl(url);
    if (onSelectMovie) {
      onSelectMovie('movieboxhd', url, 'MovieBoxHD Stream Room 🎬');
    }
    setReloadKey((prev) => prev + 1);
  };

  const handleSwitchToRamaiya = () => {
    const url = 'https://movieboxhd.net/spa/videoPlayPage/movies/ramaiya-vastavaiya';
    setUrlInput(url);
    setActiveUrl(url);
    if (onSelectMovie) {
      onSelectMovie('movieboxhd', url, 'Ramaiya Vastavaiya - MovieBoxHD 🍿');
    }
    setReloadKey((prev) => prev + 1);
  };

  const handleSwitchToYouTube = (videoId = '0pdqf4P9MB8', title = 'La La Land - Romance Trailer 🍿') => {
    const url = `https://www.youtube.com/watch?v=${videoId}`;
    setUrlInput(url);
    setActiveUrl(`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&controls=1&enablejsapi=1&rel=0&playsinline=1`);
    if (onSelectMovie) {
      onSelectMovie('youtube', videoId, title);
    }
    setReloadKey((prev) => prev + 1);
  };

  // Reload current frame
  const handleReload = () => {
    setReloadKey((prev) => prev + 1);
  };

  // Open active URL in popout window for multi-monitor / companion
  const handleOpenExternal = () => {
    window.open(urlInput, '_blank', 'noopener,noreferrer');
  };

  // Determine actual src based on proxy toggle
  const getRenderSrc = () => {
    if (movieState.source === 'youtube') {
      return activeUrl;
    }
    if (useProxy) {
      return `/api/proxy?url=${encodeURIComponent(activeUrl)}`;
    }
    return activeUrl;
  };

  // Floating PiP Drag handlers
  const handleCamPointerDown = (e: React.PointerEvent, camId: 'cam1' | 'cam2') => {
    setIsDraggingCam(camId);
    const rect = e.currentTarget.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handleCamPointerMove = (e: React.PointerEvent) => {
    if (!isDraggingCam || !containerRef.current) return;
    const containerRect = containerRef.current.getBoundingClientRect();

    let newX = e.clientX - containerRect.left - dragOffset.x;
    let newY = e.clientY - containerRect.top - dragOffset.y;

    newX = Math.max(10, Math.min(newX, containerRect.width - 190));
    newY = Math.max(10, Math.min(newY, containerRect.height - 130));

    if (isDraggingCam === 'cam1') setCam1Pos({ x: newX, y: newY });
    if (isDraggingCam === 'cam2') setCam2Pos({ x: newX, y: newY });
  };

  const handleCamPointerUp = (e: React.PointerEvent) => {
    if (isDraggingCam) {
      try {
        (e.target as HTMLElement).releasePointerCapture(e.pointerId);
      } catch (_) {}
      setIsDraggingCam(null);
    }
  };

  // Sync video streams for floating PiP
  useEffect(() => {
    if (floatingLocalVideoRef.current && localStream) {
      floatingLocalVideoRef.current.srcObject = localStream;
    }
  }, [localStream, isExpanded]);

  useEffect(() => {
    if (floatingRemoteVideoRef.current && remoteStream) {
      floatingRemoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream, isExpanded]);

  return (
    <div
      ref={containerRef}
      onPointerMove={handleCamPointerMove}
      onPointerUp={handleCamPointerUp}
      style={{
        position: isExpanded ? 'fixed' : 'relative',
        inset: isExpanded ? 0 : 'auto',
        zIndex: isExpanded ? 99999 : 10,
        background: '#0d070b',
        borderRadius: isExpanded ? 0 : 'var(--radius-lg)',
        overflow: 'hidden',
        boxShadow: isExpanded ? 'none' : '0 20px 45px rgba(0, 0, 0, 0.45)',
        border: isExpanded ? 'none' : '2px solid rgba(254, 205, 211, 0.5)',
        width: '100%',
        aspectRatio: isExpanded ? 'auto' : '16 / 9',
        height: isExpanded ? '100vh' : 'auto',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      {/* IN-ROOM CINEMA BROWSER BAR */}
      <div
        style={{
          background: 'linear-gradient(180deg, rgba(20, 10, 16, 0.96) 0%, rgba(15, 6, 12, 0.92) 100%)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid rgba(254, 205, 211, 0.25)',
          padding: '8px 14px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          zIndex: 60,
          color: '#fff'
        }}
      >
        {/* Top Row: Quick Platform Switchers & Utility Controls */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
          {/* Quick Platform Switcher Pills */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.78rem', color: '#fda4af', fontWeight: 700, marginRight: '4px' }}>
              Watch:
            </span>

            <button
              type="button"
              onClick={handleSwitchToMovieBox}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '4px 10px',
                borderRadius: 'var(--radius-full)',
                fontSize: '0.78rem',
                fontWeight: 600,
                border: movieState.source === 'movieboxhd' ? '1.5px solid #f43f5e' : '1px solid rgba(255,255,255,0.2)',
                background: movieState.source === 'movieboxhd' ? '#e11d48' : 'rgba(255,255,255,0.08)',
                color: '#fff',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              <Globe size={13} color="#fff" />
              <span>MovieBoxHD</span>
            </button>

            <button
              type="button"
              onClick={() => handleSwitchToYouTube('0pdqf4P9MB8', 'La La Land - Romance Trailer 🍿')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '4px 10px',
                borderRadius: 'var(--radius-full)',
                fontSize: '0.78rem',
                fontWeight: 600,
                border: movieState.source === 'youtube' ? '1.5px solid #f43f5e' : '1px solid rgba(255,255,255,0.2)',
                background: movieState.source === 'youtube' ? '#e11d48' : 'rgba(255,255,255,0.08)',
                color: '#fff',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              <Tv size={13} color="#fff" />
              <span>YouTube</span>
            </button>

            <button
              type="button"
              onClick={handleSwitchToRamaiya}
              title="Quick-load Ramaiya Vastavaiya on MovieBox"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '4px 10px',
                borderRadius: 'var(--radius-full)',
                fontSize: '0.76rem',
                fontWeight: 600,
                border: '1px dashed #fb7185',
                background: 'rgba(244, 63, 94, 0.15)',
                color: '#ffe4e6',
                cursor: 'pointer'
              }}
            >
              <Sparkles size={12} color="#fb7185" />
              <span>Ramaiya Vastavaiya</span>
            </button>
          </div>

          {/* Right utility buttons: Sync badge, New Window, Expand */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                background: 'rgba(34, 197, 94, 0.2)',
                color: '#4ade80',
                padding: '3px 8px',
                borderRadius: 'var(--radius-full)',
                fontSize: '0.72rem',
                fontWeight: 600
              }}
            >
              <Heart size={10} fill="#4ade80" />
              <span>Synced 💕</span>
            </span>

            {movieState.source === 'movieboxhd' && (
              <>
                <button
                  type="button"
                  onClick={() => setIsPopupShieldOn((prev) => !prev)}
                  title={isPopupShieldOn ? 'Ad & Blank-Page Blocker is ACTIVE (Click to allow popups)' : 'Ad Blocker is OFF (Popups allowed)'}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    background: isPopupShieldOn ? 'rgba(34, 197, 94, 0.25)' : 'rgba(239, 68, 68, 0.25)',
                    color: isPopupShieldOn ? '#4ade80' : '#fca5a5',
                    border: isPopupShieldOn ? '1px solid #22c55e' : '1px solid #ef4444',
                    borderRadius: 'var(--radius-full)',
                    padding: '3px 9px',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  <ShieldCheck size={12} color={isPopupShieldOn ? '#4ade80' : '#fca5a5'} />
                  <span>{isPopupShieldOn ? 'Ad Shield: Active 🛡️' : 'Ad Shield: Off'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleTheaterMode}
                  title={isTheaterMode ? 'Cinema Theater Mode is ACTIVE (Hides side panels & ads, maximizes movie)' : 'Theater Mode is OFF (Click to maximize movie)'}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    background: isTheaterMode ? 'rgba(225, 29, 72, 0.35)' : 'rgba(255, 255, 255, 0.08)',
                    color: isTheaterMode ? '#fda4af' : '#ffe4e6',
                    border: isTheaterMode ? '1.5px solid #f43f5e' : '1px solid rgba(255,255,255,0.2)',
                    borderRadius: 'var(--radius-full)',
                    padding: '3px 9px',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  <Film size={12} color={isTheaterMode ? '#fb7185' : '#fff'} />
                  <span>{isTheaterMode ? 'Theater Mode: On 🎬' : 'Theater Off'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setUseProxy((prev) => !prev)}
                  title="Toggle proxy mode if website restricts embedding"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    background: useProxy ? 'rgba(244, 63, 94, 0.3)' : 'rgba(255, 255, 255, 0.1)',
                    color: useProxy ? '#fda4af' : '#ffe4e6',
                    border: useProxy ? '1px solid #f43f5e' : '1px solid rgba(255,255,255,0.2)',
                    borderRadius: 'var(--radius-full)',
                    padding: '3px 9px',
                    fontSize: '0.72rem',
                    cursor: 'pointer'
                  }}
                >
                  <Globe size={12} color={useProxy ? '#fb7185' : '#fff'} />
                  <span>{useProxy ? 'Proxy Active' : 'Proxy Mode'}</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setShowFloatingCams((prev) => !prev)}
              title={showFloatingCams ? 'Hide Floating Camera Windows' : 'Show Floating Camera Windows 📷'}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                background: showFloatingCams ? 'rgba(236, 72, 153, 0.28)' : 'rgba(255, 255, 255, 0.08)',
                color: showFloatingCams ? '#f472b6' : '#ffe4e6',
                border: showFloatingCams ? '1.5px solid #ec4899' : '1px solid rgba(255,255,255,0.2)',
                borderRadius: 'var(--radius-full)',
                padding: '3px 9px',
                fontSize: '0.72rem',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              <Video size={12} color={showFloatingCams ? '#f472b6' : '#fff'} />
              <span>{showFloatingCams ? 'Cameras: On 📷' : 'Show Cams'}</span>
            </button>

            <button
              type="button"
              onClick={handleOpenExternal}
              title="Open current link in new tab / popout window"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                background: 'rgba(255, 255, 255, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: 'var(--radius-full)',
                color: '#fff',
                padding: '3px 9px',
                fontSize: '0.72rem',
                cursor: 'pointer'
              }}
            >
              <ExternalLink size={12} />
              <span>Popout Tab</span>
            </button>

            <button
              type="button"
              onClick={handleToggleFullscreen}
              className="btn-romantic"
              style={{ padding: '4px 10px', fontSize: '0.76rem', borderRadius: 'var(--radius-full)' }}
              title={isExpanded ? 'Exit Fullscreen' : 'Expand Movie Fullscreen ⛶'}
            >
              {isExpanded ? (
                <>
                  <Minimize2 size={13} />
                  <span>Exit Fullscreen</span>
                </>
              ) : (
                <>
                  <Maximize2 size={13} />
                  <span>Expand ⛶</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Bottom Row: Address / URL Bar Form */}
        <form
          onSubmit={handleLoadUrl}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: 'rgba(0, 0, 0, 0.55)',
            border: '1.5px solid rgba(254, 205, 211, 0.35)',
            borderRadius: 'var(--radius-full)',
            padding: '2px 6px'
          }}
        >
          <Compass size={16} color="#fb7185" style={{ marginLeft: '6px', flexShrink: 0 }} />

          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="Paste YouTube, MovieBox, or any movie streaming URL..."
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: '#fff',
              fontSize: '0.84rem',
              padding: '6px 8px'
            }}
          />

          <button
            type="button"
            onClick={handleReload}
            title="Reload Frame"
            style={{
              background: 'none',
              border: 'none',
              color: '#fda4af',
              cursor: 'pointer',
              padding: '4px 6px',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            <RotateCcw size={14} />
          </button>

          <button
            type="submit"
            className="btn-romantic"
            style={{
              padding: '4px 14px',
              fontSize: '0.8rem',
              borderRadius: 'var(--radius-full)',
              flexShrink: 0
            }}
          >
            <span>Open & Watch 🍿</span>
          </button>
        </form>
      </div>

      {/* MAIN SCREEN AREA */}
      <div style={{ flex: 1, position: 'relative', width: '100%', height: '100%', minHeight: '380px' }}>
        {/* EMBEDDED IFRAME VIEWER (Plays MovieBoxHD or YouTube directly) */}
        <iframe
          ref={iframeRef}
          key={`${activeUrl}-${reloadKey}-${useProxy}`}
          src={getRenderSrc()}
          title="CoupleFlix Cinema Player"
          style={{
            width: '100%',
            height: '100%',
            border: 'none',
            background: '#0d070b',
            display: 'block',
            pointerEvents: isDraggingCam ? 'none' : 'auto'
          }}
          allow="fullscreen *; autoplay *; encrypted-media *; picture-in-picture *; clipboard-write *; accelerometer *; gyroscope *"
          allowFullScreen={true}
          sandbox="allow-forms allow-modals allow-orientation-lock allow-pointer-lock allow-presentation allow-same-origin allow-scripts"
        />
      </div>

      {/* FLOATING DRAGGABLE CAMERA FEEDS (Visible across standard & fullscreen mode) */}
      {showFloatingCams && (
        <>
          {/* USER 1 / ME FLOATING WINDOW */}
          <div
            onPointerDown={(e) => handleCamPointerDown(e, 'cam1')}
            className="floating-cam-window"
            style={{
              left: `${cam1Pos.x}px`,
              top: `${cam1Pos.y}px`,
              width: '185px',
              height: '120px',
              zIndex: 10000
            }}
          >
            {isCameraOn ? (
              <video
                ref={floatingLocalVideoRef}
                autoPlay
                playsInline
                muted
                style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }}
              />
            ) : (
              <div style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#2b141e',
                color: '#fff'
              }}>
                <span style={{ fontSize: '1.6rem' }}>{currentUser.avatar}</span>
                <span style={{ fontSize: '0.68rem', color: '#fda4af' }}>Cam Off</span>
              </div>
            )}

            {/* Quick floating controls badge */}
            <div style={{
              position: 'absolute',
              bottom: '4px',
              left: '6px',
              right: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: 'rgba(0,0,0,0.7)',
              padding: '3px 8px',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.68rem',
              color: '#fff',
              border: '1px solid rgba(254, 205, 211, 0.3)'
            }}>
              <span style={{ fontWeight: 600 }}>You 💕</span>
              <div style={{ display: 'flex', gap: '6px' }}>
                <span onClick={(e) => { e.stopPropagation(); onToggleCamera(); }} style={{ cursor: 'pointer' }} title={isCameraOn ? 'Turn Camera Off' : 'Turn Camera On'}>
                  {isCameraOn ? <Video size={12} color="#4ade80" /> : <VideoOff size={12} color="#f43f5e" />}
                </span>
                <span onClick={(e) => { e.stopPropagation(); onToggleMic(); }} style={{ cursor: 'pointer' }} title={isMicOn ? 'Mute Mic' : 'Unmute Mic'}>
                  {isMicOn ? <Mic size={12} color="#4ade80" /> : <MicOff size={12} color="#f43f5e" />}
                </span>
              </div>
            </div>
          </div>

          {/* USER 2 / PARTNER FLOATING WINDOW */}
          <div
            onPointerDown={(e) => handleCamPointerDown(e, 'cam2')}
            className="floating-cam-window"
            style={{
              left: `${cam2Pos.x}px`,
              top: `${cam2Pos.y}px`,
              width: '185px',
              height: '120px',
              zIndex: 10000
            }}
          >
            {partnerUser ? (
              partnerUser.isCameraOn && remoteStream ? (
                <video
                  ref={floatingRemoteVideoRef}
                  autoPlay
                  playsInline
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <div style={{
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: '#2b141e',
                  color: '#fff'
                }}>
                  <span style={{ fontSize: '1.6rem' }}>{partnerUser.avatar}</span>
                  <span style={{ fontSize: '0.68rem', color: '#fda4af' }}>{partnerUser.name} (Cam Off)</span>
                </div>
              )
            ) : (
              <div style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#2b141e',
                color: '#fff'
              }}>
                <Heart size={20} color="#f43f5e" className="animate-heart-float" />
                <span style={{ fontSize: '0.68rem', color: '#fda4af' }}>Waiting for partner... 💕</span>
              </div>
            )}

            <div style={{
              position: 'absolute',
              bottom: '4px',
              left: '6px',
              right: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: 'rgba(0,0,0,0.7)',
              padding: '3px 8px',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.68rem',
              color: '#fff',
              border: '1px solid rgba(254, 205, 211, 0.3)'
            }}>
              <span style={{ fontWeight: 600 }}>{partnerUser ? `${partnerUser.name} 💖` : 'Partner'}</span>
              {partnerUser && !partnerUser.isMicOn && (
                <span title="Partner is muted" style={{ display: 'inline-flex', alignItems: 'center' }}>
                  <MicOff size={12} color="#f43f5e" />
                </span>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
