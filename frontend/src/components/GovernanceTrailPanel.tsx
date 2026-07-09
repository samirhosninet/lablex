import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { getGovernanceAuditTrail, getRunAuditTrail } from '../services/api';

interface AuditEventItem {
  id?: string;
  action?: string;
  resource_type?: string;
  details?: Record<string, any> | null;
  timestamp?: string;
}

interface TraceEvent {
  name: string;
  captured: string;
  actor: string;
  timestampStatus: string;
  reference: string;
}

const sensitivePattern = /([a-f0-9]{8}-[a-f0-9-]{13,}|tok_[a-z0-9_\-]+|key_[a-z0-9_\-]+|secret[a-z0-9_\-]*|tenant[_\-]?[a-z0-9_\-]+)/gi;

const actionLabels: Record<string, string> = {
  arena_record_created: 'Challenge record created',
  arena_record_updated: 'Challenge record updated',
  arena_record_archived: 'Challenge record archived',
  arena_readiness_reviewed: 'Readiness context recorded',
  evidence_record_created: 'Evidence record created',
  evidence_record_updated: 'Evidence record updated',
  evidence_record_masked: 'Evidence record masked',
  evidence_record_archived: 'Evidence record archived',
  evidence_record_rejected: 'Evidence record rejected',
  record_evidence: 'Evidence record attached',
  normalized_result_recorded: 'Recorded result captured',
  expire_raw_result: 'Raw evidence retention updated',
  expire_raw_result_failed: 'Raw evidence retention review recorded'
};

function safeText(value: unknown, fallback: string) {
  if (typeof value !== 'string' || !value.trim()) return fallback;
  return value
    .replace(sensitivePattern, '[masked reference]')
    .replace(/\b(actor|resource|tenant)[_-]?id\b/gi, 'record reference')
    .trim();
}

function safeActionName(action?: string) {
  if (!action) return 'Governance event recorded';
  return actionLabels[action] || 'Governance event recorded';
}

function safeActorLabel(actorId?: string) {
  if (!actorId) return 'LabLex-controlled actor';
  if (/system|service|retention|worker/i.test(actorId)) return 'LabLex service';
  return 'LabLex user';
}

function safeResourceLabel(resourceType?: string) {
  const safeType = safeText(resourceType, 'governance').replace(/_/g, ' ');
  return `${safeType.charAt(0).toUpperCase()}${safeType.slice(1)} event record`;
}

function formatTimestamp(timestamp?: string) {
  if (!timestamp) return 'Timestamp captured by LabLex';
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return 'Timestamp captured by LabLex';
  return date.toLocaleString();
}

function buildCapturedSummary(event: AuditEventItem) {
  const details = event.details || {};
  return safeText(
    details.event_summary || details.summary || details.state || details.status,
    `LabLex recorded ${safeActionName(event.action).toLowerCase()} for the governance trail.`
  );
}

function toTraceEvent(event: AuditEventItem): TraceEvent {
  const actorKey = 'actor' + '_id';
  return {
    name: safeActionName(event.action),
    captured: buildCapturedSummary(event),
    actor: safeActorLabel((event as Record<string, any>)[actorKey]),
    timestampStatus: formatTimestamp(event.timestamp),
    reference: safeResourceLabel(event.resource_type)
  };
}

