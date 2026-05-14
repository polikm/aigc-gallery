import { useEffect, useState } from 'react';
import { apiFetch } from '../utils/api';

interface SiteSettings {
  site_copyright?: string;
  site_icp?: string;
  site_contact_phone?: string;
  site_contact_email?: string;
  site_address?: string;
}

export default function SiteFooter() {
  const [settings, setSettings] = useState<SiteSettings>({});

  useEffect(() => {
    apiFetch('/settings').then((data) => {
      if (data.settings) {
        setSettings(data.settings);
      }
    }).catch(() => {});
  }, []);

  const copyright = settings.site_copyright || '学员AIGC作品档案馆 · 国家超算广州中心教育合作基地';

  return (
    <footer
      className="text-center py-8 text-xs"
      style={{ borderTop: '1px solid var(--border)', color: 'var(--text-tertiary)' }}
    >
      <div className="max-w-[1400px] mx-auto px-6 space-y-2">
        <p>{copyright}</p>
        {(settings.site_icp || settings.site_address || settings.site_contact_phone || settings.site_contact_email) && (
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            {settings.site_icp && <span>{settings.site_icp}</span>}
            {settings.site_address && <span>{settings.site_address}</span>}
            {settings.site_contact_phone && <span>电话：{settings.site_contact_phone}</span>}
            {settings.site_contact_email && <span>邮箱：{settings.site_contact_email}</span>}
          </div>
        )}
      </div>
    </footer>
  );
}
