import { useState, useEffect } from 'react';
import { Search } from 'lucide-react';

interface FilterBarProps {
  batches: { id: number; name: string }[];
  currentBatch: string;
  currentType: string;
  searchQuery: string;
  resultCount: number;
  onBatchChange: (batchId: string) => void;
  onTypeChange: (type: string) => void;
  onSearchChange: (query: string) => void;
}

export default function FilterBar({
  batches,
  currentBatch,
  currentType,
  searchQuery,
  resultCount,
  onBatchChange,
  onTypeChange,
  onSearchChange,
}: FilterBarProps) {
  const [inputValue, setInputValue] = useState(searchQuery);

  useEffect(() => {
    const timer = setTimeout(() => {
      onSearchChange(inputValue);
    }, 300);
    return () => clearTimeout(timer);
  }, [inputValue, onSearchChange]);

  const typeOptions = [
    { value: '', label: '全部' },
    { value: 'image', label: '图片' },
    { value: 'video', label: '视频' },
  ];

  return (
    <div
      className="py-6"
      style={{
        borderBottom: '1px solid var(--border)',
        background: 'var(--bg-primary)',
        position: 'sticky',
        top: '64px',
        zIndex: 50,
      }}
    >
      <div className="max-w-[1400px] mx-auto px-6">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium" style={{ color: 'var(--text-tertiary)' }}>
              搜索
            </span>
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-tertiary)' }} />
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="搜索作品或作者..."
                className="pl-9 pr-3.5 py-2 rounded-md text-sm outline-none transition-all w-[200px]"
                style={{
                  border: '1px solid var(--border)',
                  background: 'var(--bg-secondary)',
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-sans)',
                }}
                onFocus={(e) => { e.target.style.borderColor = 'var(--accent)'; }}
                onBlur={(e) => { e.target.style.borderColor = 'var(--border)'; }}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium" style={{ color: 'var(--text-tertiary)' }}>
              班期
            </span>
            <select
              value={currentBatch}
              onChange={(e) => onBatchChange(e.target.value)}
              className="px-3.5 py-2 rounded-md text-sm cursor-pointer transition-all outline-none"
              style={{
                border: '1px solid var(--border)',
                background: 'var(--bg-secondary)',
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-sans)',
              }}
            >
              <option value="">全部班期</option>
              {batches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium" style={{ color: 'var(--text-tertiary)' }}>
              类型
            </span>
            <div className="flex gap-2 flex-wrap">
              {typeOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => onTypeChange(opt.value)}
                  className="px-3.5 py-1.5 rounded-full text-xs cursor-pointer transition-all border"
                  style={{
                    borderColor: currentType === opt.value ? 'var(--accent)' : 'var(--border)',
                    background: currentType === opt.value ? 'var(--accent)' : 'var(--bg-secondary)',
                    color: currentType === opt.value ? '#fff' : 'var(--text-secondary)',
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="ml-auto text-sm" style={{ color: 'var(--text-tertiary)' }}>
            {resultCount > 0 ? `共 ${resultCount} 件作品` : ''}
          </div>
        </div>
      </div>
    </div>
  );
}
