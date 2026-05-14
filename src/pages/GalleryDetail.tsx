import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiFetch } from '../utils/api';
import WorkCard from '../components/WorkCard';
import Lightbox from '../components/Lightbox';
import SiteFooter from '../components/SiteFooter';
import {
  Building2,
  ArrowLeft,
  Share2,
  Download,
  Search,
  Filter,
  X,
  Eye,
} from 'lucide-react';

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
  liked?: boolean;
  favorited?: boolean;
}

interface Gallery {
  id: number;
  name: string;
  description: string;
  coverImage: string;
  posterImage: string;
  createdAt: string;
  works: Work[];
}

function getVisitorId(): string {
  let id = localStorage.getItem('visitorId');
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem('visitorId', id);
  }
  return id;
}

export default function GalleryDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [gallery, setGallery] = useState<Gallery | null>(null);
  const [filteredWorks, setFilteredWorks] = useState<Work[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentType, setCurrentType] = useState('');
  const [lightboxIndex, setLightboxIndex] = useState(-1);
  const [visitorId] = useState(() => getVisitorId());
  const [posterModalOpen, setPosterModalOpen] = useState(false);
  const [totalViews, setTotalViews] = useState(0);

  const fetchGallery = useCallback(() => {
    if (!id) return;
    apiFetch(`/galleries/${id}`).then((data) => {
      setGallery(data);
      setFilteredWorks(data.works || []);
      // Calculate total views
      const views = (data.works || []).reduce((sum: number, w: Work) => sum + (w.views || 0), 0);
      setTotalViews(views);
    });
  }, [id]);

  useEffect(() => {
    fetchGallery();
  }, [fetchGallery]);

  useEffect(() => {
    if (!gallery) return;
    let works = gallery.works || [];
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      works = works.filter(
        (w) =>
          w.title.toLowerCase().includes(q) ||
          (w.authorName || '').toLowerCase().includes(q)
      );
    }
    if (currentType) {
      works = works.filter((w) => w.type === currentType);
    }
    setFilteredWorks(works);
  }, [searchQuery, currentType, gallery]);

  const openLightbox = useCallback((index: number) => {
    setLightboxIndex(index);
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxIndex(-1);
  }, []);

  const prevWork = useCallback(() => {
    setLightboxIndex((prev) => (prev - 1 + filteredWorks.length) % filteredWorks.length);
  }, [filteredWorks.length]);

  const nextWork = useCallback(() => {
    setLightboxIndex((prev) => (prev + 1) % filteredWorks.length);
  }, [filteredWorks.length]);

  const currentWork = lightboxIndex >= 0 ? filteredWorks[lightboxIndex] : null;

  const downloadPoster = () => {
    const url = `${window.location.origin}/api/galleries/${id}/poster`;
    const a = document.createElement('a');
    a.href = url;
    a.download = `${gallery?.name || '展厅'}-海报.png`;
    a.click();
  };

  if (!gallery) {
    return (
      <div className="pt-16 min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
        <div className="animate-pulse text-sm" style={{ color: 'var(--text-tertiary)' }}>
          加载中...
        </div>
      </div>
    );
  }

  return (
    <div className="pt-16 min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      {/* Gallery Header */}
      <div className="relative">
        {/* Cover Banner */}
        <div
          className="h-48 md:h-64 w-full relative overflow-hidden"
          style={{ background: 'var(--bg-tertiary)' }}
        >
          {gallery.coverImage ? (
            <img
              src={gallery.coverImage}
              alt={gallery.name}
              className="w-full h-full object-cover"
              style={{ filter: 'brightness(0.6)' }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Building2 size={64} style={{ color: 'var(--text-tertiary)' }} />
            </div>
          )}
          <div className="absolute inset-0 flex items-end">
            <div className="max-w-[1400px] mx-auto px-6 w-full pb-6">
              <button
                onClick={() => navigate('/galleries')}
                className="flex items-center gap-1.5 text-xs text-white/70 hover:text-white transition-colors mb-3 cursor-pointer"
              >
                <ArrowLeft size={14} />
                返回展厅列表
              </button>
              <h1
                className="text-2xl md:text-3xl font-bold text-white"
                style={{ fontFamily: 'var(--font-serif)' }}
              >
                {gallery.name}
              </h1>
            </div>
          </div>
        </div>

        {/* Info Bar */}
        <div
          className="border-b"
          style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}
        >
          <div className="max-w-[1400px] mx-auto px-6 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div className="flex items-center gap-4 text-sm flex-wrap" style={{ color: 'var(--text-secondary)' }}>
              <span className="flex items-center gap-1.5">
                <Building2 size={14} style={{ color: 'var(--accent)' }} />
                主题展厅
              </span>
              <span style={{ color: 'var(--border)' }}>|</span>
              <span>{gallery.works?.length || 0} 件作品</span>
              <span style={{ color: 'var(--border)' }}>|</span>
              <span className="flex items-center gap-1">
                <Eye size={14} />
                {totalViews} 次浏览
              </span>
            </div>
            <button
              onClick={() => setPosterModalOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium transition-all cursor-pointer self-start"
              style={{ background: 'var(--accent)', color: '#fff' }}
              onMouseEnter={(e) => { (e.target as HTMLElement).style.background = 'var(--accent-hover)'; }}
              onMouseLeave={(e) => { (e.target as HTMLElement).style.background = 'var(--accent)'; }}
            >
              <Share2 size={14} />
              分享海报
            </button>
          </div>
        </div>
      </div>

      {/* Description */}
      {gallery.description && (
        <div className="max-w-[1400px] mx-auto px-6 py-6">
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {gallery.description}
          </p>
        </div>
      )}

      {/* Search & Filter */}
      <div className="max-w-[1400px] mx-auto px-6 pb-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <div className="flex items-center gap-2" style={{ color: 'var(--text-tertiary)' }}>
            <Filter size={16} />
            <span className="text-sm">筛选</span>
          </div>
          <select
            value={currentType}
            onChange={(e) => setCurrentType(e.target.value)}
            className="px-3 py-2 rounded-md text-sm outline-none cursor-pointer"
            style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)', color: 'var(--text-primary)', minWidth: '120px' }}
          >
            <option value="">全部类型</option>
            <option value="image">图片</option>
            <option value="video">视频</option>
          </select>
          <div className="flex items-center gap-2 px-3 py-2 rounded-md flex-1 sm:max-w-[320px]" style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)' }}>
            <Search size={14} style={{ color: 'var(--text-tertiary)' }} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索作品名或作者"
              className="text-sm outline-none bg-transparent flex-1"
              style={{ color: 'var(--text-primary)' }}
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="cursor-pointer" style={{ color: 'var(--text-tertiary)' }}>
                <X size={14} />
              </button>
            )}
          </div>
          <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
            共 {filteredWorks.length} 件作品
          </span>
        </div>
      </div>

      {/* Works Grid */}
      <section className="pb-20">
        <div className="max-w-[1400px] mx-auto px-6">
          {filteredWorks.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredWorks.map((work, idx) => (
                <WorkCard
                  key={work.id}
                  work={work}
                  index={idx}
                  onClick={() => openLightbox(idx)}
                  visitorId={visitorId}
                  onLikeChange={fetchGallery}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-20" style={{ color: 'var(--text-tertiary)' }}>
              <div className="text-5xl mb-4 opacity-50">🎨</div>
              <p>暂无符合条件的作品</p>
            </div>
          )}
        </div>
      </section>

      <SiteFooter />

      {/* Lightbox */}
      {currentWork && (
        <Lightbox
          work={currentWork}
          onClose={closeLightbox}
          onPrev={prevWork}
          onNext={nextWork}
        />
      )}

      {/* Poster Preview Modal */}
      {posterModalOpen && (
        <div
          className="fixed inset-0 z-[250] flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)' }}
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
                展厅分享海报预览
              </h3>
              <button onClick={() => setPosterModalOpen(false)} className="text-sm" style={{ color: 'var(--text-tertiary)' }}>✕</button>
            </div>
            <div className="p-5 overflow-y-auto flex-1 flex items-center justify-center">
              <img
                src={`${window.location.origin}/api/galleries/${id}/poster`}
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
    </div>
  );
}
