import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { LayoutDashboard, LogIn } from 'lucide-react';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const login = useAuthStore((s) => s.login);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username, password);
      navigate('/admin/dashboard');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-6"
      style={{ background: 'var(--bg-primary)' }}
    >
      <div
        className="w-full max-w-[420px] p-12"
        style={{
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--card-shadow)',
        }}
      >
        <div className="text-center mb-8">
          <div
            className="w-12 h-12 border-2 flex items-center justify-center text-xl font-bold mx-auto mb-3"
            style={{
              borderColor: 'var(--accent)',
              color: 'var(--accent)',
              borderRadius: 'var(--radius-sm)',
            }}
          >
            管
          </div>
          <h2
            className="text-2xl font-bold"
            style={{ fontFamily: 'var(--font-serif)', color: 'var(--text-primary)' }}
          >
            管理后台
          </h2>
          <p className="text-sm mt-1" style={{ color: 'var(--text-tertiary)' }}>
            学员AIGC作品档案馆
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-5">
            <label
              className="block text-xs font-medium mb-1.5"
              style={{ color: 'var(--text-secondary)' }}
            >
              账号
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="请输入管理员账号"
              className="w-full px-3.5 py-3 rounded-md text-sm outline-none transition-all"
              style={{
                border: '1px solid var(--border)',
                background: 'var(--bg-primary)',
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-sans)',
              }}
              onFocus={(e) => {
                e.target.style.borderColor = 'var(--accent)';
                e.target.style.background = 'var(--bg-secondary)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = 'var(--border)';
                e.target.style.background = 'var(--bg-primary)';
              }}
            />
          </div>

          <div className="mb-5">
            <label
              className="block text-xs font-medium mb-1.5"
              style={{ color: 'var(--text-secondary)' }}
            >
              密码
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="请输入密码"
              className="w-full px-3.5 py-3 rounded-md text-sm outline-none transition-all"
              style={{
                border: '1px solid var(--border)',
                background: 'var(--bg-primary)',
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-sans)',
              }}
              onFocus={(e) => {
                e.target.style.borderColor = 'var(--accent)';
                e.target.style.background = 'var(--bg-secondary)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = 'var(--border)';
                e.target.style.background = 'var(--bg-primary)';
              }}
            />
          </div>

          {error && (
            <div
              className="mb-4 px-4 py-3 rounded-md text-sm"
              style={{
                background: 'rgba(181, 66, 63, 0.1)',
                color: 'var(--danger)',
                border: '1px solid var(--danger)',
              }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-md text-sm font-medium text-white flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            style={{ background: 'var(--accent)' }}
            onMouseEnter={(e) => {
              if (!loading) (e.target as HTMLElement).style.background = 'var(--accent-hover)';
            }}
            onMouseLeave={(e) => {
              (e.target as HTMLElement).style.background = 'var(--accent)';
            }}
          >
            <LogIn size={16} />
            {loading ? '登录中...' : '登录'}
          </button>
        </form>

        <Link
          to="/"
          className="w-full mt-3 py-3 rounded-md text-sm font-medium flex items-center justify-center gap-2 transition-all no-underline"
          style={{ color: 'var(--text-secondary)' }}
        >
          <LayoutDashboard size={14} />
          返回前台
        </Link>
      </div>
    </div>
  );
}
