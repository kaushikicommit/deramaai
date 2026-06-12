import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../hooks/useUser';
import { createUser } from '../utils/api';

const styles = {
  page: {
    minHeight: '100vh',
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    background: 'var(--cream)',
  },
  left: {
    background: 'var(--charcoal)',
    padding: '60px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    position: 'relative',
    overflow: 'hidden',
  },
  leftBg: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    background: `radial-gradient(ellipse at 20% 50%, 
                 rgba(196,113,74,0.15) 0%, transparent 60%),
                 radial-gradient(ellipse at 80% 20%, 
                 rgba(122,158,126,0.10) 0%, transparent 50%)`,
    pointerEvents: 'none',
  },
  logoTag: {
    display: 'inline-block',
    background: 'rgba(196,113,74,0.2)',
    border: '1px solid rgba(196,113,74,0.4)',
    color: 'var(--terracotta-light)',
    padding: '4px 14px',
    borderRadius: 'var(--radius-full)',
    fontSize: '11px',
    letterSpacing: '2px',
    textTransform: 'uppercase',
    marginBottom: '20px',
  },
  logo: {
    fontFamily: 'var(--font-display)',
    fontSize: '64px',
    color: 'var(--white)',
    lineHeight: 1,
    marginBottom: '8px',
  },
  logoAccent: { 
    color: 'var(--terracotta-light)', 
    fontStyle: 'italic' 
  },
  tagline: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: '15px',
    fontWeight: 300,
  },
  featureList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  feature: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '14px',
    padding: '16px',
    background: 'rgba(255,255,255,0.04)',
    borderRadius: 'var(--radius-md)',
    border: '1px solid rgba(255,255,255,0.06)',
  },
  featureIcon: {
    width: '36px',
    height: '36px',
    borderRadius: 'var(--radius-sm)',
    background: 'rgba(196,113,74,0.15)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '18px',
    flexShrink: 0,
  },
  featureTitle: { 
    color: 'var(--white)', 
    fontSize: '14px', 
    fontWeight: 500, 
    marginBottom: '2px' 
  },
  featureDesc: { 
    color: 'rgba(255,255,255,0.45)', 
    fontSize: '13px', 
    lineHeight: 1.5 
  },
  bottomNote: {
    color: 'rgba(255,255,255,0.25)',
    fontSize: '12px',
  },
  right: {
    padding: '60px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  formCard: {
    width: '100%',
    maxWidth: '420px',
    animation: 'fadeInUp 0.6s ease forwards',
  },
  formTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '36px',
    color: 'var(--charcoal)',
    marginBottom: '8px',
    lineHeight: 1.1,
  },
  formSub: {
    color: 'var(--charcoal-light)',
    fontSize: '14px',
    marginBottom: '36px',
  },
  label: {
    display: 'block',
    fontSize: '12px',
    fontWeight: 600,
    letterSpacing: '1px',
    textTransform: 'uppercase',
    color: 'var(--charcoal-mid)',
    marginBottom: '8px',
  },
  input: {
    width: '100%',
    padding: '14px 18px',
    background: 'var(--white)',
    border: '1.5px solid var(--cream-dark)',
    borderRadius: 'var(--radius-md)',
    fontSize: '15px',
    color: 'var(--charcoal)',
    outline: 'none',
    transition: 'border-color var(--transition)',
    marginBottom: '20px',
    fontFamily: 'var(--font-body)',
  },
  btn: {
    width: '100%',
    padding: '16px',
    background: 'var(--terracotta)',
    color: 'var(--white)',
    border: 'none',
    borderRadius: 'var(--radius-md)',
    fontSize: '15px',
    fontWeight: 600,
    cursor: 'pointer',
    fontFamily: 'var(--font-body)',
    letterSpacing: '0.5px',
  },
  error: {
    background: 'var(--alert-bg)',
    border: '1px solid rgba(192,57,43,0.2)',
    color: 'var(--alert-red)',
    padding: '12px 16px',
    borderRadius: 'var(--radius-sm)',
    fontSize: '13px',
    marginBottom: '16px',
  },
  privacy: {
    textAlign: 'center',
    fontSize: '12px',
    color: 'var(--charcoal-light)',
    marginTop: '16px',
  },
};

