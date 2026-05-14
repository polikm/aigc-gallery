import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { useEffect } from 'react';
import {
  LayoutDashboard,
  Image,
  Tag,
  Users,
  Building2,
  Settings,
  LogOut,
} from 'lucide-react';

const navItems = [
  { path: '/admin/dashboard', label: '概览仪表盘', icon: LayoutDashboard },
  { path: '/admin/works', label: '作品管理', icon: Image },
  { path: '/admin/batches', label: '班期管理', icon: Tag },
  { path: '/admin/authors', label: '学员管理', icon: Users },
  { path: '/admin/galleries', label: '展厅管理', icon: Building2 },
  { path: '/admin/settings', label: '系统设置', icon: Settings },
];

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isLoggedIn, logout, checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (!isLoggedIn && location.pathname !== '/login') {
      navigate('/login');
    }
  }, [isLoggedIn, location.pathname, navigate]);

  if (!isLoggedIn) return null;

  return (
    <div className="flex min-h-screen">
      <aside
        className="w-[260px] fixed h-screen flex flex-col z-[90]"
        style={{
          background: 'var(--bg-secondary)',
          borderRight: '1px solid var(--border)',
        }}
      >
        <div className="p-6" style={{ borderBottom: '1px solid var(--border)' }}>
          <h3
            className="text-lg font-bold"
            style={{ fontFamily: 'var(--font-serif)', color: 'var(--text-primary)' }}
          >
            管理后台
          </h3>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-tertiary)' }}>
            学员AIGC作品档案馆
          </p>
        </div>

        <nav className="flex-1 p-3 overflow-y-auto">
          {navItems.map((item) => {
            const active = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-md text-sm transition-all no-underline mb-1"
                style={{
                  color: active ? 'var(--accent)' : 'var(--text-secondary)',
                  background: active ? 'var(--accent-light)' : 'transparent',
                  fontWeight: active ? 500 : 400,
                }}
              >
                <Icon size={16} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4" style={{ borderTop: '1px solid var(--border)' }}>
          <button
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="w-full py-2.5 rounded-md text-sm font-medium flex items-center justify-center gap-2 transition-all cursor-pointer"
            style={{
              background: 'var(--bg-secondary)',
              color: 'var(--text-secondary)',
              border: '1px solid var(--border)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'var(--accent)';
              e.currentTarget.style.color = 'var(--accent)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'var(--border)';
              e.currentTarget.style.color = 'var(--text-secondary)';
            }}
          >
            <LogOut size={14} />
            退出登录
          </button>
        </div>
      </aside>

      <main className="flex-1 ml-[260px] min-h-screen">
        <header
          className="h-16 flex items-center justify-between px-8 sticky top-0 z-[80]"
          style={{
            borderBottom: '1px solid var(--border)',
            background: 'var(--bg-secondary)',
          }}
        >
          <h3
            className="text-base font-medium"
            style={{ fontFamily: 'var(--font-serif)', color: 'var(--text-primary)' }}
          >
            {navItems.find((n) => n.path === location.pathname)?.label || '仪表盘'}
          </h3>
          <div className="flex items-center gap-3">
            <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              管理员
            </span>
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold text-white"
              style={{ background: 'var(--accent)' }}
            >
              AD
            </div>
          </div>
        </header>

        <div className="p-8 max-w-[1200px]">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