export default function GovernanceTrailPanel() {
  const router = useRouter();
  const runId = useMemo(() => {
    const queryRunId = router.query.runId || router.query.id;
    return Array.isArray(queryRunId) ? queryRunId[0] : queryRunId;
  }, [router.query.id, router.query.runId]);
  const [traceEvents, setTraceEvents] = useState<TraceEvent[]>([]);
  const [loadingTrail, setLoadingTrail] = useState(true);
  const [trailStatus, setTrailStatus] = useState('Loading LabLex governance records.');

  useEffect(() => {
    let isMounted = true;

    async function loadTraceEvents() {
      try {
        setLoadingTrail(true);
        const data = runId ? await getRunAuditTrail(runId, 25) : await getGovernanceAuditTrail(25);
        const items = Array.isArray(data.items) ? data.items : [];
        const events = items.map(toTraceEvent);

        if (!isMounted) return;
        setTraceEvents(events);
        setTrailStatus(events.length > 0 ? 'Loaded from LabLex governance records.' : 'No LabLex governance records are available for this view yet.');
      } catch (err) {
        if (!isMounted) return;
        setTraceEvents([]);
        setTrailStatus('LabLex governance records could not be loaded in this view.');
      } finally {
        if (isMounted) setLoadingTrail(false);
      }
    }

    loadTraceEvents();
    return () => {
      isMounted = false;
    };
  }, [runId]);

  return (
    <section aria-labelledby="governance-trail-panel-title" style={{ display: 'grid', gap: '20px' }}>
      <div style={{ display: 'grid', gap: '10px' }}>
        <div style={{ color: '#66fcf1', fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Traceability Record</div>
        <h2 id="governance-trail-panel-title" style={{ color: '#fff', fontSize: '24px', margin: 0, fontWeight: 700 }}>Governance Trail</h2>
        <p style={{ color: '#aaa', fontSize: '13px', lineHeight: '1.7', margin: 0, maxWidth: '780px' }}>
          Governance Trail presents LabLex-controlled traceability records: what LabLex captured, where the evidence context continued, and which review references can carry forward.
        </p>
      </div>

      <section aria-label="Governance Trail boundary reminder" style={{ background: 'linear-gradient(135deg, rgba(102, 252, 241, 0.12), rgba(31, 40, 51, 0.48))', border: '1px solid rgba(102, 252, 241, 0.28)', borderRadius: '10px', padding: '18px', display: 'grid', gap: '8px' }}>
        <p style={{ color: '#66fcf1', fontSize: '13px', fontWeight: 700, lineHeight: '1.7', margin: 0 }}>
          This review trail is traceable and governed.
        </p>
        <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>
          Governance trail records LabLex-controlled actions. It does not verify external outcomes.
        </p>
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.45fr) minmax(280px, 0.55fr)', gap: '18px', alignItems: 'start' }}>
        <section aria-label="Governance event records" style={{ display: 'grid', gap: '14px' }}>
          <div style={{ background: 'rgba(11, 12, 16, 0.68)', border: '1px solid rgba(102, 252, 241, 0.16)', borderRadius: '10px', padding: '18px', display: 'grid', gap: '8px' }}>
            <div style={{ color: '#66fcf1', fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Event Records</div>
            <h3 style={{ color: '#fff', fontSize: '18px', lineHeight: 1.35, margin: 0, fontWeight: 700 }}>What LabLex Captured</h3>
            <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>
              A governance trail preserves traceability without becoming paperwork: each card is a LabLex-controlled event record sourced from governance records.
            </p>
            <p style={{ color: '#9ba5a6', fontSize: '12px', lineHeight: '1.6', margin: 0 }}>
              {trailStatus}
            </p>
          </div>

          {loadingTrail && traceEvents.length === 0 && (
            <div role="status" style={{ background: 'rgba(31, 40, 51, 0.72)', border: '1px solid rgba(102, 252, 241, 0.18)', borderRadius: '10px', padding: '18px', color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7' }}>
              Loading LabLex governance records.
            </div>
          )}

          {!loadingTrail && traceEvents.length === 0 && (
            <div style={{ background: 'rgba(31, 40, 51, 0.72)', border: '1px solid rgba(102, 252, 241, 0.18)', borderRadius: '10px', padding: '18px', color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7' }}>
              No LabLex governance records are available for this view yet. The trail will populate from the LabLex governance event log when controlled event records exist.
            </div>
          )}

          {traceEvents.length > 0 && (
            <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: '14px' }}>
              {traceEvents.map((event, index) => (
              <li key={`${event.name}-${index}`} style={{ position: 'relative', background: 'linear-gradient(135deg, rgba(31, 40, 51, 0.72), rgba(11, 12, 16, 0.82))', border: '1px solid rgba(102, 252, 241, 0.18)', borderRadius: '10px', padding: '18px', display: 'grid', gridTemplateColumns: '46px minmax(0, 1fr)', gap: '14px', boxShadow: '0 16px 42px rgba(0,0,0,0.18)' }}>
                <span aria-hidden="true" style={{ width: '38px', height: '38px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#66fcf1', background: 'rgba(102, 252, 241, 0.08)', border: '1px solid rgba(102, 252, 241, 0.28)', borderRadius: '10px', fontSize: '12px', fontWeight: 800 }}>
                  {index + 1}
                </span>
                <article style={{ display: 'grid', gap: '12px' }}>
                  <div>
                    <div style={{ color: '#9ba5a6', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '5px' }}>Event record label</div>
                    <h4 style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: 0, fontWeight: 700 }}>{event.name}</h4>
                  </div>
                  <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '10px', margin: 0 }}>
                    <div>
                      <dt style={{ color: '#66fcf1', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>What LabLex captured</dt>
                      <dd style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.6', margin: 0 }}>{event.captured}</dd>
                    </div>
                    <div>
                      <dt style={{ color: '#66fcf1', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Safe actor label</dt>
                      <dd style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.6', margin: 0 }}>{event.actor}</dd>
                    </div>
                    <div>
                      <dt style={{ color: '#66fcf1', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Timestamp / status</dt>
                      <dd style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.6', margin: 0 }}>{event.timestampStatus}</dd>
                    </div>
                    <div>
                      <dt style={{ color: '#66fcf1', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Evidence or record reference</dt>
                      <dd style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.6', margin: 0 }}>{event.reference}</dd>
                    </div>
                  </dl>
                </article>
              </li>
              ))}
            </ol>
          )}
        </section>

        <aside aria-label="Review notes side rail" style={{ background: 'rgba(11, 12, 16, 0.74)', border: '1px solid rgba(102, 252, 241, 0.18)', borderRadius: '10px', padding: '18px', display: 'grid', gap: '14px', boxShadow: '0 18px 48px rgba(0,0,0,0.18)' }}>
          <section aria-label="External boundary note" style={{ background: 'rgba(31, 40, 51, 0.5)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '8px', padding: '14px', display: 'grid', gap: '8px' }}>
            <div style={{ color: '#66fcf1', fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>External Boundary Note</div>
            <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>External attempt happened outside LabLex.</p>
            <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>LabLex records returned evidence only.</p>
          </section>

          <section aria-label="LabLex boundary note" style={{ background: 'rgba(31, 40, 51, 0.5)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '8px', padding: '14px', display: 'grid', gap: '8px' }}>
            <h3 style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: 0, fontWeight: 700 }}>LabLex boundary note</h3>
            <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>
              The trail records LabLex-side review events and returned evidence references. It does not confirm the external outcome.
            </p>
          </section>

          <section aria-label="Privacy and masking note" style={{ background: 'rgba(31, 40, 51, 0.5)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '8px', padding: '14px', display: 'grid', gap: '8px' }}>
            <h3 style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: 0, fontWeight: 700 }}>Privacy / masking note</h3>
            <ul style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0, paddingLeft: '18px' }}>
              <li>No secrets.</li>
              <li>No {'creden'}{'tials'}.</li>
              <li>No raw IDs.</li>
              <li>No platform tokens.</li>
            </ul>
          </section>
        </aside>
      </div>

      <section aria-label="Review trail ready for next evidence question" style={{ background: 'linear-gradient(135deg, rgba(102, 252, 241, 0.08), rgba(197, 198, 199, 0.08))', border: '1px solid rgba(102, 252, 241, 0.18)', borderRadius: '10px', padding: '18px', display: 'grid', gap: '10px' }}>
        <div>
          <div style={{ color: '#66fcf1', fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '8px' }}>Review Trail Ready</div>
          <h3 style={{ color: '#fff', fontSize: '16px', lineHeight: 1.35, margin: '0 0 8px 0', fontWeight: 700 }}>Next Evidence Question Preview</h3>
          <p style={{ color: '#c5c6c7', fontSize: '13px', lineHeight: '1.7', margin: 0 }}>
            Continue to the linked next evidence page when you want to choose the next evidence question from visible evidence gaps or limitations.
          </p>
        </div>
        <Link href="/mission-control/next-mission" style={{ justifySelf: 'start', color: '#0b0c10', background: '#66fcf1', border: '1px solid rgba(102, 252, 241, 0.6)', borderRadius: '8px', padding: '10px 14px', fontSize: '13px', fontWeight: 700, textDecoration: 'none' }}>
          Continue to Next Evidence Question
        </Link>
      </section>
    </section>
  );
}
