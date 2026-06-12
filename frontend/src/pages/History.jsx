import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  LineChart, Line, XAxis, YAxis, 
  CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import { useUser } from '../hooks/useUser';
import { getUserScans, getUserTrend } from '../utils/api';

// ── Score Badge Component ────────────────────────────────────
function ScoreBadge({ score }) {
  const color = score >= 75 ? '#27AE60' 
              : score >= 50 ? '#F39C12' 
              : '#C0392B';
  const bg    = score >= 75 ? '#EAFAF1' 
              : score >= 50 ? '#FEF9E7' 
              : '#FDEDEC';
  return (
    <span style={{
      display: 'inline-block',
      background: bg,
      color,
      padding: '4px 12px',
      borderRadius: '999px',
      fontSize: '13px',
      fontWeight: 700,
    }}>
      {score}
    </span>
  );
}

// ── Custom Tooltip for the Chart ─────────────────────────────
function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'var(--white)',
        border: '1px solid var(--cream-dark)',
        borderRadius: '8px',
        padding: '10px 14px',
        boxShadow: 'var(--shadow-md)',
        fontSize: '13px',
      }}>
        <div style={{ 
          color: 'var(--charcoal-light)', 
          marginBottom: '4px' 
        }}>
          {label}
        </div>
        <div style={{ 
          fontWeight: 700, 
          color: 'var(--terracotta)', 
          fontSize: '18px' 
        }}>
          {payload[0].value} / 100
        </div>
      </div>
    );
  }
  return null;
}

