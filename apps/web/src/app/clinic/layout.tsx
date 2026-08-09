'use client';

import { useState, useEffect, ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Leaf, LayoutDashboard, Users, Calendar, Scale, UtensilsCrossed,
  ClipboardCheck, Library, BarChart3, Settings, LogOut, Menu, X,
  Bell, ChevronDown, User, Moon, Sun, Search
} from 'lucide-react';

const NAV_ITEMS = [
  { href: '/clinic/overview', icon: <LayoutDashboard size={20} />, label: 'نظرة عامة', perm: null },
  { href: '/clinic/patients', icon: <Users size={20} />, label: 'المرضى', perm: 'patients.view' },
  { href: '/clinic/appointments', icon: <Calendar size={20} />, label: 'المواعيد', perm: 'appointments.view' },
  { href: '/clinic/measurements', icon: <Scale size={20} />, label: 'القياسات', perm: 'measurements.view' },
  { href: '/clinic/plans', icon: <UtensilsCrossed size={20} />, label: 'الخطط الغذائية', perm: 'plans.view' },
  { href: '/clinic/checkins', icon: <ClipboardCheck size={20} />, label: 'التسجيل الأسبوعي', perm: 'checkins.view' },
  { href: '/clinic/food-library', icon: <Library size={20} />, label: 'مكتبة الأغذية', perm: 'food.view' },
  { href: '/clinic/reports', icon: <BarChart3 size={20} />, label: 'التقارير', perm: 'reports.view' },
  { href: '/clinic/settings', icon: <Settings size={20} />, label: 'الإعدادات', perm: null },
];

