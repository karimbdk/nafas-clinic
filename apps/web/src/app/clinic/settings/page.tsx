'use client';
import { Settings, User, Bell, Shield, Building2, Globe } from 'lucide-react';

export default function SettingsPage() {
  return (
    <div>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#2E5A3D', margin: '0 0 1.5rem' }}>
        <Settings size={22} style={{ verticalAlign: 'middle', marginLeft: '0.5rem' }} /> الإعدادات
      </h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
        {[
          { icon: <User size={24} />, title: 'الملف الشخصي', desc: 'تعديل بياناتك الشخصية وصورتك' },
          { icon: <Bell size={24} />, title: 'الإشعارات', desc: 'إدارة إعدادات التنبيهات' },
          { icon: <Shield size={24} />, title: 'الأمان', desc: 'تغيير كلمة المرور وإعدادات الحماية' },
          { icon: <Building2 size={24} />, title: 'بيانات العيادة', desc: 'تعديل معلومات العيادة والفروع' },
          { icon: <Globe size={24} />, title: 'اللغة', desc: 'اختيار لغة الواجهة' },
        ].map((s, i) => (
          <div key={i} style={{ background: 'white', borderRadius: '1rem', padding: '1.5rem', boxShadow: '0 2px 12px rgba(0,0,0,0.04)', border: '1px solid rgba(168,203,161,0.12)', cursor: 'pointer', transition: 'transform 0.2s', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: 48, height: 48, borderRadius: '0.75rem', background: 'rgba(46,90,61,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2E5A3D', flexShrink: 0 }}>{s.icon}</div>
            <div><h3 style={{ margin: 0, fontSize: '1rem', color: '#2E5A3D' }}>{s.title}</h3><p style={{ margin: '0.25rem 0 0', fontSize: '0.85rem', color: '#8A8A8A' }}>{s.desc}</p></div>
          </div>
        ))}
      </div>
    </div>
  );
}
