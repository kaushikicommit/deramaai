import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getScan } from '../utils/api';

// ── Severity colours ─────────────────────────────────────────
const SEV_COLOR = { 
  mild: '#27AE60', 
  moderate: '#F39C12', 
  severe: '#C0392B' 
};
const SEV_BG = { 
  mild: '#EAFAF1', 
  moderate: '#FEF9E7', 
  severe: '#FDEDEC' 
};

// ── Score Ring Component ─────────────────────────────────────
function ScoreRing({ score }) {
  const r = 54;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  const color = score >= 75 ? '#27AE60' 
              : score >= 50 ? '#F39C12' 
              : '#C0392B';

  return (
    <svg width="140" height="140" viewBox="0 0 140 140">
      {/* Background circle */}
      <circle 
        cx="70" cy="70" r={r} 
        fill="none" 
        stroke="#EFE9DF" 
        strokeWidth="10" 
      />
      {/* Score arc */}
      <circle
        cx="70" cy="70" r={r} 
        fill="none"
        stroke={color} 
        strokeWidth="10"
        strokeDasharray={`${dash} ${circ}`}
        strokeLinecap="round"
        transform="rotate(-90 70 70)"
        style={{ transition: 'stroke-dasharray 1s ease' }}
      />
      {/* Score number */}
      <text 
        x="70" y="65" 
        textAnchor="middle" 
        fill="#2C2C2C"
        fontSize="28" 
        fontFamily="DM Serif Display, serif"
      >
        {score}
      </text>
      {/* /100 label */}
      <text 
        x="70" y="82" 
        textAnchor="middle" 
        fill="#6B6B6B" 
        fontSize="11"
        fontFamily="DM Sans, sans-serif"
      >
        / 100
      </text>
    </svg>
  );
}

// ── Section Wrapper Component ────────────────────────────────
function Section({ title, children, accent }) {
  return (
    <div style={{
      background: 'var(--white)',
      border: '1px solid var(--cream-dark)',
      borderRadius: 'var(--radius-xl)',
      padding: '32px',
      marginBottom: '20px',
      boxShadow: 'var(--shadow-sm)',
      animation: 'fadeInUp 0.5s ease both',
    }}>
      <h2 style={{
        fontFamily: 'var(--font-display)',
        fontSize: '22px',
        color: 'var(--charcoal)',
        marginBottom: '20px',
        paddingBottom: '14px',
        borderBottom: `2px solid ${accent || 'var(--cream-dark)'}`,
      }}>
        {title}
      </h2>
      {children}
    </div>
  );
}

// ── Routine Step Component ───────────────────────────────────
function RoutineStep({ step }) {
  return (
    <div style={{
      display: 'flex',
      gap: '16px',
      padding: '16px',
      background: 'var(--cream)',
      borderRadius: 'var(--radius-md)',
      marginBottom: '10px',
    }}>
      {/* Step number */}
      <div style={{
        width: '32px', 
        height: '32px',
        background: 'var(--terracotta)',
        color: 'white',
        borderRadius: '50%',
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        fontSize: '13px', 
        fontWeight: 700, 
        flexShrink: 0,
      }}>
        {step.step}
      </div>

      {/* Step details */}
      <div style={{ flex: 1 }}>
        <div style={{ 
          fontWeight: 600, 
          color: 'var(--charcoal)', 
          marginBottom: '2px', 
          fontSize: '14px' 
        }}>
          {step.product_type}
        </div>
        <div style={{ 
          fontSize: '13px', 
          color: 'var(--charcoal-mid)', 
          marginBottom: '4px' 
        }}>
          {step.instruction}
        </div>
        <div style={{ 
          fontSize: '12px', 
          color: 'var(--sage)', 
          fontStyle: 'italic' 
        }}>
          Why: {step.reason}
        </div>
      </div>
    </div>
  );
}

