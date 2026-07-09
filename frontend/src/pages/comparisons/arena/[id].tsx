import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../../components/Layout';
import { getArenaComparison } from '../../../services/api';

interface RunInfo {
  id: string;
  created_at: string;
  model_name: string;
  challenge_name: string;
}

interface RunValue {
  run_id: string;
  value: any;
  delta_from_mean: number | null;
}

interface MetricComparison {
  direction: string | null;
  target_value: any;
  group_mean: number | null;
  per_run: RunValue[];
}

interface ArenaDetails {
  id: string;
  name: string;
  created_at: string;
  comparison_data: {
    runs: RunInfo[];
    metrics_table: Record<string, MetricComparison>;

    total_runs: number;
    total_metrics: number;
  };
}

export default function ArenaDetail() {
  const router = useRouter();
  const { id } = router.query;
  const [details, setDetails] = useState<ArenaDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    async function loadArena() {
      try {
        const data = await getArenaComparison(id as string);
        setDetails(data);
      } catch (err: any) {
        setError('Evidence-bound report data could not be loaded. No external execution was started.');
      } finally {
        setLoading(false);
      }
    }
    loadArena();
  }, [id]);

  if (loading) {
    return (
      <Layout activeTab="compare">
        <div className="loader-container">
          <div className="loader">Loading recorded comparison data.</div>
        </div>
        <style jsx>{`
          .loader-container {
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 400px;
            color: #888;
          }
        `}</style>
      </Layout>
    );
  }

  if (error || !details) {
    return (
      <Layout activeTab="compare">
        <div className="error-container">
          <h3>Evidence-Bound Comparison Error</h3>
          <p>{error || 'Evidence-bound report data could not be loaded. No external execution was started.'}</p>
          <button onClick={() => router.push('/comparisons/arena')} className="btn-back">
            Back to Configuration
          </button>
        </div>
        <style jsx>{`
          .error-container {
            text-align: center;
            padding: 60px;
          }
          .btn-back {
            background: var(--accent-color);
            color: #0b0c10;
            border: none;
            padding: 10px 20px;
            border-radius: 6px;
            cursor: pointer;
            font-weight: 600;
            margin-top: 15px;
          }
        `}</style>
      </Layout>
    );
  }

  const { name, created_at, comparison_data } = details;
  const { runs, metrics_table, total_runs, total_metrics } = comparison_data;

  // Format direction helper text
  const getDirectionLabel = (direction: string | null) => {
    if (!direction) return 'Direction unknown';
    switch (direction) {
      case 'higher_is_better':
        return 'Higher is better';
      case 'lower_is_better':
        return 'Lower is better';
      case 'target_value':
        return 'Target value contract';
      case 'pass_fail':
        return 'Pass/Fail constraint';
      default:
        return direction;
    }
  };

  // Format numeric values
  const formatVal = (v: any) => {
    if (v === null || v === undefined) return 'N/A';
    if (typeof v === 'number') return v.toFixed(4);
    return String(v);
  };

  // Render delta with appropriate direction-aware styling
  const renderDelta = (delta: number | null, direction: string | null) => {
    if (delta === null || delta === undefined) return null;
    if (delta === 0) return <span className="delta-zero">0.0000</span>;

    const isPositive = delta > 0;
    let className = 'delta-neutral';
    let sign = isPositive ? '+' : '';

    if (direction === 'higher_is_better') {
      className = isPositive ? 'delta-better' : 'delta-worse';
    } else if (direction === 'lower_is_better') {
      className = isPositive ? 'delta-worse' : 'delta-better';
    }

    return (
      <span className={`delta-badge ${className}`}>
        {sign}{delta.toFixed(4)}
      </span>
    );
  };

  return (
    <Layout activeTab="compare">
      {/* Live Cockpit Page Header */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ color: '#fff', fontSize: '28px', fontWeight: 700, margin: 0 }}>Evidence-Bound Arena Comparison</h1>
        <p style={{ color: '#888', fontSize: '14px', margin: '4px 0 0 0' }}>
          Evidence-bound display of recorded values, comparison deltas, evidence completeness, limitations, and passive warnings.
        </p>
      </div>

      {/* External-First Boundary Banner */}
      <div style={{
        background: 'rgba(31, 40, 51, 0.45)',
        border: '1px solid rgba(69, 243, 255, 0.1)',
        borderRadius: '12px',
        padding: '16px 20px',
        marginBottom: '24px',
        fontSize: '13px',
        color: '#aaa',
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
      }}>
        <span style={{ color: '#45f3ff', fontSize: '18px' }}>â„¹</span>
        <span>
          Comparisons show recorded values only. LabLex does not determine {'win'}{'ners'} or {'official rank'}{'ings'}.
        </span>
      </div>

      <div className="arena-detail-container">
        
        {/* Arena Header */}
        <div className="arena-header-card">
          <div className="header-meta">
            <span className="arena-tag">Recorded Metrics Comparison</span>
            <h3 className="arena-title">{name}</h3>
            <p className="arena-timestamp">
              Created: {new Date(created_at).toLocaleString()} â€¢ {total_runs} Sessions Compared â€¢ {total_metrics} Recorded Metrics
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={() => router.push(`/reports/arena/${id}`)} className="btn-new-arena" style={{ borderColor: 'var(--accent-color)', color: 'var(--accent-color)' }}>
              View Evidence-Bound Report
            </button>
            <button onClick={() => router.push('/comparisons/arena')} className="btn-new-arena">
              Back to Arena Setup
            </button>
          </div>
        </div>

        {/* Compared Sessions Cards Grid */}
        <h4 className="section-title">Compared Evaluation Sessions</h4>
        <div className="runs-meta-grid">
          {runs.map((run, idx) => (
            <div key={run.id} className="run-card">
              <div className="run-card-header">
                <span className="run-index-label">Session {idx + 1}</span>
                <span className="run-id-badge">{run.id.slice(0, 8)}...</span>
              </div>
              <div className="run-details">
                <div className="detail-row">
                  <span className="detail-label">Model:</span>
                  <span className="detail-value">{run.model_name}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Challenge:</span>
                  <span className="detail-value">{run.challenge_name}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Session ID:</span>
                  <span className="detail-value-mono">{run.id}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Started:</span>
                  <span className="detail-value">{new Date(run.created_at).toLocaleString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Analytical Metric Comparison */}
        <h4 className="section-title" style={{ marginTop: '35px' }}>Evidence-Bound Metric Delta Comparison</h4>
        <div style={{
          background: 'rgba(255, 149, 0, 0.05)',
          border: '1px solid rgba(255, 149, 0, 0.2)',
          borderRadius: '8px',
          padding: '12px 18px',
          marginBottom: '20px',
          fontSize: '13px',
          color: '#ff9500'
        }}>
          <strong>Limitations & Guided Outcome:</strong> Recorded deltas are evidence-bound display values only. Missing evidence prevents comparison for this field. This field is not comparable with the selected records. Units, direction, or evidence may be incomplete.
        </div>
        <div className="metric-comparison-wrapper">
          {Object.keys(metrics_table).length === 0 ? (
            <div className="empty-metric-comparison">
              No comparable recorded values yet.
            </div>
          ) : (
            <div className="metrics-grid">
              {Object.entries(metrics_table).map(([metricName, comp]) => (
                <div key={metricName} className="metric-row-card">
                  <div className="metric-row-header">
                    <div className="metric-title-group">
                      <span className="metric-name">{metricName}</span>
                      <span className={`direction-tag ${comp.direction || 'unknown'}`}>
                        {getDirectionLabel(comp.direction)}
                      </span>
                    </div>
                    {comp.group_mean !== null && (
                      <span className="group-mean-badge">
                        Recorded Group Mean: {formatVal(comp.group_mean)}
                      </span>
                    )}
                  </div>

                  <div className="metric-columns-grid" style={{ gridTemplateColumns: `repeat(${runs.length}, 1fr)` }}>
                    {comp.per_run.map(item => {
                      const runIndex = runs.findIndex(r => r.id === item.run_id);
                      return (
                        <div key={item.run_id} className="run-metric-cell">
                          <div className="cell-run-header">
                            <span>Session {runIndex + 1}</span>
                            <span className="cell-run-id">{item.run_id.slice(0, 8)}</span>
                          </div>
                          <div className="cell-value">{formatVal(item.value)}</div>
                          <div className="cell-delta">
                            {renderDelta(item.delta_from_mean, comp.direction)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      <style jsx>{`
        .arena-detail-container {
          width: 100%;
        }
        .arena-header-card {
          background: var(--card-bg);
          border: 1px solid var(--border-color);
          border-radius: 12px;
          padding: 24px 30px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          backdrop-filter: blur(10px);
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
          margin-bottom: 30px;
        }
        .arena-tag {
          font-size: 11px;
          font-weight: 700;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 1px;
          display: block;
          margin-bottom: 4px;
        }
        .arena-title {
          margin: 0;
          color: #fff;
          font-size: 24px;
        }
        .arena-timestamp {
          margin: 6px 0 0 0;
          color: #888;
          font-size: 13px;
        }
        .btn-new-arena {
          background: transparent;
          border: 1px solid rgba(255,255,255,0.15);
          color: #fff;
          border-radius: 8px;
          padding: 10px 18px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.25s;
        }
        .btn-new-arena:hover {
          border-color: var(--accent-color);
          color: var(--accent-color);
          background: rgba(69, 243, 255, 0.05);
        }
        .section-title {
          font-size: 16px;
          font-weight: 600;
          color: #fff;
          margin: 0 0 15px 0;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          border-left: 3px solid var(--accent-color);
          padding-left: 10px;
        }
        .runs-meta-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 20px;
        }
        .run-card {
          background: rgba(31, 40, 51, 0.3);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 8px;
          padding: 18px;
          transition: border-color 0.25s;
        }
        .run-card:hover {
          border-color: rgba(69, 243, 255, 0.2);
        }
        .run-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          padding-bottom: 8px;
        }
        .run-index-label {
          font-weight: 700;
          color: #fff;
          font-size: 14px;
        }
        .run-id-badge {
          font-size: 11px;
          background: rgba(255,255,255,0.05);
          color: #aaa;
          padding: 2px 6px;
          border-radius: 4px;
          font-family: monospace;
        }
        .run-details {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .detail-row {
          display: flex;
          justify-content: space-between;
          font-size: 13px;
        }
        .detail-label {
          color: #666;
        }
        .detail-value {
          color: #eee;
          font-weight: 500;
          text-align: right;
        }
        .detail-value-mono {
          color: #aaa;
          font-family: monospace;
          font-size: 11px;
          word-break: break-all;
          text-align: right;
          max-width: 180px;
        }
        .metric-comparison-wrapper {
          width: 100%;
        }
        .empty-metric-comparison {
          text-align: center;
          padding: 50px;
          color: #888;
          border: 1px dashed rgba(255,255,255,0.05);
          border-radius: 8px;
        }
        .metrics-grid {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .metric-row-card {
          background: rgba(31, 40, 51, 0.25);
          border: 1px solid rgba(69, 243, 255, 0.08);
          border-radius: 10px;
          padding: 20px;
        }
        .metric-row-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 15px;
          border-bottom: 1px solid rgba(255,255,255,0.04);
          padding-bottom: 10px;
        }
        .metric-title-group {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .metric-name {
          font-size: 15px;
          font-weight: 700;
          color: #fff;
          letter-spacing: 0.2px;
        }
        .direction-tag {
          font-size: 11px;
          padding: 3px 8px;
          border-radius: 4px;
          font-weight: 600;
        }
        .direction-tag.higher_is_better {
          background: rgba(52,199,89,0.08);
          color: #34c759;
          border: 1px solid rgba(52,199,89,0.2);
        }
        .direction-tag.lower_is_better {
          background: rgba(255,149,0,0.08);
          color: #ff9500;
          border: 1px solid rgba(255,149,0,0.2);
        }
        .direction-tag.unknown {
          background: rgba(255,255,255,0.05);
          color: #888;
        }
        .group-mean-badge {
          font-size: 12px;
          color: #aaa;
          background: rgba(255, 255, 255, 0.04);
          padding: 4px 10px;
          border-radius: 6px;
        }
        .metric-columns-grid {
          display: grid;
          gap: 15px;
        }
        .run-metric-cell {
          background: rgba(11, 12, 16, 0.4);
          border: 1px solid rgba(255, 255, 255, 0.03);
          border-radius: 6px;
          padding: 12px 15px;
          text-align: center;
        }
        .cell-run-header {
          display: flex;
          justify-content: space-between;
          font-size: 11px;
          color: #666;
          margin-bottom: 8px;
        }
        .cell-run-id {
          font-family: monospace;
        }
        .cell-value {
          font-size: 18px;
          font-weight: 700;
          color: #fff;
          margin-bottom: 6px;
        }
        .cell-delta {
          min-height: 20px;
          display: flex;
          justify-content: center;
          align-items: center;
        }
        .delta-badge {
          font-size: 11px;
          font-weight: 700;
          padding: 2px 6px;
          border-radius: 4px;
        }
        .delta-better {
          background: rgba(52, 199, 89, 0.15);
          color: #30d158;
        }
        .delta-worse {
          background: rgba(255, 69, 58, 0.15);
          color: #ff453a;
        }
        .delta-neutral {
          background: rgba(255, 255, 255, 0.05);
          color: #aaa;
        }
        .delta-zero {
          color: #555;
          font-size: 11px;
        }
      `}</style>
    </Layout>
  );
}
