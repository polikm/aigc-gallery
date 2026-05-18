import { useEffect, useState } from 'react';
import { apiFetch } from '../../utils/api';
import { Plus, Pencil, Trash2, Eye, EyeOff } from 'lucide-react';

interface Batch {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  description: string;
  isVisible: number;
}

export default function Batches() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({ name: '', startDate: '', endDate: '', description: '', isVisible: 1 });

  useEffect(() => {
    fetchBatches();
  }, []);

  const fetchBatches = () => {
    apiFetch('/batches').then((data) => setBatches(data.batches));
  };

  const openModal = (batch?: Batch) => {
    if (batch) {
      setEditingId(batch.id);
      setForm({
        name: batch.name,
        startDate: batch.startDate || '',
        endDate: batch.endDate || '',
        description: batch.description || '',
        isVisible: batch.isVisible ?? 1,
      });
    } else {
      setEditingId(null);
      setForm({ name: '', startDate: '', endDate: '', description: '', isVisible: 1 });
    }
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingId(null);
  };

  const saveBatch = async () => {
    if (!form.name.trim()) return;
    if (editingId) {
      await apiFetch(`/batches/${editingId}`, { method: 'PUT', body: JSON.stringify(form) });
    } else {
      await apiFetch('/batches', { method: 'POST', body: JSON.stringify(form) });
    }
    closeModal();
    fetchBatches();
  };

  const deleteBatch = async (id: number) => {
    if (!confirm('确定删除该班期？')) return;
    await apiFetch(`/batches/${id}`, { method: 'DELETE' });
    fetchBatches();
  };

  const toggleVisibility = async (batch: Batch) => {
    const newValue = batch.isVisible ? 0 : 1;
    await apiFetch(`/batches/${batch.id}`, {
      method: 'PUT',
      body: JSON.stringify({ isVisible: newValue }),
    });
    fetchBatches();
  };

  const thStyle = { color: 'var(--text-tertiary)', whiteSpace: 'nowrap' as const };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold" style={{ fontFamily: 'var(--font-serif)', color: 'var(--text-primary)' }}>
          班期管理
        </h3>
        <button
          onClick={() => openModal()}
          className="px-4 py-2.5 rounded-md text-sm font-medium text-white flex items-center gap-2 transition-all cursor-pointer"
          style={{ background: 'var(--accent)' }}
          onMouseEnter={(e) => { (e.target as HTMLElement).style.background = 'var(--accent-hover)'; }}
          onMouseLeave={(e) => { (e.target as HTMLElement).style.background = 'var(--accent)'; }}
        >
          <Plus size={16} />
          添加班期
        </button>
      </div>

      <div
        className="overflow-hidden"
        style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}
      >
        <table className="w-full border-collapse">
          <thead>
            <tr style={{ background: 'var(--bg-primary)' }}>
              <th className="text-left px-5 py-3.5 text-[0.6875rem] uppercase tracking-widest font-semibold" style={{ ...thStyle, minWidth: '160px' }}>班期名称</th>
              <th className="text-left px-5 py-3.5 text-[0.6875rem] uppercase tracking-widest font-semibold" style={{ ...thStyle, width: '130px' }}>开始日期</th>
              <th className="text-left px-5 py-3.5 text-[0.6875rem] uppercase tracking-widest font-semibold" style={{ ...thStyle, width: '130px' }}>结束日期</th>
              <th className="text-left px-5 py-3.5 text-[0.6875rem] uppercase tracking-widest font-semibold" style={{ ...thStyle, minWidth: '200px' }}>描述</th>
              <th className="text-left px-5 py-3.5 text-[0.6875rem] uppercase tracking-widest font-semibold" style={{ ...thStyle, width: '80px' }}>展示</th>
              <th className="text-left px-5 py-3.5 text-[0.6875rem] uppercase tracking-widest font-semibold" style={{ ...thStyle, width: '160px' }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {batches.map((batch) => (
              <tr
                key={batch.id}
                className="transition-colors"
                style={{ borderBottom: '1px solid var(--border-light)' }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = 'var(--accent-light)'; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
              >
                <td className="px-5 py-3.5 text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{batch.name}</td>
                <td className="px-5 py-3.5 text-sm" style={{ color: 'var(--text-secondary)' }}>{batch.startDate || '-'}</td>
                <td className="px-5 py-3.5 text-sm" style={{ color: 'var(--text-secondary)' }}>{batch.endDate || '-'}</td>
                <td className="px-5 py-3.5 text-sm" style={{ color: 'var(--text-secondary)' }}>{batch.description || '-'}</td>
                <td className="px-5 py-3.5">
                  <button
                    onClick={() => toggleVisibility(batch)}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer"
                    style={{
                      background: batch.isVisible ? 'var(--accent-light)' : 'var(--bg-secondary)',
                      color: batch.isVisible ? 'var(--accent)' : 'var(--text-tertiary)',
                      border: '1px solid var(--border)',
                      whiteSpace: 'nowrap',
                    }}
                    title={batch.isVisible ? '点击隐藏' : '点击展示'}
                  >
                    {batch.isVisible ? <Eye size={12} /> : <EyeOff size={12} />}
                    {batch.isVisible ? '展示' : '隐藏'}
                  </button>
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex gap-1.5" style={{ flexWrap: 'nowrap', flexShrink: 0 }}>
                    <button
                      onClick={() => openModal(batch)}
                      className="px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer"
                      style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border)', whiteSpace: 'nowrap', flexShrink: 0 }}
                    >
                      <Pencil size={12} className="inline mr-1" />
                      编辑
                    </button>
                    <button
                      onClick={() => deleteBatch(batch.id)}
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
        {batches.length === 0 && (
          <div className="text-center py-12 text-sm" style={{ color: 'var(--text-tertiary)' }}>暂无班期</div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }} onClick={closeModal}>
          <div
            className="w-[90%] max-w-[480px]"
            style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', boxShadow: '0 24px 48px rgba(0,0,0,0.15)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-5" style={{ borderBottom: '1px solid var(--border)' }}>
              <h3 className="text-base font-bold" style={{ fontFamily: 'var(--font-serif)', color: 'var(--text-primary)' }}>
                {editingId ? '编辑班期' : '添加班期'}
              </h3>
              <button onClick={closeModal} className="text-sm" style={{ color: 'var(--text-tertiary)' }}>✕</button>
            </div>
            <div className="px-6 py-6 space-y-5">
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>班期名称 *</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3.5 py-2.5 rounded-md text-sm outline-none" style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>开始日期</label>
                  <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="w-full px-3.5 py-2.5 rounded-md text-sm outline-none" style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>结束日期</label>
                  <input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className="w-full px-3.5 py-2.5 rounded-md text-sm outline-none" style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>班期描述</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="w-full px-3.5 py-2.5 rounded-md text-sm outline-none resize-none" style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isVisible"
                  checked={!!form.isVisible}
                  onChange={(e) => setForm({ ...form, isVisible: e.target.checked ? 1 : 0 })}
                  className="cursor-pointer"
                />
                <label htmlFor="isVisible" className="text-sm cursor-pointer" style={{ color: 'var(--text-secondary)' }}>
                  在主题展厅展示该班期
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-2.5 px-6 py-4" style={{ borderTop: '1px solid var(--border)' }}>
              <button onClick={closeModal} className="px-5 py-2.5 rounded-md text-sm font-medium transition-all cursor-pointer" style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}>取消</button>
              <button onClick={saveBatch} className="px-5 py-2.5 rounded-md text-sm font-medium text-white transition-all cursor-pointer" style={{ background: 'var(--accent)' }} onMouseEnter={(e) => { (e.target as HTMLElement).style.background = 'var(--accent-hover)'; }} onMouseLeave={(e) => { (e.target as HTMLElement).style.background = 'var(--accent)'; }}>保存</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
