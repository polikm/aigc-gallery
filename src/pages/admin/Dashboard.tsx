import { useEffect, useState } from 'react';
import { apiFetch } from '../../utils/api';
import { Image, Users, Tag, TrendingUp, Minus, Eye, BarChart3 } from 'lucide-react';

interface Stats {
  totalWorks: number;
  totalAuthors: number;
  totalBatches: number;
  recentWorks: Array<{
    id: number;
    title: string;
    authorName?: string;
    date: string;
    type: string;
    thumbnailPath?: string;
    filePath?: string;
  }>;
}

interface ViewStats {
  totalViews: number;
  topWorks: Array<{
    workId: number;
    title: string;
    authorName: string;
    views: number;
    thumbnailPath?: string;
    filePath?: string;
  }>;
  dailyViews: Array<{ date: string; count: number }>;
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [viewStats, setViewStats] = useState<ViewStats | null>(null);

  useEffect(() => {
    apiFetch('/stats').then((data) => setStats(data));
    apiFetch('/stats/views').then((data) => setViewStats(data));
  }, []);

  if (!stats) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-sm" style={{ color: 'var(--text-tertiary)' }}>
          加载中...
        </div>
      </div>
    );
  }

  const statCards = [
    { label: '作品总数', value: stats.totalWorks, change: '累计收录作品数量', icon: Image, color: 'var(--text-tertiary)' },
    { label: '学员人数', value: stats.totalAuthors, change: '累计注册学员数量', icon: Users, color: 'var(--text-tertiary)' },
    { label: '班期数量', value: stats.totalBatches, change: '累计班期数量', icon: Tag, color: 'var(--text-tertiary)' },
    { label: '总浏览量', value: viewStats?.totalViews ?? 0, change: '累计作品被浏览次数', icon: Eye, color: 'var(--text-tertiary)' },
  ];

  const maxDaily = viewStats ? Math.max(...viewStats.dailyViews.map((d) => d.count), 1) : 1;

  return (
    <div>
      {/* Row 1: Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {statCards.map((card) => {
          const Icon = card.icon;
          const isUp = card.change.startsWith('↑');
          const isFlat = card.change.startsWith('—');
          return (
            <div
              key={card.label}
              className="p-6 transition-all"
              style={{
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--accent)';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs uppercase tracking-widest font-semibold" style={{ color: 'var(--text-tertiary)' }}>
                  {card.label}
                </h4>
                <Icon size={14} style={{ color: 'var(--text-tertiary)' }} />
              </div>
              <div className="text-3xl font-semibold" style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
                {card.value}
              </div>
              <div className="text-xs mt-1 flex items-center gap-1" style={{ color: card.color }}>
                {isUp ? <TrendingUp size={12} /> : isFlat ? <Minus size={12} /> : <TrendingUp size={12} />}
                {card.change}
              </div>
            </div>
          );
        })}
      </div>

      {/* Row 2: Daily Views Chart */}
      {viewStats && (
        <div
          className="p-6 mb-8"
          style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
          }}
        >
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 size={16} style={{ color: 'var(--text-tertiary)' }} />
            <h4 className="text-xs uppercase tracking-widest font-semibold" style={{ color: 'var(--text-tertiary)' }}>
              近7日浏览趋势
            </h4>
          </div>
          <div className="flex items-end gap-3 h-32">
            {viewStats.dailyViews.map((day) => (
              <div key={day.date} className="flex-1 flex flex-col items-center gap-1.5">
                <div className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>{day.count}</div>
                <div
                  className="w-full rounded-t-sm transition-all"
                  style={{
                    height: `${(day.count / maxDaily) * 100}%`,
                    minHeight: day.count > 0 ? '4px' : '0',
                    background: 'var(--accent)',
                    opacity: 0.7 + (day.count / maxDaily) * 0.3,
                  }}
                />
                <div className="text-[0.625rem]" style={{ color: 'var(--text-tertiary)' }}>
                  {day.date.slice(5)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Row 3: Top Viewed Works + Recent Uploads */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-8">
        {/* Top Viewed Works */}
        {viewStats && (
          <div
            className="p-6 transition-all"
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)',
            }}
          >
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 size={16} style={{ color: 'var(--text-tertiary)' }} />
              <h4 className="text-xs uppercase tracking-widest font-semibold" style={{ color: 'var(--text-tertiary)' }}>
                作品浏览排行 TOP5
              </h4>
            </div>
            {viewStats.topWorks.length > 0 ? (
              <div className="space-y-3">
                {viewStats.topWorks.map((work, i) => (
                  <div key={work.workId} className="flex items-center gap-3">
                    <span className="text-xs font-bold w-5 text-center" style={{ color: 'var(--text-tertiary)' }}>{i + 1}</span>
                    <div className="w-10 h-10 rounded-md overflow-hidden flex-shrink-0" style={{ background: 'var(--bg-tertiary)' }}>
                      {work.thumbnailPath || work.filePath ? (
                        <img src={work.thumbnailPath || work.filePath} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs">🎨</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>{work.title}</div>
                      <div className="text-xs" style={{ color: 'var(--text-tertiary)' }}>{work.authorName || '未知'}</div>
                    </div>
                    <div className="flex items-center gap-1.5 text-sm" style={{ color: 'var(--text-secondary)' }}>
                      <Eye size={14} />
                      {work.views}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4 text-sm" style={{ color: 'var(--text-tertiary)' }}>暂无浏览数据</div>
            )}
          </div>
        )}

        {/* Recent Uploads */}
        <div
          className="p-6 transition-all"
          style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
          }}
        >
          <h4 className="text-xs uppercase tracking-widest font-semibold mb-4" style={{ color: 'var(--text-tertiary)' }}>
            最近上传
          </h4>
          {stats.recentWorks.length > 0 ? (
            <div className="space-y-3">
              {stats.recentWorks.map((work) => (
                <div
                  key={work.id}
                  className="flex items-center gap-3 py-2"
                  style={{ borderBottom: '1px solid var(--border-light)' }}
                >
                  <div className="w-10 h-10 rounded-md overflow-hidden flex-shrink-0" style={{ background: 'var(--bg-tertiary)' }}>
                    {work.thumbnailPath || work.filePath ? (
                      <img src={work.thumbnailPath || work.filePath} alt={work.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs">🎨</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>{work.title}</div>
                    <div className="text-xs" style={{ color: 'var(--text-tertiary)' }}>{work.authorName || '未知'} · {work.date}</div>
                  </div>
                  <span
                    className="px-2 py-0.5 rounded text-[0.6875rem] font-semibold flex-shrink-0"
                    style={{ background: 'var(--accent-light)', color: 'var(--accent)' }}
                  >
                    {work.type === 'video' ? '视频' : '图片'}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-sm" style={{ color: 'var(--text-tertiary)' }}>暂无作品</div>
          )}
        </div>
      </div>
    </div>
  );
}
