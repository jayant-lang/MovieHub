import React, { useState, useRef, useEffect } from 'react';
import {
  CustomizationItem,
  Participant,
  RoomTheme
} from '../types';
import {
  RotateCw,
  Trash2,
  Move,
  CornerDownRight,
  Maximize2,
  ChevronUp,
  ChevronDown
} from 'lucide-react';

interface VirtualRoomProps {
  roomCode: string;
  theme: string;
  items: CustomizationItem[];
  currentUser: Participant;
  partnerUser: Participant | null;
  editingMode: 'individual' | 'shared';
  selectedItem: CustomizationItem | null;
  onSelectItem: (item: CustomizationItem | null) => void;
  onUpdateItem: (itemId: string, updates: Partial<CustomizationItem>) => void;
  onDeleteItem: (itemId: string) => void;
  isSnapToGrid: boolean;
  onBroadcastAction: (action: string) => void;
  children?: React.ReactNode; // Center movie screen slot
}

export const VirtualRoom: React.FC<VirtualRoomProps> = ({
  roomCode,
  theme,
  items,
  currentUser,
  partnerUser,
  editingMode,
  selectedItem,
  onSelectItem,
  onUpdateItem,
  onDeleteItem,
  isSnapToGrid,
  onBroadcastAction,
  children
}) => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const isUser1 = currentUser.role === 'host';
  const mySide = isUser1 ? 'user1' : 'user2';

  const canEditItem = (item: CustomizationItem): boolean => {
    if (editingMode === 'shared') return true;
    return item.targetSide === mySide || item.owner === mySide;
  };

  // Dragging logic
  const handlePointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    item: CustomizationItem
  ) => {
    if (!canEditItem(item)) return;

    e.stopPropagation();
    onSelectItem(item);
    setDraggingId(item.id);

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    // Calculate percentage offset
    const currentPxX = (item.x / 100) * rect.width;
    const currentPxY = (item.y / 100) * rect.height;

    setDragOffset({
      x: e.clientX - rect.left - currentPxX,
      y: e.clientY - rect.top - currentPxY
    });

    onBroadcastAction(`${currentUser.name} is moving an element... 💕`);
  };

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (!draggingId || !canvasRef.current) return;

      const rect = canvasRef.current.getBoundingClientRect();
      let newPxX = e.clientX - rect.left - dragOffset.x;
      let newPxY = e.clientY - rect.top - dragOffset.y;

      let newX = (newPxX / rect.width) * 100;
      let newY = (newPxY / rect.height) * 100;

      if (isSnapToGrid) {
        newX = Math.round(newX / 2.5) * 2.5;
        newY = Math.round(newY / 2.5) * 2.5;
      }

      // Constrain within bounds
      newX = Math.max(1, Math.min(95, newX));
      newY = Math.max(2, Math.min(95, newY));

      onUpdateItem(draggingId, { x: newX, y: newY });
    };

    const handlePointerUp = () => {
      if (draggingId) {
        setDraggingId(null);
      }
    };

    if (draggingId) {
      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', handlePointerUp);
    }

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [draggingId, dragOffset, isSnapToGrid, onUpdateItem]);

  // Rotate item
  const handleRotate = (e: React.MouseEvent, item: CustomizationItem) => {
    e.stopPropagation();
    const newRot = (item.rotation + 15) % 360;
    onUpdateItem(item.id, { rotation: newRot });
    onBroadcastAction(`${currentUser.name} rotated an element 💫`);
  };

  // Resize item
  const handleScale = (e: React.MouseEvent, item: CustomizationItem, delta: number) => {
    e.stopPropagation();
    const newW = Math.max(40, Math.min(300, item.width + delta));
    const newH = Math.max(40, Math.min(300, item.height + delta));
    onUpdateItem(item.id, { width: newW, height: newH });
  };

  // Change Z-Index
  const handleZIndex = (e: React.MouseEvent, item: CustomizationItem, delta: number) => {
    e.stopPropagation();
    onUpdateItem(item.id, { zIndex: Math.max(1, item.zIndex + delta) });
  };

  return (
    <div
      ref={canvasRef}
      onClick={() => onSelectItem(null)}
      className={`theme-${theme || 'romantic-bedroom'}`}
      style={{
        position: 'relative',
        width: '100%',
        minHeight: '680px',
        borderRadius: 'var(--radius-lg)',
        border: '2px solid rgba(254, 205, 211, 0.7)',
        overflow: 'hidden',
        boxShadow: 'var(--shadow-lg)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
        transition: 'var(--transition-smooth)'
      }}
    >
      {/* Decorative Fairy Lights along top */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '32px',
        display: 'flex',
        justifyContent: 'space-around',
        alignItems: 'center',
        pointerEvents: 'none',
        zIndex: 2,
        opacity: 0.85
      }}>
        {Array.from({ length: 14 }).map((_, idx) => (
          <span
            key={idx}
            style={{
              fontSize: '1.1rem',
              animation: `heartPulse ${1.5 + (idx % 3) * 0.4}s infinite ease-in-out`
            }}
          >
            {idx % 2 === 0 ? '✨' : '🏮'}
          </span>
        ))}
      </div>

      {/* Side Label Banners */}
      <div style={{
        position: 'absolute',
        top: '12px',
        left: '20px',
        background: 'rgba(255, 255, 255, 0.75)',
        backdropFilter: 'blur(8px)',
        padding: '4px 12px',
        borderRadius: 'var(--radius-full)',
        fontSize: '0.78rem',
        fontWeight: 700,
        color: '#be123c',
        border: '1px solid #fecdd3',
        pointerEvents: 'none',
        zIndex: 3
      }}>
        {isUser1 ? '❤️ Your Side' : `${partnerUser?.name || 'Partner'}'s Side 🌸`}
      </div>

      <div style={{
        position: 'absolute',
        top: '12px',
        right: '20px',
        background: 'rgba(255, 255, 255, 0.75)',
        backdropFilter: 'blur(8px)',
        padding: '4px 12px',
        borderRadius: 'var(--radius-full)',
        fontSize: '0.78rem',
        fontWeight: 700,
        color: '#be123c',
        border: '1px solid #fecdd3',
        pointerEvents: 'none',
        zIndex: 3
      }}>
        {!isUser1 ? '❤️ Your Side' : `${partnerUser?.name || 'Partner'}'s Side 🌸`}
      </div>

      {/* Shared Mode Badge */}
      {editingMode === 'shared' && (
        <div style={{
          position: 'absolute',
          top: '12px',
          background: 'linear-gradient(135deg, #f43f5e, #fb7185)',
          color: '#fff',
          padding: '4px 14px',
          borderRadius: 'var(--radius-full)',
          fontSize: '0.8rem',
          fontWeight: 700,
          boxShadow: 'var(--shadow-sm)',
          zIndex: 3,
          pointerEvents: 'none'
        }}>
          ✨ Decorating Together 💕
        </div>
      )}

      {/* Main Center Slot (Movie Player + Date Night Couch) */}
      <div style={{
        width: '100%',
        maxWidth: '860px',
        zIndex: 6,
        position: 'relative',
        margin: '20px auto 40px auto'
      }}>
        {children}
      </div>

      {/* Render All Customization Items (Photos, Stickers, Hearts, Notes) */}
      {items.map((item) => {
        const isSelected = selectedItem?.id === item.id;
        const editable = canEditItem(item);

        return (
          <div
            key={item.id}
            onPointerDown={(e) => handlePointerDown(e, item)}
            className={`room-decor-item ${isSelected ? 'selected' : ''}`}
            style={{
              left: `${item.x}%`,
              top: `${item.y}%`,
              width: `${item.width}px`,
              height: `${item.height}px`,
              transform: `rotate(${item.rotation}deg)`,
              zIndex: item.zIndex,
              cursor: editable ? (draggingId === item.id ? 'grabbing' : 'grab') : 'default'
            }}
          >
            {/* PHOTO ITEM */}
            {item.type === 'photo' && item.source && (
              <div
                className={`frame-${item.frameStyle || 'polaroid'}`}
                style={{
                  width: '100%',
                  height: '100%',
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative'
                }}
              >
                <img
                  src={item.source}
                  alt="Couple memory"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    borderRadius: item.frameStyle === 'polaroid' ? '2px' : '8px',
                    pointerEvents: 'none'
                  }}
                />
              </div>
            )}

            {/* STICKER OR DECOR ITEM */}
            {(item.type === 'sticker' || item.type === 'decor') && (
              item.source ? (
                <div style={{
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative'
                }}>
                  <img
                    src={item.source}
                    alt={item.text || 'Couple Sticker'}
                    className="couple-sticker-img"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                      filter: 'drop-shadow(0 8px 16px rgba(0, 0, 0, 0.28)) drop-shadow(0 2px 4px rgba(251, 113, 133, 0.35))',
                      pointerEvents: 'none',
                      userSelect: 'none'
                    }}
                  />
                </div>
              ) : (
                <div style={{
                  fontSize: `${item.width * 0.7}px`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '100%',
                  height: '100%',
                  textShadow: '0 4px 10px rgba(0,0,0,0.15)',
                  userSelect: 'none'
                }}>
                  {item.text}
                </div>
              )
            )}

            {/* HEART ITEM */}
            {item.type === 'heart' && (
              <div style={{
                fontSize: `${item.width * 0.75}px`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '100%',
                height: '100%',
                filter: 'drop-shadow(0 4px 12px rgba(244, 63, 94, 0.4))',
                userSelect: 'none'
              }}>
                {item.text || '💖'}
              </div>
            )}

            {/* TEXT / LOVE NOTE ITEM */}
            {item.type === 'text' && (
              <div style={{
                background: 'rgba(255, 255, 255, 0.85)',
                backdropFilter: 'blur(8px)',
                padding: '8px 14px',
                borderRadius: 'var(--radius-md)',
                border: '1.5px solid #fecdd3',
                color: item.color || '#881337',
                fontSize: `${item.fontSize || 16}px`,
                fontWeight: 600,
                fontFamily: 'var(--font-serif)',
                boxShadow: 'var(--shadow-sm)',
                textAlign: 'center',
                wordBreak: 'break-word',
                userSelect: 'none'
              }}>
                {item.text}
              </div>
            )}

            {/* Selection Controls overlay */}
            {isSelected && editable && (
              <div
                style={{
                  position: 'absolute',
                  top: '-38px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  background: 'rgba(24, 15, 20, 0.85)',
                  backdropFilter: 'blur(10px)',
                  padding: '3px 8px',
                  borderRadius: 'var(--radius-full)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  boxShadow: '0 4px 15px rgba(0,0,0,0.35)',
                  zIndex: 100
                }}
              >
                {/* Rotate */}
                <button
                  type="button"
                  onClick={(e) => handleRotate(e, item)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#fff',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '2px'
                  }}
                  title="Rotate"
                >
                  <RotateCw size={14} />
                </button>

                {/* Scale Up */}
                <button
                  type="button"
                  onClick={(e) => handleScale(e, item, 15)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#fff',
                    cursor: 'pointer',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    padding: '0 4px'
                  }}
                  title="Make Bigger"
                >
                  +
                </button>

                {/* Scale Down */}
                <button
                  type="button"
                  onClick={(e) => handleScale(e, item, -15)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#fff',
                    cursor: 'pointer',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    padding: '0 4px'
                  }}
                  title="Make Smaller"
                >
                  -
                </button>

                {/* Bring Forward */}
                <button
                  type="button"
                  onClick={(e) => handleZIndex(e, item, 1)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#fff',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '2px'
                  }}
                  title="Bring Forward"
                >
                  <ChevronUp size={14} />
                </button>

                {/* Delete */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteItem(item.id);
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#fb7185',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '2px'
                  }}
                  title="Delete"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            )}
          </div>
        );
      })}

      {/* Cozy Floor & Pillows Atmosphere Indicator */}
      <div style={{
        position: 'absolute',
        bottom: '8px',
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        fontSize: '1.2rem',
        opacity: 0.7,
        pointerEvents: 'none'
      }}>
        <span>🕯️</span>
        <span>🛋️</span>
        <span>🧸</span>
        <span>🪴</span>
        <span>🕯️</span>
      </div>
    </div>
  );
};
