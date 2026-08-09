'use client';
import { BarChart3, TrendingUp, Users, Calendar, PieChart } from 'lucide-react';

export default function ReportsPage() {
  return (
    <div>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#2E5A3D', margin: '0 0 1.5rem' }}>
        <BarChart3 size={22} style={{ verticalAlign: 'middle', marginLeft: '0.5rem' }} /> التقارير والإحصائيات
      </h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        {[
          { label: 'إجمالي المرضى', value: '142', icon: <Users size={24} />, color: '#2E5A3D', change: '+12 هذا الشهر' },
          { label: 'المواعيد المنجزة', value: '87%', icon: <Calendar size={24} />, color: '#3E9B68', change: 'معدل الحضور' },
          { label: 'معدل العودة', value: '73%', icon: <TrendingUp size={24} />, color: '#4A88A8', change: 'نسبة المتابعة' },
          { label: 'نسبة الإلغاء', value: '8%', icon: <PieChart size={24} />, color: '#D99A3E', change: 'أقل من الشهر الماضي' },
        ].map((s, i) => (
          <div key={i} style={{ background: 'white', borderRadius: '1rem', padding: '1.5rem', boxShadow: '0 2px 12px rgba(0,0,0,0.04)', border: '1px solid rgba(168,203,161,0.12)' }}>
            <div style={{ width: 44, height: 44, borderRadius: '0.75rem', background: `${s.color}12`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: s.color, marginBottom: '0.75rem' }}>
              {s.icon}
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#333', fontFamily: 'Montserrat, sans-serif' }}>{s.value}</div>
            <div style={{ fontSize: '0.85rem', color: '#8A8A8A', marginTop: '0.15rem' }}>{s.label}</div>
            <div style={{ fontSize: '0.75rem', color: '#6FAF7B', marginTop: '0.25rem' }}>{s.change}</div>
          </div>
        ))}
      </div>

      {/* Charts placeholder */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div style={{ background: 'white', borderRadius: '1rem', padding: '1.5rem', boxShadow: '0 2px 12px rgba(0,0,0,0.04)', border: '1px solid rgba(168,203,161,0.12)' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#2E5A3D', margin: '0 0 1rem' }}>📈 المواعيد حسب الشهر</h3>
          <div style={{ height: 200, background: '#FAFBFA', borderRadius: '0.5rem', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', padding: '1rem' }}>
            {[65, 80, 72, 90, 85, 95, 88, 92, 78, 86, 94, 100].map((v, i) => (
              <div key={i} style={{ width: 20, height: `${v}%`, background: `linear-gradient(180deg, #2E5A3D, #6FAF7B)`, borderRadius: '4px 4px 0 0', transition: 'height 0.5s' }} />
            ))}
          </div>
        </div>
        <div style={{ background: 'white', borderRadius: '1rem', padding: '1.5rem', boxShadow: '0 2px 12px rgba(0,0,0,0.04)', border: '1px solid rgba(168,203,161,0.12)' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#2E5A3D', margin: '0 0 1rem' }}>🎯 توزيع الأهداف</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {[
              { label: 'إنقاص الوزن', pct: 45, color: '#2E5A3D' },
              { label: 'زيادة الوزن', pct: 20, color: '#6FAF7B' },
              { label: 'تغذية رياضية', pct: 18, color: '#4A88A8' },
              { label: 'تغذية علاجية', pct: 10, color: '#D99A3E' },
              { label: 'أخرى', pct: 7, color: '#D5B7B8' },
            ].map((g, i) => (
              <div key={i}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
                  <span style={{ color: '#4A4A4A' }}>{g.label}</span>
                  <span style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 600, color: g.color }}>{g.pct}%</span>
                </div>
                <div style={{ height: 6, borderRadius: 3, background: '#f0f0f0' }}>
                  <div style={{ height: '100%', borderRadius: 3, width: `${g.pct}%`, background: g.color, transition: 'width 0.5s' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
