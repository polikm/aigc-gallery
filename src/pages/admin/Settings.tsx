import { useState, useEffect, useRef } from 'react';
import { apiFetch, apiUpload } from '../../utils/api';
import { ImageIcon, X, Shield, Globe, KeyRound, History, Image, Monitor } from 'lucide-react';
import { FramePreview, type FrameStyle } from '../../components/FrameWrapper';

interface SiteSettings {
  siteTitle?: string;
  defaultTheme?: string;
  itemsPerPage?: string;
  site_logo?: string;
  site_copyright?: string;
  site_icp?: string;
  site_contact_phone?: string;
  site_contact_email?: string;
  site_address?: string;
}

interface LoginLog {
  id: number;
  username: string;
  ip: string;
  success: number;
  loginAt: string;
}

export default function Settings() {
  const [activeTab, setActiveTab] = useState<'site' | 'admin' | 'poster' | 'display'>('site');

  // Site settings
  const [siteTitle, setSiteTitle] = useState('学员AIGC作品档案馆');
  const [itemsPerPage, setItemsPerPage] = useState('20');
  const [defaultTheme, setDefaultTheme] = useState('light');
  const [logoUrl, setLogoUrl] = useState('');
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState('');
  const [copyright, setCopyright] = useState('');
  const [icp, setIcp] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [address, setAddress] = useState('');
  const [saving, setSaving] = useState(false);

  // Admin settings
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPw, setChangingPw] = useState(false);
  const [loginLogs, setLoginLogs] = useState<LoginLog[]>([]);

  // Poster settings
  const [posterMainTitle, setPosterMainTitle] = useState('学员AIGC作品档案馆');
  const [posterSubTitle, setPosterSubTitle] = useState('国家超算广州中心教育合作基地');
  const [posterShowDate, setPosterShowDate] = useState(true);
  const [posterShowDesc, setPosterShowDesc] = useState(false);
  const [posterShowTools, setPosterShowTools] = useState(false);

  // Frame settings
  const [frameEnabled, setFrameEnabled] = useState(true);
  const [frameStyle, setFrameStyle] = useState<FrameStyle>('wood-dark');
  const [frameWidth, setFrameWidth] = useState(24);
  const [frameMatEnabled, setFrameMatEnabled] = useState(true);
  const [frameMatWidth, setFrameMatWidth] = useState(20);
  const [frameSaving, setFrameSaving] = useState(false);

  const logoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('settings');
    if (saved) {
      const s = JSON.parse(saved);
      setSiteTitle(s.siteTitle || '学员AIGC作品档案馆');
      setItemsPerPage(String(s.itemsPerPage || 20));
      setDefaultTheme(s.defaultTheme || 'light');
    }

    apiFetch('/settings').then((data) => {
      if (data.settings) {
        const s = data.settings as Record<string, string>;
        if (s.site_logo) {
          setLogoUrl(s.site_logo);
          setLogoPreview(s.site_logo);
        }
        if (s.site_copyright) setCopyright(s.site_copyright);
        if (s.site_icp) setIcp(s.site_icp);
        if (s.site_contact_phone) setContactPhone(s.site_contact_phone);
        if (s.site_contact_email) setContactEmail(s.site_contact_email);
        if (s.site_address) setAddress(s.site_address);
        if (s.poster_main_title) setPosterMainTitle(s.poster_main_title);
        if (s.poster_sub_title) setPosterSubTitle(s.poster_sub_title);
        setPosterShowDate(s.poster_show_date !== '0');
        setPosterShowDesc(s.poster_show_desc === '1');
        setPosterShowTools(s.poster_show_tools === '1');
      }
    }).catch(() => {});

    apiFetch('/auth/login-logs').then((data) => {
      if (data.logs) setLoginLogs(data.logs);
    }).catch(() => {});

    apiFetch('/frame/config').then((data) => {
      setFrameEnabled(!!data.enabled);
      setFrameStyle(data.style || 'wood-dark');
      setFrameWidth(data.width || 24);
      setFrameMatEnabled(!!data.matEnabled);
      setFrameMatWidth(data.matWidth || 20);
    }).catch(() => {});
  }, []);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const removeLogo = () => {
    setLogoFile(null);
    setLogoPreview('');
    setLogoUrl('');
  };

  const saveSiteSettings = async () => {
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('siteTitle', siteTitle);
      formData.append('itemsPerPage', itemsPerPage);
      formData.append('defaultTheme', defaultTheme);
      formData.append('site_copyright', copyright);
      formData.append('site_icp', icp);
      formData.append('site_contact_phone', contactPhone);
      formData.append('site_contact_email', contactEmail);
      formData.append('site_address', address);
      formData.append('poster_main_title', posterMainTitle);
      formData.append('poster_sub_title', posterSubTitle);
      formData.append('poster_show_date', posterShowDate ? '1' : '0');
      formData.append('poster_show_desc', posterShowDesc ? '1' : '0');
      formData.append('poster_show_tools', posterShowTools ? '1' : '0');
      if (logoFile) formData.append('logo', logoFile);

      await apiUpload('/settings', formData, 'POST');
      localStorage.setItem('settings', JSON.stringify({
        siteTitle,
        itemsPerPage: parseInt(itemsPerPage),
        defaultTheme,
      }));
      alert('设置已保存');
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (!oldPassword || !newPassword) {
      alert('请填写旧密码和新密码');
      return;
    }
    if (newPassword !== confirmPassword) {
      alert('两次输入的新密码不一致');
      return;
    }
    setChangingPw(true);
    try {
      await apiFetch('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ oldPassword, newPassword }),
      });
      alert('密码修改成功');
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setChangingPw(false);
    }
  };

  const tabBtn = (key: 'site' | 'admin' | 'poster', label: string, icon: typeof Globe) => {
    const Icon = icon;
    const active = activeTab === key;
    return (
      <button
        onClick={() => setActiveTab(key)}
        className="flex items-center gap-2 px-5 py-2.5 rounded-md text-sm font-medium transition-all cursor-pointer"
        style={{
          background: active ? 'var(--accent-light)' : 'transparent',
          color: active ? 'var(--accent)' : 'var(--text-secondary)',
          border: active ? '1px solid var(--accent)' : '1px solid transparent',
        }}
      >
        <Icon size={16} />
        {label}
      </button>
    );
  };

  return (
    <div>
      <h3 className="text-lg font-bold mb-4" style={{ fontFamily: 'var(--font-serif)', color: 'var(--text-primary)' }}>
        系统设置
      </h3>

      <div className="flex gap-2 mb-6">
        {tabBtn('site', '网站设置', Globe)}
        {tabBtn('admin', '管理员设置', Shield)}
        {tabBtn('poster', '海报设置', Image)}
        {tabBtn('display', '展示效果', Monitor)}
      </div>

      {activeTab === 'site' && (
        <div
          className="max-w-[600px] p-8 space-y-6"
          style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}
        >
          {/* Logo */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>网站 Logo</label>
            <div className="flex items-center gap-3">
              <div
                className="w-12 h-12 rounded-md overflow-hidden flex items-center justify-center"
                style={{ background: 'var(--bg-tertiary)', border: '1px dashed var(--border)' }}
              >
                {logoPreview ? (
                  <img src={logoPreview} alt="Logo" className="w-full h-full object-contain" />
                ) : (
                  <ImageIcon size={18} style={{ color: 'var(--text-tertiary)' }} />
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => logoInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-md text-xs transition-all cursor-pointer"
                  style={{ background: 'var(--bg-primary)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}
                >
                  {logoPreview ? '更换' : '上传'}
                </button>
                {logoPreview && (
                  <button
                    onClick={removeLogo}
                    className="p-1.5 rounded-md text-xs transition-all cursor-pointer"
                    style={{ color: 'var(--danger)' }}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>
            <input ref={logoInputRef} type="file" accept="image/*" className="hidden" onChange={handleLogoChange} />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>网站标题</label>
            <input
              value={siteTitle}
              onChange={(e) => setSiteTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-md text-sm outline-none"
              style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>默认主题</label>
            <select
              value={defaultTheme}
              onChange={(e) => setDefaultTheme(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-md text-sm outline-none"
              style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
            >
              <option value="light">浅色模式</option>
              <option value="dark">深色模式</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>每页显示作品数</label>
            <input
              type="number"
              value={itemsPerPage}
              onChange={(e) => setItemsPerPage(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-md text-sm outline-none"
              style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
            />
          </div>

          <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '1rem' }}>
            <h4 className="text-sm font-bold mb-3" style={{ color: 'var(--text-primary)' }}>底部信息配置</h4>
            <div className="space-y-4">
              {[
                { label: '版权文字', value: copyright, set: setCopyright, ph: '学员AIGC作品档案馆 · 国家超算广州中心教育合作基地' },
                { label: 'ICP 备案号', value: icp, set: setIcp, ph: '京ICP备XXXXXXXX号' },
                { label: '联系电话', value: contactPhone, set: setContactPhone, ph: '020-XXXXXXXX' },
                { label: '联系邮箱', value: contactEmail, set: setContactEmail, ph: 'contact@example.com' },
                { label: '地址', value: address, set: setAddress, ph: '广州市天河区......' },
              ].map((f) => (
                <div key={f.label}>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>{f.label}</label>
                  <input
                    value={f.value}
                    onChange={(e) => f.set(e.target.value)}
                    placeholder={f.ph}
                    className="w-full px-3.5 py-2.5 rounded-md text-sm outline-none"
                    style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
                  />
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={saveSiteSettings}
            disabled={saving}
            className="px-6 py-2.5 rounded-md text-sm font-medium text-white transition-all cursor-pointer"
            style={{ background: 'var(--accent)' }}
            onMouseEnter={(e) => { (e.target as HTMLElement).style.background = 'var(--accent-hover)'; }}
            onMouseLeave={(e) => { (e.target as HTMLElement).style.background = 'var(--accent)'; }}
          >
            {saving ? '保存中...' : '保存设置'}
          </button>
        </div>
      )}

      {activeTab === 'admin' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Password change */}
          <div
            className="p-8 space-y-5"
            style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}
          >
            <div className="flex items-center gap-2 mb-2">
              <KeyRound size={16} style={{ color: 'var(--accent)' }} />
              <h4 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>修改密码</h4>
            </div>
            {[
              { label: '旧密码', value: oldPassword, set: setOldPassword, type: 'password' },
              { label: '新密码', value: newPassword, set: setNewPassword, type: 'password' },
              { label: '确认新密码', value: confirmPassword, set: setConfirmPassword, type: 'password' },
            ].map((f) => (
              <div key={f.label}>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>{f.label}</label>
                <input
                  type={f.type}
                  value={f.value}
                  onChange={(e) => f.set(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md text-sm outline-none"
                  style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
                />
              </div>
            ))}
            <button
              onClick={handleChangePassword}
              disabled={changingPw}
              className="px-6 py-2.5 rounded-md text-sm font-medium text-white transition-all cursor-pointer"
              style={{ background: 'var(--accent)' }}
              onMouseEnter={(e) => { (e.target as HTMLElement).style.background = 'var(--accent-hover)'; }}
              onMouseLeave={(e) => { (e.target as HTMLElement).style.background = 'var(--accent)'; }}
            >
              {changingPw ? '修改中...' : '修改密码'}
            </button>
          </div>

          {/* Login logs */}
          <div
            className="p-6"
            style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}
          >
            <div className="flex items-center gap-2 mb-4">
              <History size={16} style={{ color: 'var(--accent)' }} />
              <h4 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>登录日志</h4>
            </div>
            {loginLogs.length > 0 ? (
              <div
                className="overflow-hidden"
                style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}
              >
                <table className="w-full border-collapse">
                  <thead>
                    <tr style={{ background: 'var(--bg-primary)' }}>
                      <th className="text-left px-4 py-3 text-[0.6875rem] uppercase tracking-widest font-semibold" style={{ color: 'var(--text-tertiary)' }}>账号</th>
                      <th className="text-left px-4 py-3 text-[0.6875rem] uppercase tracking-widest font-semibold" style={{ color: 'var(--text-tertiary)' }}>时间</th>
                      <th className="text-left px-4 py-3 text-[0.6875rem] uppercase tracking-widest font-semibold" style={{ color: 'var(--text-tertiary)' }}>状态</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loginLogs.map((log) => (
                      <tr
                        key={log.id}
                        style={{ borderTop: '1px solid var(--border-light)' }}
                      >
                        <td className="px-4 py-3 text-sm" style={{ color: 'var(--text-primary)' }}>{log.username}</td>
                        <td className="px-4 py-3 text-sm" style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>{log.loginAt}</td>
                        <td className="px-4 py-3 text-sm">
                          <span
                            className="px-2 py-0.5 rounded text-xs font-medium"
                            style={{
                              background: log.success ? 'var(--success-light, rgba(76,175,80,0.1))' : 'rgba(181,66,63,0.1)',
                              color: log.success ? 'var(--success)' : 'var(--danger)',
                            }}
                          >
                            {log.success ? '成功' : '失败'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8 text-sm" style={{ color: 'var(--text-tertiary)' }}>暂无登录记录</div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'poster' && (
        <div
          className="max-w-[600px] p-8 space-y-6"
          style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}
        >
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>海报主标题</label>
            <input
              value={posterMainTitle}
              onChange={(e) => setPosterMainTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-md text-sm outline-none"
              style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>海报副标题</label>
            <input
              value={posterSubTitle}
              onChange={(e) => setPosterSubTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-md text-sm outline-none"
              style={{ border: '1px solid var(--border)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
            />
          </div>

          <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '1rem' }}>
            <h4 className="text-sm font-bold mb-3" style={{ color: 'var(--text-primary)' }}>展示模块</h4>
            <div className="space-y-3">
              {[
                { label: '作品标题', checked: true, disabled: true },
                { label: '姓名', checked: true, disabled: true },
                { label: '班期', checked: true, disabled: true },
                { label: '作品时间', checked: posterShowDate, disabled: false, onChange: setPosterShowDate },
                { label: '作品简介', checked: posterShowDesc, disabled: false, onChange: setPosterShowDesc },
                { label: '创作工具', checked: posterShowTools, disabled: false, onChange: setPosterShowTools },
              ].map((item) => (
                <label key={item.label} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={item.checked}
                    disabled={item.disabled}
                    onChange={(e) => !item.disabled && item.onChange?.(e.target.checked)}
                    className="w-4 h-4 rounded"
                    style={{ accentColor: 'var(--accent)' }}
                  />
                  <span className="text-sm" style={{ color: item.disabled ? 'var(--text-tertiary)' : 'var(--text-primary)' }}>
                    {item.label}
                    {item.disabled && '（必选）'}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <button
            onClick={saveSiteSettings}
            disabled={saving}
            className="px-6 py-2.5 rounded-md text-sm font-medium text-white transition-all cursor-pointer"
            style={{ background: 'var(--accent)' }}
            onMouseEnter={(e) => { (e.target as HTMLElement).style.background = 'var(--accent-hover)'; }}
            onMouseLeave={(e) => { (e.target as HTMLElement).style.background = 'var(--accent)'; }}
          >
            {saving ? '保存中...' : '保存设置'}
          </button>
        </div>
      )}

      {activeTab === 'display' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Frame config */}
          <div
            className="p-8 space-y-6"
            style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}
          >
            <div className="flex items-center gap-2 mb-2">
              <Monitor size={16} style={{ color: 'var(--accent)' }} />
              <h4 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>作品相框设置</h4>
            </div>

            {/* Enable toggle */}
            <div className="flex items-center justify-between">
              <label className="text-sm" style={{ color: 'var(--text-secondary)' }}>启用作品相框</label>
              <button
                onClick={() => setFrameEnabled(!frameEnabled)}
                className="relative w-11 h-6 rounded-full transition-all cursor-pointer"
                style={{ background: frameEnabled ? 'var(--accent)' : 'var(--border)' }}
              >
                <span
                  className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-all"
                  style={{ transform: frameEnabled ? 'translateX(20px)' : 'translateX(0)' }}
                />
              </button>
            </div>

            {frameEnabled && (
              <>
                {/* Style selection */}
                <div>
                  <label className="block text-xs font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>相框风格</label>
                  <div className="grid grid-cols-2 gap-3">
                    {([
                      { key: 'wood-dark', label: '实木深色' },
                      { key: 'wood-light', label: '实木浅色' },
                      { key: 'white', label: '纯白简约' },
                      { key: 'black-modern', label: '黑色现代' },
                    ] as { key: FrameStyle; label: string }[]).map((s) => (
                      <button
                        key={s.key}
                        onClick={() => setFrameStyle(s.key)}
                        className="flex flex-col items-center gap-2 p-3 rounded-md transition-all cursor-pointer"
                        style={{
                          border: frameStyle === s.key ? '2px solid var(--accent)' : '1px solid var(--border)',
                          background: frameStyle === s.key ? 'var(--accent-light)' : 'var(--bg-primary)',
                        }}
                      >
                        <FramePreview
                          style={s.key}
                          width={16}
                          matEnabled={true}
                          matWidth={12}
                          size={80}
                        />
                        <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{s.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Frame width */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>相框宽度</label>
                    <span className="text-xs" style={{ color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>{frameWidth}px</span>
                  </div>
                  <input
                    type="range"
                    min={12}
                    max={48}
                    value={frameWidth}
                    onChange={(e) => setFrameWidth(parseInt(e.target.value))}
                    className="w-full"
                    style={{ accentColor: 'var(--accent)' }}
                  />
                </div>

                {/* Mat toggle */}
                <div className="flex items-center justify-between">
                  <label className="text-sm" style={{ color: 'var(--text-secondary)' }}>启用卡纸留白</label>
                  <button
                    onClick={() => setFrameMatEnabled(!frameMatEnabled)}
                    className="relative w-11 h-6 rounded-full transition-all cursor-pointer"
                    style={{ background: frameMatEnabled ? 'var(--accent)' : 'var(--border)' }}
                  >
                    <span
                      className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-all"
                      style={{ transform: frameMatEnabled ? 'translateX(20px)' : 'translateX(0)' }}
                    />
                  </button>
                </div>

                {/* Mat width */}
                {frameMatEnabled && (
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>卡纸宽度</label>
                      <span className="text-xs" style={{ color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>{frameMatWidth}px</span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={40}
                      value={frameMatWidth}
                      onChange={(e) => setFrameMatWidth(parseInt(e.target.value))}
                      className="w-full"
                      style={{ accentColor: 'var(--accent)' }}
                    />
                  </div>
                )}
              </>
            )}

            <button
              onClick={async () => {
                setFrameSaving(true);
                try {
                  await apiFetch('/frame/config', {
                    method: 'POST',
                    body: JSON.stringify({
                      enabled: frameEnabled ? 1 : 0,
                      style: frameStyle,
                      width: frameWidth,
                      matEnabled: frameMatEnabled ? 1 : 0,
                      matWidth: frameMatWidth,
                    }),
                  });
                  alert('展示效果设置已保存');
                } catch (e) {
                  alert((e as Error).message);
                } finally {
                  setFrameSaving(false);
                }
              }}
              disabled={frameSaving}
              className="px-6 py-2.5 rounded-md text-sm font-medium text-white transition-all cursor-pointer"
              style={{ background: 'var(--accent)' }}
              onMouseEnter={(e) => { (e.target as HTMLElement).style.background = 'var(--accent-hover)'; }}
              onMouseLeave={(e) => { (e.target as HTMLElement).style.background = 'var(--accent)'; }}
            >
              {frameSaving ? '保存中...' : '保存设置'}
            </button>
          </div>

          {/* Live preview */}
          <div
            className="p-8 flex flex-col items-center justify-center"
            style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', minHeight: '400px' }}
          >
            <h4 className="text-sm font-bold mb-6" style={{ color: 'var(--text-primary)' }}>实时预览</h4>
            {frameEnabled ? (
              <div className="flex flex-col items-center gap-4">
                <FramePreview
                  style={frameStyle}
                  width={frameWidth}
                  matEnabled={frameMatEnabled}
                  matWidth={frameMatWidth}
                  size={200}
                />
                <p className="text-xs text-center" style={{ color: 'var(--text-tertiary)' }}>
                  作品弹窗中将显示此相框效果
                </p>
              </div>
            ) : (
              <div className="text-center">
                <div className="text-4xl mb-3 opacity-30">🖼️</div>
                <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>相框效果已关闭</p>
                <p className="text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>作品弹窗将直接显示原图</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
