'use client';

import { useState } from 'react';
import { Leaf, Eye, EyeOff, LogIn } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'فشل تسجيل الدخول');
        setLoading(false);
        return;
      }

      localStorage.setItem('nafas_token', data.data.accessToken);
      localStorage.setItem('nafas_refresh_token', data.data.refreshToken);
      localStorage.setItem('nafas_user', JSON.stringify(data.data.user));

      const role = data.data.user.role;
      if (role === 'admin') window.location.href = '/admin/dashboard';
      else if (role === 'nutritionist') window.location.href = '/clinic/overview';
      else if (role === 'receptionist') window.location.href = '/reception/today';
      else if (role === 'patient') window.location.href = '/patient/dashboard';
      else window.location.href = '/clinic/overview';
    } catch {
      setError('خطأ في الاتصال بالخادم');
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #FAF8F2 0%, #DDEADF 40%, #A8CBA1 100%)',
      padding: '1rem', direction: 'rtl',
    }}>
      {/* Decorative */}
      <div style={{ position: 'fixed', top: -200, left: -200, width: 500, height: 500, borderRadius: '50%', background: 'rgba(46,90,61,0.06)' }} />
      <div style={{ position: 'fixed', bottom: -150, right: -150, width: 400, height: 400, borderRadius: '50%', background: 'rgba(111,175,123,0.08)' }} />

      <div style={{
        width: '100%', maxWidth: 440, position: 'relative', zIndex: 1,
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: 72, height: 72, borderRadius: '50%', margin: '0 auto 1rem',
            background: 'linear-gradient(135deg, #2E5A3D, #6FAF7B)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 8px 30px rgba(46,90,61,0.25)',
          }}>
            <Leaf size={36} color="white" />
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#2E5A3D', margin: 0, fontFamily: 'Cairo, sans-serif' }}>نَفَس</h1>
          <p style={{ fontSize: '0.85rem', color: '#6FAF7B', margin: '0.25rem 0 0' }}>عيادة تغذية متكاملة</p>
        </div>

        {/* Card */}
        <div style={{
          background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(24px)',
          borderRadius: '1.5rem', padding: '2.5rem 2rem', boxShadow: '0 10px 50px rgba(46,90,61,0.12)',
          border: '1px solid rgba(168,203,161,0.25)',
        }}>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#2E5A3D', marginBottom: '0.5rem', textAlign: 'center' }}>تسجيل الدخول</h2>
          <p style={{ fontSize: '0.9rem', color: '#8A8A8A', marginBottom: '2rem', textAlign: 'center' }}>أدخل بيانات حسابك للمتابعة</p>

          {error && (
            <div style={{
              background: 'rgba(200,90,84,0.08)', border: '1px solid rgba(200,90,84,0.2)',
              borderRadius: '0.75rem', padding: '0.75rem 1rem', marginBottom: '1.25rem',
              color: '#C85A54', fontSize: '0.9rem', textAlign: 'center',
            }}>{error}</div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#333', marginBottom: '0.5rem' }}>
                البريد الإلكتروني
              </label>
              <input
                type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                placeholder="example@nafas-clinic.com"
                style={{
                  width: '100%', padding: '0.875rem 1rem', borderRadius: '0.75rem',
                  border: '2px solid #DDEADF', outline: 'none', fontSize: '0.95rem',
                  fontFamily: 'Montserrat, Cairo, sans-serif', direction: 'ltr', textAlign: 'left',
                  transition: 'border-color 0.2s', background: 'white',
                }}
                onFocus={(e) => e.target.style.borderColor = '#6FAF7B'}
                onBlur={(e) => e.target.style.borderColor = '#DDEADF'}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#333', marginBottom: '0.5rem' }}>
                كلمة المرور
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'} value={password}
                  onChange={(e) => setPassword(e.target.value)} required
                  placeholder="••••••••"
                  style={{
                    width: '100%', padding: '0.875rem 3rem 0.875rem 1rem', borderRadius: '0.75rem',
                    border: '2px solid #DDEADF', outline: 'none', fontSize: '0.95rem',
                    fontFamily: 'Montserrat, sans-serif', direction: 'ltr', textAlign: 'left',
                    transition: 'border-color 0.2s', background: 'white',
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#6FAF7B'}
                  onBlur={(e) => e.target.style.borderColor = '#DDEADF'}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} style={{
                  position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer', color: '#8A8A8A',
                }}>
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary" style={{
              width: '100%', justifyContent: 'center', padding: '1rem', fontSize: '1.05rem',
              opacity: loading ? 0.7 : 1, cursor: loading ? 'not-allowed' : 'pointer',
            }}>
              {loading ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.6s linear infinite', display: 'inline-block' }} />
                  جاري الدخول...
                </span>
              ) : (
                <><LogIn size={20} /> تسجيل الدخول</>
              )}
            </button>
          </form>

          {/* Demo accounts hint */}
          <div style={{
            marginTop: '1.5rem', padding: '1rem', borderRadius: '0.75rem',
            background: 'rgba(46,90,61,0.04)', border: '1px solid rgba(168,203,161,0.15)',
          }}>
            <p style={{ fontSize: '0.75rem', color: '#8A8A8A', margin: '0 0 0.5rem', fontWeight: 600 }}>حسابات تجريبية:</p>
            <p style={{ fontSize: '0.7rem', color: '#8A8A8A', margin: 0, direction: 'ltr', textAlign: 'left', fontFamily: 'Montserrat, monospace', lineHeight: 1.6 }}>
              admin@nafas-clinic.com<br />
              dr.lina@nafas-clinic.com<br />
              reception@nafas-clinic.com<br />
              Password: NafasDemo2024!
            </p>
          </div>
        </div>

        <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.8rem', color: 'rgba(46,90,61,0.5)' }}>
          © 2024 نَفَس — عيادة تغذية متكاملة
        </p>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        input::placeholder { color: #C4C4C4; }
      `}</style>
    </div>
  );
}
