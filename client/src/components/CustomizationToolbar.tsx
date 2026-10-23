import React, { useState, useRef } from 'react';
import {
  Image,
  Smile,
  Heart,
  Type,
  Sparkles,
  Undo2,
  Redo2,
  Trash2,
  Layers,
  Upload,
  Link,
  Plus,
  Grid,
  Check,
  X
} from 'lucide-react';
import { CustomizationItem, FrameStyle } from '../types';

interface CustomizationToolbarProps {
  roomCode: string;
  userRole: 'host' | 'guest';
  editingMode: 'individual' | 'shared';
  onToggleMode: (mode: 'individual' | 'shared') => void;
  onAddItem: (item: CustomizationItem) => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  selectedItem: CustomizationItem | null;
  onDeleteItem: (id: string) => void;
  onUpdateSelectedItem: (updates: Partial<CustomizationItem>) => void;
  isSnapToGrid: boolean;
  onToggleSnap: () => void;
  activeStatusAction: string | null;
}

const STICKERS = [
  '🧸', '💌', '🌹', '🥂', '🍿', '🐱', '✨', '🍓', '🕯️', '🛋️',
  '🎈', '🎀', '🎁', '🍫', '💐', '🌙', '⭐', '☕', '🧁', '🎶'
];

const HEARTS = ['💖', '💕', '💓', '💗', '❤️', '💘', '💞', '💝', '💟'];

const FRAME_OPTIONS: Array<{ id: FrameStyle; label: string }> = [
  { id: 'polaroid', label: '📸 Polaroid' },
  { id: 'gold', label: '✨ Gold Frame' },
  { id: 'neon', label: '💖 Neon Glow' },
  { id: 'vintage', label: '📜 Vintage' },
  { id: 'glow', label: '🌟 Soft Glow' },
  { id: 'none', label: '🚫 No Frame' }
];

interface CoupleStickerDef {
  id: string;
  name: string;
  url: string;
  category: 'couple' | 'partner' | 'boyfriend';
  defaultWidth: number;
  defaultHeight: number;
}

const COUPLE_STICKERS: CoupleStickerDef[] = [
  { id: 'sticker-01-gf-kiss', name: 'Blowing Kisses 💋', url: '/stickers/couple/sticker_01_gf_kiss.png', category: 'partner', defaultWidth: 140, defaultHeight: 185 },
  { id: 'sticker-02-gf-ribbon', name: 'Dreamy Princess 🎀', url: '/stickers/couple/sticker_02_gf_ribbon.png', category: 'partner', defaultWidth: 140, defaultHeight: 180 },
  { id: 'sticker-03-couple-date', name: 'Love in Bloom 💕', url: '/stickers/couple/sticker_03_couple_date.png', category: 'couple', defaultWidth: 160, defaultHeight: 195 },
  { id: 'sticker-04-bf-glasses', name: 'Handsome Boyfriend 👓', url: '/stickers/couple/sticker_04_bf_glasses.png', category: 'boyfriend', defaultWidth: 155, defaultHeight: 180 },
  { id: 'sticker-05-gf-royal-blue', name: 'Desi Queen 👑✨', url: '/stickers/couple/sticker_05_gf_royal_blue.png', category: 'partner', defaultWidth: 135, defaultHeight: 195 },
  { id: 'sticker-06-gf-floral-smile', name: 'Flower Beauty 💐', url: '/stickers/couple/sticker_06_gf_floral_smile.png', category: 'partner', defaultWidth: 135, defaultHeight: 190 },
  { id: 'sticker-07-gf-childhood', name: 'Little Sweetheart 🎀', url: '/stickers/couple/sticker_07_gf_childhood.png', category: 'partner', defaultWidth: 145, defaultHeight: 180 },
  { id: 'sticker-08-gf-pink-angel', name: 'Lovely Angel in Pink 🌸', url: '/stickers/couple/sticker_08_gf_pink_angel.png', category: 'partner', defaultWidth: 140, defaultHeight: 185 },
  { id: 'sticker-09-gf-cheeks-pose', name: 'Cutest Smile in Bloom 💖', url: '/stickers/couple/sticker_09_gf_cheeks_pose.png', category: 'partner', defaultWidth: 140, defaultHeight: 185 },
  { id: 'sticker-10-gf-gingham', name: 'Pretty in Pink 🍓', url: '/stickers/couple/sticker_10_gf_gingham.png', category: 'partner', defaultWidth: 145, defaultHeight: 190 }
];