const FEATURES = [
  { 
    icon: '🔬', 
    title: 'Clinical-Grade Analysis', 
    desc: 'AI-powered face scan detects 20+ skin conditions with medical precision' 
  },
  { 
    icon: '📋', 
    title: 'Personalized Routines', 
    desc: 'Morning & evening routines tailored exactly to what your skin needs' 
  },
  { 
    icon: '📈', 
    title: 'Progress Tracking', 
    desc: 'Track your skin health score over time and see measurable improvements' 
  },
  { 
    icon: '🏥', 
    title: 'Medical Alerts', 
    desc: 'Flags conditions that require professional attention for your safety' 
  },
];

export default function Landing() {
  const navigate = useNavigate();
  const { saveUser } = useUser();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) { 
      setError('Please enter your name'); 
      return; 
    }
    setLoading(true);
    setError('');
    try {
      const { user } = await createUser(name.trim(), email.trim());
      saveUser(user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>

      {/* ── Left Panel ── */}
      <div style={styles.left}>
        <div style={styles.leftBg} />

        {/* Logo */}
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={styles.logoTag}>AI Dermatology</div>
          <div style={styles.logo}>
            Derma<span style={styles.logoAccent}>AI</span>
          </div>
          <p style={styles.tagline}>Your intelligent skincare companion</p>
        </div>

        {/* Features list */}
        <div style={{ ...styles.featureList, position: 'relative', zIndex: 1 }}>
          {FEATURES.map(f => (
            <div key={f.title} style={styles.feature}>
              <div style={styles.featureIcon}>{f.icon}</div>
              <div>
                <div style={styles.featureTitle}>{f.title}</div>
                <div style={styles.featureDesc}>{f.desc}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom note */}
        <div style={{ ...styles.bottomNote, position: 'relative', zIndex: 1 }}>
          Powered by Claude AI Vision · Not a substitute for medical advice
        </div>
      </div>

      {/* ── Right Panel ── */}
      <div style={styles.right}>
        <div style={styles.formCard}>
          <h1 style={styles.formTitle}>
            Begin your<br />
            <span style={{ color: 'var(--terracotta)', fontStyle: 'italic' }}>
              skin journey
            </span>
          </h1>
          <p style={styles.formSub}>
            Create your profile to get started. No password needed.
          </p>

          {/* Error message */}
          {error && <div style={styles.error}>{error}</div>}

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <label style={styles.label}>Your Name *</label>
            <input
              style={styles.input}
              type="text"
              placeholder="e.g. Kaushiki"
              value={name}
              onChange={e => setName(e.target.value)}
              autoFocus
              onFocus={e => e.target.style.borderColor = 'var(--terracotta)'}
              onBlur={e => e.target.style.borderColor = 'var(--cream-dark)'}
            />

            <label style={styles.label}>Email (optional)</label>
            <input
              style={styles.input}
              type="email"
              placeholder="to retrieve history later"
              value={email}
              onChange={e => setEmail(e.target.value)}
              onFocus={e => e.target.style.borderColor = 'var(--terracotta)'}
              onBlur={e => e.target.style.borderColor = 'var(--cream-dark)'}
            />

            <button
              type="submit"
              style={{ 
                ...styles.btn, 
                opacity: loading ? 0.7 : 1 
              }}
              disabled={loading}
              onMouseEnter={e => e.target.style.background = 'var(--terracotta-dark)'}
              onMouseLeave={e => e.target.style.background = 'var(--terracotta)'}
            >
              {loading ? 'Setting up your profile...' : 'Start Free Analysis →'}
            </button>
          </form>

          <p style={styles.privacy}>
            🔒 Your data is private and never shared
          </p>
        </div>
      </div>

    </div>
  );
}