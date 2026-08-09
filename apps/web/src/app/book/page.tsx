'use client';

import { useState, useEffect } from 'react';
import {
  Leaf, Calendar, Clock, User, ChevronLeft, ChevronRight,
  CheckCircle2, ArrowRight, Phone, Mail, FileText
} from 'lucide-react';

interface Service { id: string; slug: string; name: string; nameAr: string; icon?: string; durationMinutes: number; }
interface Specialist { id: string; firstName: string; lastName: string; firstNameAr?: string; lastNameAr?: string; title: string; photoUrl?: string; services: { id: string; nameAr: string }[]; }
interface Slot { time: string; available: boolean; }

const STEPS = ['الخدمة', 'الأخصائي', 'التاريخ', 'الوقت', 'البيانات', 'التأكيد'];

export default function BookingPage() {
  const [step, setStep] = useState(0);
  const [services, setServices] = useState<Service[]>([]);
  const [specialists, setSpecialists] = useState<Specialist[]>([]);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedSpecialist, setSelectedSpecialist] = useState<Specialist | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [form, setForm] = useState({ firstName: '', lastName: '', phone: '', email: '', type: 'FIRST_VISIT', notes: '' });
  const [loading, setLoading] = useState(false);
  const [booked, setBooked] = useState(false);

  const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

  useEffect(() => {
    fetch(`${API}/public/services`).then(r => r.json()).then(d => d.data && setServices(d.data)).catch(() => {});
    fetch(`${API}/public/specialists`).then(r => r.json()).then(d => d.data && setSpecialists(d.data)).catch(() => {});
  }, [API]);

  const filteredSpecialists = selectedService
    ? specialists.filter(s => s.services?.some(svc => svc.id === selectedService.id))
    : specialists;

  const fetchSlots = async (date: string) => {
    if (!selectedSpecialist || !date) return;
    setSelectedDate(date);
    try {
      const params = new URLSearchParams({ specialistId: selectedSpecialist.id, date });
      if (selectedService) params.append('serviceId', selectedService.id);
      const res = await fetch(`${API}/public/slots?${params}`);
      const data = await res.json();
      setSlots(data.data || []);
    } catch { setSlots([]); }
  };

  // Generate next 14 days
  const dates = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() + i);
    return d;
  });

  const dayNames = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

  const handleBook = async () => {
    setLoading(true);
    // In production, this would create the patient + appointment via API
    await new Promise(r => setTimeout(r, 1500));
    setBooked(true);
    setLoading(false);
  };

  if (booked) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #FAF8F2, #DDEADF)', direction: 'rtl', padding: '2rem' }}>
        <div style={{ textAlign: 'center', maxWidth: 480 }}>
          <div style={{ width: 100, height: 100, borderRadius: '50%', background: 'linear-gradient(135deg, #2E5A3D, #6FAF7B)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 2rem', boxShadow: '0 10px 40px rgba(46,90,61,0.2)' }}>
            <CheckCircle2 size={50} color="white" />
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#2E5A3D', marginBottom: '1rem' }}>تم الحجز بنجاح! 🎉</h1>
          <p style={{ fontSize: '1.1rem', color: '#4A4A4A', marginBottom: '2rem', lineHeight: 1.8 }}>
            سيصلك تأكيد على رقم هاتفك قريباً. يمكنك ملء استمارة ما قبل الزيارة لتوفير وقتك في الاستشارة.
          </p>
          <div className="card" style={{ padding: '1.5rem', textAlign: 'start', marginBottom: '1.5rem' }}>
            <p style={{ margin: '0.25rem 0', fontSize: '0.95rem' }}><strong>الخدمة:</strong> {selectedService?.nameAr}</p>
            <p style={{ margin: '0.25rem 0', fontSize: '0.95rem' }}><strong>الأخصائي:</strong> {selectedSpecialist?.firstNameAr} {selectedSpecialist?.lastNameAr}</p>
            <p style={{ margin: '0.25rem 0', fontSize: '0.95rem' }}><strong>التاريخ:</strong> {selectedDate}</p>
            <p style={{ margin: '0.25rem 0', fontSize: '0.95rem' }}><strong>الوقت:</strong> {selectedTime}</p>
          </div>
          <a href="/" className="btn btn-primary btn-lg">العودة إلى الرئيسية</a>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(180deg, #FAF8F2, white)', direction: 'rtl' }}>
      {/* Header */}
      <div style={{ background: 'white', borderBottom: '1px solid rgba(168,203,161,0.2)', padding: '1rem 0' }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(135deg, #2E5A3D, #6FAF7B)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Leaf size={20} color="white" />
            </div>
            <span style={{ fontWeight: 700, color: '#2E5A3D', fontSize: '1.2rem' }}>نَفَس</span>
          </div>
          <a href="/" style={{ color: '#6FAF7B', textDecoration: 'none', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <ArrowRight size={16} /> العودة
          </a>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="container" style={{ padding: '2rem 1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
          {STEPS.map((s, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{
                width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 700, fontFamily: 'Montserrat, sans-serif',
                background: i <= step ? 'linear-gradient(135deg, #2E5A3D, #6FAF7B)' : '#f0f0f0',
                color: i <= step ? 'white' : '#8A8A8A',
                transition: 'all 0.3s ease',
              }}>
                {i < step ? <CheckCircle2 size={16} /> : i + 1}
              </div>
              <span style={{ fontSize: '0.8rem', fontWeight: i === step ? 700 : 400, color: i === step ? '#2E5A3D' : '#8A8A8A' }}>{s}</span>
              {i < STEPS.length - 1 && <div style={{ width: 20, height: 2, background: i < step ? '#6FAF7B' : '#e0e0e0', borderRadius: 2 }} />}
            </div>
          ))}
        </div>

        {/* Step Content */}
        <div style={{ maxWidth: 700, margin: '0 auto' }}>

          {/* Step 1: Choose Service */}
          {step === 0 && (
            <div>
              <h2 style={{ fontSize: '1.5rem', textAlign: 'center', marginBottom: '2rem' }}>اختر الخدمة</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
                {services.map(svc => (
                  <div key={svc.id} className="card" onClick={() => { setSelectedService(svc); setStep(1); }} style={{
                    cursor: 'pointer', padding: '1.5rem',
                    border: selectedService?.id === svc.id ? '2px solid #2E5A3D' : '1px solid rgba(168,203,161,0.2)',
                  }}>
                    <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>{svc.nameAr}</h3>
                    <p style={{ fontSize: '0.85rem', color: '#8A8A8A', margin: 0, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Clock size={14} /> {svc.durationMinutes} دقيقة
                    </p>
                  </div>
                ))}
                {services.length === 0 && (
                  <p style={{ textAlign: 'center', color: '#8A8A8A', gridColumn: '1 / -1' }}>جاري تحميل الخدمات...</p>
                )}
              </div>
            </div>
          )}

          {/* Step 2: Choose Specialist */}
          {step === 1 && (
            <div>
              <h2 style={{ fontSize: '1.5rem', textAlign: 'center', marginBottom: '2rem' }}>اختر الأخصائي</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
                {filteredSpecialists.map(spec => (
                  <div key={spec.id} className="card" onClick={() => { setSelectedSpecialist(spec); setStep(2); }} style={{ cursor: 'pointer', padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', border: selectedSpecialist?.id === spec.id ? '2px solid #2E5A3D' : undefined }}>
                    <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'linear-gradient(135deg, #2E5A3D, #6FAF7B)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', flexShrink: 0 }}>
                      <User size={24} />
                    </div>
                    <div>
                      <h4 style={{ margin: '0 0 0.25rem', fontSize: '1.05rem' }}>{spec.firstNameAr || spec.firstName} {spec.lastNameAr || spec.lastName}</h4>
                      <p style={{ margin: 0, fontSize: '0.85rem', color: '#6FAF7B' }}>{spec.title}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Choose Date */}
          {step === 2 && (
            <div>
              <h2 style={{ fontSize: '1.5rem', textAlign: 'center', marginBottom: '2rem' }}>اختر التاريخ</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '0.75rem' }}>
                {dates.map((d, i) => {
                  const dateStr = d.toISOString().split('T')[0];
                  const isFriday = d.getDay() === 5;
                  return (
                    <button key={i} disabled={isFriday} onClick={() => { fetchSlots(dateStr); setStep(3); }} style={{
                      padding: '1rem 0.5rem', borderRadius: '0.75rem', border: selectedDate === dateStr ? '2px solid #2E5A3D' : '2px solid #DDEADF',
                      background: isFriday ? '#f5f5f5' : selectedDate === dateStr ? 'rgba(46,90,61,0.05)' : 'white',
                      cursor: isFriday ? 'not-allowed' : 'pointer', textAlign: 'center', fontFamily: 'Cairo, sans-serif',
                      opacity: isFriday ? 0.4 : 1, transition: 'all 0.2s',
                    }}>
                      <div style={{ fontSize: '0.75rem', color: '#8A8A8A', marginBottom: '0.25rem' }}>{dayNames[d.getDay()]}</div>
                      <div style={{ fontSize: '1.4rem', fontWeight: 700, color: '#2E5A3D', fontFamily: 'Montserrat, sans-serif' }}>{d.getDate()}</div>
                      <div style={{ fontSize: '0.7rem', color: '#8A8A8A' }}>{d.toLocaleDateString('ar-DZ', { month: 'short' })}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 4: Choose Time */}
          {step === 3 && (
            <div>
              <h2 style={{ fontSize: '1.5rem', textAlign: 'center', marginBottom: '0.5rem' }}>اختر الوقت</h2>
              <p style={{ textAlign: 'center', color: '#8A8A8A', marginBottom: '2rem', fontSize: '0.9rem' }}>
                <Calendar size={14} style={{ verticalAlign: 'middle', marginLeft: '0.25rem' }} /> {selectedDate}
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '0.75rem' }}>
                {slots.map((s, i) => (
                  <button key={i} disabled={!s.available} onClick={() => { setSelectedTime(s.time); setStep(4); }} style={{
                    padding: '0.875rem', borderRadius: '0.75rem',
                    border: selectedTime === s.time ? '2px solid #2E5A3D' : '2px solid #DDEADF',
                    background: !s.available ? '#f5f5f5' : selectedTime === s.time ? 'rgba(46,90,61,0.05)' : 'white',
                    cursor: !s.available ? 'not-allowed' : 'pointer', opacity: s.available ? 1 : 0.4,
                    fontFamily: 'Montserrat, sans-serif', fontSize: '1rem', fontWeight: 600, color: '#2E5A3D',
                    transition: 'all 0.2s',
                  }}>
                    {s.time}
                  </button>
                ))}
                {slots.length === 0 && <p style={{ textAlign: 'center', color: '#8A8A8A', gridColumn: '1 / -1' }}>لا توجد مواعيد متاحة في هذا اليوم</p>}
              </div>
            </div>
          )}

          {/* Step 5: Patient Info */}
          {step === 4 && (
            <div>
              <h2 style={{ fontSize: '1.5rem', textAlign: 'center', marginBottom: '2rem' }}>بياناتك</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#333', marginBottom: '0.5rem' }}>الاسم</label>
                    <input value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} placeholder="أدخل اسمك" style={{ width: '100%', padding: '0.875rem 1rem', borderRadius: '0.75rem', border: '2px solid #DDEADF', outline: 'none', fontSize: '0.95rem', fontFamily: 'Cairo, sans-serif' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#333', marginBottom: '0.5rem' }}>اللقب</label>
                    <input value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} placeholder="أدخل لقبك" style={{ width: '100%', padding: '0.875rem 1rem', borderRadius: '0.75rem', border: '2px solid #DDEADF', outline: 'none', fontSize: '0.95rem', fontFamily: 'Cairo, sans-serif' }} />
                  </div>
                </div>
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', fontWeight: 600, color: '#333', marginBottom: '0.5rem' }}><Phone size={14} /> رقم الهاتف</label>
                  <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+213 XX XX XX XX" style={{ width: '100%', padding: '0.875rem 1rem', borderRadius: '0.75rem', border: '2px solid #DDEADF', outline: 'none', fontSize: '0.95rem', fontFamily: 'Montserrat, sans-serif', direction: 'ltr', textAlign: 'left' }} />
                </div>
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', fontWeight: 600, color: '#333', marginBottom: '0.5rem' }}><Mail size={14} /> البريد الإلكتروني (اختياري)</label>
                  <input value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="email@example.com" style={{ width: '100%', padding: '0.875rem 1rem', borderRadius: '0.75rem', border: '2px solid #DDEADF', outline: 'none', fontSize: '0.95rem', fontFamily: 'Montserrat, sans-serif', direction: 'ltr', textAlign: 'left' }} />
                </div>
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', fontWeight: 600, color: '#333', marginBottom: '0.5rem' }}>نوع الزيارة</label>
                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    {[{ v: 'FIRST_VISIT', l: 'أول زيارة' }, { v: 'FOLLOW_UP', l: 'متابعة' }].map(t => (
                      <button key={t.v} onClick={() => setForm({ ...form, type: t.v })} style={{
                        flex: 1, padding: '0.75rem', borderRadius: '0.75rem',
                        border: form.type === t.v ? '2px solid #2E5A3D' : '2px solid #DDEADF',
                        background: form.type === t.v ? 'rgba(46,90,61,0.05)' : 'white',
                        cursor: 'pointer', fontFamily: 'Cairo, sans-serif', fontSize: '0.9rem', fontWeight: 600, color: '#2E5A3D',
                      }}>{t.l}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', fontWeight: 600, color: '#333', marginBottom: '0.5rem' }}><FileText size={14} /> ملاحظة (اختياري)</label>
                  <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="أي ملاحظة تريد إضافتها..." rows={3} style={{ width: '100%', padding: '0.875rem 1rem', borderRadius: '0.75rem', border: '2px solid #DDEADF', outline: 'none', fontSize: '0.95rem', fontFamily: 'Cairo, sans-serif', resize: 'vertical' }} />
                </div>
                <button onClick={() => setStep(5)} disabled={!form.firstName || !form.lastName || !form.phone} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '1rem' }}>
                  التالي
                </button>
              </div>
            </div>
          )}

          {/* Step 6: Confirmation */}
          {step === 5 && (
            <div>
              <h2 style={{ fontSize: '1.5rem', textAlign: 'center', marginBottom: '2rem' }}>تأكيد الحجز</h2>
              <div className="card" style={{ padding: '2rem', marginBottom: '1.5rem' }}>
                <div style={{ display: 'grid', gap: '1rem' }}>
                  {[
                    { label: 'الخدمة', value: selectedService?.nameAr },
                    { label: 'الأخصائي', value: `${selectedSpecialist?.firstNameAr || selectedSpecialist?.firstName} ${selectedSpecialist?.lastNameAr || selectedSpecialist?.lastName}` },
                    { label: 'التاريخ', value: selectedDate },
                    { label: 'الوقت', value: selectedTime },
                    { label: 'الاسم', value: `${form.firstName} ${form.lastName}` },
                    { label: 'الهاتف', value: form.phone },
                    { label: 'نوع الزيارة', value: form.type === 'FIRST_VISIT' ? 'أول زيارة' : 'متابعة' },
                  ].map((item, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #f0f0f0' }}>
                      <span style={{ color: '#8A8A8A', fontSize: '0.9rem' }}>{item.label}</span>
                      <span style={{ fontWeight: 600, color: '#333', fontSize: '0.95rem' }}>{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
              <button onClick={handleBook} disabled={loading} className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center' }}>
                {loading ? 'جاري التأكيد...' : '✓ تأكيد الحجز'}
              </button>
            </div>
          )}

          {/* Navigation */}
          {step > 0 && step < 5 && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '2rem' }}>
              <button onClick={() => setStep(step - 1)} className="btn btn-secondary btn-sm">
                <ChevronRight size={16} /> رجوع
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
