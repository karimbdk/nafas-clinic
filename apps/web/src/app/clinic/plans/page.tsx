'use client';

import { useState } from 'react';
import {
  UtensilsCrossed, Plus, Search, FileText, Copy,
  Clock, Target, CheckCircle2
} from 'lucide-react';

export default function PlansPage() {
  const [tab, setTab] = useState<'plans' | 'templates'>('plans');

  const demoPlans = [
    { id: '1', name: 'خطة إنقاص وزن — مرحلة 1', patient: 'أحمد بن علي', calories: 1800, meals: 5, isActive: true, date: '2024-01-15' },
    { id: '2', name: 'خطة تغذية رياضية', patient: 'ياسين مراد', calories: 2800, meals: 6, isActive: true, date: '2024-01-10' },
    { id: '3', name: 'خطة تغذية متوازنة', patient: 'فاطمة حسين', calories: 2000, meals: 4, isActive: false, date: '2024-01-05' },
  ];

  const demoTemplates = [
    { id: 't1', name: 'نموذج إنقاص وزن — 1500 سعرة', calories: 1500, meals: 5, uses: 12 },
    { id: 't2', name: 'نموذج زيادة وزن — 3000 سعرة', calories: 3000, meals: 6, uses: 8 },
    { id: 't3', name: 'نموذج تغذية رياضية', calories: 2500, meals: 5, uses: 15 },
    { id: 't4', name: 'نموذج تغذية علاجية — سكري', calories: 1800, meals: 5, uses: 6 },
  ];

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#2E5A3D', margin: 0 }}>
          <UtensilsCrossed size={22} style={{ verticalAlign: 'middle', marginLeft: '0.5rem' }} /> الخطط الغذائية
        </h1>
        <button className="btn btn-primary btn-sm"><Plus size={18} /> خطة جديدة</button>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
        {[
          { key: 'plans' as const, label: 'خطط المرضى', icon: <FileText size={16} /> },
          { key: 'templates' as const, label: 'النماذج الجاهزة', icon: <Copy size={16} /> },
        ].map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1.25rem',
            borderRadius: '100px', fontSize: '0.9rem', fontWeight: 600, fontFamily: 'Cairo, sans-serif',
            border: tab === t.key ? '2px solid #2E5A3D' : '1px solid #e8e8e8',
            background: tab === t.key ? 'rgba(46,90,61,0.06)' : 'white',
            color: tab === t.key ? '#2E5A3D' : '#8A8A8A', cursor: 'pointer',
          }}>{t.icon} {t.label}</button>
        ))}
      </div>

      {/* Plans */}
      {tab === 'plans' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1rem' }}>
          {demoPlans.map(plan => (
            <div key={plan.id} style={{
              background: 'white', borderRadius: '1rem', padding: '1.5rem',
              boxShadow: '0 2px 12px rgba(0,0,0,0.04)', border: '1px solid rgba(168,203,161,0.12)',
              cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <span style={{
                  fontSize: '0.7rem', fontWeight: 600, padding: '0.2rem 0.5rem', borderRadius: '100px',
                  background: plan.isActive ? 'rgba(62,155,104,0.1)' : 'rgba(138,138,138,0.1)',
                  color: plan.isActive ? '#3E9B68' : '#8A8A8A',
                }}>
                  {plan.isActive ? 'نشطة' : 'سابقة'}
                </span>
                <span style={{ fontSize: '0.75rem', color: '#8A8A8A' }}>{plan.date}</span>
              </div>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 0.5rem', color: '#2E5A3D' }}>{plan.name}</h3>
              <p style={{ fontSize: '0.85rem', color: '#8A8A8A', margin: '0 0 1rem' }}>المريض: {plan.patient}</p>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8rem', color: '#4A4A4A' }}>
                  <Target size={14} color="#D99A3E" /> {plan.calories} سعرة
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8rem', color: '#4A4A4A' }}>
                  <UtensilsCrossed size={14} color="#6FAF7B" /> {plan.meals} وجبات
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Templates */}
      {tab === 'templates' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
          {demoTemplates.map(tmpl => (
            <div key={tmpl.id} style={{
              background: 'white', borderRadius: '1rem', padding: '1.5rem',
              boxShadow: '0 2px 12px rgba(0,0,0,0.04)', border: '1px solid rgba(168,203,161,0.12)',
              cursor: 'pointer',
            }}>
              <div style={{ width: 44, height: 44, borderRadius: '0.75rem', background: 'rgba(46,90,61,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2E5A3D', marginBottom: '1rem' }}>
                <Copy size={20} />
              </div>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 0.75rem', color: '#2E5A3D' }}>{tmpl.name}</h3>
              <div style={{ display: 'flex', gap: '1rem', marginBottom: '0.75rem' }}>
                <span style={{ fontSize: '0.8rem', color: '#4A4A4A' }}>🔥 {tmpl.calories} سعرة</span>
                <span style={{ fontSize: '0.8rem', color: '#4A4A4A' }}>🍽 {tmpl.meals} وجبات</span>
              </div>
              <p style={{ fontSize: '0.75rem', color: '#8A8A8A', margin: 0 }}>استُخدم {tmpl.uses} مرة</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
