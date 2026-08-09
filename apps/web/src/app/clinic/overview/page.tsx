'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Calendar, Users, CheckCircle2, Clock, TrendingUp,
  ClipboardCheck, ArrowLeft, Activity, UserPlus,
  AlertCircle, UtensilsCrossed
} from 'lucide-react';

interface DashboardStats {
  todayAppointments: number;
  waiting: number;
  completed: number;
  upcomingFollowUps: number;
  newPatientsThisWeek: number;
  checkInsToReview: number;
}

interface TodayAppointment {
  id: string;
  startTime: string;
  status: string;
  patient: { user: { firstName: string; lastName: string; firstNameAr?: string; lastNameAr?: string } };
  service: { nameAr: string };
}

export default function OverviewPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [todayAppts, setTodayAppts] = useState<TodayAppointment[]>([]);
  const [loading, setLoading] = useState(true);
  const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

  useEffect(() => {
    const token = localStorage.getItem('nafas_token');
    const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

    Promise.all([
      fetch(`${API}/dashboard/stats`, { headers }).then(r => r.json()),
      fetch(`${API}/appointments/today`, { headers }).then(r => r.json()),
    ]).then(([statsData, apptsData]) => {
      if (statsData.data) setStats(statsData.data);
      if (apptsData.data) setTodayAppts(apptsData.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [API]);

  const statCards = stats ? [
    { icon: <Calendar size={24} />, label: 'مواعيد اليوم', value: stats.todayAppointments, color: '#2E5A3D', bg: 'rgba(46,90,61,0.08)' },
    { icon: <Clock size={24} />, label: 'في الانتظار', value: stats.waiting, color: '#D99A3E', bg: 'rgba(217,154,62,0.08)' },
    { icon: <CheckCircle2 size={24} />, label: 'مكتملة', value: stats.completed, color: '#3E9B68', bg: 'rgba(62,155,104,0.08)' },
    { icon: <TrendingUp size={24} />, label: 'متابعات قادمة', value: stats.upcomingFollowUps, color: '#4A88A8', bg: 'rgba(74,136,168,0.08)' },
    { icon: <UserPlus size={24} />, label: 'مرضى جدد (الأسبوع)', value: stats.newPatientsThisWeek, color: '#6FAF7B', bg: 'rgba(111,175,123,0.08)' },
    { icon: <ClipboardCheck size={24} />, label: 'تسجيلات تحتاج مراجعة', value: stats.checkInsToReview, color: '#C85A54', bg: 'rgba(200,90,84,0.08)' },
  ] : [];

  const statusLabels: Record<string, { label: string; color: string; bg: string }> = {
    PENDING: { label: 'معلق', color: '#D99A3E', bg: 'rgba(217,154,62,0.1)' },
    CONFIRMED: { label: 'مؤكد', color: '#4A88A8', bg: 'rgba(74,136,168,0.1)' },
    CHECKED_IN: { label: 'وصل', color: '#6FAF7B', bg: 'rgba(111,175,123,0.1)' },
    IN_CONSULTATION: { label: 'في الاستشارة', color: '#2E5A3D', bg: 'rgba(46,90,61,0.1)' },
    COMPLETED: { label: 'مكتمل', color: '#3E9B68', bg: 'rgba(62,155,104,0.1)' },
    CANCELLED: { label: 'ملغى', color: '#C85A54', bg: 'rgba(200,90,84,0.1)' },
    NO_SHOW: { label: 'غائب', color: '#8A8A8A', bg: 'rgba(138,138,138,0.1)' },
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 400 }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: 40, height: 40, border: '3px solid #DDEADF', borderTopColor: '#2E5A3D', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 1rem' }} />
          <p style={{ color: '#8A8A8A' }}>جاري التحميل...</p>
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div>
      {/* Page Header */}
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#2E5A3D', margin: '0 0 0.25rem' }}>نظرة عامة</h1>
        <p style={{ color: '#8A8A8A', margin: 0, fontSize: '0.9rem' }}>
          {new Date().toLocaleDateString('ar-DZ', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        {statCards.map((card, i) => (
          <div key={i} style={{
            background: 'white', borderRadius: '1rem', padding: '1.25rem', boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
            border: '1px solid rgba(168,203,161,0.12)', transition: 'transform 0.2s',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
              <div style={{ width: 44, height: 44, borderRadius: '0.75rem', background: card.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: card.color }}>
                {card.icon}
              </div>
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#333', fontFamily: 'Montserrat, sans-serif', lineHeight: 1 }}>
              {card.value}
            </div>
            <div style={{ fontSize: '0.8rem', color: '#8A8A8A', marginTop: '0.25rem' }}>{card.label}</div>
          </div>
        ))}
      </div>

      {/* Two columns: Today's Schedule + Quick Actions */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }} className="md:grid-cols-2">
        {/* Today's Appointments */}
        <div style={{
          background: 'white', borderRadius: '1rem', padding: '1.5rem', boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
          border: '1px solid rgba(168,203,161,0.12)', gridColumn: 'span 1',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0 }}>
              <Calendar size={18} style={{ verticalAlign: 'middle', marginLeft: '0.5rem' }} />
              مواعيد اليوم
            </h3>
            <Link href="/clinic/appointments" style={{ fontSize: '0.8rem', color: '#6FAF7B', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              عرض الكل <ArrowLeft size={14} />
            </Link>
          </div>

          {todayAppts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem 1rem', color: '#8A8A8A' }}>
              <Calendar size={40} style={{ margin: '0 auto 0.75rem', opacity: 0.3 }} />
              <p style={{ margin: 0 }}>لا توجد مواعيد اليوم</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {todayAppts.slice(0, 8).map((appt, i) => {
                const s = statusLabels[appt.status] || { label: appt.status, color: '#8A8A8A', bg: '#f0f0f0' };
                return (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '0.75rem', borderRadius: '0.6rem', background: '#FAFBFA',
                    border: '1px solid rgba(168,203,161,0.08)',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <span style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 700, fontSize: '0.9rem', color: '#2E5A3D', minWidth: 45 }}>
                        {appt.startTime}
                      </span>
                      <div>
                        <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: 600, color: '#333' }}>
                          {appt.patient.user.firstNameAr || appt.patient.user.firstName} {appt.patient.user.lastNameAr || appt.patient.user.lastName}
                        </p>
                        <p style={{ margin: 0, fontSize: '0.75rem', color: '#8A8A8A' }}>{appt.service.nameAr}</p>
                      </div>
                    </div>
                    <span style={{ fontSize: '0.7rem', fontWeight: 600, padding: '0.2rem 0.5rem', borderRadius: '100px', background: s.bg, color: s.color }}>
                      {s.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick Actions + Alerts */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Quick Actions */}
          <div style={{
            background: 'white', borderRadius: '1rem', padding: '1.5rem', boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
            border: '1px solid rgba(168,203,161,0.12)',
          }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 1rem' }}>إجراءات سريعة</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              {[
                { icon: <UserPlus size={20} />, label: 'مريض جديد', href: '/clinic/patients?new=1', color: '#2E5A3D' },
                { icon: <Calendar size={20} />, label: 'حجز موعد', href: '/clinic/appointments?new=1', color: '#4A88A8' },
                { icon: <Activity size={20} />, label: 'تسجيل قياسات', href: '/clinic/measurements?new=1', color: '#6FAF7B' },
                { icon: <UtensilsCrossed size={20} />, label: 'خطة جديدة', href: '/clinic/plans?new=1', color: '#D99A3E' },
              ].map((action, i) => (
                <Link key={i} href={action.href} style={{
                  display: 'flex', alignItems: 'center', gap: '0.5rem',
                  padding: '0.75rem', borderRadius: '0.75rem', textDecoration: 'none',
                  background: `${action.color}08`, border: `1px solid ${action.color}15`,
                  color: action.color, fontSize: '0.85rem', fontWeight: 600,
                  transition: 'all 0.2s',
                }}>
                  {action.icon} {action.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Alerts */}
          {stats && stats.checkInsToReview > 0 && (
            <div style={{
              background: 'linear-gradient(135deg, rgba(200,90,84,0.05), rgba(217,154,62,0.05))',
              borderRadius: '1rem', padding: '1.25rem', border: '1px solid rgba(200,90,84,0.15)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <AlertCircle size={18} color="#C85A54" />
                <h4 style={{ margin: 0, fontSize: '0.95rem', color: '#C85A54' }}>تنبيه</h4>
              </div>
              <p style={{ margin: 0, fontSize: '0.85rem', color: '#4A4A4A' }}>
                لديك <strong>{stats.checkInsToReview}</strong> تسجيل أسبوعي بحاجة لمراجعة
              </p>
              <Link href="/clinic/checkins" style={{ fontSize: '0.8rem', color: '#C85A54', textDecoration: 'none', fontWeight: 600, marginTop: '0.5rem', display: 'inline-block' }}>
                مراجعة الآن ←
              </Link>
            </div>
          )}
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
