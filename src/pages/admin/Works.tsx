import { useEffect, useState, useRef, useCallback } from 'react';
import { apiFetch, apiUpload } from '../../utils/api';
import { Plus, Pencil, Trash2, Upload, Image as ImageIcon, Settings2, X, Check, Filter, ChevronLeft, ChevronRight, Search, Eye } from 'lucide-react';

interface Work {
  id: number;
  title: string;
  authorId: number | null;
  batchId: number | null;
  authorName?: string;
  batchName?: string;
  type: string;
  date: string;
  description: string;
  tools: string;
  filePath?: string;
  thumbnailPath?: string;
  views?: number;
}

interface Author {
  id: number;
  name: string;
}

interface Batch {
  id: number;
  name: string;
}

interface WatermarkConfig {
  enabled: boolean;
  text: string;
  fontSize: number;
  color: string;
  position: string;
  opacity: number;
  angle: number;
  gap: number;
}

function resolveColor(color: string): { r: number; g: number; b: number; a: number } {
  const rgbaMatch = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
  if (rgbaMatch) {
    return {
      r: parseInt(rgbaMatch[1]),
      g: parseInt(rgbaMatch[2]),
      b: parseInt(rgbaMatch[3]),
      a: rgbaMatch[4] !== undefined ? parseFloat(rgbaMatch[4]) : 1,
    };
  }
  const hexMatch = color.match(/^#([0-9a-fA-F]{6})$/);
  if (hexMatch) {
    const hex = hexMatch[1];
    return {
      r: parseInt(hex.slice(0, 2), 16),
      g: parseInt(hex.slice(2, 4), 16),
      b: parseInt(hex.slice(4, 6), 16),
      a: 1,
    };
  }
  return { r: 255, g: 255, b: 255, a: 0.5 };
}

function WatermarkPreview({ config }: { config: WatermarkConfig }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 400;
    const height = 280;
    canvas.width = width;
    canvas.height = height;

    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, '#E8E4DC');
    gradient.addColorStop(0.5, '#D4CFC6');
    gradient.addColorStop(1, '#C4BEB4');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.beginPath();
    ctx.arc(width * 0.3, height * 0.4, 60, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(width * 0.7, height * 0.6, 80, 0, Math.PI * 2);
    ctx.fill();

    if (!config.enabled) {
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('水印已禁用', width / 2, height / 2);
      return;
    }

    const previewText = '示例作品 · 张三 · 2024春季班';
    const { r, g, b, a } = resolveColor(config.color);
    const finalOpacity = a * config.opacity;

    ctx.save();
    ctx.font = `${config.fontSize}px sans-serif`;
    ctx.fillStyle = `rgba(${r},${g},${b},${finalOpacity})`;
    ctx.textBaseline = 'middle';

    const padding = 30;

    if (config.position === 'tile') {
      const stepX = config.gap + config.fontSize * previewText.length * 0.6;
      const stepY = config.gap + config.fontSize * 1.5;
      for (let y = -stepY; y < height + stepY; y += stepY) {
        for (let x = -stepX; x < width + stepX; x += stepX) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate((config.angle * Math.PI) / 180);
          ctx.fillText(previewText, 0, 0);
          ctx.restore();
        }
      }
    } else {
      let x = width / 2;
      let y = height / 2;
      let textAlign: CanvasTextAlign = 'center';

      switch (config.position) {
        case 'topLeft':
          x = padding;
          y = padding + config.fontSize / 2;
          textAlign = 'left';
          break;
        case 'topRight':
          x = width - padding;
          y = padding + config.fontSize / 2;
          textAlign = 'right';
          break;
        case 'bottomLeft':
          x = padding;
          y = height - padding;
          textAlign = 'left';
          break;
        case 'bottomRight':
          x = width - padding;
          y = height - padding;
          textAlign = 'right';
          break;
        default:
          x = width / 2;
          y = height / 2;
          textAlign = 'center';
      }

      ctx.textAlign = textAlign;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((config.angle * Math.PI) / 180);
      ctx.fillText(previewText, 0, 0);
      ctx.restore();
    }

    ctx.restore();
  }, [config]);

  return (
    <div className="h-full flex flex-col">
      <label className="block text-xs font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>水印预览</label>
      <div
        className="flex-1 rounded-md overflow-hidden flex items-center justify-center"
        style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)', minHeight: '280px' }}
      >
        <canvas
          ref={canvasRef}
          style={{ width: '100%', height: 'auto', maxHeight: '100%', display: 'block' }}
        />
      </div>
      <p className="text-xs mt-2" style={{ color: 'var(--text-tertiary)' }}>
        修改左侧配置，预览将实时更新
      </p>
    </div>
  );
}