interface CouplePhotoDef {
  id: string;
  title: string;
  caption: string;
  url: string;
  category: 'couple' | 'girlfriend' | 'boyfriend' | 'memories';
}

const COUPLE_PHOTOS: CouplePhotoDef[] = [
  { id: 'p1', title: 'Blowing Kisses', caption: 'A sweet kiss sent straight to my heart across the screen 💋', url: '/photos/couple/photo_01_gf_kiss.jpg', category: 'girlfriend' },
  { id: 'p2', title: 'Dreamy Princess', caption: 'Lost in daydreams, looking effortlessly elegant in soft ribbons 🎀', url: '/photos/couple/photo_02_gf_ribbon.jpg', category: 'girlfriend' },
  { id: 'p3', title: 'Cherry Blossom Date', caption: 'Dinner together under blooming pink cherry blossoms 💕', url: '/photos/couple/photo_03_couple_date.jpg', category: 'couple' },
  { id: 'p4', title: 'Handsome in Glasses', caption: 'Lost in deep thoughts with golden sunlit warmth on his face 👓', url: '/photos/couple/photo_04_bf_glasses.jpg', category: 'boyfriend' },
  { id: 'p5', title: 'Desi Queen', caption: 'Stunning royal blue anarkali suit with sparkling jhumkas 👑✨', url: '/photos/couple/photo_05_gf_royal_blue.jpg', category: 'girlfriend' },
  { id: 'p6', title: 'Flower Beauty', caption: 'Gentle smile in blossom dress that makes every single day brighter 💐', url: '/photos/couple/photo_06_gf_floral_smile.jpg', category: 'girlfriend' },
  { id: 'p7', title: 'Little Sweetheart', caption: 'The adorable schoolgirl who grew up to be the love of my life 🎀', url: '/photos/couple/photo_07_gf_childhood.jpg', category: 'memories' },
  { id: 'p8', title: 'Lovely Angel in Pink', caption: 'Sweetest close-up selfie in soft pink with that cute nose pin 🌸', url: '/photos/couple/photo_08_gf_pink_angel.jpg', category: 'girlfriend' },
  { id: 'p9', title: 'Cutest Smile in Bloom', caption: 'Framing her glowing cheeks with both hands, the most precious face 💖', url: '/photos/couple/photo_09_gf_cheeks_pose.jpg', category: 'girlfriend' },
  { id: 'p10', title: 'Pretty in Pink Gingham', caption: 'Fixing her hair with that irresistible sunshine radiance 🍓', url: '/photos/couple/photo_10_gf_gingham.jpg', category: 'girlfriend' }
];

