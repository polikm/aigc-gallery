import { useEffect, useState } from 'react';
import { apiFetch } from '../utils/api';

interface Stats {
  totalWorks: number;
  totalAuthors: number;
  totalBatches: number;
  totalViews: number;
}

export default function Hero() {
  const [stats, setStats] = useState<Stats>({ totalWorks: 0, totalAuthors: 0, totalBatches: 0, totalViews: 0 });

  useEffect(() => {
    Promise.all([
      apiFetch('/stats'),
      apiFetch('/stats/views'),
    ]).then(([statsData, viewsData]) => {
      setStats({
        ...statsData,
        totalViews: viewsData.totalViews || 0,
      });
    });
  }, []);

  const statItems = [
    { num: stats.totalWorks, label: '收录作品' },
    { num: stats.totalAuthors, label: '学员作者' },
    { num: stats.totalBatches, label: '班期' },
    { num: stats.totalViews, label: '总浏览量' },
  ];

  return (
    <section
      className="pt-[120px] pb-[60px] text-center"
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
          数字创作的成长印记
        </h1>
        <p
          className="text-lg font-light mx-auto mb-8 max-w-[600px]"
          style={{ color: 'var(--text-secondary)' }}
        >
          记录每一位学员与AI协作的创作旅程，从第一张生成图到完整视频作品，见证想象力的数字化蜕变。
        </p>
        <div className="flex justify-center gap-12 mt-10">
          {statItems.map((item) => (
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
  );
}
