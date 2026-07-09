import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../../components/Layout';
import { listCompletedRuns, createArenaComparison } from '../../../services/api';

interface RunItem {
  id: string;
  runspec_id: string;
  status: string;
  created_at: string;
}

export default function ArenaIndex() {
  const router = useRouter();
  const [runs, setRuns] = useState<RunItem[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [comparisonName, setComparisonName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadRuns() {
      try {
        const data = await listCompletedRuns();
        setRuns(data.items || []);
      } catch (err: any) {
        setError(err.message || 'Failed to load completed sessions.');
      } finally {
        setLoading(false);
      }
    }
    loadRuns();
  }, []);

  const handleSelectToggle = (id: string) => {
    setSelectedIds(prev => {
      if (prev.includes(id)) {
        return prev.filter(item => item !== id);
      } else {
        if (prev.length >= 10) {
          alert('You can select a maximum of 10 sessions for comparison.');
          return prev;
        }
        return [...prev, id];
      }
    });
  };

  const handleCompare = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedIds.length < 2) {
      setError('Please select at least 2 completed sessions to compare.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const result = await createArenaComparison(selectedIds, comparisonName.trim() || undefined);
      router.push(`/comparisons/arena/${result.id}`);
    } catch (err: any) {
      setError(err.message || 'Failed to create arena comparison.');
      setSubmitting(false);
    }
  };

  return (
    <Layout activeTab="compare">
      {/* Live Cockpit Page Header */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ color: '#fff', fontSize: '28px', fontWeight: 700, margin: 0 }}>Evidence-Bound Arena Setup</h1>
        <p style={{ color: '#888', fontSize: '14px', margin: '4px 0 0 0' }}>
          Compare multiple completed evaluation sessions to perform an N-way comparison. Execution remains external.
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
        <span style={{ color: '#45f3ff', fontSize: '18px' }}>ℹ</span>
        <span>
          Execution remains external. LabLex records, displays, normalizes, compares, reports, and governs evidence from the session.
        </span>
      </div>

      <div className="arena-setup-container">
        <div className="setup-card">
          <div className="card-header">
            <h3>Configure Arena Comparison</h3>
            <p>Select 2 to 10 completed sessions to perform a direction-aware N-way comparison. LabLex does not create model hierarchy, final outcome truth, or external result authority.</p>
          </div>

          {error && <div className="error-message" style={{ marginBottom: '20px' }}>{error}</div>}

          <form onSubmit={handleCompare}>
            <div className="form-group">
              <label className="form-label">Comparison Name (Optional)</label>
              <input
                type="text"
                placeholder="e.g. LLM Reasoning Challenge June"
                value={comparisonName}
                onChange={e => setComparisonName(e.target.value)}
                className="form-input"
                style={{ width: '100%' }}
              />
            </div>

            <div className="runs-selector-section">
              <div className="selector-header">
                <h4>Select Completed Sessions ({selectedIds.length} selected)</h4>
                {selectedIds.length > 0 && (
                  <button 
                    type="button" 
                    className="btn-clear" 
                    onClick={() => setSelectedIds([])}
                  >
                    Clear Selection
                  </button>
                )}
              </div>

              {loading ? (
                <div className="loading-placeholder">Loading completed sessions...</div>
              ) : runs.length === 0 ? (
                <div className="empty-placeholder">
                  <h5>No Completed Sessions Found</h5>
                  <p>Only completed evaluation sessions can be compared. Please start a session and add evidence first.</p>
                </div>
              ) : (
                <div className="runs-table-wrapper">
                  <table className="runs-table">
                    <thead>
                      <tr>
                        <th style={{ width: '50px', textAlign: 'center' }}>Select</th>
                        <th>Session ID</th>
                        <th>Plan Reference</th>
                        <th>Date Started</th>
                      </tr>
                    </thead>
                    <tbody>
                      {runs.map(run => {
                        const isChecked = selectedIds.includes(run.id);
                        return (
                          <tr 
                            key={run.id} 
                            onClick={() => handleSelectToggle(run.id)}
                            className={isChecked ? 'row-selected' : ''}
                          >
                            <td style={{ textAlign: 'center' }} onClick={e => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => handleSelectToggle(run.id)}
                                style={{ cursor: 'pointer', scale: '1.2' }}
                              />
                            </td>
                            <td>
                              <span className="run-id-text">{run.id}</span>
                            </td>
                            <td className="run-config-text">{run.runspec_id}</td>
                            <td className="run-date-text">{new Date(run.created_at).toLocaleString()}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={selectedIds.length < 2 || submitting}
              className="btn-primary compare-submit-btn"
              style={{
                marginTop: '25px',
                background: selectedIds.length >= 2 ? 'linear-gradient(90deg, #1f2833, #45f3ff)' : 'rgba(255,255,255,0.05)',
                color: selectedIds.length >= 2 ? '#0b0c10' : '#666',
                cursor: selectedIds.length >= 2 ? 'pointer' : 'not-allowed',
                fontWeight: 700,
                opacity: submitting ? 0.7 : 1
              }}
            >
              {submitting ? 'Initializing Arena...' : `Compare ${selectedIds.length} Selected Sessions`}
            </button>
          </form>
        </div>
      </div>

      <style jsx>{`
        .arena-setup-container {
          max-width: 900px;
          margin: 0 auto;
          width: 100%;
        }
        .setup-card {
          background: var(--card-bg);
          border: 1px solid var(--border-color);
          border-radius: 12px;
          padding: 30px;
          backdrop-filter: blur(10px);
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.25);
        }
        .card-header h3 {
          margin: 0 0 8px 0;
          color: #fff;
          font-size: 22px;
        }
        .card-header p {
          margin: 0 0 25px 0;
          color: #888;
          font-size: 14px;
          line-height: 1.5;
        }
        .runs-selector-section {
          margin-top: 25px;
          border-top: 1px solid rgba(255, 255, 255, 0.05);
          padding-top: 20px;
        }
        .selector-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 15px;
        }
        .selector-header h4 {
          margin: 0;
          color: #fff;
          font-size: 16px;
        }
        .btn-clear {
          background: transparent;
          border: 1px solid rgba(255, 255, 255, 0.2);
          color: #c5c6c7;
          border-radius: 6px;
          padding: 4px 10px;
          font-size: 12px;
          cursor: pointer;
          transition: all 0.2s;
        }
        .btn-clear:hover {
          border-color: var(--accent-color);
          color: var(--accent-color);
        }
        .loading-placeholder, .empty-placeholder {
          text-align: center;
          padding: 40px;
          color: #888;
        }
        .empty-placeholder h5 {
          margin: 0 0 10px 0;
          color: #fff;
          font-size: 16px;
        }
        .empty-placeholder p {
          margin: 0;
          font-size: 13px;
        }
        .runs-table-wrapper {
          max-height: 400px;
          overflow-y: auto;
          border: 1px solid rgba(255,255,255,0.05);
          border-radius: 8px;
          background: rgba(11, 12, 16, 0.3);
        }
        .runs-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }
        .runs-table th {
          background: rgba(0, 0, 0, 0.3);
          color: #888;
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
          padding: 12px 16px;
          letter-spacing: 0.5px;
          border-bottom: 1px solid rgba(255,255,255,0.05);
          position: sticky;
          top: 0;
          z-index: 10;
        }
        .runs-table td {
          padding: 14px 16px;
          font-size: 13px;
          border-bottom: 1px solid rgba(255,255,255,0.03);
        }
        .runs-table tr {
          cursor: pointer;
          transition: background 0.2s;
        }
        .runs-table tr:hover {
          background: rgba(255, 255, 255, 0.02);
        }
        .runs-table tr.row-selected {
          background: rgba(69, 243, 255, 0.07);
        }
        .run-id-text {
          font-weight: 600;
          color: #fff;
        }
        .run-config-text {
          color: #888;
          font-family: monospace;
        }
        .run-date-text {
          color: #777;
        }
        .compare-submit-btn {
          width: 100%;
          border-radius: 8px;
          padding: 14px;
          font-size: 15px;
        }
      `}</style>
    </Layout>
  );
}
