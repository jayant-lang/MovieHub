import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { socketService } from './services/socket';
import { webrtcService } from './services/webrtc';
import { romanticFilterEngine } from './services/romanticFilter';
import {
  Participant,
  Room,
  CustomizationItem,
  MovieState,
  AudioMode,
  RoomTheme
} from './types';
import { LandingPage } from './components/LandingPage';
import { TopBar } from './components/TopBar';
import { VirtualRoom } from './components/VirtualRoom';
import { CustomizationToolbar } from './components/CustomizationToolbar';
import { VideoCall } from './components/VideoCall';
import { MoviePlayer } from './components/MoviePlayer';
import { MovieSelectorModal } from './components/MovieSelectorModal';
import { AudioMixerModal } from './components/AudioMixerModal';
import { SettingsModal } from './components/SettingsModal';
import { ShareModal } from './components/ShareModal';
import { CoupleGallery, GalleryPhoto } from './components/CoupleGallery';

export const App: React.FC = () => {
  // Session State
  const [userId] = useState<string>(() => {
    const saved = localStorage.getItem('coupleflix_uid');
    if (saved) return saved;
    const newUid = `user-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    localStorage.setItem('coupleflix_uid', newUid);
    return newUid;
  });

  const [savedName, setSavedName] = useState<string>(
    () => localStorage.getItem('coupleflix_name') || ''
  );
  const [savedAvatar, setSavedAvatar] = useState<string>(
    () => localStorage.getItem('coupleflix_avatar') || '🌸'
  );

  // URL Query param ?room=123456
  const [urlRoomCode, setUrlRoomCode] = useState<string>('');

  // Room State
  const [room, setRoom] = useState<Room | null>(null);
  const [currentUser, setCurrentUser] = useState<Participant | null>(null);
  const [partnerUser, setPartnerUser] = useState<Participant | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  // Media / WebRTC State
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isFilterOn, setIsFilterOn] = useState(false);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const hiddenVideoRef = useRef<HTMLVideoElement | null>(null);
  const filteredCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Audio Mixer State
  const [audioMode, setAudioMode] = useState<AudioMode>('both');
  const [voiceVolume, setVoiceVolume] = useState<number>(1.0);
  const [movieVolume, setMovieVolume] = useState<number>(0.85);
  const [echoCancellation, setEchoCancellation] = useState<boolean>(true);
  const [noiseSuppression, setNoiseSuppression] = useState<boolean>(true);

  // Customization & Canvas State
  const [isCustomizing, setIsCustomizing] = useState<boolean>(false);
  const [editingMode, setEditingMode] = useState<'individual' | 'shared'>('shared');
  const [items, setItems] = useState<CustomizationItem[]>([]);
  const [selectedItem, setSelectedItem] = useState<CustomizationItem | null>(null);
  const [undoStack, setUndoStack] = useState<CustomizationItem[][]>([]);
  const [redoStack, setRedoStack] = useState<CustomizationItem[][]>([]);
  const [isSnapToGrid, setIsSnapToGrid] = useState<boolean>(false);
  const [activeStatusAction, setActiveStatusAction] = useState<string | null>(null);

  // Movie Player State
  const [movieState, setMovieState] = useState<MovieState>({
    source: 'youtube',
    videoId: '0pdqf4P9MB8',
    title: 'La La Land - Dreamy Romance Trailer 🍿',
    playbackState: 'paused',
    currentTime: 0,
    playbackRate: 1.0,
    lastUpdated: Date.now(),
    updatedBy: 'Host'
  });
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  // Modals
  const [isMovieSelectorOpen, setIsMovieSelectorOpen] = useState(false);
  const [isAudioMixerOpen, setIsAudioMixerOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isScrapbookOpen, setIsScrapbookOpen] = useState(false);

  // Toast notifications
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handlePinGalleryPhoto = (photo: GalleryPhoto, asSticker: boolean) => {
    if (!room) return;
    const targetSide = currentUser?.role === 'host' ? 'user1' : 'user2';
    const owner = targetSide;

    if (asSticker) {
      const newItem: CustomizationItem = {
        id: `sticker-couple-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        type: 'sticker',
        source: photo.stickerUrl,
        text: photo.title,
        x: editingMode === 'shared' ? 45 : targetSide === 'user1' ? 18 : 70,
        y: 30,
        width: 150,
        height: 180,
        rotation: (Math.random() - 0.5) * 12,
        zIndex: 12,
        owner,
        targetSide: editingMode === 'shared' ? 'shared' : targetSide
      };
      handleAddItem(newItem);
    } else {
      const newItem: CustomizationItem = {
        id: `photo-couple-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        type: 'photo',
        source: photo.url,
        frameStyle: 'polaroid',
        x: editingMode === 'shared' ? 45 : targetSide === 'user1' ? 20 : 68,
        y: 35,
        width: 145,
        height: 175,
        rotation: (Math.random() - 0.5) * 14,
        zIndex: 10,
        owner,
        targetSide: editingMode === 'shared' ? 'shared' : targetSide
      };
      handleAddItem(newItem);
    }
  };

  // Check URL on load
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const r = params.get('room');
    if (r) {
      setUrlRoomCode(r.replace(/\D/g, '').slice(0, 6));
    }
  }, []);

  // Socket Connection & Listeners
  useEffect(() => {
    const socket = socketService.socket;

    const handleConnect = () => {
      setIsConnected(true);
    };

    const handleDisconnect = () => {
      setIsConnected(false);
    };

    const handleRoomState = (newRoom: Room) => {
      setRoom(newRoom);
      setItems(newRoom.items || []);
      setEditingMode(newRoom.editingMode);
      setMovieState(newRoom.movie);

      // Determine Partner
      if (currentUser) {
        const isUser1 = newRoom.participants.user1?.socketId === socket.id;
        const partner = isUser1 ? newRoom.participants.user2 : newRoom.participants.user1;
        setPartnerUser(partner);
      }
    };

    const handlePartnerJoined = (data: { participant: Participant; room: Room }) => {
      setPartnerUser(data.participant);
      setRoom(data.room);
      showToast(`${data.participant.name} joined your room ❤️`);
      confetti({
        particleCount: 70,
        spread: 80,
        origin: { y: 0.5 },
        colors: ['#f43f5e', '#fb7185', '#fda4af']
      });

      // Initiate WebRTC offer if we are host
      if (currentUser?.role === 'host' && room) {
        setTimeout(() => {
          webrtcService.createOffer(room.code).catch(console.error);
        }, 500);
      }
    };

    const handlePartnerLeft = (data: { participant: Participant; room: Room }) => {
      setPartnerUser(null);
      setRoom(data.room);
      showToast(`${data.participant.name} left the room 💔`);
    };

    const handlePartnerUpdated = (data: { participant: Participant; room: Room }) => {
      setPartnerUser(data.participant);
      setRoom(data.room);
    };

    const handleModeUpdated = (data: { editingMode: 'individual' | 'shared' }) => {
      setEditingMode(data.editingMode);
    };

    const handleThemeUpdated = (data: { theme: string }) => {
      if (room) {
        setRoom({ ...room, roomTheme: data.theme });
      }
    };

    const handleActionStatus = (data: { action: string }) => {
      setActiveStatusAction(data.action);
      setTimeout(() => setActiveStatusAction(null), 3000);
    };

    const handleCustomizationItemAdded = (item: CustomizationItem) => {
      setItems((prev) => [...prev, item]);
    };

    const handleCustomizationItemUpdated = (data: { itemId: string; updates: Partial<CustomizationItem> }) => {
      setItems((prev) =>
        prev.map((i) => (i.id === data.itemId ? { ...i, ...data.updates } : i))
      );
    };

    const handleCustomizationItemDeleted = (data: { itemId: string }) => {
      setItems((prev) => prev.filter((i) => i.id !== data.itemId));
    };

    const handleCustomizationItemsSynced = (newItems: CustomizationItem[]) => {
      setItems(newItems);
    };

    const handleMovieState = (newMovie: MovieState) => {
      setMovieState(newMovie);
      showToast(`Now playing: ${newMovie.title} 🍿`);
    };

    const handleMoviePlaybackUpdated = (updated: MovieState) => {
      setMovieState(updated);
    };

    const handleMovieSeeked = (data: { currentTime: number }) => {
      setMovieState((prev) => ({
        ...prev,
        currentTime: data.currentTime,
        lastUpdated: Date.now()
      }));
    };

    // WebRTC Signaling
    const handleWebrtcReady = () => {
      if (currentUser?.role === 'host' && room) {
        webrtcService.createOffer(room.code).catch(console.error);
      }
    };

    const handleWebrtcOffer = (data: { offer: any }) => {
      if (room) {
        webrtcService.handleOffer(room.code, data.offer).catch(console.error);
      }
    };

    const handleWebrtcAnswer = (data: { answer: any }) => {
      webrtcService.handleAnswer(data.answer).catch(console.error);
    };

    const handleWebrtcCandidate = (data: { candidate: any }) => {
      webrtcService.handleCandidate(data.candidate).catch(console.error);
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('room:state', handleRoomState);
    socket.on('room:partner-joined', handlePartnerJoined);
    socket.on('room:partner-left', handlePartnerLeft);
    socket.on('room:partner-updated', handlePartnerUpdated);
    socket.on('room:mode-updated', handleModeUpdated);
    socket.on('room:theme-updated', handleThemeUpdated);
    socket.on('room:action-status', handleActionStatus);
    socket.on('customization:item-added', handleCustomizationItemAdded);
    socket.on('customization:item-updated', handleCustomizationItemUpdated);
    socket.on('customization:item-deleted', handleCustomizationItemDeleted);
    socket.on('customization:items-synced', handleCustomizationItemsSynced);
    socket.on('movie:state', handleMovieState);
    socket.on('movie:playback-updated', handleMoviePlaybackUpdated);
    socket.on('movie:seeked', handleMovieSeeked);

    socket.on('webrtc:ready', handleWebrtcReady);
    socket.on('webrtc:offer', handleWebrtcOffer);
    socket.on('webrtc:answer', handleWebrtcAnswer);
    socket.on('webrtc:candidate', handleWebrtcCandidate);

    if (socket.connected) {
      setIsConnected(true);
    }

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('room:state', handleRoomState);
      socket.off('room:partner-joined', handlePartnerJoined);
      socket.off('room:partner-left', handlePartnerLeft);
      socket.off('room:partner-updated', handlePartnerUpdated);
      socket.off('room:mode-updated', handleModeUpdated);
      socket.off('room:theme-updated', handleThemeUpdated);
      socket.off('room:action-status', handleActionStatus);
      socket.off('customization:item-added', handleCustomizationItemAdded);
      socket.off('customization:item-updated', handleCustomizationItemUpdated);
      socket.off('customization:item-deleted', handleCustomizationItemDeleted);
      socket.off('customization:items-synced', handleCustomizationItemsSynced);
      socket.off('movie:state', handleMovieState);
      socket.off('movie:playback-updated', handleMoviePlaybackUpdated);
      socket.off('movie:seeked', handleMovieSeeked);
      socket.off('webrtc:ready', handleWebrtcReady);
      socket.off('webrtc:offer', handleWebrtcOffer);
      socket.off('webrtc:answer', handleWebrtcAnswer);
      socket.off('webrtc:candidate', handleWebrtcCandidate);
    };
  }, [currentUser, room]);

  // WebRTC Stream setup
  useEffect(() => {
    webrtcService.setOnRemoteStream((stream) => {
      setRemoteStream(stream);
    });

    return () => {
      webrtcService.close();
    };
  }, []);

  const initLocalMedia = async () => {
    try {
      const stream = await webrtcService.startLocalStream(isCameraOn, isMicOn);
      if (stream) {
        setLocalStream(stream);
        // Create hidden video element to feed romantic filter engine
        if (!hiddenVideoRef.current) {
          const video = document.createElement('video');
          video.autoplay = true;
          video.playsInline = true;
          video.muted = true;
          video.srcObject = stream;
          hiddenVideoRef.current = video;
        }
      }
    } catch (err) {
      console.warn('Local media stream failed to start:', err);
    }
  };

  // Couple Filter Toggle
  useEffect(() => {
    if (isFilterOn && hiddenVideoRef.current) {
      try {
        const filteredStream = romanticFilterEngine.start(hiddenVideoRef.current);
        const canvas = romanticFilterEngine.getCanvas();
        if (filteredCanvasRef.current) {
          const ctx = filteredCanvasRef.current.getContext('2d');
          const loop = () => {
            if (filteredCanvasRef.current && canvas) {
              ctx?.drawImage(canvas, 0, 0, filteredCanvasRef.current.width, filteredCanvasRef.current.height);
            }
            if (isFilterOn) requestAnimationFrame(loop);
          };
          loop();
        }
        webrtcService.setFilteredStream(filteredStream);
      } catch (e) {
        console.warn('Filter start error:', e);
      }
    } else {
      romanticFilterEngine.stop();
      webrtcService.restoreOriginalStream();
    }
  }, [isFilterOn]);

  // Handlers for Landing Page
  const handleCreateRoom = async (name: string, avatar: string) => {
    localStorage.setItem('coupleflix_name', name);
    localStorage.setItem('coupleflix_avatar', avatar);
    setSavedName(name);
    setSavedAvatar(avatar);

    const res = await socketService.createRoom({ userId, name, avatar });
    if (res.success && res.room && res.user) {
      setRoom(res.room);
      setCurrentUser(res.user);
      setItems(res.room.items || []);
      setMovieState(res.room.movie);
      await initLocalMedia();
      setIsShareOpen(true);
    } else {
      throw new Error(res.error || 'Failed to create room');
    }
  };

  const handleJoinRoom = async (code: string, name: string, avatar: string): Promise<string | null> => {
    localStorage.setItem('coupleflix_name', name);
    localStorage.setItem('coupleflix_avatar', avatar);
    setSavedName(name);
    setSavedAvatar(avatar);

    const res = await socketService.joinRoom({ roomCode: code, userId, name, avatar });
    if (res.success && res.room && res.user) {
      setRoom(res.room);
      setCurrentUser(res.user);
      setItems(res.room.items || []);
      setMovieState(res.room.movie);

      const isUser1 = res.room.participants.user1?.socketId === socketService.socket.id;
      const partner = isUser1 ? res.room.participants.user2 : res.room.participants.user1;
      setPartnerUser(partner);

      await initLocalMedia();

      // Notify partner that we are ready for WebRTC
      socketService.sendWebrtcReady(code);
      return null;
    } else {
      return res.error || 'Could not join room';
    }
  };

  // Media toggles
  const handleToggleCamera = () => {
    const next = !isCameraOn;
    setIsCameraOn(next);
    webrtcService.toggleVideo(next);
    if (room) {
      socketService.updateParticipant(room.code, { isCameraOn: next });
    }
  };

  const handleToggleMic = () => {
    const next = !isMicOn;
    setIsMicOn(next);
    webrtcService.toggleAudio(next);
    if (room) {
      socketService.updateParticipant(room.code, { isMicOn: next });
    }
  };

  const handleToggleFilter = () => {
    const next = !isFilterOn;
    setIsFilterOn(next);
    if (room) {
      socketService.updateParticipant(room.code, { isFilterOn: next });
    }
    showToast(next ? '✨ Couple Filter Activated 💕' : 'Couple Filter Turned Off');
  };

  const handleLeaveRoom = () => {
    webrtcService.close();
    setRoom(null);
    setCurrentUser(null);
    setPartnerUser(null);
    setItems([]);
    window.location.search = '';
  };

  // Customization methods
  const pushUndoState = () => {
    setUndoStack((prev) => [...prev.slice(-20), items]);
    setRedoStack([]);
  };

  const handleAddItem = (item: CustomizationItem) => {
    pushUndoState();
    setItems((prev) => [...prev, item]);
    if (room) {
      socketService.addItem(room.code, item);
    }
  };

  const handleUpdateItem = (itemId: string, updates: Partial<CustomizationItem>) => {
    setItems((prev) =>
      prev.map((i) => (i.id === itemId ? { ...i, ...updates } : i))
    );
    if (room) {
      socketService.updateItem(room.code, itemId, updates);
    }
  };

  const handleDeleteItem = (itemId: string) => {
    pushUndoState();
    setItems((prev) => prev.filter((i) => i.id !== itemId));
    if (selectedItem?.id === itemId) {
      setSelectedItem(null);
    }
    if (room) {
      socketService.deleteItem(room.code, itemId);
    }
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setRedoStack((prev) => [...prev, items]);
    setUndoStack((prev) => prev.slice(0, -1));
    setItems(previous);
    if (room) {
      socketService.syncItems(room.code, previous);
    }
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack((prev) => [...prev, items]);
    setRedoStack((prev) => prev.slice(0, -1));
    setItems(next);
    if (room) {
      socketService.syncItems(room.code, next);
    }
  };

  // Movie synchronization methods
  const handleUpdatePlayback = (playbackState: 'playing' | 'paused' | 'buffering', currentTime: number) => {
    setMovieState((prev) => ({
      ...prev,
      playbackState,
      currentTime,
      lastUpdated: Date.now()
    }));
    if (room) {
      socketService.updatePlayback(room.code, { playbackState, currentTime });
    }
  };

  const handleSeek = (currentTime: number) => {
    setMovieState((prev) => ({
      ...prev,
      currentTime,
      lastUpdated: Date.now()
    }));
    if (room) {
      socketService.seekMovie(room.code, currentTime);
    }
  };

  const handleSelectMovie = (source: 'youtube' | 'movieboxhd' | 'demo', videoId: string, title: string) => {
    const updated: MovieState = {
      source,
      videoId,
      title,
      playbackState: 'paused',
      currentTime: 0,
      playbackRate: 1.0,
      lastUpdated: Date.now(),
      updatedBy: currentUser?.name || 'Partner'
    };
    setMovieState(updated);
    if (room) {
      socketService.changeMovieSource(room.code, { source, videoId, title });
    }
  };

  // Compute effective movie volume based on Audio Mode
  const effectiveMovieVolume = audioMode === 'voice' ? 0 : movieVolume;

  return (
    <div style={{ minHeight: '100vh', position: 'relative' }}>
      {/* Floating Animated Hearts Background */}
      <div className="floating-hearts-bg">
        {Array.from({ length: 15 }).map((_, idx) => (
          <span
            key={idx}
            className="floating-heart-particle"
            style={{
              left: `${(idx * 7.1) % 96}%`,
              animationDuration: `${12 + (idx % 7) * 3}s`,
              animationDelay: `${(idx * 1.3) % 8}s`,
              fontSize: `${14 + (idx % 4) * 8}px`
            }}
          >
            {idx % 3 === 0 ? '❤️' : idx % 3 === 1 ? '💕' : '💖'}
          </span>
        ))}
      </div>

      {/* Romantic Toast Notification */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          top: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 999999,
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(12px)',
          border: '1.5px solid #fb7185',
          borderRadius: 'var(--radius-full)',
          padding: '8px 20px',
          color: '#881337',
          fontWeight: 700,
          fontSize: '0.9rem',
          boxShadow: 'var(--shadow-md)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Screen 1: Landing Page (If not currently inside a room) */}
      {!room || !currentUser ? (
        <LandingPage
          onCreateRoom={handleCreateRoom}
          onJoinRoom={handleJoinRoom}
          initialRoomCode={urlRoomCode}
          defaultName={savedName}
          defaultAvatar={savedAvatar}
        />
      ) : (
        /* Screen 2: Inside Virtual Couple Room */
        <div style={{ position: 'relative', zIndex: 10, paddingBottom: '40px' }}>
          {/* Top Bar (Hidden in Fullscreen/Expanded mode to prevent overlapping) */}
          {!isExpanded && (
            <TopBar
              roomCode={room.code}
              currentUser={currentUser}
              partnerUser={partnerUser}
              isConnected={isConnected}
              isCameraOn={isCameraOn}
              isMicOn={isMicOn}
              isFilterOn={isFilterOn}
              audioMode={audioMode}
              isCustomizing={isCustomizing}
              onOpenScrapbook={() => setIsScrapbookOpen(true)}
              onToggleCamera={handleToggleCamera}
              onToggleMic={handleToggleMic}
              onToggleFilter={handleToggleFilter}
              onOpenAudioMixer={() => setIsAudioMixerOpen(true)}
              onOpenMovieSelector={() => setIsMovieSelectorOpen(true)}
              onToggleCustomize={() => setIsCustomizing((prev) => !prev)}
              onOpenSettings={() => setIsSettingsOpen(true)}
              onOpenShare={() => setIsShareOpen(true)}
              onLeaveRoom={handleLeaveRoom}
            />
          )}

          {/* Optional Room Customization Toolbar */}
          {!isExpanded && isCustomizing && (
            <CustomizationToolbar
              roomCode={room.code}
              userRole={currentUser.role}
              editingMode={editingMode}
              onToggleMode={(mode) => {
                setEditingMode(mode);
                socketService.updateMode(room.code, mode);
              }}
              onAddItem={handleAddItem}
              onUndo={handleUndo}
              onRedo={handleRedo}
              canUndo={undoStack.length > 0}
              canRedo={redoStack.length > 0}
              selectedItem={selectedItem}
              onDeleteItem={handleDeleteItem}
              onUpdateSelectedItem={(updates) => {
                if (selectedItem) {
                  handleUpdateItem(selectedItem.id, updates);
                  setSelectedItem({ ...selectedItem, ...updates });
                }
              }}
              isSnapToGrid={isSnapToGrid}
              onToggleSnap={() => setIsSnapToGrid((prev) => !prev)}
              activeStatusAction={activeStatusAction}
            />
          )}

          {/* Virtual Customized Room Canvas (with Movie Player inside) */}
          <div style={{ padding: '0 16px', maxWidth: '1440px', margin: '0 auto' }}>
            <VirtualRoom
              roomCode={room.code}
              theme={room.roomTheme}
              items={items}
              currentUser={currentUser}
              partnerUser={partnerUser}
              editingMode={editingMode}
              selectedItem={selectedItem}
              onSelectItem={setSelectedItem}
              onUpdateItem={handleUpdateItem}
              onDeleteItem={handleDeleteItem}
              isSnapToGrid={isSnapToGrid}
              onBroadcastAction={(act) => socketService.broadcastActionStatus(room.code, act)}
            >
              {/* Center Movie Player */}
              <MoviePlayer
                movieState={movieState}
                onUpdatePlayback={handleUpdatePlayback}
                onSeek={handleSeek}
                onOpenSourceModal={() => setIsMovieSelectorOpen(true)}
                onSelectMovie={handleSelectMovie}
                isExpanded={isExpanded}
                onToggleExpand={() => setIsExpanded((prev) => !prev)}
                currentUser={currentUser}
                partnerUser={partnerUser}
                localStream={localStream}
                remoteStream={remoteStream}
                isCameraOn={isCameraOn}
                isMicOn={isMicOn}
                isFilterOn={isFilterOn}
                filteredCanvasRef={filteredCanvasRef}
                onToggleCamera={handleToggleCamera}
                onToggleMic={handleToggleMic}
                effectiveVolume={effectiveMovieVolume}
              />
            </VirtualRoom>
          </div>

          {/* Couple Video Call Panel (Shown below room when movie is not full-screen) */}
          {!isExpanded && (
            <div style={{ maxWidth: '1440px', margin: '20px auto 0 auto' }}>
              <VideoCall
                currentUser={currentUser}
                partnerUser={partnerUser}
                localStream={localStream}
                remoteStream={remoteStream}
                isCameraOn={isCameraOn}
                isMicOn={isMicOn}
                isFilterOn={isFilterOn}
                onToggleCamera={handleToggleCamera}
                onToggleMic={handleToggleMic}
                onToggleFilter={handleToggleFilter}
                filteredCanvasRef={filteredCanvasRef}
              />
            </div>
          )}

          {/* Modals */}
          <MovieSelectorModal
            isOpen={isMovieSelectorOpen}
            onClose={() => setIsMovieSelectorOpen(false)}
            onSelectMovie={handleSelectMovie}
            currentSource={movieState.source}
          />

          <AudioMixerModal
            isOpen={isAudioMixerOpen}
            onClose={() => setIsAudioMixerOpen(false)}
            audioMode={audioMode}
            onSelectAudioMode={(m) => {
              setAudioMode(m);
              socketService.updateParticipant(room.code, { audioMode: m });
            }}
            voiceVolume={voiceVolume}
            onVoiceVolumeChange={setVoiceVolume}
            movieVolume={movieVolume}
            onMovieVolumeChange={setMovieVolume}
            echoCancellation={echoCancellation}
            onToggleEchoCancellation={() => setEchoCancellation((prev) => !prev)}
            noiseSuppression={noiseSuppression}
            onToggleNoiseSuppression={() => setNoiseSuppression((prev) => !prev)}
          />

          <SettingsModal
            isOpen={isSettingsOpen}
            onClose={() => setIsSettingsOpen(false)}
            currentUser={currentUser}
            onUpdateProfile={(name, avatar) => {
              setCurrentUser({ ...currentUser, name, avatar });
              socketService.updateParticipant(room.code, { name, avatar });
            }}
            currentTheme={room.roomTheme}
            onSelectTheme={(th) => {
              setRoom({ ...room, roomTheme: th });
              socketService.updateTheme(room.code, th);
            }}
            isCameraOn={isCameraOn}
            isMicOn={isMicOn}
            isFilterOn={isFilterOn}
            onToggleCamera={handleToggleCamera}
            onToggleMic={handleToggleMic}
            onToggleFilter={handleToggleFilter}
            onLeaveRoom={handleLeaveRoom}
          />

          <ShareModal
            isOpen={isShareOpen}
            onClose={() => setIsShareOpen(false)}
            roomCode={room.code}
          />

          {/* Our Memories Scrapbook Modal */}
          {isScrapbookOpen && (
            <div
              style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(20, 10, 16, 0.88)',
                backdropFilter: 'blur(16px)',
                zIndex: 9999,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '20px',
                overflowY: 'auto'
              }}
              onClick={() => setIsScrapbookOpen(false)}
            >
              <div
                className="glass-panel"
                style={{
                  maxWidth: '1100px',
                  width: '100%',
                  maxHeight: '90vh',
                  overflowY: 'auto',
                  background: '#ffffff',
                  borderRadius: '20px',
                  padding: '24px 28px',
                  position: 'relative',
                  boxShadow: '0 25px 65px rgba(0,0,0,0.5)'
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <CoupleGallery
                  isInsideRoom={true}
                  onPinPhoto={(photo, asSticker) => {
                    handlePinGalleryPhoto(photo, asSticker);
                    setIsScrapbookOpen(false);
                    showToast(`Pinned "${photo.title}" to room wall 💕`);
                  }}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default App;
