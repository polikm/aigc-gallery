import { useEffect, useState, useRef } from 'react';
import { apiFetch, apiUpload } from '../../utils/api';
import { Plus, Pencil, Trash2, Upload, FileSpreadsheet, X, Filter, Search } from 'lucide-react';

interface Author {
  id: number;
  name: string;
  batchId: number | null;
  batchName?: string;
  workCount?: number;
}

interface Batch {
  id: number;
  name: string;
}

export default function Authors() {
  const [authors, setAuthors] = useState<Author[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({ name: '', batchId: '' });

  const [filterBatchId, setFilterBatchId] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');

  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importDragOver, setImportDragOver] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<{ success: number; failed: number; errors: string[] } | null>(null);
  const importFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchData();
  }, [filterBatchId, searchKeyword]);

  const fetchData = () => {
    const params = new URLSearchParams();
    if (filterBatchId) params.set('batchId', filterBatchId);
    if (searchKeyword.trim()) params.set('search', searchKeyword.trim());
    const query = params.toString() ? '?' + params.toString() : '';
    apiFetch('/authors' + query).then((data) => setAuthors(data.authors));
    apiFetch('/batches').then((data) => setBatches(data.batches));
  };

  const openModal = (author?: Author) => {
    if (author) {
      setEditingId(author.id);
      setForm({ name: author.name, batchId: author.batchId ? String(author.batchId) : '' });
    } else {
      setEditingId(null);
      setForm({ name: '', batchId: batches[0]?.id ? String(batches[0].id) : '' });
    }
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingId(null);
  };

  const saveAuthor = async () => {
    if (!form.name.trim()) return;
    const payload = { name: form.name, batchId: form.batchId ? parseInt(form.batchId) : null };
    if (editingId) {
      await apiFetch(`/authors/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) });
    } else {
      await apiFetch('/authors', { method: 'POST', body: JSON.stringify(payload) });
    }
    closeModal();
    fetchData();
  };

  const deleteAuthor = async (id: number) => {
    if (!confirm('确定删除该学员？')) return;
    await apiFetch(`/authors/${id}`, { method: 'DELETE' });
    fetchData();
  };

  const handleImportFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setImporting(true);
    setImportResult(null);
    try {
      const formData = new FormData();
      formData.append('file', files[0]);
      const result = await apiUpload('/authors/import', formData);
      setImportResult(result);
      fetchData();
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setImporting(false);
    }
  };

  const handleImportDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setImportDragOver(false);
    handleImportFiles(e.dataTransfer.files);
  };

  const openImportModal = () => {
    setImportModalOpen(true);
    setImportResult(null);
  };

  const closeImportModal = () => {
    setImportModalOpen(false);
    setImportResult(null);
  };

  const thStyle = { color: 'var(--text-tertiary)', whiteSpace: 'nowrap' as const };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold" style={{ fontFamily: 'var(--font-serif)', color: 'var(--text-primary)' }}>
          学员管理
        </h3>
        <div className="flex gap-2">
          <button
            onClick={openImportModal}
            className="px-4 py-2.5 rounded-md text-sm font-medium flex items-center gap-2 transition-all cursor-pointer"
            style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}
          >
            <FileSpreadsheet size={16} />
            批量导入
          </button>
          <button
            onClick={() => openModal()}
            className="px-4 py-2.5 rounded-md text-sm font-medium text-white flex items-center gap-2 transition-all cursor-pointer"
            style={{ background: 'var(--accent)' }}
            onMouseEnter={(e) => { (e.target as HTMLElement).style.background = 'var(--accent-hover)'; }}
            onMouseLeave={(e) => { (e.target as HTMLElement).style.background = 'var(--accent)'; }}
          >
            <Plus size={16} />
            添加学员
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <Filter size={16} style={{ color: 'var(--text-tertiary)' }} />
        <select
          value={filterBatchId}
          onChange={(e) => setFilterBatchId(e.target.value)}
          className="px-3 py-2 rounded-md text-sm outline-none cursor-pointer"
          style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)', color: 'var(--text-primary)', minWidth: '160px' }}
        >
          <option value="">全部班期</option>
          {batches.map((b) => (
            <option key={b.id} value={b.id}>{b.name}</option>
          ))}
        </select>
        <div className="flex items-center gap-2 px-3 py-2 rounded-md" style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)', minWidth: '200px' }}>
          <Search size={14} style={{ color: 'var(--text-tertiary)' }} />
          <input
            type="text"
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') fetchData(); }}
            placeholder="搜索学员姓名"
            className="text-sm outline-none bg-transparent flex-1"
            style={{ color: 'var(--text-primary)' }}
          />
          {searchKeyword && (
            <button onClick={() => { setSearchKeyword(''); }} className="cursor-pointer" style={{ color: 'var(--text-tertiary)' }}>
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      <div
        className="overflow-hidden"
        style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}
      >
        <table className="w-full border-collapse">
          <thead>
            <tr style={{ background: 'var(--bg-primary)' }}>
              <th className="text-left px-5 py-3.5 text-[0.6875rem] uppercase tracking-widest font-semibold" style={{ ...thStyle, minWidth: '120px' }}>姓名</th>
              <th className="text-left px-5 py-3.5 text-[0.6875rem] uppercase tracking-widest font-semibold" style={{ ...thStyle, width: '140px' }}>所属班期</th>
              <th className="text-left px-5 py-3.5 text-[0.6875rem] uppercase tracking-widest font-semibold" style={{ ...thStyle, width: '80px' }}>作品数</th>
              <th className="text-left px-5 py-3.5 text-[0.6875rem] uppercase tracking-widest font-semibold" style={{ ...thStyle, width: '160px' }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {authors.map((author) => (
              <tr
                key={author.id}
                className="transition-colors"
                style={{ borderBottom: '1px solid var(--border-light)' }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = 'var(--accent-light)'; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
              >
                <td className="px-5 py-3.5 text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{author.name}</td>
                <td className="px-5 py-3.5 text-sm" style={{ color: 'var(--text-secondary)' }}>{author.batchName || '-'}</td>
                <td className="px-5 py-3.5 text-sm" style={{ color: 'var(--text-secondary)' }}>{author.workCount || 0}</td>
                <td className="px-5 py-3.5">
                  <div className="flex gap-1.5" style={{ flexWrap: 'nowrap', flexShrink: 0 }}>
                    <button
                      onClick={() => openModal(author)}
                      className="px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer"
                      style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border)', whiteSpace: 'nowrap', flexShrink: 0 }}
                    >
                      <Pencil size={12} className="inline mr-1" />
                      编辑
                    </button>
                    <button
                      onClick={() => deleteAuthor(author.id)}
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
        {authors.length === 0 && (
          <div className="text-center py-12 text-sm" style={{ color: 'var(--text-tertiary)' }}>暂无学员</div>
        )}
      </div>

      {/* Import Modal */}
      {importModalOpen && (
        <div
          className="fixed inset-0 z-[300] flex items-center justify-center"
          style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
          onClick={closeImportModal}
        >
          <div
            className="w-[90%] max-w-[480px] max-h-[90vh] overflow-y-auto"
            style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', boxShadow: '0 24px 48px rgba(0,0,0,0.15)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-5" style={{ borderBottom: '1px solid var(--border)' }}>
              <h3 className="text-base font-bold" style={{ fontFamily: 'var(--font-serif)', color: 'var(--text-primary)' }}>
                批量导入学员
              </h3>
              <button onClick={closeImportModal} className="text-sm" style={{ color: 'var(--text-tertiary)' }}>✕</button>
            </div>
            <div className="px-6 py-6">
              <div className="mb-4 p-3 rounded-md text-xs" style={{ background: 'var(--accent-light)', color: 'var(--text-secondary)' }}>
                <p className="font-medium mb-1" style={{ color: 'var(--text-primary)' }}>Excel 格式说明：</p>
                <p>• 第一列：学员姓名（必填）</p>
                <p>• 第二列：班期名称（可选，需与系统已有班期名称一致）</p>
                <p>• 支持 .xlsx 和 .xls 格式，文件大小不超过 5MB</p>
              </div>

              {!importResult ? (
                <div
                  className="p-10 text-center transition-all cursor-pointer"
                  style={{
                    border: `2px dashed ${importDragOver ? 'var(--accent)' : 'var(--border)'}`,
                    borderRadius: 'var(--radius-lg)',
                    background: importDragOver ? 'var(--accent-light)' : 'var(--bg-primary)',
                  }}
                  onDragOver={(e) => { e.preventDefault(); setImportDragOver(true); }}
                  onDragLeave={() => setImportDragOver(false)}
                  onDrop={handleImportDrop}
                  onClick={() => importFileRef.current?.click()}
                >
                  <Upload size={36} className="mx-auto mb-3" style={{ color: 'var(--text-tertiary)' }} />
                  <p className="text-sm font-medium mb-1" style={{ color: 'var(--text-primary)' }}>
                    {importing ? '导入中...' : '拖拽 Excel 文件到此处，或点击上传'}
                  </p>
                  <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                    仅支持 .xlsx / .xls 格式
                  </p>
                  <input
                    ref={importFileRef}
                    type="file"
                    accept=".xlsx,.xls"
                    className="hidden"
                    onChange={(e) => handleImportFiles(e.target.files)}
                  />
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-4">
                    <div className="flex-1 p-4 rounded-md text-center" style={{ background: 'var(--bg-primary)', border: '1px solid var(--border)' }}>
                      <div className="text-2xl font-bold" style={{ color: 'var(--success)' }}>{importResult.success}</div>
                      <div className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>导入成功</div>
                    </div>
                    <div className="flex-1 p-4 rounded-md text-center" style={{ background: 'var(--bg-primary)', border: '1px solid var(--border)' }}>
                      <div className="text-2xl font-bold" style={{ color: importResult.failed > 0 ? 'var(--danger)' : 'var(--text-tertiary)' }}>{importResult.failed}</div>
                      <div className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>导入失败</div>
                    </div>
                  </div>
                  {importResult.errors.length > 0 && (
                    <div className="p-3 rounded-md text-xs" style={{ background: 'var(--bg-primary)', border: '1px solid var(--border)', maxHeight: '160px', overflowY: 'auto' }}>
                      <p className="font-medium mb-2" style={{ color: 'var(--danger)' }}>失败详情：</p>
                      {importResult.errors.map((err, i) => (
                        <p key={i} className="mb-1" style={{ color: 'var(--text-secondary)' }}>{err}</p>
                      ))}
                    </div>
                  )}
                  <button
                    onClick={() => setImportResult(null)}
                    className="w-full px-4 py-2.5 rounded-md text-sm font-medium transition-all cursor-pointer"
                    style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}
                  >
                    继续导入
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }} onClick={closeModal}>
          <div
            className="w-[90%] max-w-[480px]"
            style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', boxShadow: '0 24px 48px rgba(0,0,0,0.15)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-5" style={{ borderBottom: '1px solid var(--border)' }}>
              <h3 className="text-base font-bold" style={{ fontFamily: 'var(--font-serif)', color: 'var(--text-primary)' }}>
                {editingId ? '编辑学员' : '添加学员'}
              </h3>
              <button onClick={closeModal} className="text-sm" style={{ color: 'var(--text-tertiary)' }}>✕</button>
            </div>
            <div className="px-6 py-6 space-y-5">
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>姓名 *</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3.5 py-2.5 rounded-md text-sm outline-none" style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>所属班期</label>
                <select value={form.batchId} onChange={(e) => setForm({ ...form, batchId: e.target.value })} className="w-full px-3.5 py-2.5 rounded-md text-sm outline-none" style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
                  <option value="">无</option>
                  {batches.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2.5 px-6 py-4" style={{ borderTop: '1px solid var(--border)' }}>
              <button onClick={closeModal} className="px-5 py-2.5 rounded-md text-sm font-medium transition-all cursor-pointer" style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}>取消</button>
              <button onClick={saveAuthor} className="px-5 py-2.5 rounded-md text-sm font-medium text-white transition-all cursor-pointer" style={{ background: 'var(--accent)' }} onMouseEnter={(e) => { (e.target as HTMLElement).style.background = 'var(--accent-hover)'; }} onMouseLeave={(e) => { (e.target as HTMLElement).style.background = 'var(--accent)'; }}>保存</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
