import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../utils/api';
import SiteFooter from '../components/SiteFooter';
import { ArrowRight } from 'lucide-react';

interface Gallery {
  id: number;
  name: string;
  description: string;
  coverImage: string;
  posterImage: string;
  createdAt: string;
  workCount?: number;
}

interface GalleryStats {
  totalGalleries: number;
  totalWorks: number;
  totalThemes: number;
}

export default function GalleriesList() {
  const [galleries, setGalleries] = useState<Gallery[]>([]);
  const [stats, setStats] = useState<GalleryStats>({ totalGalleries: 0, totalWorks: 0, totalThemes: 0 });

  useEffect(() => {
    apiFetch('/galleries').then((data) => {
      setGalleries(data.galleries);
      const totalWorks = data.galleries.reduce((sum: number, g: Gallery) => sum + (g.workCount || 0), 0);
      setStats({
        totalGalleries: data.galleries.length,
        totalWorks,
        totalThemes: new Set(data.galleries.map((g: Gallery) => g.name)).size,
      });
    });
  }, []);

  return (
    <div className="pt-16 min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      {/* Hero */}
      <section
        className="pt-[80px] pb-[40px] text-center"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <div className="max-w-[1400px] mx-auto px-6">
          <h1
            className="font-bold leading-tight mb-4"
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: 'clamp(2rem, 5vw, 3.5rem)',
              letterSpacing: '-0.03em',
              color: 'var(--text-primary)',
            }}
          >
            主题汇聚，灵感绽放
          </h1>
          <p
            className="text-lg font-light mx-auto mb-8 max-w-[600px]"
            style={{ color: 'var(--text-secondary)' }}
          >
            从赛事竞技到班级风采，从创意活动到专题展览，每一个主题展厅都是一段独特的创作故事，等待你来探索与发现。
          </p>
          <div className="flex justify-center gap-12 mt-10">
            {[
              { num: stats.totalGalleries, label: '主题展厅' },
              { num: stats.totalWorks, label: '收录作品' },
              { num: stats.totalThemes, label: '创意主题' },
            ].map((item) => (
              <div key={item.label} className="text-center">
                <div
                  className="text-3xl font-semibold leading-none"
                  style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent)' }}
                >
                  {item.num}
                </div>
                <div
                  className="text-xs mt-1 uppercase tracking-widest"
                  style={{ color: 'var(--text-tertiary)' }}
                >
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Cards Grid */}
      <section className="pb-20 pt-10">
        <div className="max-w-[1400px] mx-auto px-6">
          {galleries.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {galleries.map((gallery) => (
                <Link
                  key={gallery.id}
                  to={`/gallery/${gallery.id}`}
                  className="group block overflow-hidden no-underline transition-all"
                  style={{
                    background: 'var(--card-bg)',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid var(--border)',
                    boxShadow: 'var(--card-shadow)',
                  }}
                  onMouseEnter={(e) => {
                    const el = e.currentTarget;
                    el.style.transform = 'translateY(-6px)';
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
                  {/* Cover Image */}
                  <div
                    className="relative overflow-hidden"
                    style={{ aspectRatio: '16/10', background: 'var(--bg-tertiary)' }}
                  >
                    {gallery.coverImage ? (
                      <img
                        src={gallery.coverImage}
                        alt={gallery.name}
                        className="w-full h-full object-cover block transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="text-5xl opacity-30">🏛️</span>
                      </div>
                    )}
                    <div
                      className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                      style={{ background: 'rgba(0,0,0,0.3)' }}
                    >
                      <span className="text-white text-sm font-medium flex items-center gap-1.5">
                        查看展厅 <ArrowRight size={14} />
                      </span>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="p-5">
                    <h3
                      className="text-lg font-bold mb-2 truncate"
                      style={{ fontFamily: 'var(--font-serif)', color: 'var(--text-primary)' }}
                    >
                      {gallery.name}
                    </h3>
                    {gallery.description && (
                      <p className="text-sm mb-3 line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                        {gallery.description}
                      </p>
                    )}
                    <div className="flex items-center justify-between text-xs" style={{ color: 'var(--text-tertiary)' }}>
                      <span>{gallery.workCount || 0} 件作品</span>
                      <span style={{ fontFamily: 'var(--font-mono)' }}>
                        {gallery.createdAt?.slice(0, 10)}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-20" style={{ color: 'var(--text-tertiary)' }}>
              <div className="text-5xl mb-4 opacity-50">🏛️</div>
              <p>暂无主题展厅</p>
            </div>
          )}
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