// ── Main Page ────────────────────────────────────────────────
export default function ScanResult() {
  const { scanId } = useParams();
  const [scan, setScan]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const [tab, setTab]         = useState('morning');

  // Load scan when page opens
  useEffect(() => {
    getScan(scanId)
      .then(({ scan }) => { 
        setScan(scan); 
        setLoading(false); 
      })
      .catch(err => { 
        setError(err.message); 
        setLoading(false); 
      });
  }, [scanId]);

  // ── Loading State ──────────────────────────────────────────
  if (loading) return (
    <div style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center', 
      background: 'var(--cream)' 
    }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ 
          width: '48px', height: '48px', 
          border: '3px solid var(--cream-dark)', 
          borderTopColor: 'var(--terracotta)', 
          borderRadius: '50%', 
          animation: 'spin 0.8s linear infinite', 
          margin: '0 auto 16px' 
        }} />
        <div style={{ 
          color: 'var(--charcoal-light)', 
          fontSize: '14px' 
        }}>
          Loading your results...
        </div>
      </div>
    </div>
  );

  // ── Error State ────────────────────────────────────────────
  if (error) return (
    <div style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center', 
      background: 'var(--cream)' 
    }}>
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>⚠️</div>
        <h2 style={{ 
          fontFamily: 'var(--font-display)', 
          fontSize: '24px', 
          marginBottom: '8px' 
        }}>
          Could not load scan
        </h2>
        <p style={{ 
          color: 'var(--charcoal-light)', 
          marginBottom: '24px' 
        }}>
          {error}
        </p>
        <Link to="/dashboard" style={{ 
          color: 'var(--terracotta)', 
          textDecoration: 'none' 
        }}>
          ← Back to Dashboard
        </Link>
      </div>
    </div>
  );

  // ── Pull out data from scan ────────────────────────────────
  const morning    = scan.morning_routine      || [];
  const evening    = scan.evening_routine      || [];
  const lifestyle  = scan.lifestyle_tips       || [];
  const conditions = scan.conditions           || [];
  const ing_use    = scan.ingredients_to_use   || [];
  const ing_avoid  = scan.ingredients_to_avoid || [];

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
        <div style={{ display: 'flex', gap: '12px' }}>
          <Link to="/dashboard" style={{
            padding: '8px 18px', 
            background: 'var(--terracotta)', 
            color: 'white',
            borderRadius: 'var(--radius-full)', 
            fontSize: '13px', 
            textDecoration: 'none', 
            fontWeight: 500,
          }}>
            + New Scan
          </Link>
          <Link to="/history" style={{
            padding: '8px 18px', 
            background: 'var(--cream)', 
            border: '1px solid var(--sand)',
            color: 'var(--charcoal-mid)', 
            borderRadius: 'var(--radius-full)', 
            fontSize: '13px', 
            textDecoration: 'none',
          }}>
            History
          </Link>
        </div>
      </header>

      <main style={{ 
        maxWidth: '800px', 
        margin: '0 auto', 
        padding: '40px 24px' 
      }}>

        {/* ── Doctor Alert Banner ── */}
        {scan.doctor_alert && (
          <div style={{
            background: 'var(--alert-bg)',
            border: '2px solid var(--alert-red)',
            borderRadius: 'var(--radius-lg)',
            padding: '20px 24px',
            marginBottom: '24px',
            display: 'flex',
            gap: '16px',
            alignItems: 'flex-start',
            animation: 'fadeInUp 0.4s ease',
          }}>
            <div style={{ fontSize: '28px' }}>🏥</div>
            <div>
              <div style={{ 
                fontWeight: 700, 
                color: 'var(--alert-red)', 
                fontSize: '16px', 
                marginBottom: '4px' 
              }}>
                Medical Consultation Recommended
              </div>
              <div style={{ 
                color: '#7B241C', 
                fontSize: '14px', 
                lineHeight: 1.5 
              }}>
                {scan.doctor_alert_reason || 
                  'One or more conditions detected may require professional evaluation.'}
              </div>
            </div>
          </div>
        )}

        {/* ── Score Card ── */}
        <div style={{
          background: 'var(--charcoal)',
          borderRadius: 'var(--radius-xl)',
          padding: '36px',
          marginBottom: '20px',
          display: 'flex',
          gap: '36px',
          alignItems: 'center',
          boxShadow: 'var(--shadow-xl)',
          animation: 'fadeInUp 0.5s ease',
        }}>
          <ScoreRing score={scan.skin_score || 0} />

          <div style={{ flex: 1 }}>
            <div style={{ 
              color: 'rgba(255,255,255,0.5)', 
              fontSize: '11px', 
              letterSpacing: '2px', 
              textTransform: 'uppercase', 
              marginBottom: '8px' 
            }}>
              Skin Health Score
            </div>
            <div style={{ 
              fontFamily: 'var(--font-display)', 
              fontSize: '32px', 
              color: 'white', 
              marginBottom: '16px' 
            }}>
              {scan.skin_score >= 75 ? 'Healthy Skin'
             : scan.skin_score >= 50 ? 'Moderate Concerns'
             : 'Needs Attention'}
            </div>

            {/* Skin stats */}
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              {[
                { label: 'Skin Type',  value: scan.skin_type },
                { label: 'Hydration',  value: scan.hydration_level },
                { label: 'Texture',    value: scan.texture },
              ].map(item => (
                <div key={item.label} style={{
                  background: 'rgba(255,255,255,0.08)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '8px 14px',
                }}>
                  <div style={{ 
                    color: 'rgba(255,255,255,0.4)', 
                    fontSize: '10px', 
                    letterSpacing: '1px', 
                    textTransform: 'uppercase' 
                  }}>
                    {item.label}
                  </div>
                  <div style={{ 
                    color: 'white', 
                    fontSize: '14px', 
                    fontWeight: 500, 
                    marginTop: '2px' 
                  }}>
                    {item.value || '—'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Key Insight ── */}
        {scan.key_insight && (
          <div style={{
            background: 'linear-gradient(135deg, rgba(122,158,126,0.12), rgba(196,113,74,0.08))',
            border: '1px solid rgba(122,158,126,0.3)',
            borderRadius: 'var(--radius-lg)',
            padding: '20px 24px',
            marginBottom: '20px',
            animation: 'fadeInUp 0.5s ease 0.1s both',
          }}>
            <div style={{ 
              fontSize: '11px', 
              letterSpacing: '2px', 
              textTransform: 'uppercase', 
              color: 'var(--sage)', 
              marginBottom: '8px', 
              fontWeight: 600 
            }}>
              🔬 Key Insight
            </div>
            <div style={{ 
              color: 'var(--charcoal)', 
              fontSize: '15px', 
              lineHeight: 1.6, 
              fontStyle: 'italic' 
            }}>
              "{scan.key_insight}"
            </div>
          </div>
        )}

        {/* ── Detected Conditions ── */}
        {conditions.length > 0 && (
          <Section title="Detected Conditions" accent="var(--terracotta)">
            {conditions.map((c, i) => (
              <div key={i} style={{
                display: 'flex',
                gap: '14px',
                padding: '14px 16px',
                background: SEV_BG[c.severity] || 'var(--cream)',
                borderRadius: 'var(--radius-md)',
                borderLeft: `4px solid ${SEV_COLOR[c.severity] || 'var(--sand)'}`,
                marginBottom: '10px',
              }}>
                <div style={{ flex: 1 }}>
                  {/* Condition name + severity badge */}
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'flex-start', 
                    marginBottom: '4px' 
                  }}>
                    <span style={{ 
                      fontWeight: 600, 
                      fontSize: '14px', 
                      color: 'var(--charcoal)' 
                    }}>
                      {c.name}
                    </span>
                    <span style={{
                      fontSize: '11px', 
                      padding: '2px 10px', 
                      borderRadius: 'var(--radius-full)',
                      background: SEV_COLOR[c.severity] + '22',
                      color: SEV_COLOR[c.severity],
                      fontWeight: 600, 
                      textTransform: 'capitalize',
                    }}>
                      {c.severity}
                    </span>
                  </div>
                  {c.location && (
                    <div style={{ 
                      fontSize: '12px', 
                      color: 'var(--charcoal-light)', 
                      marginBottom: '2px' 
                    }}>
                      📍 {c.location}
                    </div>
                  )}
                  {c.description && (
                    <div style={{ 
                      fontSize: '13px', 
                      color: 'var(--charcoal-mid)', 
                      lineHeight: 1.5 
                    }}>
                      {c.description}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </Section>
        )}

        {/* ── Skincare Routine ── */}
        <Section 
          title="Your Personalized Skincare Routine" 
          accent="var(--sage)"
        >
          {/* Morning / Evening tabs */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
            {['morning', 'evening'].map(t => (
              <button 
                key={t} 
                onClick={() => setTab(t)} 
                style={{
                  padding: '8px 20px',
                  background: tab === t ? 'var(--charcoal)' : 'var(--cream)',
                  color: tab === t ? 'white' : 'var(--charcoal-mid)',
                  border: `1px solid ${tab === t ? 'var(--charcoal)' : 'var(--sand)'}`,
                  borderRadius: 'var(--radius-full)',
                  fontSize: '13px', 
                  fontWeight: tab === t ? 600 : 400,
                  cursor: 'pointer', 
                  fontFamily: 'var(--font-body)',
                }}
              >
                {t === 'morning' ? '☀️ Morning' : '🌙 Evening'}
              </button>
            ))}
          </div>

          {/* Routine steps */}
          {(tab === 'morning' ? morning : evening).map((step, i) => (
            <RoutineStep key={i} step={step} />
          ))}
        </Section>

        {/* ── Lifestyle Tips ── */}
        {lifestyle.length > 0 && (
          <Section title="Lifestyle Recommendations" accent="var(--sand)">
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: '1fr 1fr', 
              gap: '10px' 
            }}>
              {lifestyle.map((tip, i) => {
                const icons = { 
                  Nutrition: '🥗', Hydration: '💧', 
                  Sleep: '😴', Exercise: '🏃', 
                  Stress: '🧘', 'Sun Protection': '🌞' 
                };
                const priorityColors = { 
                  high: 'var(--alert-red)', 
                  medium: 'var(--terracotta)', 
                  low: 'var(--sage)' 
                };
                return (
                  <div key={i} style={{
                    padding: '14px',
                    background: 'var(--cream)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--cream-dark)',
                  }}>
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      marginBottom: '6px' 
                    }}>
                      <span style={{ 
                        fontSize: '13px', 
                        fontWeight: 600, 
                        color: 'var(--charcoal)' 
                      }}>
                        {icons[tip.category] || '💡'} {tip.category}
                      </span>
                      <span style={{
                        fontSize: '10px', 
                        padding: '2px 8px', 
                        borderRadius: 'var(--radius-full)',
                        background: (priorityColors[tip.priority] || 'var(--sand)') + '22',
                        color: priorityColors[tip.priority] || 'var(--charcoal-light)',
                        fontWeight: 600, 
                        textTransform: 'capitalize',
                      }}>
                        {tip.priority}
                      </span>
                    </div>
                    <div style={{ 
                      fontSize: '13px', 
                      color: 'var(--charcoal-mid)', 
                      lineHeight: 1.5 
                    }}>
                      {tip.tip}
                    </div>
                  </div>
                );
              })}
            </div>
          </Section>
        )}

        {/* ── Ingredient Guide ── */}
        {(ing_use.length > 0 || ing_avoid.length > 0) && (
          <Section title="Ingredient Guide" accent="var(--terracotta-light)">
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: '1fr 1fr', 
              gap: '20px' 
            }}>
              {/* Good ingredients */}
              {ing_use.length > 0 && (
                <div>
                  <div style={{ 
                    fontSize: '12px', 
                    fontWeight: 700, 
                    letterSpacing: '1px', 
                    textTransform: 'uppercase', 
                    color: 'var(--success)', 
                    marginBottom: '10px' 
                  }}>
                    ✅ Beneficial For You
                  </div>
                  {ing_use.map((ing, i) => (
                    <div key={i} style={{
                      padding: '7px 12px', 
                      background: '#EAFAF1', 
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '13px', 
                      color: '#1D6A3A', 
                      marginBottom: '6px', 
                      fontWeight: 500,
                    }}>
                      {ing}
                    </div>
                  ))}
                </div>
              )}

              {/* Bad ingredients */}
              {ing_avoid.length > 0 && (
                <div>
                  <div style={{ 
                    fontSize: '12px', 
                    fontWeight: 700, 
                    letterSpacing: '1px', 
                    textTransform: 'uppercase', 
                    color: 'var(--alert-red)', 
                    marginBottom: '10px' 
                  }}>
                    ❌ Avoid These
                  </div>
                  {ing_avoid.map((ing, i) => (
                    <div key={i} style={{
                      padding: '7px 12px', 
                      background: '#FDEDEC', 
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '13px', 
                      color: '#922B21', 
                      marginBottom: '6px', 
                      fontWeight: 500,
                    }}>
                      {ing}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Section>
        )}

        {/* ── Bottom Actions ── */}
        <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
          <Link to="/dashboard" style={{
            flex: 1, 
            textAlign: 'center', 
            padding: '16px',
            background: 'var(--terracotta)', 
            color: 'white', 
            borderRadius: 'var(--radius-lg)',
            textDecoration: 'none', 
            fontWeight: 600, 
            fontSize: '15px',
            boxShadow: 'var(--shadow-md)',
          }}>
            + New Analysis
          </Link>
          <Link to="/history" style={{
            flex: 1, 
            textAlign: 'center', 
            padding: '16px',
            background: 'var(--white)', 
            color: 'var(--charcoal)',
            border: '1px solid var(--sand)', 
            borderRadius: 'var(--radius-lg)',
            textDecoration: 'none', 
            fontWeight: 500, 
            fontSize: '15px',
          }}>
            View History
          </Link>
        </div>

        {/* Disclaimer */}
        <div style={{ 
          textAlign: 'center', 
          marginTop: '24px', 
          fontSize: '12px', 
          color: 'var(--charcoal-light)', 
          lineHeight: 1.6 
        }}>
          ⚕️ DermaAI is for informational purposes only.<br />
          Not a substitute for professional medical advice.
        </div>

      </main>
    </div>
  );
}