export default function ClinicLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<{ firstName?: string; lastName?: string; firstNameAr?: string; lastNameAr?: string; role?: string; avatarUrl?: string } | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('nafas_user');
    if (stored) {
      try { setUser(JSON.parse(stored)); } catch { /* */ }
    } else {
      window.location.href = '/login';
    }
  }, []);

  const roleLabels: Record<string, string> = { admin: 'مدير النظام', nutritionist: 'أخصائي تغذية', receptionist: 'موظف الاستقبال', assistant: 'مساعد' };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', direction: 'rtl', background: '#F5F7F5' }}>
      {/* Sidebar */}
      <aside style={{
        width: sidebarOpen ? 260 : 72, minHeight: '100vh', background: 'linear-gradient(180deg, #1D3D29, #2E5A3D)',
        color: 'white', transition: 'width 0.3s ease', position: 'fixed', top: 0, right: 0, bottom: 0, zIndex: 30,
        display: 'flex', flexDirection: 'column', overflow: 'hidden',
        boxShadow: '-4px 0 20px rgba(0,0,0,0.1)',
      }} className="hidden md:flex">
        {/* Logo */}
        <div style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ width: 38, height: 38, borderRadius: '50%', background: 'linear-gradient(135deg, #6FAF7B, #A8CBA1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Leaf size={20} color="white" />
          </div>
          {sidebarOpen && (
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'white', margin: 0, lineHeight: 1 }}>نَفَس</h2>
              <p style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.5)', margin: 0 }}>لوحة التحكم</p>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '0.75rem 0.5rem', overflowY: 'auto' }}>
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
            return (
              <Link key={item.href} href={item.href} style={{
                display: 'flex', alignItems: 'center', gap: '0.75rem',
                padding: sidebarOpen ? '0.7rem 1rem' : '0.7rem', borderRadius: '0.6rem',
                color: isActive ? 'white' : 'rgba(255,255,255,0.6)',
                background: isActive ? 'rgba(111,175,123,0.2)' : 'transparent',
                textDecoration: 'none', fontSize: '0.9rem', fontWeight: isActive ? 600 : 400,
                transition: 'all 0.2s', margin: '0.15rem 0',
                justifyContent: sidebarOpen ? 'flex-start' : 'center',
              }}>
                <span style={{ flexShrink: 0 }}>{item.icon}</span>
                {sidebarOpen && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Collapse Toggle */}
        <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{
          padding: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)', background: 'none',
          border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', display: 'flex',
          alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontSize: '0.8rem',
        }}>
          <Menu size={18} />
          {sidebarOpen && <span>طي القائمة</span>}
        </button>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 40 }} className="md:hidden">
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)' }} onClick={() => setMobileOpen(false)} />
          <aside style={{
            width: 280, height: '100%', background: 'linear-gradient(180deg, #1D3D29, #2E5A3D)',
            position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column',
          }}>
            <div style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Leaf size={24} color="#A8CBA1" />
                <span style={{ fontWeight: 800, color: 'white', fontSize: '1.2rem' }}>نَفَس</span>
              </div>
              <button onClick={() => setMobileOpen(false)} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}><X size={24} /></button>
            </div>
            <nav style={{ flex: 1, padding: '0.75rem' }}>
              {NAV_ITEMS.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} style={{
                    display: 'flex', alignItems: 'center', gap: '0.75rem',
                    padding: '0.75rem 1rem', borderRadius: '0.6rem',
                    color: isActive ? 'white' : 'rgba(255,255,255,0.6)',
                    background: isActive ? 'rgba(111,175,123,0.2)' : 'transparent',
                    textDecoration: 'none', fontSize: '0.95rem', margin: '0.15rem 0',
                  }}>
                    {item.icon} <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main style={{
        flex: 1, marginRight: sidebarOpen ? 260 : 72, transition: 'margin-right 0.3s ease',
        display: 'flex', flexDirection: 'column', minHeight: '100vh',
      }}>
        {/* Top Header */}
        <header style={{
          background: 'white', borderBottom: '1px solid rgba(168,203,161,0.15)',
          padding: '0.75rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          position: 'sticky', top: 0, zIndex: 20,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button onClick={() => setMobileOpen(true)} className="md:hidden" style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#333' }}>
              <Menu size={24} />
            </button>
            {/* Search */}
            <div style={{ position: 'relative', display: 'none' }} className="md:block">
              <Search size={18} style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#8A8A8A' }} />
              <input placeholder="بحث سريع..." style={{
                padding: '0.5rem 2.5rem 0.5rem 1rem', borderRadius: '0.6rem', border: '1px solid #e8e8e8',
                fontSize: '0.85rem', width: 280, outline: 'none', fontFamily: 'Cairo, sans-serif',
              }} />
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {/* Notifications */}
            <button style={{
              width: 38, height: 38, borderRadius: '0.5rem', background: 'rgba(46,90,61,0.06)',
              border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#2E5A3D', position: 'relative',
            }}>
              <Bell size={18} />
              <span style={{ position: 'absolute', top: 6, left: 6, width: 8, height: 8, borderRadius: '50%', background: '#C85A54' }} />
            </button>

            {/* User Menu */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.35rem 0.75rem',
              borderRadius: '0.6rem', background: 'rgba(46,90,61,0.04)', cursor: 'pointer',
            }}>
              <div style={{
                width: 32, height: 32, borderRadius: '50%',
                background: 'linear-gradient(135deg, #2E5A3D, #6FAF7B)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white',
              }}>
                <User size={16} />
              </div>
              <div style={{ display: 'none' }} className="md:block">
                <p style={{ margin: 0, fontSize: '0.85rem', fontWeight: 600, color: '#333', lineHeight: 1.2 }}>
                  {user?.firstNameAr || user?.firstName || '...'}
                </p>
                <p style={{ margin: 0, fontSize: '0.7rem', color: '#8A8A8A' }}>
                  {user?.role ? roleLabels[user.role] || user.role : ''}
                </p>
              </div>
              <ChevronDown size={14} color="#8A8A8A" />
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div style={{ flex: 1, padding: '1.5rem' }}>
          {children}
        </div>
      </main>
    </div>
  );
}
