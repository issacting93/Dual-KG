/**
 * Resize Handle Component
 * Draggable handle for resizing sidebars
 */

import { useRef, useEffect } from 'react';

interface ResizeHandleProps {
  onResize: (delta: number) => void;
  direction: 'left' | 'right';
  disabled?: boolean;
}

export function ResizeHandle({ onResize, direction, disabled = false }: ResizeHandleProps) {
  const isDragging = useRef(false);
  const startX = useRef(0);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging.current) return;

      const delta = direction === 'left' 
        ? e.clientX - startX.current 
        : startX.current - e.clientX;
      
      onResize(delta);
      startX.current = e.clientX;
    };

    const handleMouseUp = () => {
      if (isDragging.current) {
        isDragging.current = false;
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
      }
    };

    // Always attach listeners - they check isDragging internally
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('mouseleave', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('mouseleave', handleMouseUp);
    };
  }, [onResize, direction]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (disabled) return;
    
    e.preventDefault();
    isDragging.current = true;
    startX.current = e.clientX;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  };

  return (
    <div
      onMouseDown={handleMouseDown}
      style={{
        width: '6px',
        height: '100%',
        background: 'transparent',
        cursor: disabled ? 'default' : 'col-resize',
        position: 'relative',
        flexShrink: 0,
        zIndex: 100,
        transition: 'background 0.2s',
        pointerEvents: disabled ? 'none' : 'auto'
      }}
      onMouseEnter={(e) => {
        if (!disabled) {
          e.currentTarget.style.background = 'var(--chart-2)';
        }
      }}
      onMouseLeave={(e) => {
        if (!isDragging.current && !disabled) {
          e.currentTarget.style.background = 'transparent';
        }
      }}
      title={disabled ? '' : 'Drag to resize'}
    />
  );
}