export const CustomizationToolbar: React.FC<CustomizationToolbarProps> = ({
  roomCode,
  userRole,
  editingMode,
  onToggleMode,
  onAddItem,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  selectedItem,
  onDeleteItem,
  onUpdateSelectedItem,
  isSnapToGrid,
  onToggleSnap,
  activeStatusAction
}) => {
  const [activeTab, setActiveTab] = useState<'couple-stickers' | 'photos' | 'stickers' | 'hearts' | 'text' | 'frames' | null>('couple-stickers');
  const [stickerFilter, setStickerFilter] = useState<'all' | 'couple' | 'partner' | 'boyfriend'>('all');
  const [textInput, setTextInput] = useState('');
  const [textColor, setTextColor] = useState('#fff0f3');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const targetSide = userRole === 'host' ? 'user1' : 'user2';
  const owner = targetSide;

  const addCoupleStickerItem = (sticker: CoupleStickerDef) => {
    const newItem: CustomizationItem = {
      id: `sticker-couple-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      type: 'sticker',
      source: sticker.url,
      text: sticker.name,
      x: editingMode === 'shared' ? 44 : targetSide === 'user1' ? 16 : 72,
      y: 30,
      width: sticker.defaultWidth,
      height: sticker.defaultHeight,
      rotation: (Math.random() - 0.5) * 12,
      zIndex: 12,
      owner,
      targetSide: editingMode === 'shared' ? 'shared' : targetSide
    };
    onAddItem(newItem);
  };

  // Handle Photo Upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('photo', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });

      if (!res.ok) {
        throw new Error('Upload failed');
      }

      const data = await res.json();
      if (data.url) {
        addPhotoItem(data.url);
      }
    } catch (err) {
      console.warn('Backend upload failed, falling back to local object URL:', err);
      // Fallback: Read as base64 / Object URL for local session
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          addPhotoItem(reader.result);
        }
      };
      reader.readAsDataURL(file);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleAddUrlImage = () => {
    if (!imageUrlInput.trim()) return;
    addPhotoItem(imageUrlInput.trim());
    setImageUrlInput('');
  };

  const addPhotoItem = (url: string) => {
    const newItem: CustomizationItem = {
      id: `photo-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      type: 'photo',
      source: url,
      frameStyle: 'polaroid',
      x: editingMode === 'shared' ? 45 : targetSide === 'user1' ? 20 : 70,
      y: 40,
      width: 140,
      height: 160,
      rotation: (Math.random() - 0.5) * 16,
      zIndex: 10,
      owner,
      targetSide: editingMode === 'shared' ? 'shared' : targetSide
    };
    onAddItem(newItem);
  };

  const addStickerItem = (emoji: string) => {
    const newItem: CustomizationItem = {
      id: `sticker-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      type: 'sticker',
      text: emoji,
      x: editingMode === 'shared' ? 45 : targetSide === 'user1' ? 22 : 72,
      y: 35,
      width: 55,
      height: 55,
      rotation: (Math.random() - 0.5) * 20,
      zIndex: 12,
      owner,
      targetSide: editingMode === 'shared' ? 'shared' : targetSide
    };
    onAddItem(newItem);
  };

  const addHeartItem = (heartEmoji: string) => {
    const newItem: CustomizationItem = {
      id: `heart-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      type: 'heart',
      text: heartEmoji,
      color: '#f43f5e',
      x: editingMode === 'shared' ? 48 : targetSide === 'user1' ? 18 : 78,
      y: 30,
      width: 60,
      height: 60,
      rotation: (Math.random() - 0.5) * 30,
      zIndex: 14,
      owner,
      targetSide: editingMode === 'shared' ? 'shared' : targetSide
    };
    onAddItem(newItem);
  };

  const handleAddText = () => {
    if (!textInput.trim()) return;
    const newItem: CustomizationItem = {
      id: `text-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      type: 'text',
      text: textInput.trim(),
      color: textColor,
      fontSize: 18,
      x: editingMode === 'shared' ? 40 : targetSide === 'user1' ? 15 : 65,
      y: 25,
      width: 220,
      height: 50,
      rotation: 0,
      zIndex: 15,
      owner,
      targetSide: editingMode === 'shared' ? 'shared' : targetSide
    };
    onAddItem(newItem);
    setTextInput('');
  };

  return (
    <div className="glass-panel" style={{
      margin: '0 16px 16px 16px',
      padding: '12px 20px',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      position: 'relative',
      zIndex: 40
    }}>
      {/* Top Row: Modes & Utilities */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        {/* Mode Switch: My Side vs Together 💕 */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          background: 'rgba(255, 255, 255, 0.85)',
          padding: '4px',
          borderRadius: 'var(--radius-full)',
          border: '1.5px solid #fecdd3'
        }}>
          <button
            type="button"
            onClick={() => onToggleMode('individual')}
            style={{
              padding: '6px 14px',
              borderRadius: 'var(--radius-full)',
              border: 'none',
              cursor: 'pointer',
              fontSize: '0.85rem',
              fontWeight: 600,
              background: editingMode === 'individual' ? '#f43f5e' : 'transparent',
              color: editingMode === 'individual' ? '#fff' : '#881337',
              transition: 'var(--transition-smooth)'
            }}
          >
            My Side 🎨
          </button>
          <button
            type="button"
            onClick={() => onToggleMode('shared')}
            style={{
              padding: '6px 14px',
              borderRadius: 'var(--radius-full)',
              border: 'none',
              cursor: 'pointer',
              fontSize: '0.85rem',
              fontWeight: 600,
              background: editingMode === 'shared' ? '#f43f5e' : 'transparent',
              color: editingMode === 'shared' ? '#fff' : '#881337',
              transition: 'var(--transition-smooth)'
            }}
          >
            Customize Together 💕
          </button>
        </div>

        {/* Live Partner Action Status */}
        {activeStatusAction && (
          <div style={{
            fontSize: '0.82rem',
            fontWeight: 600,
            color: '#be123c',
            background: '#ffe4e6',
            padding: '4px 12px',
            borderRadius: 'var(--radius-full)',
            border: '1px solid #fda4af'
          }}>
            {activeStatusAction}
          </div>
        )}

        {/* History & Grid Snapping Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={onToggleSnap}
            className={`btn-icon ${isSnapToGrid ? 'active' : ''}`}
            title={isSnapToGrid ? 'Disable Grid Snapping' : 'Enable Grid Snapping'}
            style={{ width: '36px', height: '36px' }}
          >
            <Grid size={16} />
          </button>

          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            className="btn-icon"
            style={{ width: '36px', height: '36px', opacity: canUndo ? 1 : 0.4 }}
            title="Undo"
          >
            <Undo2 size={16} />
          </button>

          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            className="btn-icon"
            style={{ width: '36px', height: '36px', opacity: canRedo ? 1 : 0.4 }}
            title="Redo"
          >
            <Redo2 size={16} />
          </button>

          {selectedItem && (
            <button
              type="button"
              onClick={() => onDeleteItem(selectedItem.id)}
              className="btn-icon danger"
              style={{ width: '36px', height: '36px' }}
              title="Delete Selected Item"
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Main Category Tabs */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        borderBottom: '1px solid #fecdd3',
        paddingBottom: '8px',
        overflowX: 'auto'
      }}>
        <button
          type="button"
          onClick={() => setActiveTab('couple-stickers')}
          className={`btn-romantic-secondary ${activeTab === 'couple-stickers' ? 'active' : ''}`}
          style={{
            padding: '6px 14px',
            fontSize: '0.85rem',
            fontWeight: 700,
            background: activeTab === 'couple-stickers' ? 'linear-gradient(135deg, #f43f5e, #fb7185)' : 'rgba(255,255,255,0.7)',
            color: activeTab === 'couple-stickers' ? '#ffffff' : '#881337',
            borderColor: activeTab === 'couple-stickers' ? '#f43f5e' : '#fecdd3',
            boxShadow: activeTab === 'couple-stickers' ? '0 2px 10px rgba(244, 63, 94, 0.35)' : 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <Sparkles size={15} />
          <span>Couple Cutouts 💕</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('photos')}
          className={`btn-romantic-secondary ${activeTab === 'photos' ? 'active' : ''}`}
          style={{
            padding: '6px 14px',
            fontSize: '0.85rem',
            background: activeTab === 'photos' ? '#ffe4e6' : 'rgba(255,255,255,0.7)',
            borderColor: activeTab === 'photos' ? '#f43f5e' : '#fecdd3'
          }}
        >
          <Image size={15} />
          <span>Photos 📸</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('hearts')}
          className={`btn-romantic-secondary ${activeTab === 'hearts' ? 'active' : ''}`}
          style={{
            padding: '6px 14px',
            fontSize: '0.85rem',
            background: activeTab === 'hearts' ? '#ffe4e6' : 'rgba(255,255,255,0.7)',
            borderColor: activeTab === 'hearts' ? '#f43f5e' : '#fecdd3'
          }}
        >
          <Heart size={15} />
          <span>Hearts 💗</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('stickers')}
          className={`btn-romantic-secondary ${activeTab === 'stickers' ? 'active' : ''}`}
          style={{
            padding: '6px 14px',
            fontSize: '0.85rem',
            background: activeTab === 'stickers' ? '#ffe4e6' : 'rgba(255,255,255,0.7)',
            borderColor: activeTab === 'stickers' ? '#f43f5e' : '#fecdd3'
          }}
        >
          <Smile size={15} />
          <span>Stickers ✨</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('text')}
          className={`btn-romantic-secondary ${activeTab === 'text' ? 'active' : ''}`}
          style={{
            padding: '6px 14px',
            fontSize: '0.85rem',
            background: activeTab === 'text' ? '#ffe4e6' : 'rgba(255,255,255,0.7)',
            borderColor: activeTab === 'text' ? '#f43f5e' : '#fecdd3'
          }}
        >
          <Type size={15} />
          <span>Love Note 📝</span>
        </button>

        {selectedItem && selectedItem.type === 'photo' && (
          <button
            type="button"
            onClick={() => setActiveTab('frames')}
            className={`btn-romantic-secondary ${activeTab === 'frames' ? 'active' : ''}`}
            style={{
              padding: '6px 14px',
              fontSize: '0.85rem',
              background: activeTab === 'frames' ? '#ffe4e6' : 'rgba(255,255,255,0.7)',
              borderColor: activeTab === 'frames' ? '#f43f5e' : '#fecdd3'
            }}
          >
            <Layers size={15} />
            <span>Photo Frame 🪄</span>
          </button>
        )}
      </div>

      {/* Tab Contents */}
      <div style={{ paddingTop: '4px' }}>
        {/* COUPLE CUTOUT STICKERS TAB */}
        {activeTab === 'couple-stickers' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {/* Filter pills */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#9f1239' }}>Filter:</span>
              <button
                type="button"
                className={`couple-category-pill ${stickerFilter === 'all' ? 'active' : ''}`}
                onClick={() => setStickerFilter('all')}
              >
                All (22) ✨
              </button>
              <button
                type="button"
                className={`couple-category-pill ${stickerFilter === 'couple' ? 'active' : ''}`}
                onClick={() => setStickerFilter('couple')}
              >
                💑 Together (4)
              </button>
              <button
                type="button"
                className={`couple-category-pill ${stickerFilter === 'partner' ? 'active' : ''}`}
                onClick={() => setStickerFilter('partner')}
              >
                🌸 Girlfriend (12)
              </button>
              <button
                type="button"
                className={`couple-category-pill ${stickerFilter === 'boyfriend' ? 'active' : ''}`}
                onClick={() => setStickerFilter('boyfriend')}
              >
                💎 Boyfriend (6)
              </button>
            </div>

            {/* Sticker items scroller */}
            <div style={{
              display: 'flex',
              gap: '12px',
              overflowX: 'auto',
              padding: '6px 4px 10px 4px',
              alignItems: 'center'
            }}>
              {COUPLE_STICKERS.filter(s => stickerFilter === 'all' || s.category === stickerFilter).map((sticker) => (
                <button
                  key={sticker.id}
                  type="button"
                  onClick={() => addCoupleStickerItem(sticker)}
                  className="couple-sticker-card"
                  title={`Click to place "${sticker.name}" in your room!`}
                >
                  <img
                    src={sticker.url}
                    alt={sticker.name}
                    className="couple-sticker-thumb"
                    loading="lazy"
                  />
                  <span className="couple-sticker-name">{sticker.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* PHOTOS TAB */}
        {activeTab === 'photos' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept="image/*"
                style={{ display: 'none' }}
              />
              <button
                type="button"
                className="btn-romantic"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                style={{ padding: '8px 16px', fontSize: '0.88rem' }}
              >
                <Upload size={16} />
                <span>{isUploading ? 'Uploading...' : 'Upload Photo 📸'}</span>
              </button>

              <span style={{ fontSize: '0.85rem', color: '#be123c', fontWeight: 600 }}>OR</span>

              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flex: 1, minWidth: '220px' }}>
                <input
                  type="text"
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  placeholder="Paste Image URL..."
                  style={{
                    flex: 1,
                    padding: '8px 14px',
                    borderRadius: 'var(--radius-full)',
                    border: '1.5px solid #fecdd3',
                    fontSize: '0.86rem',
                    outline: 'none',
                    background: '#fff'
                  }}
                />
                <button
                  type="button"
                  className="btn-romantic-secondary"
                  onClick={handleAddUrlImage}
                  style={{ padding: '8px 14px', fontSize: '0.85rem' }}
                >
                  <Plus size={16} />
                  <span>Add</span>
                </button>
              </div>
            </div>

            {/* Quick-Pick Our 22 Memories */}
            <div style={{
              background: 'rgba(255, 255, 255, 0.75)',
              borderRadius: 'var(--radius-md)',
              padding: '10px 14px',
              border: '1px solid #fecdd3'
            }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#9f1239', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Sparkles size={14} color="#f43f5e" />
                <span>Hang One of Our 22 Moments on the Wall (Polaroid / Frame):</span>
              </div>
              <div style={{
                display: 'flex',
                gap: '10px',
                overflowX: 'auto',
                paddingBottom: '6px'
              }}>
                {COUPLE_PHOTOS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => addPhotoItem(p.url)}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      background: '#fff',
                      border: '1.5px solid #fecdd3',
                      borderRadius: '8px',
                      padding: '5px',
                      cursor: 'pointer',
                      minWidth: '85px',
                      boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
                      transition: 'transform 0.15s ease'
                    }}
                    title={`Click to hang "${p.title}" on the room wall!`}
                  >
                    <img
                      src={p.url}
                      alt={p.title}
                      style={{ width: '75px', height: '75px', objectFit: 'cover', borderRadius: '4px' }}
                      loading="lazy"
                    />
                    <span style={{
                      fontSize: '0.68rem',
                      fontWeight: 600,
                      color: '#881337',
                      marginTop: '4px',
                      maxWidth: '75px',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}>
                      {p.title}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* HEARTS TAB */}
        {activeTab === 'hearts' && (
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {HEARTS.map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => addHeartItem(h)}
                style={{
                  fontSize: '1.6rem',
                  background: '#fff',
                  border: '1px solid #fecdd3',
                  borderRadius: 'var(--radius-md)',
                  width: '46px',
                  height: '46px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'var(--transition-spring)',
                  boxShadow: 'var(--shadow-sm)'
                }}
                title="Add Heart"
              >
                {h}
              </button>
            ))}
          </div>
        )}

        {/* STICKERS TAB */}
        {activeTab === 'stickers' && (
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {STICKERS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => addStickerItem(s)}
                style={{
                  fontSize: '1.5rem',
                  background: '#fff',
                  border: '1px solid #fecdd3',
                  borderRadius: 'var(--radius-md)',
                  width: '44px',
                  height: '44px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'var(--transition-spring)',
                  boxShadow: 'var(--shadow-sm)'
                }}
                title="Add Sticker"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {/* TEXT / LOVE NOTE TAB */}
        {activeTab === 'text' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="Write a sweet message... 💕"
              maxLength={60}
              style={{
                flex: 1,
                minWidth: '220px',
                padding: '8px 14px',
                borderRadius: 'var(--radius-full)',
                border: '1.5px solid #fecdd3',
                fontSize: '0.88rem',
                outline: 'none',
                background: '#fff'
              }}
            />

            <input
              type="color"
              value={textColor}
              onChange={(e) => setTextColor(e.target.value)}
              style={{
                width: '36px',
                height: '36px',
                border: 'none',
                borderRadius: '50%',
                cursor: 'pointer',
                background: 'none'
              }}
              title="Text Color"
            />

            <button
              type="button"
              className="btn-romantic"
              onClick={handleAddText}
              style={{ padding: '8px 16px', fontSize: '0.88rem' }}
            >
              <Plus size={16} />
              <span>Add Note</span>
            </button>
          </div>
        )}

        {/* FRAMES TAB (when a photo is selected) */}
        {activeTab === 'frames' && selectedItem && selectedItem.type === 'photo' && (
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: '0.84rem', fontWeight: 600, color: '#881337' }}>Frame Style:</span>
            {FRAME_OPTIONS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => onUpdateSelectedItem({ frameStyle: f.id })}
                className="btn-romantic-secondary"
                style={{
                  padding: '5px 12px',
                  fontSize: '0.8rem',
                  background: selectedItem.frameStyle === f.id ? '#ffe4e6' : '#fff',
                  borderColor: selectedItem.frameStyle === f.id ? '#f43f5e' : '#fecdd3'
                }}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