export default function Works() {
  const [works, setWorks] = useState<Work[]>([]);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    title: '',
    authorId: '',
    batchId: '',
    type: 'image',
    date: '',
    description: '',
    tools: '',
  });

  const [filterBatchId, setFilterBatchId] = useState('');
  const [filterType, setFilterType] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');

  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const [batchMode, setBatchMode] = useState(false);
  const [selectedWorks, setSelectedWorks] = useState<Set<number>>(new Set());
  const [watermarkModalOpen, setWatermarkModalOpen] = useState(false);
  const [watermarkConfig, setWatermarkConfig] = useState<WatermarkConfig>({
    enabled: true,
    text: '{title} · {author}',
    fontSize: 24,
    color: 'rgba(255,255,255,0.5)',
    position: 'center',
    opacity: 0.5,
    angle: -30,
    gap: 100,
  });
  const [batchWatermarking, setBatchWatermarking] = useState(false);

  const fetchData = useCallback(() => {
    const params = new URLSearchParams();
    params.set('page', String(page));
    params.set('pageSize', String(pageSize));
    if (filterBatchId) params.set('batchId', filterBatchId);
    if (filterType) params.set('type', filterType);
    if (searchKeyword.trim()) params.set('search', searchKeyword.trim());

    apiFetch('/works?' + params.toString()).then((data) => {
      setWorks(data.works);
      setTotal(data.total);
    });
    apiFetch('/authors').then((data) => setAuthors(data.authors));
    apiFetch('/batches').then((data) => setBatches(data.batches));
    apiFetch('/watermark/config').then((data) => {
      if (data) setWatermarkConfig(data);
    });
  }, [page, pageSize, filterBatchId, filterType, searchKeyword]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleFilterChange = (setter: (v: string) => void, value: string) => {
    setter(value);
    setPage(1);
  };

  const openModal = (work?: Work) => {
    if (work) {
      setEditingId(work.id);
      setForm({
        title: work.title,
        authorId: work.authorId ? String(work.authorId) : '',
        batchId: work.batchId ? String(work.batchId) : '',
        type: work.type,
        date: work.date || '',
        description: work.description || '',
        tools: work.tools || '',
      });
    } else {
      setEditingId(null);
      setForm({
        title: '',
        authorId: authors[0]?.id ? String(authors[0].id) : '',
        batchId: batches[0]?.id ? String(batches[0].id) : '',
        type: 'image',
        date: new Date().toISOString().split('T')[0],
        description: '',
        tools: '',
      });
    }
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingId(null);
  };

  const saveWork = async () => {
    if (!form.title.trim()) return;
    const payload = {
      ...form,
      authorId: form.authorId ? parseInt(form.authorId) : null,
      batchId: form.batchId ? parseInt(form.batchId) : null,
    };

    if (editingId) {
      await apiFetch(`/works/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) });
    } else {
      await apiFetch('/works', { method: 'POST', body: JSON.stringify(payload) });
    }
    closeModal();
    fetchData();
  };

  const deleteWork = async (id: number) => {
    if (!confirm('确定删除该作品？此操作不可恢复。')) return;
    await apiFetch(`/works/${id}`, { method: 'DELETE' });
    fetchData();
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const formData = new FormData();
      Array.from(files).forEach((f) => formData.append('files', f));
      await apiUpload('/works/upload', formData);
      fetchData();
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFiles(e.dataTransfer.files);
  };

  const toggleSelectWork = (id: number) => {
    setSelectedWorks((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = (checked: boolean) => {
    if (checked) setSelectedWorks(new Set(works.map((w) => w.id)));
    else setSelectedWorks(new Set());
  };

  const enterBatchMode = () => {
    setBatchMode(true);
    setSelectedWorks(new Set());
  };

  const exitBatchMode = () => {
    setBatchMode(false);
    setSelectedWorks(new Set());
  };

  const applyBatchWatermark = async () => {
    if (selectedWorks.size === 0) return;
    setBatchWatermarking(true);
    try {
      await apiFetch('/works/watermark-batch', {
        method: 'POST',
        body: JSON.stringify({ ids: Array.from(selectedWorks) }),
      });
      alert(`已成功为 ${selectedWorks.size} 个作品添加水印`);
      fetchData();
      exitBatchMode();
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setBatchWatermarking(false);
    }
  };

  const saveWatermarkConfig = async () => {
    try {
      await apiFetch('/watermark/config', {
        method: 'POST',
        body: JSON.stringify(watermarkConfig),
      });
      setWatermarkModalOpen(false);
    } catch (e) {
      alert((e as Error).message);
    }
  };

  const thStyle = { color: 'var(--text-tertiary)', whiteSpace: 'nowrap' as const };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold" style={{ fontFamily: 'var(--font-serif)', color: 'var(--text-primary)' }}>
          作品管理
        </h3>
        <div className="flex gap-2">
          {batchMode ? (
            <>
              {selectedWorks.size > 0 && (
                <button
                  onClick={applyBatchWatermark}
                  disabled={batchWatermarking}
                  className="px-4 py-2.5 rounded-md text-sm font-medium text-white flex items-center gap-2 transition-all cursor-pointer disabled:opacity-60"
                  style={{ background: 'var(--accent)' }}
                >
                  <Check size={16} />
                  确认加水印 ({selectedWorks.size})
                </button>
              )}
              <button
                onClick={exitBatchMode}
                className="px-4 py-2.5 rounded-md text-sm font-medium flex items-center gap-2 transition-all cursor-pointer"
                style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}
              >
                <X size={16} />
                取消选择
              </button>
            </>
          ) : (
            <button
              onClick={enterBatchMode}
              className="px-4 py-2.5 rounded-md text-sm font-medium flex items-center gap-2 transition-all cursor-pointer"
              style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}
            >
              <Check size={16} />
              批量加水印
            </button>
          )}
          <button
            onClick={() => setWatermarkModalOpen(true)}
            className="px-4 py-2.5 rounded-md text-sm font-medium flex items-center gap-2 transition-all cursor-pointer"
            style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}
          >
            <Settings2 size={16} />
            水印配置
          </button>
          <button
            onClick={() => openModal()}
            className="px-4 py-2.5 rounded-md text-sm font-medium text-white flex items-center gap-2 transition-all cursor-pointer"
            style={{ background: 'var(--accent)' }}
            onMouseEnter={(e) => { (e.target as HTMLElement).style.background = 'var(--accent-hover)'; }}
            onMouseLeave={(e) => { (e.target as HTMLElement).style.background = 'var(--accent)'; }}
          >
            <Plus size={16} />
            添加作品
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <Filter size={16} style={{ color: 'var(--text-tertiary)' }} />
        <select
          value={filterBatchId}
          onChange={(e) => handleFilterChange(setFilterBatchId, e.target.value)}
          className="px-3 py-2 rounded-md text-sm outline-none cursor-pointer"
          style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)', color: 'var(--text-primary)', minWidth: '140px' }}
        >
          <option value="">全部班期</option>
          {batches.map((b) => (
            <option key={b.id} value={b.id}>{b.name}</option>
          ))}
        </select>
        <select
          value={filterType}
          onChange={(e) => handleFilterChange(setFilterType, e.target.value)}
          className="px-3 py-2 rounded-md text-sm outline-none cursor-pointer"
          style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)', color: 'var(--text-primary)', minWidth: '120px' }}
        >
          <option value="">全部类型</option>
          <option value="image">图片</option>
          <option value="video">视频</option>
        </select>
        <div className="flex items-center gap-2 px-3 py-2 rounded-md" style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)', minWidth: '200px' }}>
          <Search size={14} style={{ color: 'var(--text-tertiary)' }} />
          <input
            type="text"
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { setPage(1); fetchData(); } }}
            placeholder="搜索作品名或作者"
            className="text-sm outline-none bg-transparent flex-1"
            style={{ color: 'var(--text-primary)' }}
          />
          {searchKeyword && (
            <button onClick={() => { setSearchKeyword(''); setPage(1); }} className="cursor-pointer" style={{ color: 'var(--text-tertiary)' }}>
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      <div
        className="p-12 text-center mb-6 transition-all cursor-pointer"
        style={{
          border: `2px dashed ${dragOver ? 'var(--accent)' : 'var(--border)'}`,
          borderRadius: 'var(--radius-lg)',
          background: dragOver ? 'var(--accent-light)' : 'var(--bg-primary)',
        }}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <Upload size={40} className="mx-auto mb-3" style={{ color: 'var(--text-tertiary)' }} />
        <h4 className="text-base font-medium mb-1.5" style={{ color: 'var(--text-primary)' }}>
          {uploading ? '上传中...' : '拖拽文件到此处批量上传'}
        </h4>
        <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>
          支持 JPG、PNG、WebP、MP4 格式，单次最多上传 50 个文件
        </p>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*,video/*"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      <div
        className="overflow-hidden"
        style={{
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-md)',
        }}
      >
        <table className="w-full border-collapse">
          <thead>
            <tr style={{ background: 'var(--bg-primary)' }}>
              {batchMode && (
                <th className="text-left px-3 py-3.5 text-[0.6875rem] uppercase tracking-widest font-semibold" style={{ ...thStyle, width: '44px' }}>
                  <input
                    type="checkbox"
                    checked={works.length > 0 && selectedWorks.size === works.length}
                    onChange={(e) => toggleSelectAll(e.target.checked)}
                    className="cursor-pointer"
                  />
                </th>
              )}
              <th className="text-left px-4 py-3.5 text-[0.6875rem] uppercase tracking-widest font-semibold" style={{ ...thStyle, width: '72px' }}>缩略图</th>
              <th className="text-left px-4 py-3.5 text-[0.6875rem] uppercase tracking-widest font-semibold" style={{ ...thStyle, minWidth: '160px' }}>作品名称</th>
              <th className="text-left px-4 py-3.5 text-[0.6875rem] uppercase tracking-widest font-semibold" style={{ ...thStyle, width: '120px' }}>作者</th>
              <th className="text-left px-4 py-3.5 text-[0.6875rem] uppercase tracking-widest font-semibold" style={{ ...thStyle, width: '120px' }}>班期</th>
              <th className="text-left px-4 py-3.5 text-[0.6875rem] uppercase tracking-widest font-semibold" style={{ ...thStyle, width: '90px' }}>类型</th>
              <th className="text-left px-4 py-3.5 text-[0.6875rem] uppercase tracking-widest font-semibold" style={{ ...thStyle, width: '120px' }}>日期</th>
              <th className="text-left px-4 py-3.5 text-[0.6875rem] uppercase tracking-widest font-semibold" style={{ ...thStyle, width: '80px' }}>浏览</th>
              <th className="text-left px-4 py-3.5 text-[0.6875rem] uppercase tracking-widest font-semibold" style={{ ...thStyle, width: '160px' }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {works.map((work) => (
              <tr
                key={work.id}
                className="transition-colors"
                style={{ borderBottom: '1px solid var(--border-light)' }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = 'var(--accent-light)'; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
              >
                {batchMode && (
                  <td className="px-3 py-3.5">
                    <input
                      type="checkbox"
                      checked={selectedWorks.has(work.id)}
                      onChange={() => toggleSelectWork(work.id)}
                      className="cursor-pointer"
                    />
                  </td>
                )}
                <td className="px-4 py-3.5">
                  <div className="w-12 h-12 rounded-md overflow-hidden flex items-center justify-center" style={{ background: 'var(--bg-tertiary)' }}>
                    {work.thumbnailPath || work.filePath ? (
                      <img src={work.thumbnailPath || work.filePath} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon size={16} style={{ color: 'var(--text-tertiary)' }} />
                    )}
                  </div>
                </td>
                <td className="px-4 py-3.5 text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{work.title}</td>
                <td className="px-4 py-3.5 text-sm" style={{ color: 'var(--text-secondary)' }}>{work.authorName || '-'}</td>
                <td className="px-4 py-3.5 text-sm" style={{ color: 'var(--text-secondary)' }}>{work.batchName || '-'}</td>
                <td className="px-4 py-3.5 text-sm" style={{ color: 'var(--text-secondary)' }}>{work.type === 'video' ? '视频' : '图片'}</td>
                <td className="px-4 py-3.5 text-sm" style={{ color: 'var(--text-secondary)' }}>{work.date}</td>
                <td className="px-4 py-3.5 text-sm" style={{ color: 'var(--text-secondary)' }}>
                  <span className="flex items-center gap-1">
                    <Eye size={12} />
                    {work.views || 0}
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex gap-1.5" style={{ flexWrap: 'nowrap', flexShrink: 0 }}>
                    <button
                      onClick={() => openModal(work)}
                      className="px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer"
                      style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border)', whiteSpace: 'nowrap', flexShrink: 0 }}
                    >
                      <Pencil size={12} className="inline mr-1" />
                      编辑
                    </button>
                    <button
                      onClick={() => deleteWork(work.id)}
                      className="px-2.5 py-1 rounded-md text-xs font-medium text-white transition-all cursor-pointer"
                      style={{ background: 'var(--danger)', whiteSpace: 'nowrap', flexShrink: 0 }}
                    >
                      <Trash2 size={12} className="inline mr-1" />
                      删除
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {works.length === 0 && (
          <div className="text-center py-12 text-sm" style={{ color: 'var(--text-tertiary)' }}>
            暂无作品
          </div>
        )}
      </div>

      {/* Pagination */}
      {total > 0 && (
        <div className="flex items-center justify-between mt-4 px-2">
          <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
            共 {total} 条，第 {page} / {totalPages} 页
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="px-3 py-2 rounded-md text-xs font-medium flex items-center gap-1 transition-all cursor-pointer disabled:opacity-40"
              style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}
            >
              <ChevronLeft size={14} />
              上一页
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="px-3 py-2 rounded-md text-xs font-medium flex items-center gap-1 transition-all cursor-pointer disabled:opacity-40"
              style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}
            >
              下一页
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Watermark Modal - Left config + Right preview */}
      {watermarkModalOpen && (
        <div
          className="fixed inset-0 z-[300] flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
          onClick={() => setWatermarkModalOpen(false)}
        >
          <div
            className="w-full max-w-[900px] max-h-[90vh] overflow-hidden flex flex-col"
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)',
              boxShadow: '0 24px 48px rgba(0,0,0,0.15)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 flex-shrink-0" style={{ borderBottom: '1px solid var(--border)' }}>
              <h3 className="text-base font-bold" style={{ fontFamily: 'var(--font-serif)', color: 'var(--text-primary)' }}>
                水印配置
              </h3>
              <button onClick={() => setWatermarkModalOpen(false)} className="text-sm" style={{ color: 'var(--text-tertiary)' }}>✕</button>
            </div>

            {/* Body - Left config + Right preview */}
            <div className="flex-1 overflow-y-auto">
              <div className="flex flex-col md:flex-row">
                {/* Left: Config Form */}
                <div className="w-full md:w-[55%] px-6 py-5 space-y-5" style={{ borderRight: '1px solid var(--border-light)' }}>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={watermarkConfig.enabled}
                      onChange={(e) => setWatermarkConfig({ ...watermarkConfig, enabled: e.target.checked })}
                      className="cursor-pointer"
                    />
                    <span className="text-sm" style={{ color: 'var(--text-primary)' }}>启用水印</span>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>{"水印文字（支持 {title} {author} {batch} 变量）"}</label>
                    <input
                      value={watermarkConfig.text}
                      onChange={(e) => setWatermarkConfig({ ...watermarkConfig, text: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-md text-sm outline-none"
                      style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>字体大小</label>
                      <input
                        type="number"
                        value={watermarkConfig.fontSize}
                        onChange={(e) => setWatermarkConfig({ ...watermarkConfig, fontSize: parseInt(e.target.value) || 24 })}
                        className="w-full px-3.5 py-2.5 rounded-md text-sm outline-none"
                        style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>透明度 (0-1)</label>
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        max="1"
                        value={watermarkConfig.opacity}
                        onChange={(e) => setWatermarkConfig({ ...watermarkConfig, opacity: parseFloat(e.target.value) })}
                        className="w-full px-3.5 py-2.5 rounded-md text-sm outline-none"
                        style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>位置</label>
                    <select
                      value={watermarkConfig.position}
                      onChange={(e) => setWatermarkConfig({ ...watermarkConfig, position: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-md text-sm outline-none"
                      style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
                    >
                      <option value="center">居中</option>
                      <option value="topLeft">左上</option>
                      <option value="topRight">右上</option>
                      <option value="bottomLeft">左下</option>
                      <option value="bottomRight">右下</option>
                      <option value="tile">全屏平铺</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>旋转角度</label>
                      <input
                        type="number"
                        value={watermarkConfig.angle}
                        onChange={(e) => setWatermarkConfig({ ...watermarkConfig, angle: parseInt(e.target.value) || 0 })}
                        className="w-full px-3.5 py-2.5 rounded-md text-sm outline-none"
                        style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>平铺间距</label>
                      <input
                        type="number"
                        value={watermarkConfig.gap}
                        onChange={(e) => setWatermarkConfig({ ...watermarkConfig, gap: parseInt(e.target.value) || 100 })}
                        className="w-full px-3.5 py-2.5 rounded-md text-sm outline-none"
                        style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>颜色</label>
                    <input
                      type="text"
                      value={watermarkConfig.color}
                      onChange={(e) => setWatermarkConfig({ ...watermarkConfig, color: e.target.value })}
                      placeholder="rgba(255,255,255,0.5) 或 #FFFFFF"
                      className="w-full px-3.5 py-2.5 rounded-md text-sm outline-none"
                      style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
                    />
                  </div>
                </div>

                {/* Right: Preview */}
                <div className="w-full md:w-[45%] px-6 py-5 flex flex-col" style={{ minHeight: '400px' }}>
                  <WatermarkPreview config={watermarkConfig} />
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex justify-end gap-2.5 px-6 py-4 flex-shrink-0" style={{ borderTop: '1px solid var(--border)' }}>
              <button
                onClick={() => setWatermarkModalOpen(false)}
                className="px-5 py-2.5 rounded-md text-sm font-medium transition-all cursor-pointer"
                style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}
              >
                取消
              </button>
              <button
                onClick={saveWatermarkConfig}
                className="px-5 py-2.5 rounded-md text-sm font-medium text-white transition-all cursor-pointer"
                style={{ background: 'var(--accent)' }}
                onMouseEnter={(e) => { (e.target as HTMLElement).style.background = 'var(--accent-hover)'; }}
                onMouseLeave={(e) => { (e.target as HTMLElement).style.background = 'var(--accent)'; }}
              >
                保存配置
              </button>
            </div>
          </div>
        </div>
      )}

      {modalOpen && (
        <div
          className="fixed inset-0 z-[300] flex items-center justify-center"
          style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
          onClick={closeModal}
        >
          <div
            className="w-[90%] max-w-[560px] max-h-[90vh] overflow-y-auto"
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)',
              boxShadow: '0 24px 48px rgba(0,0,0,0.15)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-5" style={{ borderBottom: '1px solid var(--border)' }}>
              <h3 className="text-base font-bold" style={{ fontFamily: 'var(--font-serif)', color: 'var(--text-primary)' }}>
                {editingId ? '编辑作品' : '添加作品'}
              </h3>
              <button onClick={closeModal} className="text-sm" style={{ color: 'var(--text-tertiary)' }}>✕</button>
            </div>
            <div className="px-6 py-6 space-y-5">
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>作品名称 *</label>
                <input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-md text-sm outline-none"
                  style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>作者 *</label>
                <select
                  value={form.authorId}
                  onChange={(e) => setForm({ ...form, authorId: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-md text-sm outline-none"
                  style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
                >
                  <option value="">请选择</option>
                  {authors.map((a) => (
                    <option key={a.id} value={a.id}>{a.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>所属班期 *</label>
                <select
                  value={form.batchId}
                  onChange={(e) => setForm({ ...form, batchId: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-md text-sm outline-none"
                  style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
                >
                  <option value="">请选择</option>
                  {batches.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>作品类型</label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-md text-sm outline-none"
                  style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
                >
                  <option value="image">图片</option>
                  <option value="video">视频</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>创作日期</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-md text-sm outline-none"
                  style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>创作说明</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={3}
                  className="w-full px-3.5 py-2.5 rounded-md text-sm outline-none resize-none"
                  style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>使用工具（逗号分隔）</label>
                <input
                  value={form.tools}
                  onChange={(e) => setForm({ ...form, tools: e.target.value })}
                  placeholder="Midjourney, Runway, Stable Diffusion"
                  className="w-full px-3.5 py-2.5 rounded-md text-sm outline-none"
                  style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2.5 px-6 py-4" style={{ borderTop: '1px solid var(--border)' }}>
              <button
                onClick={closeModal}
                className="px-5 py-2.5 rounded-md text-sm font-medium transition-all cursor-pointer"
                style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}
              >
                取消
              </button>
              <button
                onClick={saveWork}
                className="px-5 py-2.5 rounded-md text-sm font-medium text-white transition-all cursor-pointer"
                style={{ background: 'var(--accent)' }}
                onMouseEnter={(e) => { (e.target as HTMLElement).style.background = 'var(--accent-hover)'; }}
                onMouseLeave={(e) => { (e.target as HTMLElement).style.background = 'var(--accent)'; }}
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