// ── Main Page ────────────────────────────────────────────────
export default function History() {
  const { user } = useUser();
  const [scans, setScans]     = useState([]);
  const [trend, setTrend]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  // Load scans and trend data when page opens
  useEffect(() => {
    if (!user) return;

    Promise.all([
      getUserScans(user._id),
      getUserTrend(user._id),
    ])
    .then(([scansData, trendData]) => {
      setScans(scansData.scans || []);

      // Format dates for the chart
      const formatted = (trendData.trend || []).map(t => ({
        date: new Date(t.createdAt).toLocaleDateString('en-IN', { 
          month: 'short', 
          day: 'numeric' 
        }),
        score: t.skin_score,
      }));
      setTrend(formatted);
      setLoading(false);
    })
    .catch(err => { 
      setError(err.message); 
      setLoading(false); 
    });
  }, [user]);

  // ── Calculate Stats ────────────────────────────────────────
  const avgScore = scans.length
    ? Math.round(
        scans.reduce((sum, sc) => sum + (sc.skin_score || 0), 0) / scans.length
      )
    : null;

  const bestScore = scans.length 
    ? Math.max(...scans.map(s => s.skin_score || 0)) 
    : null;

  const alertCount = scans.filter(s => s.doctor_alert).length;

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
      </header>

      <main style={{ 
        maxWidth: '800px', 
        margin: '0 auto', 
        padding: '40px 24px' 
      }}>

        {/* ── Page Title ── */}
        <div style={{ 
          marginBottom: '36px', 
          animation: 'fadeInUp 0.4s ease' 
        }}>
          <h1 style={{ 
            fontFamily: 'var(--font-display)', 
            fontSize: '40px', 
            color: 'var(--charcoal)', 
            marginBottom: '6px' 
          }}>
            Skin History
          </h1>
          <p style={{ 
            color: 'var(--charcoal-light)', 
            fontSize: '14px' 
          }}>
            {user?.name}'s complete scan history and progress
          </p>
        </div>

        {/* ── Loading State ── */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <div style={{ 
              width: '40px', 
              height: '40px', 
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
              Loading history...
            </div>
          </div>

        ) : error ? (
          /* ── Error State ── */
          <div style={{ 
            color: 'var(--alert-red)', 
            padding: '20px', 
            background: 'var(--alert-bg)', 
            borderRadius: 'var(--radius-md)' 
          }}>
            {error}
          </div>

        ) : scans.length === 0 ? (
          /* ── Empty State ── */
          <div style={{
            textAlign: 'center',
            padding: '80px 40px',
            background: 'var(--white)',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--cream-dark)',
          }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📷</div>
            <h2 style={{ 
              fontFamily: 'var(--font-display)', 
              fontSize: '24px', 
              marginBottom: '8px' 
            }}>
              No scans yet
            </h2>
            <p style={{ 
              color: 'var(--charcoal-light)', 
              marginBottom: '24px' 
            }}>
              Upload your first photo to start tracking your skin health
            </p>
            <Link to="/dashboard" style={{
              display: 'inline-block',
              padding: '12px 28px',
              background: 'var(--terracotta)',
              color: 'white',
              borderRadius: 'var(--radius-full)',
              textDecoration: 'none',
              fontWeight: 600,
            }}>
              Start First Scan
            </Link>
          </div>

        ) : (
          <>
            {/* ── Stats Row ── */}
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(3, 1fr)', 
              gap: '12px', 
              marginBottom: '24px',
              animation: 'fadeInUp 0.5s ease',
            }}>
              {[
                { label: 'Total Scans',   value: scans.length,  unit: ''      },
                { label: 'Average Score', value: avgScore,       unit: ' / 100' },
                { label: 'Best Score',    value: bestScore,      unit: ' / 100' },
              ].map(stat => (
                <div key={stat.label} style={{
                  background: 'var(--white)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '20px',
                  border: '1px solid var(--cream-dark)',
                  textAlign: 'center',
                  boxShadow: 'var(--shadow-sm)',
                }}>
                  <div style={{ 
                    fontFamily: 'var(--font-display)', 
                    fontSize: '36px', 
                    color: 'var(--charcoal)' 
                  }}>
                    {stat.value}
                    <span style={{ 
                      fontSize: '14px', 
                      color: 'var(--charcoal-light)' 
                    }}>
                      {stat.unit}
                    </span>
                  </div>
                  <div style={{ 
                    fontSize: '12px', 
                    color: 'var(--charcoal-light)', 
                    textTransform: 'uppercase', 
                    letterSpacing: '1px', 
                    marginTop: '4px' 
                  }}>
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>

            {/* ── Doctor Alert Notice ── */}
            {alertCount > 0 && (
              <div style={{
                background: '#FDF2F2',
                border: '1px solid rgba(192,57,43,0.2)',
                borderRadius: 'var(--radius-md)',
                padding: '12px 16px',
                color: 'var(--alert-red)',
                fontSize: '13px',
                marginBottom: '20px',
              }}>
                🏥 {alertCount} scan{alertCount > 1 ? 's' : ''} flagged 
                for medical consultation. Please see a dermatologist.
              </div>
            )}

            {/* ── Trend Chart ── */}
            {trend.length >= 2 && (
              <div style={{
                background: 'var(--white)',
                borderRadius: 'var(--radius-xl)',
                padding: '28px',
                marginBottom: '24px',
                border: '1px solid var(--cream-dark)',
                boxShadow: 'var(--shadow-sm)',
                animation: 'fadeInUp 0.5s ease 0.1s both',
              }}>
                <h2 style={{ 
                  fontFamily: 'var(--font-display)', 
                  fontSize: '20px', 
                  marginBottom: '20px', 
                  color: 'var(--charcoal)' 
                }}>
                  Skin Score Trend
                </h2>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart 
                    data={trend} 
                    margin={{ top: 5, right: 10, left: -20, bottom: 5 }}
                  >
                    <CartesianGrid 
                      strokeDasharray="3 3" 
                      stroke="#EFE9DF" 
                    />
                    <XAxis 
                      dataKey="date" 
                      tick={{ fontSize: 12, fill: '#6B6B6B' }} 
                    />
                    <YAxis 
                      domain={[0, 100]} 
                      tick={{ fontSize: 12, fill: '#6B6B6B' }} 
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Line
                      type="monotone"
                      dataKey="score"
                      stroke="var(--terracotta)"
                      strokeWidth={2.5}
                      dot={{ fill: 'var(--terracotta)', r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* ── Scan List ── */}
            <div style={{ 
              animation: 'fadeInUp 0.5s ease 0.15s both' 
            }}>
              <h2 style={{ 
                fontFamily: 'var(--font-display)', 
                fontSize: '22px', 
                marginBottom: '14px', 
                color: 'var(--charcoal)' 
              }}>
                All Scans
              </h2>

              {scans.map((scan) => (
                <Link
                  key={scan._id}
                  to={`/scan/${scan._id}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    background: 'var(--white)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '18px 20px',
                    marginBottom: '10px',
                    border: `1px solid ${
                      scan.doctor_alert 
                        ? 'rgba(192,57,43,0.3)' 
                        : 'var(--cream-dark)'
                    }`,
                    textDecoration: 'none',
                    boxShadow: 'var(--shadow-sm)',
                    transition: 'box-shadow var(--transition)',
                  }}
                  onMouseEnter={e => 
                    e.currentTarget.style.boxShadow = 'var(--shadow-md)'
                  }
                  onMouseLeave={e => 
                    e.currentTarget.style.boxShadow = 'var(--shadow-sm)'
                  }
                >
                  <div style={{ flex: 1 }}>
                    {/* Date + doctor alert */}
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '10px', 
                      marginBottom: '4px' 
                    }}>
                      <span style={{ 
                        fontWeight: 600, 
                        color: 'var(--charcoal)', 
                        fontSize: '14px' 
                      }}>
                        {new Date(scan.createdAt).toLocaleDateString('en-IN', { 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric' 
                        })}
                      </span>
                      {scan.doctor_alert && (
                        <span style={{ 
                          fontSize: '12px', 
                          color: 'var(--alert-red)' 
                        }}>
                          🏥 See doctor
                        </span>
                      )}
                    </div>

                    {/* Skin stats */}
                    <div style={{ 
                      fontSize: '12px', 
                      color: 'var(--charcoal-light)' 
                    }}>
                      {scan.skin_type || '—'} · {scan.hydration_level || '—'} · {scan.conditions?.length || 0} condition{scan.conditions?.length !== 1 ? 's' : ''}
                    </div>

                    {/* Key insight preview */}
                    {scan.key_insight && (
                      <div style={{ 
                        fontSize: '12px', 
                        color: 'var(--charcoal-light)', 
                        marginTop: '4px', 
                        fontStyle: 'italic',
                        overflow: 'hidden', 
                        whiteSpace: 'nowrap', 
                        textOverflow: 'ellipsis', 
                        maxWidth: '500px',
                      }}>
                        "{scan.key_insight}"
                      </div>
                    )}
                  </div>

                  <ScoreBadge score={scan.skin_score || 0} />
                  <span style={{ 
                    color: 'var(--sand)', 
                    fontSize: '18px' 
                  }}>
                    ›
                  </span>
                </Link>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}