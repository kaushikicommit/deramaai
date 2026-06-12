import { useState, useRef, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useUser } from '../hooks/useUser';
import { analyzeSkin } from '../utils/api';

const SCAN_STEPS = [
  'Preprocessing image...',
  'Analyzing skin texture & tone...',
  'Detecting skin conditions...',
  'Evaluating hydration levels...',
  'Building your personalized routine...',
  'Finalizing recommendations...',
];

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, clearUser } = useUser();
  const fileRef = useRef(null);

  const [preview, setPreview]   = useState(null);
  const [file, setFile]         = useState(null);
  const [dragging, setDragging] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [stepIdx, setStepIdx]   = useState(0);
  const [error, setError]       = useState('');

  // ── Handle file selection ────────────────────────────────────
  const handleFile = (f) => {
    if (!f || !f.type.startsWith('image/')) {
      setError('Please select an image file (JPG, PNG, WEBP)');
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      setError('Image must be under 10MB');
      return;
    }
    setError('');
    setFile(f);

    // Show preview
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target.result);
    reader.readAsDataURL(f);
  };

  // ── Handle drag and drop ─────────────────────────────────────
  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }, []);

  // ── Run the AI analysis ──────────────────────────────────────
  const runAnalysis = async () => {
    if (!file) return;
    setAnalyzing(true);
    setError('');

    // Cycle through loading messages every 1.4 seconds
    let idx = 0;
    const interval = setInterval(() => {
      idx = (idx + 1) % SCAN_STEPS.length;
      setStepIdx(idx);
    }, 1400);

    try {
      const { scan } = await analyzeSkin(user._id, file);
      clearInterval(interval);
      navigate(`/scan/${scan._id}`);
    } catch (err) {
      clearInterval(interval);
      setError(err.message || 'Analysis failed. Please try again.');
      setAnalyzing(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)' }}>

      {/* ── Header ── */}
      <header style={{
        background: 'var(--white)',
        borderBottom: '1px solid var(--cream-dark)',
        padding: '0 40px',
        height: '64px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        boxShadow: 'var(--shadow-sm)',
      }}>
        <div style={{ 
          fontFamily: 'var(--font-display)', 
          fontSize: '26px' 
        }}>
          Derma<span style={{ 
            color: 'var(--terracotta)', 
            fontStyle: 'italic' 
          }}>AI</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ 
            fontSize: '14px', 
            color: 'var(--charcoal-light)' 
          }}>
            Hello, {user?.name}
          </span>

          <Link to="/history" style={{
            padding: '8px 16px',
            background: 'var(--cream)',
            border: '1px solid var(--sand)',
            borderRadius: 'var(--radius-full)',
            fontSize: '13px',
            color: 'var(--charcoal-mid)',
            textDecoration: 'none',
          }}>
            History
          </Link>

          <button 
            onClick={() => clearUser()} 
            style={{
              padding: '8px 16px',
              background: 'none',
              border: '1px solid var(--sand)',
              borderRadius: 'var(--radius-full)',
              fontSize: '13px',
              color: 'var(--charcoal-light)',
              cursor: 'pointer',
            }}
          >
            Sign out
          </button>
        </div>
      </header>

      {/* ── Main Content ── */}
      <main style={{ 
        maxWidth: '720px', 
        margin: '0 auto', 
        padding: '60px 24px' 
      }}>

        {/* Title */}
        <div style={{ 
          textAlign: 'center', 
          marginBottom: '48px',
          animation: 'fadeInUp 0.5s ease',
        }}>
          <div style={{
            display: 'inline-block',
            background: 'rgba(196,113,74,0.1)',
            border: '1px solid rgba(196,113,74,0.2)',
            color: 'var(--terracotta)',
            padding: '4px 14px',
            borderRadius: 'var(--radius-full)',
            fontSize: '11px',
            letterSpacing: '2px',
            textTransform: 'uppercase',
            marginBottom: '16px',
          }}>
            New Analysis
          </div>

          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: '48px',
            color: 'var(--charcoal)',
            lineHeight: 1.1,
            marginBottom: '12px',
          }}>
            Upload your photo for<br />
            <span style={{ 
              color: 'var(--terracotta)', 
              fontStyle: 'italic' 
            }}>
              instant skin analysis
            </span>
          </h1>

          <p style={{ 
            color: 'var(--charcoal-light)', 
            fontSize: '15px',
            maxWidth: '480px', 
            margin: '0 auto' 
          }}>
            Use a clear front-facing photo in natural light 
            for the most accurate results.
          </p>
        </div>

        {/* ── Upload Zone ── */}
        <div
          style={{
            border: `2px dashed ${
              dragging ? 'var(--terracotta)' : 
              preview  ? 'var(--sage)' : 
              'var(--sand)'
            }`,
            borderRadius: 'var(--radius-xl)',
            background: dragging 
              ? 'rgba(196,113,74,0.04)' 
              : 'var(--white)',
            padding: preview ? '0' : '80px 40px',
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'all var(--transition)',
            overflow: 'hidden',
            minHeight: preview ? '400px' : undefined,
            position: 'relative',
            boxShadow: 'var(--shadow-md)',
          }}
          onClick={() => !preview && fileRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          {preview ? (
            <>
              {/* Photo preview */}
              <img
                src={preview}
                alt="Preview"
                style={{ 
                  width: '100%', 
                  maxHeight: '480px', 
                  objectFit: 'cover', 
                  display: 'block' 
                }}
              />

              {/* Bottom bar over photo */}
              <div style={{
                position: 'absolute',
                bottom: 0, left: 0, right: 0,
                background: 'linear-gradient(transparent, rgba(44,44,44,0.7))',
                padding: '24px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}>
                <span style={{ color: 'white', fontSize: '14px' }}>
                  📸 {file?.name}
                </span>
                <button
                  onClick={(e) => { 
                    e.stopPropagation(); 
                    setPreview(null); 
                    setFile(null); 
                  }}
                  style={{
                    background: 'rgba(255,255,255,0.2)',
                    border: '1px solid rgba(255,255,255,0.3)',
                    color: 'white',
                    padding: '6px 14px',
                    borderRadius: 'var(--radius-full)',
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  Change
                </button>
              </div>

              {/* Scanning animation overlay */}
              {analyzing && (
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'rgba(196,113,74,0.15)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  {/* Moving scan line */}
                  <div style={{
                    position: 'absolute',
                    left: 0, right: 0,
                    height: '2px',
                    background: 'linear-gradient(90deg, transparent, var(--terracotta), transparent)',
                    animation: 'scan-line 2s ease-in-out infinite',
                    top: 0,
                  }} />

                  {/* Loading card */}
                  <div style={{
                    background: 'rgba(0,0,0,0.7)',
                    backdropFilter: 'blur(12px)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '24px 36px',
                    textAlign: 'center',
                  }}>
                    {/* Spinner */}
                    <div style={{
                      width: '40px',
                      height: '40px',
                      border: '3px solid rgba(255,255,255,0.2)',
                      borderTopColor: 'var(--terracotta-light)',
                      borderRadius: '50%',
                      animation: 'spin 0.8s linear infinite',
                      margin: '0 auto 14px',
                    }} />
                    <div style={{ 
                      color: 'white', 
                      fontSize: '15px', 
                      fontWeight: 500 
                    }}>
                      {SCAN_STEPS[stepIdx]}
                    </div>
                    <div style={{ 
                      color: 'rgba(255,255,255,0.5)', 
                      fontSize: '12px', 
                      marginTop: '6px' 
                    }}>
                      This may take 15–30 seconds
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            /* Empty upload state */
            <>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>📷</div>
              <div style={{ 
                fontFamily: 'var(--font-display)', 
                fontSize: '22px', 
                color: 'var(--charcoal)', 
                marginBottom: '8px' 
              }}>
                Drop your photo here
              </div>
              <div style={{ 
                color: 'var(--charcoal-light)', 
                fontSize: '14px', 
                marginBottom: '20px' 
              }}>
                or click to browse — JPG, PNG, WEBP up to 10MB
              </div>
              <div style={{
                display: 'inline-block',
                background: 'var(--terracotta)',
                color: 'white',
                padding: '10px 24px',
                borderRadius: 'var(--radius-full)',
                fontSize: '14px',
                fontWeight: 500,
              }}>
                Choose Photo
              </div>
            </>
          )}
        </div>

        {/* Hidden file input */}
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={e => handleFile(e.target.files[0])}
        />

        {/* Error message */}
        {error && (
          <div style={{
            marginTop: '16px',
            background: 'var(--alert-bg)',
            border: '1px solid rgba(192,57,43,0.2)',
            color: 'var(--alert-red)',
            padding: '12px 16px',
            borderRadius: 'var(--radius-sm)',
            fontSize: '13px',
          }}>
            ⚠️ {error}
          </div>
        )}

        {/* Analyze button — only shows when photo is selected */}
        {preview && !analyzing && (
          <button
            onClick={runAnalysis}
            style={{
              display: 'block',
              width: '100%',
              marginTop: '20px',
              padding: '18px',
              background: 'var(--charcoal)',
              color: 'var(--white)',
              border: 'none',
              borderRadius: 'var(--radius-lg)',
              fontSize: '16px',
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: 'var(--font-body)',
              boxShadow: 'var(--shadow-lg)',
              animation: 'fadeInUp 0.4s ease',
            }}
            onMouseEnter={e => e.target.style.background = 'var(--terracotta-dark)'}
            onMouseLeave={e => e.target.style.background = 'var(--charcoal)'}
          >
            🔬 Analyze My Skin
          </button>
        )}

        {/* Tips */}
        <div style={{
          marginTop: '40px',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gap: '12px',
          animation: 'fadeInUp 0.6s ease 0.1s both',
        }}>
          {[
            { icon: '☀️', text: 'Use natural lighting' },
            { icon: '🙂', text: 'Face the camera directly' },
            { icon: '🚫', text: 'Remove heavy makeup' },
          ].map(tip => (
            <div key={tip.text} style={{
              background: 'var(--white)',
              border: '1px solid var(--cream-dark)',
              borderRadius: 'var(--radius-md)',
              padding: '16px',
              textAlign: 'center',
              fontSize: '13px',
              color: 'var(--charcoal-mid)',
              boxShadow: 'var(--shadow-sm)',
            }}>
              <div style={{ fontSize: '22px', marginBottom: '6px' }}>
                {tip.icon}
              </div>
              {tip.text}
            </div>
          ))}
        </div>

      </main>
    </div>
  );
}