import React from 'react';

export type FrameStyle = 'wood-dark' | 'wood-light' | 'white' | 'black-modern';

interface FrameWrapperProps {
  style: FrameStyle;
  width: number;
  matEnabled: boolean;
  matWidth: number;
  children: React.ReactNode;
  className?: string;
}

const FRAME_STYLES: Record<FrameStyle, React.CSSProperties> = {
  'wood-dark': {
    background: 'linear-gradient(135deg, #5c3a1e 0%, #8b5a2b 25%, #6b4226 50%, #9c6b3c 75%, #5c3a1e 100%)',
    boxShadow: `
      inset 0 0 20px rgba(0,0,0,0.4),
      inset 0 0 3px rgba(255,255,255,0.1),
      0 4px 20px rgba(0,0,0,0.3),
      0 8px 40px rgba(0,0,0,0.2)
    `,
    border: '1px solid rgba(180,140,80,0.3)',
  },
  'wood-light': {
    background: 'linear-gradient(135deg, #d4a574 0%, #e8c9a0 25%, #c9956b 50%, #f0d4a8 75%, #d4a574 100%)',
    boxShadow: `
      inset 0 0 15px rgba(0,0,0,0.15),
      inset 0 0 2px rgba(255,255,255,0.3),
      0 3px 15px rgba(0,0,0,0.2),
      0 6px 30px rgba(0,0,0,0.1)
    `,
    border: '1px solid rgba(160,120,60,0.2)',
  },
  'white': {
    background: 'linear-gradient(135deg, #fafafa 0%, #ffffff 50%, #f5f5f5 100%)',
    boxShadow: `
      inset 0 0 10px rgba(0,0,0,0.03),
      0 2px 12px rgba(0,0,0,0.08),
      0 4px 24px rgba(0,0,0,0.04)
    `,
    border: '1px solid rgba(200,200,200,0.4)',
  },
  'black-modern': {
    background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 50%, #1a1a1a 100%)',
    boxShadow: `
      inset 0 0 8px rgba(255,255,255,0.03),
      0 2px 10px rgba(0,0,0,0.4),
      0 4px 20px rgba(0,0,0,0.2)
    `,
    border: '1px solid rgba(80,80,80,0.3)',
  },
};

const MAT_STYLES: Record<FrameStyle, React.CSSProperties> = {
  'wood-dark': {
    background: 'linear-gradient(135deg, #f5f0e8 0%, #faf6f0 50%, #f0ebe3 100%)',
    boxShadow: 'inset 0 0 10px rgba(0,0,0,0.08)',
  },
  'wood-light': {
    background: 'linear-gradient(135deg, #fffefb 0%, #ffffff 50%, #faf8f5 100%)',
    boxShadow: 'inset 0 0 8px rgba(0,0,0,0.05)',
  },
  'white': {
    background: 'linear-gradient(135deg, #f8f8f8 0%, #ffffff 50%, #f5f5f5 100%)',
    boxShadow: 'inset 0 0 6px rgba(0,0,0,0.04)',
  },
  'black-modern': {
    background: 'linear-gradient(135deg, #f0f0f0 0%, #f8f8f8 50%, #eaeaea 100%)',
    boxShadow: 'inset 0 0 8px rgba(0,0,0,0.06)',
  },
};

const INNER_SHADOWS: Record<FrameStyle, React.CSSProperties> = {
  'wood-dark': {
    boxShadow: 'inset 0 0 8px rgba(0,0,0,0.25), inset 0 0 2px rgba(0,0,0,0.1)',
  },
  'wood-light': {
    boxShadow: 'inset 0 0 6px rgba(0,0,0,0.12), inset 0 0 1px rgba(0,0,0,0.05)',
  },
  'white': {
    boxShadow: 'inset 0 0 4px rgba(0,0,0,0.06)',
  },
  'black-modern': {
    boxShadow: 'inset 0 0 6px rgba(0,0,0,0.2)',
  },
};

export default function FrameWrapper({
  style,
  width,
  matEnabled,
  matWidth,
  children,
  className = '',
}: FrameWrapperProps) {
  const frameStyle = FRAME_STYLES[style];
  const matStyle = MAT_STYLES[style];
  const innerShadow = INNER_SHADOWS[style];

  return (
    <div
      className={`inline-block ${className}`}
      style={{
        padding: `${width}px`,
        borderRadius: `${Math.max(2, width * 0.15)}px`,
        ...frameStyle,
      }}
    >
      {matEnabled ? (
        <div
          style={{
            padding: `${matWidth}px`,
            borderRadius: `${Math.max(1, width * 0.08)}px`,
            ...matStyle,
          }}
        >
          <div
            style={{
              borderRadius: '1px',
              overflow: 'hidden',
              ...innerShadow,
            }}
          >
            {children}
          </div>
        </div>
      ) : (
        <div
          style={{
            borderRadius: `${Math.max(1, width * 0.08)}px`,
            overflow: 'hidden',
            ...innerShadow,
          }}
        >
          {children}
        </div>
      )}
    </div>
  );
}

// Mini preview component for settings page
export function FramePreview({
  style,
  width,
  matEnabled,
  matWidth,
  size = 120,
}: {
  style: FrameStyle;
  width: number;
  matEnabled: boolean;
  matWidth: number;
  size?: number;
}) {
  const frameStyle = FRAME_STYLES[style];
  const matStyle = MAT_STYLES[style];
  const innerShadow = INNER_SHADOWS[style];
  const scale = size / 200;

  return (
    <div
      className="inline-block"
      style={{
        padding: `${width * scale}px`,
        borderRadius: `${Math.max(2, width * 0.15 * scale)}px`,
        ...frameStyle,
      }}
    >
      {matEnabled ? (
        <div
          style={{
            padding: `${matWidth * scale}px`,
            borderRadius: `${Math.max(1, width * 0.08 * scale)}px`,
            ...matStyle,
          }}
        >
          <div
            style={{
              width: `${size * 0.6}px`,
              height: `${size * 0.45}px`,
              borderRadius: '1px',
              background: 'linear-gradient(135deg, #e0e0e0 0%, #c0c0c0 50%, #d0d0d0 100%)',
              ...innerShadow,
            }}
          />
        </div>
      ) : (
        <div
          style={{
            width: `${size * 0.75}px`,
            height: `${size * 0.55}px`,
            borderRadius: `${Math.max(1, width * 0.08 * scale)}px`,
            background: 'linear-gradient(135deg, #e0e0e0 0%, #c0c0c0 50%, #d0d0d0 100%)',
            ...innerShadow,
          }}
        />
      )}
    </div>
  );
}
