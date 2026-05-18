import { useEffect, useState } from 'react';
import { X, ChevronLeft, ChevronRight, Heart, Bookmark, Share2, Download, Eye } from 'lucide-react';
import { apiFetch } from '../utils/api';
import FrameWrapper from './FrameWrapper';
import type { FrameStyle } from './FrameWrapper';

interface Work {
  id: number;
  title: string;
  authorName?: string;
  batchName?: string;
  type: string;
  date: string;
  description: string;
  tools: string;
  filePath?: string;
  thumbnailPath?: string;
  likes?: number;
  favorites?: number;
  views?: number;
}

interface LightboxProps {
  work: Work;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
}

interface FrameConfig {
  enabled: number;
  style: FrameStyle;
  width: number;
  matEnabled: number;
  matWidth: number;
}

export default function Lightbox({ work, onClose, onPrev, onNext }: LightboxProps) {
  const [liked, setLiked] = useState(false);
  const [favorited, setFavorited] = useState(false);
  const [likeCount, setLikeCount] = useState(work.likes || 0);
  const [favoriteCount, setFavoriteCount] = useState(work.favorites || 0);
  const [viewCount, setViewCount] = useState(work.views || 0);
  const [posterModalOpen, setPosterModalOpen] = useState(false);
  const [frameConfig, setFrameConfig] = useState<FrameConfig | null>(null);

  const visitorId = localStorage.getItem('visitorId') || '';

  useEffect(() => {
    // Load frame config
    apiFetch('/frame/config').then((data) => {
      setFrameConfig(data);
    }).catch(() => {
      // Frame config not available, ignore
    });

    if (visitorId) {
      apiFetch(`/works/${work.id}/likes?visitorId=${visitorId}`).then((data) => {
        setLiked(data.liked);
        setFavorited(data.favorited);
        setLikeCount(data.likes);
        setFavoriteCount(data.favorites);
        setViewCount(data.views || 0);
      });
      // Record view
      apiFetch(`/works/${work.id}/view`, {
        method: 'POST',
        body: JSON.stringify({ visitorId }),
      }).then(() => {
        setViewCount((v) => v + 1);
      });
    }
  }, [work.id, visitorId]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (posterModalOpen) setPosterModalOpen(false);
        else onClose();
      }
      if (e.key === 'ArrowLeft' && onPrev) onPrev();
      if (e.key === 'ArrowRight' && onNext) onNext();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [onClose, onPrev, onNext, posterModalOpen]);

  const toggleLike = async () => {
    if (!visitorId) return;
    const data = await apiFetch(`/works/${work.id}/like`, {
      method: 'POST',
      body: JSON.stringify({ visitorId }),
    });
    setLiked(data.liked);
    setLikeCount(data.likes);
  };

  const toggleFavorite = async () => {
    if (!visitorId) return;
    const data = await apiFetch(`/works/${work.id}/favorite`, {
      method: 'POST',
      body: JSON.stringify({ visitorId }),
    });
    setFavorited(data.favorited);
    setFavoriteCount(data.favorites);
  };

  const openPosterPreview = () => {
    setPosterModalOpen(true);
  };

  const downloadPoster = () => {
    const url = `${window.location.origin}/api/works/${work.id}/poster`;
    const a = document.createElement('a');
    a.href = url;
    a.download = `${work.title}-海报.png`;
    a.click();
  };

  const isVideo = work.type === 'video';

  return (
    <>
      <div
        className="fixed inset-0 z-[200] flex items-center justify-center p-3 md:p-6"
        style={{ background: 'rgba(0,0,0,0.92)' }}
        onClick={onClose}
      >
        {/* Navigation buttons - desktop only */}
        {onPrev && (
          <button
            onClick={(e) => { e.stopPropagation(); onPrev(); }}
            className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full items-center justify-center transition-all"
            style={{ background: 'rgba(255,255,255,0.1)', color: 'white' }}
          >
            <ChevronLeft size={20} />
          </button>
        )}
        {onNext && (
          <button
            onClick={(e) => { e.stopPropagation(); onNext(); }}
            className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full items-center justify-center transition-all"
            style={{ background: 'rgba(255,255,255,0.1)', color: 'white' }}
          >
            <ChevronRight size={20} />
          </button>
        )}

        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 md:top-5 md:right-5 z-10 w-9 h-9 md:w-10 md:h-10 rounded-full flex items-center justify-center transition-all"
          style={{ background: 'rgba(255,255,255,0.1)', color: 'white' }}
        >
          <X size={18} />
        </button>

        {/* Main content */}
        <div
          className="w-full max-w-[90vw] md:max-w-[1100px] flex flex-col md:flex-row overflow-hidden"
          style={{
            background: 'var(--bg-secondary)',
            borderRadius: 'var(--radius-lg)',
            maxHeight: '95vh',
            height: 'auto',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Media area */}
          <div className="flex-shrink-0 w-full md:flex-[1.2] flex items-center justify-center" style={{ background: '#0A0A0A', minHeight: '280px' }}>
            {isVideo && work.filePath ? (
              <video
                src={work.filePath}
                controls
                className="max-w-full max-h-[50vh] md:max-h-[85vh]"
                style={{ objectFit: 'contain' }}
              />
            ) : work.filePath ? (
              <div className="w-full h-full flex items-center justify-center p-4 md:p-6">
                {frameConfig && frameConfig.enabled && !isVideo ? (
                  <FrameWrapper
                    style={frameConfig.style}
                    width={frameConfig.width}
                    matEnabled={!!frameConfig.matEnabled}
                    matWidth={frameConfig.matWidth}
                  >
                    <img
                      src={work.filePath}
                      alt={work.title}
                      className="max-w-full max-h-[70vh] object-contain block"
                      style={{ position: 'relative', zIndex: 1 }}
                    />
                  </FrameWrapper>
                ) : (
                  <div
                    className="relative flex items-center justify-center overflow-hidden"
                    style={{
                      aspectRatio: '4/3',
                      maxHeight: '85vh',
                      width: '100%',
                      maxWidth: '100%',
                      background: '#141414',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    <img
                      src={work.filePath}
                      alt={work.title}
                      className="max-w-full max-h-full object-contain"
                      style={{ position: 'relative', zIndex: 1 }}
                    />
                  </div>
                )}
              </div>
            ) : (
              <div className="w-full h-48 md:h-full flex items-center justify-center" style={{ color: 'var(--text-tertiary)' }}>
                无预览
              </div>
            )}
          </div>

          {/* Info area */}
          <div className="flex-1 flex flex-col overflow-y-auto p-5 md:p-8">
            <div className="flex-1">
              <h2 className="text-xl md:text-2xl font-bold mb-2" style={{ fontFamily: 'var(--font-serif)', color: 'var(--text-primary)' }}>
                {work.title}
              </h2>
              <div className="flex items-center gap-3 mb-4 text-xs md:text-sm flex-wrap" style={{ color: 'var(--text-secondary)' }}>
                <span>{work.authorName || '未知作者'}</span>
                <span style={{ color: 'var(--border)' }}>|</span>
                <span>{work.batchName || ''}</span>
                <span style={{ color: 'var(--border)' }}>|</span>
                <span>{work.date}</span>
              </div>

              {work.description && (
                <p className="text-sm leading-relaxed mb-5" style={{ color: 'var(--text-secondary)' }}>
                  {work.description}
                </p>
              )}

              {work.tools && (
                <div className="mb-5">
                  <p className="text-xs font-medium mb-2" style={{ color: 'var(--text-tertiary)' }}>创作工具</p>
                  <div className="flex flex-wrap gap-1.5">
                    {work.tools.split(',').map((tool) => (
                      <span
                        key={tool}
                        className="px-2.5 py-1 rounded-md text-xs"
                        style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}
                      >
                        {tool.trim()}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-4" style={{ borderTop: '1px solid var(--border-light)' }}>
              <div className="flex items-center gap-4">
                <button
                  onClick={toggleLike}
                  className="flex items-center gap-1.5 text-sm transition-all cursor-pointer"
                  style={{ color: liked ? 'var(--danger)' : 'var(--text-secondary)' }}
                >
                  <Heart size={18} fill={liked ? 'currentColor' : 'none'} />
                  <span>{likeCount}</span>
                </button>
                <button
                  onClick={toggleFavorite}
                  className="flex items-center gap-1.5 text-sm transition-all cursor-pointer"
                  style={{ color: favorited ? 'var(--accent)' : 'var(--text-secondary)' }}
                >
                  <Bookmark size={18} fill={favorited ? 'currentColor' : 'none'} />
                  <span>{favoriteCount}</span>
                </button>
                <span className="flex items-center gap-1.5 text-sm" style={{ color: 'var(--text-tertiary)' }}>
                  <Eye size={18} />
                  <span>{viewCount}</span>
                </span>
              </div>

              <button
                onClick={openPosterPreview}
                className="flex items-center gap-1.5 text-sm transition-all cursor-pointer"
                style={{ color: 'var(--text-secondary)' }}
              >
                <Share2 size={18} />
                <span className="hidden md:inline">分享</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Poster Preview Modal */}
      {posterModalOpen && (
        <div
          className="fixed inset-0 z-[250] flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.9)' }}
          onClick={() => setPosterModalOpen(false)}
        >
          <div
            className="w-full max-w-[520px] flex flex-col"
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)',
              boxShadow: '0 24px 48px rgba(0,0,0,0.2)',
              maxHeight: '90vh',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 flex-shrink-0" style={{ borderBottom: '1px solid var(--border)' }}>
              <h3 className="text-sm font-bold" style={{ fontFamily: 'var(--font-serif)', color: 'var(--text-primary)' }}>
                分享海报预览
              </h3>
              <button onClick={() => setPosterModalOpen(false)} className="text-sm" style={{ color: 'var(--text-tertiary)' }}>✕</button>
            </div>
            <div className="p-5 overflow-y-auto flex-1 flex items-center justify-center">
              <img
                src={`${window.location.origin}/api/works/${work.id}/poster`}
                alt="分享海报"
                className="w-full rounded-md"
                style={{ maxHeight: '60vh', objectFit: 'contain' }}
              />
            </div>
            <div className="flex justify-end gap-2.5 px-5 py-4 flex-shrink-0" style={{ borderTop: '1px solid var(--border)' }}>
              <button
                onClick={() => setPosterModalOpen(false)}
                className="px-5 py-2.5 rounded-md text-sm font-medium transition-all cursor-pointer"
                style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}
              >
                关闭
              </button>
              <button
                onClick={downloadPoster}
                className="px-5 py-2.5 rounded-md text-sm font-medium text-white flex items-center gap-2 transition-all cursor-pointer"
                style={{ background: 'var(--accent)' }}
                onMouseEnter={(e) => { (e.target as HTMLElement).style.background = 'var(--accent-hover)'; }}
                onMouseLeave={(e) => { (e.target as HTMLElement).style.background = 'var(--accent)'; }}
              >
                <Download size={14} />
                下载海报
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
