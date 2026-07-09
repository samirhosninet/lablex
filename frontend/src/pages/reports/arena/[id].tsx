import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../../components/Layout';
import { getArenaComparison, getRun, getRunResults, fetchWithAuth } from '../../../services/api';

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

interface RunExtendedDetails {
  id: string;
  status: string;
  created_at: string;
  runspec_id: string;
  results: any | null;
}

interface CombinedGovEvent {
  id: string;
  action: string;
  timestamp: string;
  actor_id: string;
  source: string; // "arena" or "run-XXX"
}

export default function ArenaReport() {
  const router = useRouter();
  const { id } = router.query;
  const [details, setDetails] = useState<ArenaDetails | null>(null);
  const [runsDetails, setRunsDetails] = useState<Record<string, RunExtendedDetails>>({});
  const [govTimeline, setGovTimeline] = useState<CombinedGovEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [generatedAt] = useState<string>(new Date().toLocaleString());

  useEffect(() => {
    if (!id) return;

    async function loadArenaReport() {
      try {
        setLoading(true);
        // 1. Fetch Arena details
        const data = await getArenaComparison(id as string);
        setDetails(data);

        const runInfos: RunInfo[] = data.comparison_data.runs;
        
        // 2. Fetch individual details for all runs in parallel
        const extendedRuns: Record<string, RunExtendedDetails> = {};
        const eventsList: CombinedGovEvent[] = [];

        // Add Arena Comparison Creation event
        eventsList.push({
          id: `arena-created-${data.id}`,
          action: 'ARENA_COMPARISON_CREATED',
          timestamp: data.created_at,
          actor_id: 'System Tenant Member',
          source: 'arena'
        });

        await Promise.all(
          runInfos.map(async (runInfo) => {
            try {
              const runData = await getRun(runInfo.id);
              let resultsData = null;
              if (runData.status === 'completed') {
                resultsData = await getRunResults(runInfo.id);
              }
              extendedRuns[runInfo.id] = {
                id: runInfo.id,
                status: runData.status,
                created_at: runData.created_at,
                runspec_id: runData.runspec_id,
                results: resultsData
              };

              // Fetch run audit logs for governance summary
              const auditData = await fetchWithAuth(`/api/v1/audit-logs?resource_id=${runInfo.id}&limit=10`);
              if (auditData.items) {
                auditData.items.forEach((item: any) => {
                  eventsList.push({
                    id: item.id,
                    action: item.action,
                    timestamp: item.timestamp,
                    actor_id: item.actor_id,
                    source: `run-${runInfo.id.slice(0, 8)}`
                  });
                });
              }
            } catch (err) {
              console.error(`Failed to load extended details for run ${runInfo.id}`, err);
              extendedRuns[runInfo.id] = {
                id: runInfo.id,
                status: 'error',
                created_at: runInfo.created_at,
                runspec_id: 'error',
                results: null
              };
            }
          })
        );

        setRunsDetails(extendedRuns);

        // Sort events chronologically by timestamp
        eventsList.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
        setGovTimeline(eventsList);

      } catch (err: any) {
        setError('Evidence-bound report data could not be loaded. No external execution was started.');
      } finally {
        setLoading(false);
      }
    }

    loadArenaReport();
  }, [id]);

  if (loading) {
    return (
      <Layout activeTab="reports">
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
      <Layout activeTab="reports">
        <div className="error-container">
          <h3>Evidence-Bound Report Error</h3>
          <p>{error || 'Evidence-bound report data could not be loaded. No external execution was started.'}</p>
          <button onClick={() => router.push(`/comparisons/arena`)} className="btn-back">
            Back to Arena Configuration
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
  const challengeName = runs[0]?.challenge_name || 'Multi-Model Challenge';

  const hasArchivedEvidence = Object.values(runsDetails).some(
    r => r.results?.raw_result?.storage_status === 'expired'
  );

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

  const formatVal = (v: any) => {
    if (v === null || v === undefined) return 'N/A';
    if (typeof v === 'number') return v.toFixed(4);
    return String(v);
  };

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
    <Layout activeTab="reports">
      <div className="print-report-shell">
        <div className="report-actions-bar">
          <button onClick={() => router.push(`/comparisons/arena/${id}`)} className="action-btn-back">
            â† Back to Arena
          </button>
          <button onClick={() => window.print()} className="action-btn-print">
            Print / Save PDF â¬‡
          </button>
        </div>

        <div className="report-page">
          {/* 1. Report Header */}
          <div className="report-header">
            <div className="header-top">
              <span className="report-badge">Evidence-Bound Report</span>
              <div className="status-badges">
                <span className="badge-inconclusive">INCONCLUSIVE OVERALL</span>
                <span className="badge-total-runs">{total_runs} SESSIONS</span>
              </div>
            </div>
            
            <h1 className="report-title">Evidence-Bound Report: {name}</h1>
            <p className="report-subtitle">Challenge Context: {challengeName}</p>
            
            <div className="header-meta-grid">
              <div className="meta-item">
                <span className="meta-label">Comparison ID:</span>
                <span className="meta-val-mono">{id}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Report View Time:</span>
                <span className="meta-val">{generatedAt}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Comparison Created:</span>
                <span className="meta-val">{new Date(created_at).toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* 2. Executive Summary */}
          <div className="report-card">
            <h3 className="card-title-bordered">Executive Summary</h3>
            <p className="summary-text">
              External execution remains outside LabLex. Reports summarize supplied evidence, recorded values, limitations, and governance history. This report provides an evidence-bound side-by-side summary across <strong>{total_runs}</strong> evaluation sessions for the challenge <strong>{challengeName}</strong>.
            </p>
            <p className="summary-text" style={{ fontStyle: 'italic', color: '#ff9500' }}>
              âš ï¸ <strong>Governance Record</strong>: Comparisons show recorded values only. LabLex does not determine {'win'}{'ners'} or {'official rank'}{'ings'}. Highlighting is shown only as recorded deltas relative to the group mean and declared direction metadata.
            </p>

            {hasArchivedEvidence && (
              <div className="report-warning-banner">
                <strong>âš ï¸ Warning:</strong> Evidence archived: sample-level references for one or more selected records are no longer available under the retention policy. Evidence records are preserved according to policy.
              </div>
            )}
          </div>

          {/* 3. Recorded Metrics Comparison */}
          <div className="report-card">
            <h3 className="card-title-bordered">Recorded Metrics Comparison</h3>
            <div className="metrics-comparison-list">
              {Object.entries(metrics_table).map(([metricName, comp]) => (
                <div key={metricName} className="metric-report-row">
                  <div className="metric-row-header-layout">
                    <span className="metric-name-label">{metricName}</span>
                    <div className="metric-meta-badges">
                      <span className={`direction-badge-style ${comp.direction || 'unknown'}`}>
                        {getDirectionLabel(comp.direction)}
                      </span>
                      {comp.group_mean !== null && (
                        <span className="group-mean-badge-style">
                          Recorded Group Mean: {formatVal(comp.group_mean)}
                        </span>
                      )}
                    </div>
                  </div>

                  <table className="comparison-report-table">
                    <thead>
                      <tr>
                        {runs.map((run, idx) => (
                          <th key={run.id} style={{ textAlign: 'center' }}>
                            Session {idx + 1} ({run.model_name})
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        {comp.per_run.map(item => (
                          <td key={item.run_id} style={{ textAlign: 'center', padding: '12px' }}>
                            <div className="report-cell-value">{formatVal(item.value)}</div>
                            <div className="report-cell-delta">
                              {renderDelta(item.delta_from_mean, comp.direction)}
                            </div>
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          </div>

          {/* 4. Evidence Completeness Summary */}
          <div className="report-card">
            <h3 className="card-title-bordered">Evidence Completeness Summary</h3>
            <div style={{ overflowX: 'auto' }}>
              <table className="evidence-summary-table">
                <thead>
                  <tr>
                    <th>Identifier</th>
                    <th>Model Name</th>
                    <th>Evidence State</th>
                    <th>Evidence Statement</th>
                    <th>User-attested notes</th>
                  </tr>
                </thead>
                <tbody>
                  {runs.map((run, idx) => {
                    const ext = runsDetails[run.id];
                    const results = ext?.results;
                    const hasMetadata = !!results?.evidence_metadata;
                    const isArchivedEvidence = results?.raw_result?.storage_status === 'expired';

                    let statusText = 'Evidence missing';
                    let statusClass = 'missing';

                    if (results) {
                      if (isArchivedEvidence) {
                        statusText = 'Evidence archived';
                        statusClass = 'expired';
                      } else if (hasMetadata) {
                        statusText = 'Evidence available';
                        statusClass = 'success';
                      } else {
                        statusText = 'Evidence missing';
                        statusClass = 'pending';
                      }
                    }

                    return (
                      <tr key={run.id}>
                        <td className="mono-cell">Session {idx + 1} ({run.id.slice(0, 8)})</td>
                        <td><strong>{run.model_name}</strong></td>
                        <td>
                          <span className={`status-pill ${statusClass}`}>{statusText}</span>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          {hasMetadata ? 'Evidence available' : 'Evidence missing'}
                        </td>
                        <td className="notes-cell">
                          {results?.evidence_metadata?.notes || (isArchivedEvidence ? 'Evidence notes expired' : 'N/A')}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* 5. Governance Summary */}
          <div className="report-card">
            <h3 className="card-title-bordered">Consolidated Governance Log</h3>
            {govTimeline.length === 0 ? (
              <p style={{ color: '#666', fontSize: '13px', margin: 0 }}>No governance references recorded.</p>
            ) : (
              <div className="gov-timeline">
                {govTimeline.map((item) => (
                  <div key={item.id} className="gov-item">
                    <div className="gov-marker"></div>
                    <div className="gov-content">
                      <div className="gov-header-row">
                        <span className="gov-action">{item.action.replace('_', ' ').toUpperCase()}</span>
                        <span className="gov-time">{new Date(item.timestamp).toLocaleString()}</span>
                      </div>
                      <div className="gov-details-row">
                        <span>Source Reference: <strong className="actor-mono">System event</strong></span>
                        <span style={{ marginLeft: '15px' }}>Source: <strong className="actor-mono">{item.source}</strong></span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <style jsx global>{`
        /* Scoped to report only */
        .metric-report-row {
          background: rgba(11, 12, 16, 0.4);
          border: 1px solid rgba(255, 255, 255, 0.03);
          border-radius: 8px;
          padding: 20px;
          margin-bottom: 20px;
        }
        .metric-row-header-layout {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          padding-bottom: 8px;
        }
        .metric-name-label {
          font-size: 15px;
          font-weight: 700;
          color: #fff;
        }
        .metric-meta-badges {
          display: flex;
          gap: 10px;
          align-items: center;
        }
        .direction-badge-style {
          font-size: 11px;
          padding: 2px 6px;
          border-radius: 4px;
          font-weight: 600;
        }
        .direction-badge-style.higher_is_better {
          background: rgba(52, 199, 89, 0.08);
          color: #30d158;
          border: 1px solid rgba(52, 199, 89, 0.2);
        }
        .direction-badge-style.lower_is_better {
          background: rgba(255, 149, 0, 0.08);
          color: #ff9500;
          border: 1px solid rgba(255, 149, 0, 0.2);
        }
        .direction-badge-style.unknown {
          background: rgba(255, 255, 255, 0.05);
          color: #888;
        }
        .group-mean-badge-style {
          font-size: 11px;
          color: #aaa;
          background: rgba(255,255,255,0.04);
          padding: 2px 6px;
          border-radius: 4px;
        }
        .comparison-report-table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 10px;
        }
        .comparison-report-table th {
          background: rgba(0, 0, 0, 0.2);
          color: #888;
          font-size: 12px;
          padding: 8px;
          border: 1px solid rgba(255,255,255,0.05);
        }
        .comparison-report-table td {
          border: 1px solid rgba(255,255,255,0.05);
        }
        .report-cell-value {
          font-size: 16px;
          font-weight: 700;
          color: #fff;
          margin-bottom: 4px;
        }
        .report-cell-delta {
          min-height: 20px;
        }

        .badge-inconclusive {
          font-size: 10px;
          font-weight: 700;
          background: rgba(255, 149, 0, 0.15);
          color: #ff9500;
          padding: 3px 8px;
          border-radius: 12px;
          letter-spacing: 0.5px;
        }
        .badge-total-runs {
          font-size: 10px;
          font-weight: 700;
          background: rgba(255, 255, 255, 0.08);
          color: #eee;
          padding: 3px 8px;
          border-radius: 12px;
        }

        .evidence-summary-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13px;
          text-align: left;
        }
        .evidence-summary-table th {
          background: rgba(0,0,0,0.2);
          color: #888;
          padding: 10px 12px;
          border-bottom: 1px solid rgba(255,255,255,0.05);
        }
        .evidence-summary-table td {
          padding: 10px 12px;
          border-bottom: 1px solid rgba(255,255,255,0.03);
        }
        .mono-cell {
          font-family: monospace;
          color: #aaa;
        }
        .status-pill {
          font-size: 11px;
          font-weight: 600;
          padding: 2px 6px;
          border-radius: 4px;
        }
        .status-pill.success {
          background: rgba(52, 199, 89, 0.1);
          color: #30d158;
        }
        .status-pill.expired {
          background: rgba(255, 69, 58, 0.1);
          color: #ff453a;
        }
        .status-pill.pending {
          background: rgba(255, 149, 0, 0.1);
          color: #ff9500;
        }
        .status-pill.missing {
          background: rgba(255,255,255,0.05);
          color: #888;
        }
        .notes-cell {
          color: #aaa;
          font-style: italic;
          max-width: 250px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        /* Scoped Media Print Overrides */
        @media print {
          body {
            background: #fff !important;
            color: #000 !important;
          }
          .sidebar, .header-section, .report-actions-bar {
            display: none !important;
          }
          .main-content {
            padding: 0 !important;
            margin: 0 !important;
            width: 100% !important;
          }
          .report-page {
            background: #fff !important;
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            color: #000 !important;
            backdrop-filter: none !important;
          }
          .report-title {
            color: #000 !important;
          }
          .report-card {
            background: #fff !important;
            border: 1px solid #ddd !important;
            color: #000 !important;
            page-break-inside: avoid;
          }
          .card-title-bordered {
            color: #000 !important;
            border-bottom: 1px solid #ddd !important;
          }
          .metric-report-row {
            background: #fff !important;
            border: 1px solid #ddd !important;
            page-break-inside: avoid;
          }
          .metric-name-label {
            color: #000 !important;
          }
          .comparison-report-table th {
            background: #f5f5f5 !important;
            color: #333 !important;
            border: 1px solid #ddd !important;
          }
          .comparison-report-table td {
            border: 1px solid #ddd !important;
            background: #fff !important;
          }
          .report-cell-value {
            color: #000 !important;
          }
          .evidence-summary-table th {
            background: #f5f5f5 !important;
            color: #333 !important;
            border-bottom: 1px solid #ddd !important;
          }
          .evidence-summary-table td {
            border-bottom: 1px solid #eee !important;
          }
          .mono-cell, .notes-cell, .actor-mono {
            color: #333 !important;
          }
          .status-pill.success {
            background: #e8f5e9 !important;
            color: #2e7d32 !important;
          }
          .status-pill.expired {
            background: #ffebee !important;
            color: #c62828 !important;
          }
          .status-pill.pending {
            background: #fff3e0 !important;
            color: #ef6c00 !important;
          }
          .status-pill.missing {
            background: #f5f5f5 !important;
            color: #777 !important;
          }
          .direction-badge-style.higher_is_better {
            background: #e8f5e9 !important;
            color: #2e7d32 !important;
            border: 1px solid #c8e6c9 !important;
          }
          .direction-badge-style.lower_is_better {
            background: #fff3e0 !important;
            color: #ef6c00 !important;
            border: 1px solid #ffe0b2 !important;
          }
          .direction-badge-style.unknown {
            background: #f5f5f5 !important;
            color: #666 !important;
            border: 1px solid #e0e0e0 !important;
          }
          .header-meta-grid {
            background: #f9f9f9 !important;
            border: 1px solid #eee !important;
          }
          .summary-text {
            color: #333 !important;
          }
          .meta-val {
            color: #000 !important;
          }
          .gov-action {
            color: #000 !important;
          }
          .gov-timeline {
            border-left: 1px dashed #ccc !important;
          }
          .gov-marker {
            background: #000 !important;
            box-shadow: none !important;
          }
        }
      `}</style>
    </Layout>
  );
}
