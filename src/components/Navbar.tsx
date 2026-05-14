import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';
import { Sun, Moon, LayoutDashboard, Building2, Menu, X } from 'lucide-react';
import { apiFetch } from '../utils/api';

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoUrl, setLogoUrl] = useState('');
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    apiFetch('/settings').then((data) => {
      if (data.settings?.site_logo) {
        setLogoUrl(data.settings.site_logo);
      }
    }).catch(() => {});
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target as Node)) {
        setMobileMenuOpen(false);
      }
    };
    if (mobileMenuOpen) document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [mobileMenuOpen]);

  const navLinks = [
    { to: '/', label: '作品展厅', active: location.pathname === '/' },
    { to: '/galleries', label: '主题展厅', active: location.pathname.startsWith('/galleries') || location.pathname.startsWith('/gallery/') },
    { to: '/login', label: '管理员入口', active: location.pathname.startsWith('/login') || location.pathname.startsWith('/admin'), icon: LayoutDashboard },
  ];

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-[100]"
      style={{
        background: 'var(--bg-primary)',
        borderBottom: '1px solid var(--border)',
        backdropFilter: 'blur(20px)',
      }}
    >
      <div className="max-w-[1400px] mx-auto px-6 h-16 flex items-center justify-between">
        <Link
          to="/"
          className="flex items-center gap-3 no-underline min-w-0"
        >
          {logoUrl ? (
            <img
              src={logoUrl}
              alt="Logo"
              className="w-9 h-9 object-contain rounded-md shrink-0"
            />
          ) : (
            <div
              className="w-9 h-9 rounded-md flex items-center justify-center text-white font-bold text-sm shrink-0"
              style={{ background: 'var(--accent)' }}
            >
              作
            </div>
          )}
          <span
            className="text-sm font-bold tracking-tight truncate"
            style={{ fontFamily: 'var(--font-serif)', color: 'var(--text-primary)' }}
          >
            学员AIGC作品档案馆
          </span>
        </Link>

        <div className="flex items-center gap-2">
          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="px-4 py-2 rounded-md text-sm font-medium transition-all no-underline flex items-center gap-1.5"
                style={{
                  color: link.active ? 'var(--accent)' : 'var(--text-secondary)',
                  background: link.active ? 'var(--accent-light)' : 'transparent',
                }}
              >
                {link.icon && <link.icon size={14} />}
                {link.label}
              </Link>
            ))}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-md transition-colors cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-md transition-all cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = 'var(--accent-light)'; (e.currentTarget as HTMLElement).style.color = 'var(--accent)'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = 'var(--text-secondary)'; }}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile menu dropdown */}
      {mobileMenuOpen && (
        <div
          ref={mobileMenuRef}
          className="md:hidden absolute top-full left-0 right-0"
          style={{
            background: 'var(--bg-primary)',
            borderBottom: '1px solid var(--border)',
            boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
          }}
        >
          <div className="max-w-[1400px] mx-auto px-6 py-3 flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="px-4 py-3 rounded-md text-sm font-medium transition-all no-underline flex items-center gap-2"
                style={{
                  color: link.active ? 'var(--accent)' : 'var(--text-secondary)',
                  background: link.active ? 'var(--accent-light)' : 'transparent',
                }}
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.icon && <link.icon size={14} />}
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
