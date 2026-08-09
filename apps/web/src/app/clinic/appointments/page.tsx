'use client';

import { useState, useEffect } from 'react';
import {
  Calendar, Clock, User, ChevronLeft, ChevronRight,
  Plus, Filter, CheckCircle2, XCircle, AlertCircle
} from 'lucide-react';

interface Appointment {
  id: string; appointmentNumber: string; patientName: string; patientNameAr?: string;
  specialistName: string; specialistNameAr?: string; serviceName: string; serviceNameAr?: string;
  date: string; startTime: string; endTime: string; status: string; type: string;
}

const STATUS_MAP: Record<string, { label: string; color: string; bg: string }> = {
  PENDING: { label: 'معلق', color: '#D99A3E', bg: 'rgba(217,154,62,0.1)' },
  CONFIRMED: { label: 'مؤكد', color: '#4A88A8', bg: 'rgba(74,136,168,0.1)' },
  CHECKED_IN: { label: 'وصل', color: '#6FAF7B', bg: 'rgba(111,175,123,0.1)' },
  IN_CONSULTATION: { label: 'في الاستشارة', color: '#2E5A3D', bg: 'rgba(46,90,61,0.1)' },
  COMPLETED: { label: 'مكتمل', color: '#3E9B68', bg: 'rgba(62,155,104,0.1)' },
  CANCELLED: { label: 'ملغى', color: '#C85A54', bg: 'rgba(200,90,84,0.1)' },
  NO_SHOW: { label: 'غائب', color: '#8A8A8A', bg: 'rgba(138,138,138,0.1)' },
  RESCHEDULED: { label: 'أُعيد جدولته', color: '#D5B78B', bg: 'rgba(213,183,139,0.1)' },
};

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'list' | 'timeline'>('timeline');
  const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

  useEffect(() => {
    setLoading(true);
    const token = localStorage.getItem('nafas_token');
    fetch(`${API}/appointments?date=${selectedDate}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => { if (d.data) setAppointments(d.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [selectedDate, API]);

  const changeDate = (days: number) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + days);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  const dayLabel = new Date(selectedDate).toLocaleDateString('ar-DZ', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  const timeSlots = Array.from({ length: 18 }, (_, i) => {
    const h = 8 + Math.floor(i / 2);
    const m = (i % 2) * 30;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  });

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#2E5A3D', margin: 0 }}>
          <Calendar size={22} style={{ verticalAlign: 'middle', marginLeft: '0.5rem' }} /> المواعيد
        </h1>
        <button className="btn btn-primary btn-sm"><Plus size={18} /> حجز جديد</button>
      </div>

      {/* Date Navigation */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: 'white', borderRadius: '1rem', padding: '1rem 1.5rem',
        boxShadow: '0 2px 12px rgba(0,0,0,0.04)', border: '1px solid rgba(168,203,161,0.12)',
        marginBottom: '1.5rem',
      }}>
        <button onClick={() => changeDate(-1)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#2E5A3D', padding: '0.5rem' }}>
          <ChevronRight size={22} />
        </button>
        <div style={{ textAlign: 'center' }}>
          <p style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#2E5A3D' }}>{dayLabel}</p>
          <p style={{ margin: 0, fontSize: '0.8rem', color: '#8A8A8A' }}>{appointments.length} مواعيد</p>
        </div>
        <button onClick={() => changeDate(1)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#2E5A3D', padding: '0.5rem' }}>
          <ChevronLeft size={22} />
        </button>
      </div>

      {/* Quick date buttons */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {[
          { label: 'اليوم', offset: 0 },
          { label: 'غداً', offset: 1 },
          ...Array.from({ length: 5 }, (_, i) => {
            const d = new Date(); d.setDate(d.getDate() + i + 2);
            return { label: d.toLocaleDateString('ar-DZ', { weekday: 'short', day: 'numeric' }), offset: i + 2 };
          }),
        ].map((item, i) => {
          const d = new Date(); d.setDate(d.getDate() + item.offset);
          const dateStr = d.toISOString().split('T')[0];
          return (
            <button key={i} onClick={() => setSelectedDate(dateStr)} style={{
              padding: '0.4rem 1rem', borderRadius: '100px', fontSize: '0.8rem', fontWeight: 600,
              border: selectedDate === dateStr ? '2px solid #2E5A3D' : '1px solid #e8e8e8',
              background: selectedDate === dateStr ? 'rgba(46,90,61,0.06)' : 'white',
              color: selectedDate === dateStr ? '#2E5A3D' : '#8A8A8A',
              cursor: 'pointer', fontFamily: 'Cairo, sans-serif',
            }}>{item.label}</button>
          );
        })}
      </div>

      {/* Timeline View */}
      <div style={{
        background: 'white', borderRadius: '1rem', overflow: 'hidden',
        boxShadow: '0 2px 12px rgba(0,0,0,0.04)', border: '1px solid rgba(168,203,161,0.12)',
      }}>
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#8A8A8A' }}>
            <div style={{ width: 36, height: 36, border: '3px solid #DDEADF', borderTopColor: '#2E5A3D', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 0.75rem' }} />
            جاري التحميل...
          </div>
        ) : appointments.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#8A8A8A' }}>
            <Calendar size={48} style={{ margin: '0 auto 0.75rem', opacity: 0.2 }} />
            <p style={{ margin: 0, fontSize: '1rem' }}>لا توجد مواعيد في هذا اليوم</p>
          </div>
        ) : (
          <div style={{ padding: '1rem' }}>
            {timeSlots.map(time => {
              const appts = appointments.filter(a => a.startTime === time);
              if (appts.length === 0) return null;
              return (
                <div key={time} style={{ display: 'flex', gap: '1rem', marginBottom: '0.5rem', minHeight: 70 }}>
                  {/* Time Label */}
                  <div style={{ width: 60, flexShrink: 0, paddingTop: '0.75rem' }}>
                    <span style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '0.9rem', fontWeight: 700, color: '#2E5A3D' }}>{time}</span>
                  </div>
                  {/* Appointments at this time */}
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {appts.map(appt => {
                      const s = STATUS_MAP[appt.status] || { label: appt.status, color: '#8A8A8A', bg: '#f0f0f0' };
                      return (
                        <div key={appt.id} style={{
                          padding: '0.75rem 1rem', borderRadius: '0.75rem',
                          background: s.bg, borderRight: `4px solid ${s.color}`,
                          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                          cursor: 'pointer', transition: 'transform 0.15s',
                        }}>
                          <div>
                            <p style={{ margin: 0, fontWeight: 600, color: '#333', fontSize: '0.95rem' }}>
                              {appt.patientNameAr || appt.patientName}
                            </p>
                            <p style={{ margin: '0.15rem 0 0', fontSize: '0.8rem', color: '#8A8A8A' }}>
                              {appt.serviceNameAr || appt.serviceName} — {appt.specialistNameAr || appt.specialistName}
                            </p>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: s.color, padding: '0.2rem 0.5rem', borderRadius: '100px', background: 'rgba(255,255,255,0.5)' }}>
                              {s.label}
                            </span>
                            <span style={{ fontSize: '0.75rem', color: '#8A8A8A', fontFamily: 'Montserrat, sans-serif' }}>
                              {appt.startTime}—{appt.endTime}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
