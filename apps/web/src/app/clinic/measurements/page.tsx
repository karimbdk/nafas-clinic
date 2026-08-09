'use client';

import { useState } from 'react';
import {
  Scale, Plus, TrendingDown, TrendingUp, Minus, User, Search
} from 'lucide-react';

export default function MeasurementsPage() {
  const [search, setSearch] = useState('');

  // Demo data for static export
  const demoProgress = [
    { label: 'الوزن', labelEn: 'Weight', start: 92, current: 84.5, target: 78, unit: 'كغ', color: '#2E5A3D' },
    { label: 'نسبة الدهون', labelEn: 'Body Fat', start: 32, current: 26.8, target: 22, unit: '%', color: '#D99A3E' },
    { label: 'الكتلة العضلية', labelEn: 'Muscle Mass', start: 34, current: 36.2, target: 38, unit: 'كغ', color: '#4A88A8' },
    { label: 'محيط الخصر', labelEn: 'Waist', start: 98, current: 88, target: 85, unit: 'سم', color: '#C85A54' },
  ];

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#2E5A3D', margin: 0 }}>
          <Scale size={22} style={{ verticalAlign: 'middle', marginLeft: '0.5rem' }} /> القياسات والتقدم
        </h1>
        <button className="btn btn-primary btn-sm"><Plus size={18} /> تسجيل قياسات</button>
      </div>

      {/* Search Patient */}
      <div style={{ position: 'relative', maxWidth: 400, marginBottom: '2rem' }}>
        <Search size={18} style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#8A8A8A' }} />
        <input placeholder="ابحث عن مريض لعرض قياساته..." value={search} onChange={e => setSearch(e.target.value)}
          style={{ width: '100%', padding: '0.7rem 2.5rem 0.7rem 1rem', borderRadius: '0.6rem', border: '1px solid #e8e8e8', fontSize: '0.9rem', outline: 'none', fontFamily: 'Cairo, sans-serif' }} />
      </div>

      {/* Demo Progress Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        {demoProgress.map((item, i) => {
          const change = item.current - item.start;
          const targetDiff = item.target - item.start;
          const progress = targetDiff !== 0 ? Math.min(100, Math.max(0, ((item.current - item.start) / targetDiff) * 100)) : 0;
          const isLoss = item.current < item.start;
          return (
            <div key={i} style={{
              background: 'white', borderRadius: '1rem', padding: '1.5rem',
              boxShadow: '0 2px 12px rgba(0,0,0,0.04)', border: '1px solid rgba(168,203,161,0.12)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <h4 style={{ margin: 0, fontSize: '0.95rem', color: '#333' }}>{item.label}</h4>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8rem', fontWeight: 600, color: isLoss ? '#3E9B68' : '#D99A3E' }}>
                  {isLoss ? <TrendingDown size={16} /> : change > 0 ? <TrendingUp size={16} /> : <Minus size={16} />}
                  {Math.abs(change).toFixed(1)} {item.unit}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <span style={{ fontSize: '2rem', fontWeight: 800, color: item.color, fontFamily: 'Montserrat, sans-serif' }}>
                  {item.current}
                </span>
                <span style={{ fontSize: '0.85rem', color: '#8A8A8A' }}>{item.unit}</span>
              </div>

              {/* Progress Bar */}
              <div style={{ marginBottom: '0.5rem' }}>
                <div style={{ height: 6, borderRadius: 3, background: '#f0f0f0', overflow: 'hidden' }}>
                  <div style={{
                    height: '100%', borderRadius: 3, background: `linear-gradient(90deg, ${item.color}, ${item.color}88)`,
                    width: `${Math.abs(progress)}%`, transition: 'width 0.5s ease',
                  }} />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#8A8A8A' }}>
                <span>البداية: {item.start}</span>
                <span>الهدف: {item.target}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Placeholder chart area */}
      <div style={{
        background: 'white', borderRadius: '1rem', padding: '2rem',
        boxShadow: '0 2px 12px rgba(0,0,0,0.04)', border: '1px solid rgba(168,203,161,0.12)',
      }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#2E5A3D', margin: '0 0 1.5rem' }}>📊 رسم بياني للتقدم</h3>
        <div style={{ height: 250, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8A8A8A', background: '#FAFBFA', borderRadius: '0.75rem' }}>
          <p>اختر مريض لعرض الرسم البياني لتقدمه</p>
        </div>
      </div>
    </div>
  );
}
