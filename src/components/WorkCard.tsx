import { useState } from 'react';
import { Play, Heart, Bookmark, Eye } from 'lucide-react';
import { apiFetch } from '../utils/api';

interface WorkCardProps {
  work: {
    id: number;
    title: string;
    authorName?: string;
    batchName?: string;
    type: string;
    date: string;
    thumbnailPath?: string;
    filePath?: string;
    likes?: number;
    favorites?: number;
    views?: number;
    liked?: boolean;
    favorited?: boolean;
  };
  index: number;
  onClick: () => void;
  visitorId: string;
  onLikeChange?: () => void;
}

export default function WorkCard({ work, index, onClick, visitorId, onLikeChange }: WorkCardProps) {
  const mediaUrl = work.thumbnailPath || work.filePath || '';
  const isVideo = work.type === 'video';
  const [likes, setLikes] = useState(work.likes || 0);
  const [favorites, setFavorites] = useState(work.favorites || 0);
  const [liked, setLiked] = useState(work.liked || false);
  const [favorited, setFavorited] = useState(work.favorited || false);

  const handleLike = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const data = await apiFetch(`/works/${work.id}/like`, {
        method: 'POST',
        body: JSON.stringify({ visitorId }),
      });
      setLiked(data.liked);
      setLikes(data.likes);
      onLikeChange?.();
    } catch {
      // ignore
    }
  };

  const handleFavorite = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const data = await apiFetch(`/works/${work.id}/favorite`, {
        method: 'POST',
        body: JSON.stringify({ visitorId }),
      });
      setFavorited(data.liked);
      setFavorites(data.favorites);
      onLikeChange?.();
    } catch {
      // ignore
    }
  };

  return (
    <div
      className="animate-fade-up cursor-pointer overflow-hidden group"
      style={{
        background: 'var(--card-bg)',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border)',
        boxShadow: 'var(--card-shadow)',
        transition: 'var(--transition)',
        animationDelay: `${index * 0.05}s`,
      }}
      onClick={onClick}
      onMouseEnter={(e) => {
        const el = e.currentTarget;
        el.style.transform = 'translateY(-4px)';
        el.style.boxShadow = 'var(--card-shadow-hover)';
        el.style.borderColor = 'var(--accent)';
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget;
        el.style.transform = 'translateY(0)';
        el.style.boxShadow = 'var(--card-shadow)';
        el.style.borderColor = 'var(--border)';
      }}
    >
      <div
        className="relative overflow-hidden"
        style={{ background: 'var(--bg-tertiary)', aspectRatio: '4/3' }}
      >
        {mediaUrl ? (
          <img
            src={mediaUrl}
            alt={work.title}
            className="w-full h-full object-cover block transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center" style={{ color: 'var(--text-tertiary)' }}>
            <span className="text-4xl">🎨</span>
          </div>
        )}
        {isVideo && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full flex items-center justify-center pointer-events-none"
            style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', border: '2px solid rgba(255,255,255,0.3)' }}
          >
            <Play size={18} fill="white" color="white" />
          </div>
        )}

        {/* Hover actions */}
        <div className="absolute top-2 right-2 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={handleLike}
            className="w-8 h-8 rounded-full flex items-center justify-center transition-all"
            style={{
              background: liked ? 'var(--accent)' : 'rgba(0,0,0,0.5)',
              color: '#fff',
              backdropFilter: 'blur(4px)',
            }}
            title="点赞"
          >
            <Heart size={14} fill={liked ? 'white' : 'none'} />
          </button>
          <button
            onClick={handleFavorite}
            className="w-8 h-8 rounded-full flex items-center justify-center transition-all"
            style={{
              background: favorited ? 'var(--accent)' : 'rgba(0,0,0,0.5)',
              color: '#fff',
              backdropFilter: 'blur(4px)',
            }}
            title="收藏"
          >
            <Bookmark size={14} fill={favorited ? 'white' : 'none'} />
          </button>
        </div>
      </div>
      <div className="p-4">
        <div
          className="font-semibold mb-1.5 truncate text-base"
          style={{ fontFamily: 'var(--font-serif)', color: 'var(--text-primary)' }}
        >
          {work.title}
        </div>
        <div className="flex items-center justify-between text-xs" style={{ color: 'var(--text-tertiary)' }}>
          <span className="font-medium" style={{ color: 'var(--text-secondary)' }}>
            {work.authorName || '未知'}
          </span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>
            {work.date}
          </span>
        </div>
        <div className="flex items-center justify-between mt-2">
          {work.batchName && (
            <span
              className="inline-block px-2 py-0.5 rounded text-[0.6875rem] font-semibold"
              style={{ background: 'var(--accent-light)', color: 'var(--accent)' }}
            >
              {work.batchName}
            </span>
          )}
          <div className="flex gap-3 text-xs" style={{ color: 'var(--text-tertiary)' }}>
            <span className="flex items-center gap-1">
              <Eye size={12} />
              {work.views || 0}
            </span>
            <span className="flex items-center gap-1">
              <Heart size={12} />
              {likes}
            </span>
            <span className="flex items-center gap-1">
              <Bookmark size={12} />
              {favorites}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
