'use client';

import { ClipboardCheck, CheckCircle2, AlertTriangle, Clock, Filter } from 'lucide-react';
import { useState } from 'react';

export default function CheckInsPage() {
  const [tab, setTab] = useState<'pending' | 'reviewed'>('pending');
  const demo = [
    { id: '1', patient: 'أحمد بن علي', date: '2024-01-15', weight: 84.5, adherence: 8, energy: 7, sleep: 6, hunger: 4, flagged: true, difficulty: 'صعوبة في التحكم بالأكل في المساء' },
    { id: '2', patient: 'ياسين مراد', date: '2024-01-14', weight: 76.2, adherence: 9, energy: 8, sleep: 8, hunger: 3, flagged: false, difficulty: '' },
    { id: '3', patient: 'فاطمة حسين', date: '2024-01-14', weight: 68.0, adherence: 6, energy: 5, sleep: 5, hunger: 7, flagged: true, difficulty: 'شعور بالجوع المستمر' },
  ];

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#2E5A3D', margin: 0 }}>
          <ClipboardCheck size={22} style={{ verticalAlign: 'middle', marginLeft: '0.5rem' }} /> التسجيل الأسبوعي
        </h1>
      </div>
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
        {[{ k: 'pending' as const, l: 'بحاجة لمراجعة', c: 3 }, { k: 'reviewed' as const, l: 'تمت المراجعة', c: 0 }].map(t => (
          <button key={t.k} onClick={() => setTab(t.k)} style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1.25rem', borderRadius: '100px', fontSize: '0.9rem', fontWeight: 600, fontFamily: 'Cairo, sans-serif', cursor: 'pointer',
            border: tab === t.k ? '2px solid #2E5A3D' : '1px solid #e8e8e8', background: tab === t.k ? 'rgba(46,90,61,0.06)' : 'white', color: tab === t.k ? '#2E5A3D' : '#8A8A8A',
          }}>{t.l} {t.c > 0 && <span style={{ background: '#C85A54', color: 'white', borderRadius: '50%', width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem' }}>{t.c}</span>}</button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {demo.map(c => (
          <div key={c.id} style={{
            background: 'white', borderRadius: '1rem', padding: '1.5rem', boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
            border: c.flagged ? '1px solid rgba(200,90,84,0.2)' : '1px solid rgba(168,203,161,0.12)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <h3 style={{ margin: 0, fontSize: '1rem', color: '#2E5A3D' }}>{c.patient}</h3>
                {c.flagged && <AlertTriangle size={16} color="#C85A54" />}
              </div>
              <span style={{ fontSize: '0.8rem', color: '#8A8A8A' }}>{c.date}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '0.75rem', marginBottom: c.difficulty ? '1rem' : 0 }}>
              {[
                { label: 'الوزن', value: `${c.weight} كغ`, color: '#2E5A3D' },
                { label: 'الالتزام', value: `${c.adherence}/10`, color: c.adherence >= 7 ? '#3E9B68' : '#D99A3E' },
                { label: 'الطاقة', value: `${c.energy}/10`, color: c.energy >= 7 ? '#3E9B68' : '#D99A3E' },
                { label: 'النوم', value: `${c.sleep}/10`, color: c.sleep >= 7 ? '#3E9B68' : '#D99A3E' },
                { label: 'الجوع', value: `${c.hunger}/10`, color: c.hunger <= 4 ? '#3E9B68' : '#C85A54' },
              ].map((m, i) => (
                <div key={i} style={{ padding: '0.5rem 0.75rem', borderRadius: '0.5rem', background: '#FAFBFA' }}>
                  <p style={{ margin: 0, fontSize: '0.7rem', color: '#8A8A8A' }}>{m.label}</p>
                  <p style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: m.color, fontFamily: 'Montserrat, sans-serif' }}>{m.value}</p>
                </div>
              ))}
            </div>
            {c.difficulty && <p style={{ margin: 0, padding: '0.75rem', background: 'rgba(200,90,84,0.04)', borderRadius: '0.5rem', fontSize: '0.85rem', color: '#C85A54' }}>⚠ {c.difficulty}</p>}
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
              <button className="btn btn-primary btn-sm"><CheckCircle2 size={16} /> تمت المراجعة</button>
              <button className="btn btn-secondary btn-sm"><AlertTriangle size={16} /> تحتاج متابعة</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
