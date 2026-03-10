'use client'
import Link from 'next/link'
import { useState } from 'react'
import { Video, Wand2, Layers, Zap, MessageCircle, ArrowLeft } from 'lucide-react'

export default function LandingPage() {
  const [darkMode, setDarkMode] = useState(false)

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div style={{ background: 'var(--bg)', minHeight: '100vh', color: 'var(--text)' }}>
        
        {/* Navbar */}
        <nav style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '16px 24px',
          position: 'sticky',
          top: 0,
          zIndex: 50,
          background: 'var(--bg)',
          borderBottom: '1px solid var(--border)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              background: '#2563eb',
              borderRadius: '10px',
              width: '40px',
              height: '40px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Video size={20} color="white" />
            </div>
            <span style={{ fontWeight: '700', fontSize: '18px' }}>Tarteel Studio</span>
          </div>
          <Link href="/studio" style={{
            background: '#2563eb',
            color: 'white',
            padding: '8px 20px',
            borderRadius: '10px',
            textDecoration: 'none',
            fontWeight: '600',
            fontSize: '14px'
          }}>
            تسجيل الدخول
          </Link>
        </nav>

        {/* Hero Section */}
        <section style={{
          background: 'linear-gradient(135deg, #dbeafe 0%, #ede9fe 50%, #f0fdf4 100%)',
          padding: '60px 24px 80px',
          textAlign: 'center'
        }}>
          <h1 style={{
            fontSize: '3rem',
            fontWeight: '900',
            lineHeight: '1.2',
            marginBottom: '8px',
            color: '#111827'
          }}>
            صمم فيديوهات<br />قرآنية
          </h1>
          <h1 style={{
            fontSize: '3rem',
            fontWeight: '900',
            lineHeight: '1.2',
            marginBottom: '24px'
          }}>
            <span style={{ color: '#7c3aed' }}>باحتر</span>
            <span style={{ color: '#2563eb' }}>افية</span>
            {' '}
            <span style={{ background: 'linear-gradient(90deg, #7c3aed, #2563eb)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>وذكاء</span>
          </h1>
          
          <p style={{
            color: '#6b7280',
            fontSize: '1rem',
            lineHeight: '1.8',
            maxWidth: '400px',
            margin: '0 auto 40px',
          }}>
            استديو متكامل لتحويل التلاوات الصوتية إلى مرئيات مذهلة. مزامنة تلقائية للآيات، خطوط عثمانية عالية الدقة، وتصدير فوري لمنصات التواصل.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '340px', margin: '0 auto' }}>
            <Link href="/studio" style={{
              background: '#2563eb',
              color: 'white',
              padding: '16px 24px',
              borderRadius: '50px',
              textDecoration: 'none',
              fontWeight: '700',
              fontSize: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}>
              ابدأ التصميم مجاناً
              <ArrowLeft size={18} />
            </Link>
            <button style={{
              background: 'white',
              color: '#374151',
              padding: '16px 24px',
              borderRadius: '50px',
              border: '1px solid #e5e7eb',
              fontWeight: '600',
              fontSize: '16px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}>
              <MessageCircle size={18} />
              تواصل معنا
            </button>
          </div>
        </section>

        {/* Preview Video Demo */}
        <section style={{ padding: '0 24px', marginTop: '-30px', marginBottom: '40px' }}>
          <div style={{
            background: '#000',
            borderRadius: '20px',
            overflow: 'hidden',
            aspectRatio: '16/9',
            maxWidth: '600px',
            margin: '0 auto',
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundImage: 'url(https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800)',
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}>
            <div style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(0,0,0,0.4)'
            }} />
            <div style={{ position: 'relative', textAlign: 'center', color: 'white' }}>
              <p className="font-quran" style={{ fontSize: '1.6rem', fontWeight: '700', marginBottom: '8px', direction: 'rtl' }}>
                بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
              </p>
              <p style={{ fontSize: '0.8rem', opacity: 0.9 }}>
                In the name of Allah, the Entirely Merciful, the Especially Merciful
              </p>
              <p style={{ fontSize: '0.75rem', opacity: 0.7, marginTop: '8px' }}>Tarteel Studio</p>
            </div>
          </div>
        </section>

        {/* Features */}
        <section style={{ padding: '0 24px 60px' }}>
          <FeatureCard
            icon={<Wand2 size={28} color="#3b82f6" />}
            iconBg="#dbeafe"
            title="مزامنة ذكية"
            desc="نظام ذكي يربط الصوت بالنص القرآني تلقائياً بدقة عالية مع إمكانية التعديل اليدوي."
          />
          <FeatureCard
            icon={<Layers size={28} color="#7c3aed" />}
            iconBg="#ede9fe"
            title="تخصيص كامل"
            desc="تحكم في الخطوط، الألوان، الخلفيات، والمؤثرات البصرية لتناسب هويتك البصرية."
          />
          <FeatureCard
            icon={<Zap size={28} color="#f97316" />}
            iconBg="#fff7ed"
            title="تصدير فوري"
            desc="ريندر محلي سريع جداً يدعم دقة 4K ومعدل إطارات 60fps لنتائج سينمائية."
          />
        </section>

        {/* Footer */}
        <footer style={{
          textAlign: 'center',
          padding: '20px',
          color: '#9ca3af',
          fontSize: '14px',
          borderTop: '1px solid var(--border)'
        }}>
          © Tarteel Studio 2026. جميع الحقوق محفوظة.
        </footer>
      </div>
    </div>
  )
}

function FeatureCard({ icon, iconBg, title, desc }: {
  icon: React.ReactNode
  iconBg: string
  title: string
  desc: string
}) {
  return (
    <div className="card" style={{ maxWidth: '600px', margin: '0 auto 16px' }}>
      <div style={{
        background: iconBg,
        width: '52px',
        height: '52px',
        borderRadius: '14px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '16px',
        marginRight: 'auto'
      }}>
        {icon}
      </div>
      <h3 style={{ fontWeight: '700', fontSize: '20px', marginBottom: '8px' }}>{title}</h3>
      <p style={{ color: 'var(--text-muted)', lineHeight: '1.7', fontSize: '15px' }}>{desc}</p>
    </div>
  )
}
