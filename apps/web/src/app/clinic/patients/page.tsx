'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Users, Search, Plus, Filter, ChevronLeft, ChevronRight,
  Phone, Calendar, User, Activity
} from 'lucide-react';

interface Patient {
  id: string; patientNumber: string; firstName: string; lastName: string;
  firstNameAr?: string; lastNameAr?: string; phone?: string; email?: string;
  gender?: string; dateOfBirth?: string; goalType?: string;
  nextAppointment?: string; isActive: boolean;
}

export default function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

  const fetchPatients = async () => {
    setLoading(true);
    const token = localStorage.getItem('nafas_token');
    const params = new URLSearchParams({ page: String(page), limit: '15' });
    if (search) params.append('search', search);
    try {
      const res = await fetch(`${API}/patients?${params}`, { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (data.data) setPatients(data.data);
      if (data.meta) setTotal(data.meta.total);
    } catch { /* */ }
    setLoading(false);
  };

  useEffect(() => { fetchPatients(); }, [page]);

  const goalLabels: Record<string, string> = {
    WEIGHT_LOSS: 'إنقاص الوزن', WEIGHT_GAIN: 'زيادة الوزن', MUSCLE_BUILDING: 'بناء العضلات',
    CLINICAL_NUTRITION: 'تغذية علاجية', SPORTS_PERFORMANCE: 'أداء رياضي', HEALTHY_EATING: 'أكل صحي',
    CHILD_NUTRITION: 'تغذية أطفال', LIFESTYLE: 'نمط الحياة',
  };

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#2E5A3D', margin: '0 0 0.25rem' }}>
            <Users size={22} style={{ verticalAlign: 'middle', marginLeft: '0.5rem' }} />
            المرضى
          </h1>
          <p style={{ color: '#8A8A8A', margin: 0, fontSize: '0.85rem' }}>{total} مريض مسجل</p>
        </div>
        <Link href="/clinic/patients/new" className="btn btn-primary btn-sm">
          <Plus size={18} /> مريض جديد
        </Link>
      </div>

      {/* Search + Filters */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 250 }}>
          <Search size={18} style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#8A8A8A' }} />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && fetchPatients()}
            placeholder="ابحث بالاسم، رقم الهاتف، أو رقم المريض..."
            style={{
              width: '100%', padding: '0.7rem 2.5rem 0.7rem 1rem', borderRadius: '0.6rem',
              border: '1px solid #e8e8e8', fontSize: '0.9rem', outline: 'none',
              fontFamily: 'Cairo, sans-serif',
            }}
          />
        </div>
        <button onClick={fetchPatients} className="btn btn-secondary btn-sm"><Search size={16} /> بحث</button>
      </div>

      {/* Table */}
      <div style={{ background: 'white', borderRadius: '1rem', overflow: 'hidden', boxShadow: '0 2px 12px rgba(0,0,0,0.04)', border: '1px solid rgba(168,203,161,0.12)' }}>
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#8A8A8A' }}>
            <div style={{ width: 36, height: 36, border: '3px solid #DDEADF', borderTopColor: '#2E5A3D', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 0.75rem' }} />
            جاري التحميل...
          </div>
        ) : patients.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#8A8A8A' }}>
            <Users size={48} style={{ margin: '0 auto 0.75rem', opacity: 0.2 }} />
            <p>لا يوجد مرضى</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ background: '#FAFBFA', borderBottom: '1px solid #f0f0f0' }}>
                  {['الرقم', 'المريض', 'الهاتف', 'الهدف', 'الموعد القادم', 'الحالة'].map(h => (
                    <th key={h} style={{ padding: '0.75rem 1rem', textAlign: 'start', fontWeight: 600, color: '#8A8A8A', fontSize: '0.8rem' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {patients.map(p => (
                  <tr key={p.id} style={{ borderBottom: '1px solid #f5f5f5', cursor: 'pointer', transition: 'background 0.15s' }}
                    onMouseEnter={e => (e.currentTarget.style.background = '#FAFBFA')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <span style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '0.8rem', fontWeight: 600, color: '#6FAF7B' }}>{p.patientNumber}</span>
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <Link href={`/clinic/patients/${p.id}`} style={{ textDecoration: 'none' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, #2E5A3D, #6FAF7B)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', flexShrink: 0 }}>
                            <User size={16} />
                          </div>
                          <div>
                            <p style={{ margin: 0, fontWeight: 600, color: '#333' }}>{p.firstNameAr || p.firstName} {p.lastNameAr || p.lastName}</p>
                            <p style={{ margin: 0, fontSize: '0.75rem', color: '#8A8A8A' }}>{p.email || ''}</p>
                          </div>
                        </div>
                      </Link>
                    </td>
                    <td style={{ padding: '0.75rem 1rem', fontFamily: 'Montserrat, sans-serif', fontSize: '0.85rem', color: '#4A4A4A' }}>{p.phone || '—'}</td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      {p.goalType ? (
                        <span style={{ fontSize: '0.8rem', padding: '0.2rem 0.6rem', borderRadius: '100px', background: 'rgba(46,90,61,0.06)', color: '#2E5A3D', fontWeight: 500 }}>
                          {goalLabels[p.goalType] || p.goalType}
                        </span>
                      ) : '—'}
                    </td>
                    <td style={{ padding: '0.75rem 1rem', fontSize: '0.85rem', color: '#4A4A4A' }}>
                      {p.nextAppointment ? new Date(p.nextAppointment).toLocaleDateString('ar-DZ') : '—'}
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <span style={{
                        fontSize: '0.75rem', fontWeight: 600, padding: '0.2rem 0.6rem', borderRadius: '100px',
                        background: p.isActive ? 'rgba(62,155,104,0.1)' : 'rgba(138,138,138,0.1)',
                        color: p.isActive ? '#3E9B68' : '#8A8A8A',
                      }}>
                        {p.isActive ? 'نشط' : 'غير نشط'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {total > 15 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', marginTop: '1.5rem' }}>
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn btn-secondary btn-sm">
            <ChevronRight size={16} /> السابق
          </button>
          <span style={{ fontSize: '0.85rem', color: '#8A8A8A' }}>صفحة {page} من {Math.ceil(total / 15)}</span>
          <button onClick={() => setPage(p => p + 1)} disabled={page >= Math.ceil(total / 15)} className="btn btn-secondary btn-sm">
            التالي <ChevronLeft size={16} />
          </button>
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
