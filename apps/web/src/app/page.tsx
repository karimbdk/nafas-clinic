'use client';

import { useState, useEffect } from 'react';
import {
  Leaf, Scale, TrendingUp, Dumbbell, HeartPulse, Baby,
  Calendar, ClipboardCheck, LineChart, Users, ArrowLeft,
  Phone, MapPin, Clock, ChevronDown, ChevronUp, Star,
  CheckCircle2, Target, Utensils, Activity, Menu, X,
  MessageCircle, Navigation
} from 'lucide-react';

// ═══════════════════════════════════════════════════════════
// Nafas Nutrition Clinic — Homepage
// ═══════════════════════════════════════════════════════════

export default function HomePage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div style={{ direction: 'rtl' }}>
      {/* ═══ Navbar ═══ */}
      <nav style={{
        position: 'fixed', top: 0, right: 0, left: 0, zIndex: 50,
        background: scrolled ? 'rgba(255,255,255,0.95)' : 'transparent',
        backdropFilter: scrolled ? 'blur(20px)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(168,203,161,0.2)' : 'none',
        transition: 'all 0.3s ease',
        padding: scrolled ? '0.75rem 0' : '1.25rem 0',
      }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              width: 44, height: 44, borderRadius: '50%',
              background: 'linear-gradient(135deg, #2E5A3D, #6FAF7B)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Leaf size={24} color="white" />
            </div>
            <div>
              <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#2E5A3D', margin: 0, lineHeight: 1.1 }}>نَفَس</h1>
              <p style={{ fontSize: '0.65rem', color: '#6FAF7B', margin: 0, letterSpacing: '0.05em' }}>عيادة تغذية متكاملة</p>
            </div>
          </div>

          {/* Desktop Nav */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }} className="hidden md:flex">
            {['الرئيسية', 'خدماتنا', 'كيف نعمل', 'فريقنا', 'الباقات', 'المقالات', 'تواصل معنا'].map((item) => (
              <a key={item} href={`#${item}`} style={{
                color: scrolled ? '#333' : '#2E5A3D', fontSize: '0.95rem', fontWeight: 500,
                textDecoration: 'none', transition: 'color 0.2s',
                fontFamily: 'Cairo, sans-serif',
              }}>{item}</a>
            ))}
            <a href="#book" className="btn btn-primary btn-sm" style={{ fontSize: '0.9rem' }}>
              <Calendar size={16} />
              احجز موعدك
            </a>
          </div>

          {/* Mobile Menu Button */}
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden" style={{
            background: 'none', border: 'none', cursor: 'pointer', color: '#2E5A3D',
          }}>
            {mobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div style={{
            position: 'absolute', top: '100%', right: 0, left: 0,
            background: 'rgba(255,255,255,0.98)', backdropFilter: 'blur(20px)',
            padding: '1.5rem', borderBottom: '1px solid rgba(168,203,161,0.3)',
          }}>
            {['الرئيسية', 'خدماتنا', 'كيف نعمل', 'فريقنا', 'الباقات', 'تواصل معنا'].map((item) => (
              <a key={item} href={`#${item}`} style={{
                display: 'block', padding: '0.75rem 0', color: '#333', fontSize: '1.1rem',
                textDecoration: 'none', borderBottom: '1px solid #f0f0f0',
                fontFamily: 'Cairo, sans-serif',
              }}>{item}</a>
            ))}
            <a href="#book" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem', justifyContent: 'center' }}>
              احجز موعدك
            </a>
          </div>
        )}
      </nav>

      {/* ═══ Hero Section ═══ */}
      <section style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center',
        background: 'linear-gradient(135deg, #FAF8F2 0%, #DDEADF 50%, #FAF8F2 100%)',
        position: 'relative', overflow: 'hidden',
        paddingTop: '5rem',
      }}>
        {/* Decorative circles */}
        <div style={{
          position: 'absolute', top: -100, left: -100, width: 400, height: 400,
          borderRadius: '50%', background: 'rgba(111,175,123,0.08)',
        }} />
        <div style={{
          position: 'absolute', bottom: -150, right: -150, width: 500, height: 500,
          borderRadius: '50%', background: 'rgba(46,90,61,0.05)',
        }} />

        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '3rem', alignItems: 'center' }} className="md:grid-cols-2">
            {/* Content */}
            <div className="animate-fade-in-up">
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                background: 'rgba(46,90,61,0.08)', borderRadius: '100px',
                padding: '0.5rem 1.25rem', marginBottom: '1.5rem',
              }}>
                <Leaf size={16} color="#2E5A3D" />
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#2E5A3D' }}>غذاؤك.. أسلوب حياة</span>
              </div>

              <h1 style={{
                fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: 800,
                color: '#2E5A3D', lineHeight: 1.2, marginBottom: '1.5rem',
              }}>
                خطة غذائية مصممة
                <br />
                <span className="gradient-text">لجسمك، هدفك، وحياتك</span>
              </h1>

              <p style={{ fontSize: '1.15rem', color: '#4A4A4A', lineHeight: 1.8, marginBottom: '2rem', maxWidth: 520 }}>
                ابدأ بتقييم شامل، قياسات دقيقة، وخطة تغذية شخصية مع متابعة منتظمة لتقدمك. نَفَس ليست مجرد حمية، بل رحلة متكاملة نحو صحة أفضل.
              </p>

              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <a href="#book" className="btn btn-primary btn-lg">
                  <Calendar size={20} />
                  احجز تقييمك الأول
                </a>
                <a href="#services" className="btn btn-secondary btn-lg">
                  اكتشف خدماتنا
                  <ArrowLeft size={18} />
                </a>
              </div>
            </div>

            {/* Hero Visual */}
            <div className="animate-fade-in" style={{ animationDelay: '0.3s', display: 'flex', justifyContent: 'center' }}>
              <div style={{
                width: '100%', maxWidth: 480, aspectRatio: '1', borderRadius: '2rem',
                background: 'linear-gradient(135deg, #2E5A3D 0%, #6FAF7B 100%)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                position: 'relative', overflow: 'hidden',
                boxShadow: '0 20px 60px rgba(46,90,61,0.2)',
              }}>
                {/* Animated rings */}
                <div style={{
                  position: 'absolute', width: '80%', height: '80%',
                  borderRadius: '50%', border: '2px solid rgba(255,255,255,0.1)',
                  animation: 'pulse-glow 3s ease-in-out infinite',
                }} />
                <div style={{
                  position: 'absolute', width: '60%', height: '60%',
                  borderRadius: '50%', border: '1px solid rgba(255,255,255,0.08)',
                }} />
                <div style={{ textAlign: 'center', color: 'white', zIndex: 1 }}>
                  <Leaf size={80} strokeWidth={1.5} style={{ marginBottom: '1rem', opacity: 0.9 }} />
                  <h2 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'white', margin: 0 }}>نَفَس</h2>
                  <p style={{ fontSize: '1rem', opacity: 0.8, color: 'white', margin: '0.25rem 0 0' }}>عيادة تغذية متكاملة</p>
                  <p style={{ fontSize: '0.75rem', opacity: 0.6, color: 'white', fontFamily: 'Montserrat, sans-serif', letterSpacing: '0.1em', marginTop: '0.25rem' }}>
                    NAFAS NUTRITION CLINIC
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ Trust Bar ═══ */}
      <section style={{ background: 'white', padding: '3rem 0', borderBottom: '1px solid rgba(168,203,161,0.2)' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem' }}>
            {[
              { icon: <ClipboardCheck size={28} />, title: 'تقييم غذائي شامل', desc: 'تحليل دقيق لحالتك' },
              { icon: <Target size={28} />, title: 'خطط شخصية', desc: 'مصممة لك خصيصاً' },
              { icon: <LineChart size={28} />, title: 'متابعة دورية', desc: 'تتبع تقدمك باستمرار' },
              { icon: <Calendar size={28} />, title: 'حجز إلكتروني', desc: 'احجز في أي وقت' },
            ].map((item, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: '1rem',
                padding: '1rem', borderRadius: 'var(--radius-lg)',
                transition: 'background 0.2s',
              }}>
                <div style={{
                  width: 56, height: 56, borderRadius: 'var(--radius-lg)',
                  background: 'linear-gradient(135deg, rgba(46,90,61,0.08), rgba(111,175,123,0.08))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#2E5A3D', flexShrink: 0,
                }}>
                  {item.icon}
                </div>
                <div>
                  <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#2E5A3D', margin: 0 }}>{item.title}</h4>
                  <p style={{ fontSize: '0.85rem', color: '#8A8A8A', margin: 0 }}>{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ Problem Section ═══ */}
      <section className="section section-cream" id="problem">
        <div className="container" style={{ textAlign: 'center' }}>
          <h2 style={{ marginBottom: '1rem' }}>لماذا الحميات الجاهزة غالباً لا تستمر؟</h2>
          <p style={{ maxWidth: 600, margin: '0 auto 3rem', fontSize: '1.1rem' }}>
            لأن احتياجات شخص يعمل في مكتب تختلف عن رياضي، طالب، أم، أو شخص لديه روتين يومي مختلف.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
            {[
              { icon: <Users size={32} />, text: 'هدف مختلف' },
              { icon: <Activity size={32} />, text: 'جسم مختلف' },
              { icon: <Dumbbell size={32} />, text: 'نشاط مختلف' },
              { icon: <Utensils size={32} />, text: 'عادات غذائية مختلفة' },
            ].map((item, i) => (
              <div key={i} className="card" style={{
                textAlign: 'center', padding: '2rem 1.5rem',
                animationDelay: `${i * 0.1}s`,
              }}>
                <div style={{
                  width: 64, height: 64, borderRadius: '50%',
                  background: 'linear-gradient(135deg, rgba(46,90,61,0.1), rgba(111,175,123,0.15))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 1rem', color: '#2E5A3D',
                }}>
                  {item.icon}
                </div>
                <h4 style={{ fontWeight: 700, margin: 0 }}>{item.text}</h4>
              </div>
            ))}
          </div>

          <div style={{
            background: 'linear-gradient(135deg, #2E5A3D, #6FAF7B)',
            color: 'white', padding: '1.5rem 2.5rem',
            borderRadius: 'var(--radius-xl)', display: 'inline-block',
            boxShadow: '0 8px 30px rgba(46,90,61,0.2)',
          }}>
            <p style={{ color: 'white', fontSize: '1.15rem', fontWeight: 600, margin: 0 }}>
              لهذا تبدأ الخطة بالتقييم، وليس بقائمة ممنوعات ✨
            </p>
          </div>
        </div>
      </section>

      {/* ═══ Services ═══ */}
      <section className="section" id="services" style={{ background: 'white' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <h2>خدماتنا</h2>
            <p style={{ maxWidth: 500, margin: '0.5rem auto 0' }}>خدمات تغذية متكاملة تناسب احتياجاتك</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
            {[
              { icon: <Scale size={32} />, title: 'إدارة الوزن', desc: 'تقييم شامل، خطة شخصية، ومتابعة مستمرة لتحقيق وزنك المثالي.', color: '#2E5A3D' },
              { icon: <TrendingUp size={32} />, title: 'زيادة الوزن الصحية', desc: 'برنامج متكامل لزيادة الوزن بطريقة صحية ومتوازنة.', color: '#6FAF7B' },
              { icon: <Dumbbell size={32} />, title: 'التغذية الرياضية', desc: 'تغذية مخصصة للرياضيين، بناء العضلات، وتحسين الأداء.', color: '#4A88A8' },
              { icon: <HeartPulse size={32} />, title: 'التغذية العلاجية', desc: 'تغذية متخصصة ضمن المسارات التي تعتمدها العيادة.', color: '#C85A54' },
              { icon: <Baby size={32} />, title: 'تغذية الأطفال', desc: 'تقييم النمو وتنظيم التغذية للأطفال والمراهقين.', color: '#D99A3E' },
              { icon: <Leaf size={32} />, title: 'تعديل نمط الحياة', desc: 'تحسين العادات الغذائية ونمط الحياة بشكل مستدام.', color: '#A8CBA1' },
            ].map((service, i) => (
              <div key={i} className="card" style={{ padding: '2rem', cursor: 'pointer' }}>
                <div style={{
                  width: 60, height: 60, borderRadius: 'var(--radius-lg)',
                  background: `${service.color}15`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: service.color, marginBottom: '1.25rem',
                }}>
                  {service.icon}
                </div>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '0.75rem' }}>{service.title}</h3>
                <p style={{ fontSize: '0.95rem', margin: 0 }}>{service.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ How It Works ═══ */}
      <section className="section section-sage" id="how-it-works">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <h2>كيف نعمل</h2>
            <p style={{ maxWidth: 500, margin: '0.5rem auto 0' }}>رحلتك معنا في 5 خطوات بسيطة</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem' }}>
            {[
              { step: '01', icon: <Calendar size={28} />, title: 'احجز موعدك', desc: 'اختر الخدمة، الأخصائي، والموعد المناسب' },
              { step: '02', icon: <ClipboardCheck size={28} />, title: 'التقييم الأول', desc: 'قياسات دقيقة وتحليل شامل لحالتك' },
              { step: '03', icon: <Utensils size={28} />, title: 'بناء الخطة', desc: 'برنامج يناسب احتياجاتك وأهدافك' },
              { step: '04', icon: <LineChart size={28} />, title: 'المتابعة', desc: 'قياسات جديدة ومقارنة وتعديل' },
              { step: '05', icon: <Star size={28} />, title: 'النتائج', desc: 'تتبع تطورك مع الوقت' },
            ].map((item, i) => (
              <div key={i} style={{ textAlign: 'center', position: 'relative' }}>
                <div style={{
                  width: 80, height: 80, borderRadius: '50%',
                  background: 'linear-gradient(135deg, #2E5A3D, #6FAF7B)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 1.25rem', color: 'white',
                  boxShadow: '0 8px 25px rgba(46,90,61,0.2)',
                }}>
                  {item.icon}
                </div>
                <span style={{
                  position: 'absolute', top: -8, right: '50%', transform: 'translateX(50%)',
                  background: '#D5B78B', color: 'white', borderRadius: '100px',
                  padding: '0.15rem 0.75rem', fontSize: '0.75rem', fontWeight: 700,
                  fontFamily: 'Montserrat, sans-serif',
                }}>
                  {item.step}
                </span>
                <h4 style={{ fontSize: '1.05rem', marginBottom: '0.5rem' }}>{item.title}</h4>
                <p style={{ fontSize: '0.9rem', margin: 0 }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ Packages ═══ */}
      <section className="section" id="packages" style={{ background: 'white' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <h2>باقاتنا</h2>
            <p style={{ maxWidth: 500, margin: '0.5rem auto 0' }}>اختر البرنامج الذي يناسبك</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
            {[
              {
                name: 'التقييم الأولي', features: ['استشارة شاملة', 'قياسات الجسم', 'تقييم غذائي', 'خطة شخصية'],
                highlight: false, icon: <ClipboardCheck size={32} />,
              },
              {
                name: 'برنامج التحول', features: ['استشارة أولية', 'خطة شخصية', '8 متابعات', 'تتبع القياسات', 'متابعة أسبوعية'],
                highlight: true, icon: <Star size={32} />, badge: 'الأكثر طلباً',
              },
              {
                name: 'التغذية الرياضية', features: ['تحليل تركيب الجسم', 'استراتيجية التغذية', 'خطط تدريب وراحة', 'مراقبة التقدم'],
                highlight: false, icon: <Dumbbell size={32} />,
              },
            ].map((pkg, i) => (
              <div key={i} className="card" style={{
                padding: '2.5rem 2rem', textAlign: 'center', position: 'relative',
                border: pkg.highlight ? '2px solid #2E5A3D' : undefined,
                background: pkg.highlight ? 'linear-gradient(180deg, #FAF8F2, white)' : undefined,
              }}>
                {pkg.badge && (
                  <div style={{
                    position: 'absolute', top: -12, right: '50%', transform: 'translateX(50%)',
                    background: 'linear-gradient(135deg, #2E5A3D, #6FAF7B)',
                    color: 'white', padding: '0.35rem 1.25rem', borderRadius: '100px',
                    fontSize: '0.8rem', fontWeight: 700, whiteSpace: 'nowrap',
                  }}>
                    {pkg.badge}
                  </div>
                )}
                <div style={{
                  width: 64, height: 64, borderRadius: '50%',
                  background: pkg.highlight
                    ? 'linear-gradient(135deg, #2E5A3D, #6FAF7B)'
                    : 'rgba(46,90,61,0.08)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 1.25rem',
                  color: pkg.highlight ? 'white' : '#2E5A3D',
                }}>
                  {pkg.icon}
                </div>
                <h3 style={{ fontSize: '1.3rem', marginBottom: '1.5rem' }}>{pkg.name}</h3>
                <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 2rem', textAlign: 'start' }}>
                  {pkg.features.map((f, j) => (
                    <li key={j} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem 0', color: '#4A4A4A' }}>
                      <CheckCircle2 size={18} color="#3E9B68" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <a href="#book" className={`btn ${pkg.highlight ? 'btn-primary' : 'btn-outline'}`} style={{ width: '100%', justifyContent: 'center' }}>
                  احجز الآن
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ FAQ ═══ */}
      <section className="section section-cream" id="faq">
        <div className="container" style={{ maxWidth: 800 }}>
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <h2>أسئلة شائعة</h2>
          </div>

          {[
            { q: 'هل سأحصل على نفس النظام الغذائي الذي يحصل عليه الجميع؟', a: 'لا. الخطة يتم تخصيصها حسب تقييمك، هدفك، روتينك، وتفضيلاتك.' },
            { q: 'كم تستغرق الاستشارة الأولى؟', a: 'تحدد العيادة المدة الفعلية حسب طريقة عملها، وعادةً تتراوح بين 30 و60 دقيقة.' },
            { q: 'هل أحتاج تحاليل؟', a: 'يحدد المختص ذلك حسب الحالة وضمن صلاحياته المهنية.' },
            { q: 'هل توجد متابعة Online؟', a: 'يمكن للعيادة تفعيل الاستشارات عبر الإنترنت إذا كانت الخدمة مناسبة ومسموحة.' },
            { q: 'كيف تتم المتابعة؟', a: 'كل متابعة تتضمن قياسات جديدة، مقارنة بالزيارة السابقة، تقييم الالتزام، وتعديل الخطة.' },
          ].map((faq, i) => (
            <div key={i} style={{
              background: 'white', borderRadius: 'var(--radius-lg)', marginBottom: '0.75rem',
              border: '1px solid rgba(168,203,161,0.2)',
              overflow: 'hidden',
            }}>
              <button onClick={() => setOpenFaq(openFaq === i ? null : i)} style={{
                width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '1.25rem 1.5rem', background: 'none', border: 'none', cursor: 'pointer',
                fontFamily: 'Cairo, sans-serif', fontSize: '1.05rem', fontWeight: 600,
                color: '#2E5A3D', textAlign: 'start',
              }}>
                {faq.q}
                {openFaq === i ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
              </button>
              {openFaq === i && (
                <div style={{ padding: '0 1.5rem 1.25rem' }}>
                  <p style={{ margin: 0, fontSize: '0.95rem', lineHeight: 1.8 }}>{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ═══ CTA Section ═══ */}
      <section className="section section-dark" id="book">
        <div className="container" style={{ textAlign: 'center' }}>
          <h2 style={{ marginBottom: '1rem', fontSize: '2rem' }}>ابدأ رحلتك نحو صحة أفضل</h2>
          <p style={{ maxWidth: 500, margin: '0 auto 2rem', fontSize: '1.1rem' }}>
            احجز تقييمك الأول اليوم وابدأ خطة مصممة خصيصاً لك
          </p>
          <a href="#" className="btn btn-lg" style={{
            background: 'white', color: '#2E5A3D', fontWeight: 700,
            boxShadow: '0 8px 30px rgba(0,0,0,0.15)',
          }}>
            <Calendar size={22} />
            احجز موعدك الآن
          </a>
        </div>
      </section>

      {/* ═══ Contact ═══ */}
      <section className="section" id="contact" style={{ background: 'white' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '3rem' }}>
            <div>
              <h2 style={{ marginBottom: '1.5rem' }}>تواصل معنا</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {[
                  { icon: <Phone size={20} />, text: '+213 XX XX XX XX', label: 'الهاتف' },
                  { icon: <MapPin size={20} />, text: 'الجزائر العاصمة', label: 'العنوان' },
                  { icon: <Clock size={20} />, text: 'الأحد — الخميس: 09:00 — 17:00', label: 'أوقات العمل' },
                  { icon: <MessageCircle size={20} />, text: 'WhatsApp', label: 'واتساب' },
                ].map((item, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{
                      width: 44, height: 44, borderRadius: 'var(--radius-md)',
                      background: 'rgba(46,90,61,0.08)', display: 'flex',
                      alignItems: 'center', justifyContent: 'center', color: '#2E5A3D',
                      flexShrink: 0,
                    }}>
                      {item.icon}
                    </div>
                    <div>
                      <p style={{ fontSize: '0.8rem', color: '#8A8A8A', margin: 0 }}>{item.label}</p>
                      <p style={{ fontSize: '1rem', fontWeight: 600, color: '#333', margin: 0 }}>{item.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Contact Form */}
            <div>
              <form style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <input type="text" placeholder="الاسم الكامل" style={{
                  padding: '0.875rem 1.25rem', borderRadius: 'var(--radius-lg)',
                  border: '2px solid #DDEADF', outline: 'none', fontSize: '1rem',
                  fontFamily: 'Cairo, sans-serif', transition: 'border-color 0.2s',
                  direction: 'rtl',
                }} />
                <input type="tel" placeholder="رقم الهاتف" style={{
                  padding: '0.875rem 1.25rem', borderRadius: 'var(--radius-lg)',
                  border: '2px solid #DDEADF', outline: 'none', fontSize: '1rem',
                  fontFamily: 'Cairo, sans-serif', direction: 'rtl',
                }} />
                <textarea placeholder="رسالتك" rows={4} style={{
                  padding: '0.875rem 1.25rem', borderRadius: 'var(--radius-lg)',
                  border: '2px solid #DDEADF', outline: 'none', fontSize: '1rem',
                  fontFamily: 'Cairo, sans-serif', resize: 'vertical', direction: 'rtl',
                }} />
                <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                  إرسال
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ Footer ═══ */}
      <footer style={{
        background: '#1D3D29', color: 'rgba(255,255,255,0.7)', padding: '3rem 0 1.5rem',
      }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem', marginBottom: '2rem' }}>
            {/* Brand */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                <div style={{
                  width: 40, height: 40, borderRadius: '50%',
                  background: 'linear-gradient(135deg, #6FAF7B, #A8CBA1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Leaf size={20} color="white" />
                </div>
                <div>
                  <h3 style={{ color: 'white', fontSize: '1.25rem', margin: 0 }}>نَفَس</h3>
                  <p style={{ fontSize: '0.7rem', margin: 0, color: 'rgba(255,255,255,0.5)' }}>غذاؤك.. أسلوب حياة</p>
                </div>
              </div>
              <p style={{ fontSize: '0.9rem', lineHeight: 1.7, color: 'rgba(255,255,255,0.6)' }}>
                عيادة تغذية متكاملة تهدف إلى مساعدة الأفراد على تحقيق صحة أفضل من خلال تغذية متوازنة وخطط مخصصة.
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h4 style={{ color: 'white', fontSize: '1rem', marginBottom: '1rem' }}>روابط سريعة</h4>
              {['خدماتنا', 'كيف نعمل', 'الباقات', 'المقالات', 'الأسئلة الشائعة'].map((link) => (
                <a key={link} href="#" style={{ display: 'block', color: 'rgba(255,255,255,0.6)', textDecoration: 'none', padding: '0.25rem 0', fontSize: '0.9rem' }}>
                  {link}
                </a>
              ))}
            </div>

            {/* Services */}
            <div>
              <h4 style={{ color: 'white', fontSize: '1rem', marginBottom: '1rem' }}>خدماتنا</h4>
              {['إدارة الوزن', 'التغذية الرياضية', 'التغذية العلاجية', 'تغذية الأطفال', 'نمط الحياة'].map((service) => (
                <a key={service} href="#" style={{ display: 'block', color: 'rgba(255,255,255,0.6)', textDecoration: 'none', padding: '0.25rem 0', fontSize: '0.9rem' }}>
                  {service}
                </a>
              ))}
            </div>

            {/* Contact */}
            <div>
              <h4 style={{ color: 'white', fontSize: '1rem', marginBottom: '1rem' }}>تواصل</h4>
              <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.6)', margin: '0.25rem 0' }}>+213 XX XX XX XX</p>
              <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.6)', margin: '0.25rem 0' }}>الجزائر العاصمة</p>
              <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.6)', margin: '0.25rem 0' }}>الأحد — الخميس</p>
            </div>
          </div>

          <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1.5rem', textAlign: 'center' }}>
            <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', margin: 0 }}>
              © 2024 نَفَس — عيادة تغذية متكاملة | جميع الحقوق محفوظة
            </p>
          </div>
        </div>
      </footer>

      {/* ═══ Mobile Sticky CTA ═══ */}
      <div className="md:hidden" style={{
        position: 'fixed', bottom: 0, right: 0, left: 0, zIndex: 40,
        background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(20px)',
        borderTop: '1px solid rgba(168,203,161,0.3)',
        padding: '0.75rem 1rem',
        display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem',
      }}>
        <a href="tel:+213" style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem',
          textDecoration: 'none', color: '#2E5A3D', fontSize: '0.75rem', fontWeight: 600,
        }}>
          <Phone size={20} />
          اتصل
        </a>
        <a href="#" style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem',
          textDecoration: 'none', color: '#2E5A3D', fontSize: '0.75rem', fontWeight: 600,
        }}>
          <Navigation size={20} />
          الاتجاهات
        </a>
        <a href="#book" style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem',
          textDecoration: 'none', fontSize: '0.75rem', fontWeight: 600,
          background: 'linear-gradient(135deg, #2E5A3D, #6FAF7B)', color: 'white',
          borderRadius: 'var(--radius-md)', padding: '0.5rem',
        }}>
          <Calendar size={20} />
          احجز
        </a>
      </div>
    </div>
  );
}
