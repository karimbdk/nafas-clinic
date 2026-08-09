'use client';

import { useState } from 'react';
import { Library, Search, Plus, Filter, Apple } from 'lucide-react';

export default function FoodLibraryPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');

  const categories = [
    { id: 'all', name: 'الكل' },
    { id: 'grains', name: 'حبوب ونشويات' },
    { id: 'protein', name: 'بروتينات' },
    { id: 'dairy', name: 'ألبان' },
    { id: 'fruits', name: 'فواكه' },
    { id: 'vegetables', name: 'خضروات' },
    { id: 'fats', name: 'دهون وزيوت' },
    { id: 'algerian', name: 'أطباق جزائرية' },
  ];

  const foods = [
    { name: 'خبز الدار', nameAr: 'خبز الدار', cal: 280, protein: 8, carbs: 50, fat: 5, unit: '100غ', local: true, cat: 'حبوب ونشويات' },
    { name: 'كسكس', nameAr: 'كسكس', cal: 176, protein: 6, carbs: 36, fat: 1, unit: '100غ', local: true, cat: 'حبوب ونشويات' },
    { name: 'شخشوخة', nameAr: 'شخشوخة', cal: 320, protein: 15, carbs: 35, fat: 12, unit: 'حصة', local: true, cat: 'أطباق جزائرية' },
    { name: 'حريرة', nameAr: 'حريرة', cal: 150, protein: 8, carbs: 22, fat: 4, unit: 'طبق', local: true, cat: 'أطباق جزائرية' },
    { name: 'لبن', nameAr: 'لبن', cal: 42, protein: 3.5, carbs: 5, fat: 1, unit: '100مل', local: true, cat: 'ألبان' },
    { name: 'صدر دجاج', nameAr: 'صدر دجاج مشوي', cal: 165, protein: 31, carbs: 0, fat: 3.6, unit: '100غ', local: false, cat: 'بروتينات' },
    { name: 'بيض', nameAr: 'بيض مسلوق', cal: 155, protein: 13, carbs: 1, fat: 11, unit: '100غ', local: false, cat: 'بروتينات' },
    { name: 'أرز', nameAr: 'أرز مطبوخ', cal: 130, protein: 2.7, carbs: 28, fat: 0.3, unit: '100غ', local: false, cat: 'حبوب ونشويات' },
    { name: 'تفاح', nameAr: 'تفاح', cal: 52, protein: 0.3, carbs: 14, fat: 0.2, unit: '100غ', local: false, cat: 'فواكه' },
    { name: 'موز', nameAr: 'موز', cal: 89, protein: 1.1, carbs: 23, fat: 0.3, unit: '100غ', local: false, cat: 'فواكه' },
    { name: 'زيت زيتون', nameAr: 'زيت زيتون', cal: 884, protein: 0, carbs: 0, fat: 100, unit: '100مل', local: true, cat: 'دهون وزيوت' },
    { name: 'شربة فريك', nameAr: 'شربة فريك', cal: 180, protein: 10, carbs: 28, fat: 3, unit: 'طبق', local: true, cat: 'أطباق جزائرية' },
  ];

  const filtered = foods.filter(f => {
    if (category !== 'all' && f.cat !== categories.find(c => c.id === category)?.name) return false;
    if (search && !f.nameAr.includes(search) && !f.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#2E5A3D', margin: 0 }}>
          <Library size={22} style={{ verticalAlign: 'middle', marginLeft: '0.5rem' }} /> مكتبة الأغذية
        </h1>
        <button className="btn btn-primary btn-sm"><Plus size={18} /> إضافة غذاء</button>
      </div>

      {/* Search + Categories */}
      <div style={{ position: 'relative', maxWidth: 400, marginBottom: '1rem' }}>
        <Search size={18} style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#8A8A8A' }} />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="ابحث عن غذاء..."
          style={{ width: '100%', padding: '0.7rem 2.5rem 0.7rem 1rem', borderRadius: '0.6rem', border: '1px solid #e8e8e8', fontSize: '0.9rem', outline: 'none', fontFamily: 'Cairo, sans-serif' }} />
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {categories.map(c => (
          <button key={c.id} onClick={() => setCategory(c.id)} style={{
            padding: '0.4rem 1rem', borderRadius: '100px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'Cairo, sans-serif',
            border: category === c.id ? '2px solid #2E5A3D' : '1px solid #e8e8e8',
            background: category === c.id ? 'rgba(46,90,61,0.06)' : 'white', color: category === c.id ? '#2E5A3D' : '#8A8A8A',
          }}>{c.name}</button>
        ))}
      </div>

      {/* Food Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' }}>
        {filtered.map((f, i) => (
          <div key={i} style={{
            background: 'white', borderRadius: '1rem', padding: '1.25rem', boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
            border: '1px solid rgba(168,203,161,0.12)', cursor: 'pointer', transition: 'transform 0.2s',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
              <h4 style={{ margin: 0, fontSize: '0.95rem', color: '#2E5A3D' }}>{f.nameAr}</h4>
              {f.local && <span style={{ fontSize: '0.65rem', padding: '0.15rem 0.4rem', borderRadius: '100px', background: 'rgba(213,183,139,0.15)', color: '#D5B78B', fontWeight: 600 }}>محلي 🇩🇿</span>}
            </div>
            <p style={{ margin: '0 0 0.75rem', fontSize: '0.75rem', color: '#8A8A8A' }}>{f.cat} — {f.unit}</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem' }}>
              {[
                { l: 'سعرات', v: f.cal, c: '#D99A3E' },
                { l: 'بروتين', v: `${f.protein}غ`, c: '#C85A54' },
                { l: 'كربو', v: `${f.carbs}غ`, c: '#4A88A8' },
                { l: 'دهون', v: `${f.fat}غ`, c: '#6FAF7B' },
              ].map((m, j) => (
                <div key={j} style={{ textAlign: 'center', padding: '0.35rem', borderRadius: '0.4rem', background: '#FAFBFA' }}>
                  <p style={{ margin: 0, fontSize: '0.6rem', color: '#8A8A8A' }}>{m.l}</p>
                  <p style={{ margin: 0, fontSize: '0.85rem', fontWeight: 700, color: m.c, fontFamily: 'Montserrat, sans-serif' }}>{m.v}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
