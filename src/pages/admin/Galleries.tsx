import { useEffect, useState, useRef, useCallback } from 'react';
import { apiFetch, apiUpload } from '../../utils/api';
import {
  Plus,
  Pencil,
  Trash2,
  Building2,
  ImageIcon,
  X,
  Check,
  Search,
  Eye,
} from 'lucide-react';

interface Gallery {
  id: number;
  name: string;
  description: string;
  coverImage: string;
  posterImage: string;
  createdAt: string;
  workCount?: number;
}

interface Work {
  id: number;
  title: string;
  authorName?: string;
  batchName?: string;
  type: string;
  thumbnailPath?: string;
  filePath?: string;
}

export default function Galleries() {
  const [galleries, setGalleries] = useState<Gallery[]>([]);
  const [works, setWorks] = useState<Work[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchKeyword, setSearchKeyword] = useState('');

  const [form, setForm] = useState({
    name: '',
    description: '',
    coverImage: '',
    posterImage: '',
    workIds: [] as number[],
  });

  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [posterFile, setPosterFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState('');
  const [posterPreview, setPosterPreview] = useState('');

  const [workSelectorOpen, setWorkSelectorOpen] = useState(false);
  const [workSearch, setWorkSearch] = useState('');

  const coverInputRef = useRef<HTMLInputElement>(null);
  const posterInputRef = useRef<HTMLInputElement>(null);

  const fetchData = useCallback(() => {
    apiFetch('/galleries').then((data) => setGalleries(data.galleries));
    apiFetch('/works?limit=9999').then((data) => setWorks(data.works));
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openModal = (gallery?: Gallery) => {
    if (gallery) {
      setEditingId(gallery.id);
      setForm({
        name: gallery.name,
        description: gallery.description || '',
        coverImage: gallery.coverImage || '',
        posterImage: gallery.posterImage || '',
        workIds: [],
      });
      setCoverPreview(gallery.coverImage || '');
      setPosterPreview(gallery.posterImage || '');
      // Fetch current works for this gallery
      apiFetch(`/galleries/${gallery.id}`).then((data) => {
        if (data.works) {
          setForm((prev) => ({
            ...prev,
            workIds: data.works.map((w: Work) => w.id),
          }));
        }
      });
    } else {
      setEditingId(null);
      setForm({
        name: '',
        description: '',
        coverImage: '',
        posterImage: '',
        workIds: [],
      });
      setCoverPreview('');
      setPosterPreview('');
    }
    setCoverFile(null);
    setPosterFile(null);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingId(null);
    setWorkSelectorOpen(false);
  };

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCoverFile(file);
      setCoverPreview(URL.createObjectURL(file));
    }
  };

  const handlePosterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPosterFile(file);
      setPosterPreview(URL.createObjectURL(file));
    }
  };

  const saveGallery = async () => {
    if (!form.name.trim()) {
      alert('请输入展厅名称');
      return;
    }

    const formData = new FormData();
    formData.append('name', form.name);
    formData.append('description', form.description);
    formData.append('workIds', JSON.stringify(form.workIds));
    if (coverFile) formData.append('cover', coverFile);
    if (posterFile) formData.append('poster', posterFile);

    try {
      if (editingId) {
        await apiUpload(`/galleries/${editingId}`, formData, 'PUT');
      } else {
        await apiUpload('/galleries', formData, 'POST');
      }
      closeModal();
      fetchData();
    } catch (e) {
      alert((e as Error).message);
    }
  };

  const deleteGallery = async (id: number) => {
    if (!confirm('确定删除该展厅？此操作不可恢复。')) return;
    try {
      await apiFetch(`/galleries/${id}`, { method: 'DELETE' });
      fetchData();
    } catch (e) {
      alert((e as Error).message);
    }
  };

  const toggleWorkSelection = (workId: number) => {
    setForm((prev) => {
      const ids = prev.workIds.includes(workId)
        ? prev.workIds.filter((id) => id !== workId)
        : [...prev.workIds, workId];
      return { ...prev, workIds: ids };
    });
  };

  const filteredWorksForSelector = works.filter(
    (w) =>
      w.title.toLowerCase().includes(workSearch.toLowerCase()) ||
      (w.authorName || '').toLowerCase().includes(workSearch.toLowerCase())
  );

  const thStyle = { color: 'var(--text-tertiary)', whiteSpace: 'nowrap' as const };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold" style={{ fontFamily: 'var(--font-serif)', color: 'var(--text-primary)' }}>
          展厅管理
        </h3>
        <button
          onClick={() => openModal()}
          className="px-4 py-2.5 rounded-md text-sm font-medium text-white flex items-center gap-2 transition-all cursor-pointer"
          style={{ background: 'var(--accent)' }}
          onMouseEnter={(e) => { (e.target as HTMLElement).style.background = 'var(--accent-hover)'; }}
          onMouseLeave={(e) => { (e.target as HTMLElement).style.background = 'var(--accent)'; }}
        >
          <Plus size={16} />
          新建展厅
        </button>
      </div>

      {/* Table */}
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
              <th className="text-left px-4 py-3.5 text-[0.6875rem] uppercase tracking-widest font-semibold" style={{ ...thStyle, width: '72px' }}>封面</th>
              <th className="text-left px-4 py-3.5 text-[0.6875rem] uppercase tracking-widest font-semibold" style={{ ...thStyle, minWidth: '160px' }}>展厅名称</th>
              <th className="text-left px-4 py-3.5 text-[0.6875rem] uppercase tracking-widest font-semibold" style={{ ...thStyle, minWidth: '200px' }}>描述</th>
              <th className="text-left px-4 py-3.5 text-[0.6875rem] uppercase tracking-widest font-semibold" style={{ ...thStyle, width: '80px' }}>作品数</th>
              <th className="text-left px-4 py-3.5 text-[0.6875rem] uppercase tracking-widest font-semibold" style={{ ...thStyle, width: '160px' }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {galleries.map((gallery) => (
              <tr
                key={gallery.id}
                className="transition-colors"
                style={{ borderBottom: '1px solid var(--border-light)' }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = 'var(--accent-light)'; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
              >
                <td className="px-4 py-3.5">
                  <div className="w-12 h-12 rounded-md overflow-hidden flex items-center justify-center" style={{ background: 'var(--bg-tertiary)' }}>
                    {gallery.coverImage ? (
                      <img src={gallery.coverImage} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <Building2 size={16} style={{ color: 'var(--text-tertiary)' }} />
                    )}
                  </div>
                </td>
                <td className="px-4 py-3.5 text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{gallery.name}</td>
                <td className="px-4 py-3.5 text-sm truncate max-w-[240px]" style={{ color: 'var(--text-secondary)' }}>{gallery.description || '-'}</td>
                <td className="px-4 py-3.5 text-sm" style={{ color: 'var(--text-secondary)' }}>
                  <span className="flex items-center gap-1">
                    <Eye size={12} />
                    {gallery.workCount || 0}
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex gap-1.5" style={{ flexWrap: 'nowrap', flexShrink: 0 }}>
                    <button
                      onClick={() => openModal(gallery)}
                      className="px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer"
                      style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border)', whiteSpace: 'nowrap', flexShrink: 0 }}
                    >
                      <Pencil size={12} className="inline mr-1" />
                      编辑
                    </button>
                    <button
                      onClick={() => deleteGallery(gallery.id)}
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
        {galleries.length === 0 && (
          <div className="text-center py-12 text-sm" style={{ color: 'var(--text-tertiary)' }}>
            暂无展厅
          </div>
        )}
      </div>

      {/* Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[300] flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
          onClick={closeModal}
        >
          <div
            className="w-full max-w-[720px] max-h-[90vh] overflow-hidden flex flex-col"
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
                {editingId ? '编辑展厅' : '新建展厅'}
              </h3>
              <button onClick={closeModal} className="text-sm" style={{ color: 'var(--text-tertiary)' }}>✕</button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {/* Name */}
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>展厅名称 *</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-md text-sm outline-none"
                  style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
                  placeholder="例如：2024春季班优秀作品展"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>展厅描述</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={3}
                  className="w-full px-3.5 py-2.5 rounded-md text-sm outline-none resize-none"
                  style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
                  placeholder="描述这个展厅的主题和内容..."
                />
              </div>

              {/* Cover Image */}
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>封面图片</label>
                <div className="flex gap-3">
                  <div
                    className="w-32 h-24 rounded-md overflow-hidden flex items-center justify-center cursor-pointer"
                    style={{ background: 'var(--bg-tertiary)', border: '1px dashed var(--border)' }}
                    onClick={() => coverInputRef.current?.click()}
                  >
                    {coverPreview ? (
                      <img src={coverPreview} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon size={20} style={{ color: 'var(--text-tertiary)' }} />
                    )}
                  </div>
                  <div className="flex-1">
                    <button
                      onClick={() => coverInputRef.current?.click()}
                      className="px-4 py-2 rounded-md text-sm transition-all cursor-pointer"
                      style={{ background: 'var(--bg-primary)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}
                    >
                      {coverPreview ? '更换封面' : '上传封面'}
                    </button>
                    <p className="text-xs mt-2" style={{ color: 'var(--text-tertiary)' }}>
                      建议尺寸 800x500，用于展厅卡片展示
                    </p>
                  </div>
                </div>
                <input ref={coverInputRef} type="file" accept="image/*" className="hidden" onChange={handleCoverChange} />
              </div>

              {/* Poster Image */}
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>海报图片（可选）</label>
                <div className="flex gap-3">
                  <div
                    className="w-24 h-32 rounded-md overflow-hidden flex items-center justify-center cursor-pointer"
                    style={{ background: 'var(--bg-tertiary)', border: '1px dashed var(--border)' }}
                    onClick={() => posterInputRef.current?.click()}
                  >
                    {posterPreview ? (
                      <img src={posterPreview} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon size={20} style={{ color: 'var(--text-tertiary)' }} />
                    )}
                  </div>
                  <div className="flex-1">
                    <button
                      onClick={() => posterInputRef.current?.click()}
                      className="px-4 py-2 rounded-md text-sm transition-all cursor-pointer"
                      style={{ background: 'var(--bg-primary)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}
                    >
                      {posterPreview ? '更换海报' : '上传海报'}
                    </button>
                    <p className="text-xs mt-2" style={{ color: 'var(--text-tertiary)' }}>
                      如不上传，将自动生成分享海报
                    </p>
                  </div>
                </div>
                <input ref={posterInputRef} type="file" accept="image/*" className="hidden" onChange={handlePosterChange} />
              </div>

              {/* Work Selection */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                    关联作品 <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>(已选 {form.workIds.length} 件)</span>
                  </label>
                  <button
                    onClick={() => setWorkSelectorOpen(!workSelectorOpen)}
                    className="text-xs transition-colors cursor-pointer"
                    style={{ color: 'var(--accent)' }}
                  >
                    {workSelectorOpen ? '收起' : '选择作品'}
                  </button>
                </div>

                {workSelectorOpen && (
                  <div
                    className="rounded-md overflow-hidden"
                    style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)' }}
                  >
                    {/* Search */}
                    <div className="p-3 border-b" style={{ borderColor: 'var(--border-light)' }}>
                      <div className="flex items-center gap-2 px-3 py-2 rounded-md" style={{ border: '1px solid var(--border)', background: 'var(--bg-secondary)' }}>
                        <Search size={14} style={{ color: 'var(--text-tertiary)' }} />
                        <input
                          type="text"
                          value={workSearch}
                          onChange={(e) => setWorkSearch(e.target.value)}
                          placeholder="搜索作品名或作者"
                          className="text-sm outline-none bg-transparent flex-1"
                          style={{ color: 'var(--text-primary)' }}
                        />
                        {workSearch && (
                          <button onClick={() => setWorkSearch('')} className="cursor-pointer" style={{ color: 'var(--text-tertiary)' }}>
                            <X size={14} />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Work List */}
                    <div className="max-h-[240px] overflow-y-auto">
                      {filteredWorksForSelector.length > 0 ? (
                        filteredWorksForSelector.map((work) => {
                          const selected = form.workIds.includes(work.id);
                          return (
                            <div
                              key={work.id}
                              className="flex items-center gap-3 px-3 py-2.5 cursor-pointer transition-colors"
                              style={{
                                borderBottom: '1px solid var(--border-light)',
                                background: selected ? 'var(--accent-light)' : 'transparent',
                              }}
                              onClick={() => toggleWorkSelection(work.id)}
                            >
                              <input
                                type="checkbox"
                                checked={selected}
                                onChange={() => {}}
                                className="cursor-pointer"
                              />
                              <div className="w-8 h-8 rounded overflow-hidden flex-shrink-0" style={{ background: 'var(--bg-tertiary)' }}>
                                {work.thumbnailPath || work.filePath ? (
                                  <img src={work.thumbnailPath || work.filePath} alt="" className="w-full h-full object-cover" />
                                ) : (
                                  <ImageIcon size={14} className="w-full h-full flex items-center justify-center" style={{ color: 'var(--text-tertiary)' }} />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="text-sm truncate" style={{ color: 'var(--text-primary)' }}>{work.title}</div>
                                <div className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                                  {work.authorName || '未知'} · {work.type === 'video' ? '视频' : '图片'}
                                </div>
                              </div>
                              {selected && <Check size={14} style={{ color: 'var(--accent)' }} />}
                            </div>
                          );
                        })
                      ) : (
                        <div className="text-center py-4 text-sm" style={{ color: 'var(--text-tertiary)' }}>
                          未找到作品
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Selected Works List */}
                {form.workIds.length > 0 && !workSelectorOpen && (
                  <div
                    className="rounded-md overflow-hidden mt-2"
                    style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)' }}
                  >
                    <div className="max-h-[200px] overflow-y-auto">
                      {form.workIds.map((workId) => {
                        const work = works.find((w) => w.id === workId);
                        if (!work) return null;
                        return (
                          <div
                            key={workId}
                            className="flex items-center gap-3 px-3 py-2.5"
                            style={{ borderBottom: '1px solid var(--border-light)' }}
                          >
                            <div className="w-8 h-8 rounded overflow-hidden flex-shrink-0" style={{ background: 'var(--bg-tertiary)' }}>
                              {work.thumbnailPath || work.filePath ? (
                                <img src={work.thumbnailPath || work.filePath} alt="" className="w-full h-full object-cover" />
                              ) : (
                                <ImageIcon size={14} className="w-full h-full flex items-center justify-center" style={{ color: 'var(--text-tertiary)' }} />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="text-sm truncate" style={{ color: 'var(--text-primary)' }}>{work.title}</div>
                              <div className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                                {work.authorName || '未知'} · {work.type === 'video' ? '视频' : '图片'}
                              </div>
                            </div>
                            <button
                              onClick={() => toggleWorkSelection(workId)}
                              className="cursor-pointer hover:opacity-70 p-1 rounded"
                              style={{ color: 'var(--text-tertiary)' }}
                              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = 'var(--danger)'; }}
                              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = 'var(--text-tertiary)'; }}
                            >
                              <X size={14} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="flex justify-end gap-2.5 px-6 py-4 flex-shrink-0" style={{ borderTop: '1px solid var(--border)' }}>
              <button
                onClick={closeModal}
                className="px-5 py-2.5 rounded-md text-sm font-medium transition-all cursor-pointer"
                style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}
              >
                取消
              </button>
              <button
                onClick={saveGallery}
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
