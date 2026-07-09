import Head from 'next/head';

type Stage = {
  id: string;
  kicker: string;
  title: string;
  detail: string;
  supporting: string[];
};

const approvedWireflowSource = 'a_wide_infographic_ui_wireframe_poster_in_a_clea.png';

const stages: Stage[] = [
  {
    id: '01',
    kicker: 'Quest Entry',
    title: 'Discover a Challenge',
    detail: 'Paste or Describe the outside challenge, rule, prompt, task, or competition brief that the user wants to organize.',
    supporting: ['Paste or Describe', 'LabLex Creates Your Quest']
  },
  {
    id: '02',
    kicker: 'Quest Home',
    title: 'Quest Home',
    detail: 'A single guided home base explains the Expedition path before the user moves into detailed mission surfaces.',
    supporting: ['Mission Map', 'Experience inside LabLex.']
  },
  {
    id: '03',
    kicker: 'Outside Attempt',
    title: 'Try Outside LabLex',
    detail: 'External systems perform the attempt while LabLex keeps the user oriented around what evidence to bring back.',
    supporting: ['Capture Evidence', 'LabLex does not run the attempt.']
  },
  {
    id: '04',
    kicker: 'Evidence to Result',
    title: 'Evidence Backpack',
    detail: 'Supplied evidence connects directly into the Recorded Result so every recorded value stays traceable to user-provided context.',
    supporting: ['Recorded Result', 'LabLex records supplied evidence and recorded values only.']
  },
  {
    id: '05',
    kicker: 'Review Output',
    title: 'Compare Attempts',
    detail: 'Recorded Result connects into comparison, then into an evidence-bound report and a safe governance history.',
    supporting: ['Evidence-bound Report', 'Governance Trail']
  },
  {
    id: '06',
    kicker: 'Next Pass',
    title: 'Keep Improving',
    detail: 'The journey loops back when evidence is missing, values need clearer context, or the next external attempt is ready.',
    supporting: ['External execution remains outside LabLex.', 'Progress map']
  }
];


export default function QuestHomePage() {
  return (
    <>
      <Head>
        <title>Quest Home</title>
      </Head>
      <main className="wireflow-page" data-wireflow-source={approvedWireflowSource}>
        <section className="hero-band" aria-label="LabLex Expedition wireflow overview">
          <div className="hero-copy">
            <p className="eyebrow">LabLex</p>
            <h1>Quest Home</h1>
            <p className="identity">External-First AI Evaluation &amp; Reliability Control Plane</p>
            <div className="principle" aria-label="Core principle">
              <span>Experience inside LabLex.</span>
              <span>Execution outside LabLex.</span>
            </div>
          </div>
          <div className="boundary-panel" aria-label="External-first boundaries">
            <strong>External execution remains outside LabLex.</strong>
            <span>LabLex records supplied evidence and recorded values only.</span>
            <span>LabLex does not run the attempt.</span>
          </div>
        </section>

        <section className="poster-frame" aria-label="Approved Expedition wireflow structure">
          <div className="flow-ribbon">
            {stages.map((stage, index) => (
              <article className="flow-stage" key={stage.id}>
                <div className="stage-marker">
                  <span>{stage.id}</span>
                </div>
                <div className="stage-card">
                  <p>{stage.kicker}</p>
                  <h2>{stage.title}</h2>
                  <span className="stage-detail">{stage.detail}</span>
                  <div className="stage-tags">
                    {stage.supporting.map((item) => (
                      <span key={item}>{item}</span>
                    ))}
                  </div>
                </div>
                {index < stages.length - 1 ? <div className="flow-joint" aria-hidden="true">-&gt;</div> : null}
              </article>
            ))}
          </div>
        </section>

        <section className="connection-map" aria-label="Evidence result report governance connections">
          <div className="connection-lane evidence-lane">
            <span>Capture Evidence</span>
            <strong>Evidence Backpack</strong>
          </div>
          <div className="flow-arrow" aria-hidden="true">-&gt;</div>
          <div className="connection-lane result-lane" aria-label="Evidence connects to Recorded Result">
            <span>Evidence connects to</span>
            <strong>Recorded Result</strong>
          </div>
          <div className="flow-arrow" aria-hidden="true">-&gt;</div>
          <div className="connection-lane compare-lane" aria-label="Recorded Result connects to Compare">
            <span>Recorded Result connects to</span>
            <strong>Compare Attempts</strong>
          </div>
          <div className="flow-arrow" aria-hidden="true">-&gt;</div>
          <div className="connection-lane report-lane" aria-label="Compare connects to Report">
            <span>Compare connects to</span>
            <strong>Evidence-bound Report</strong>
          </div>
          <div className="flow-arrow" aria-hidden="true">-&gt;</div>
          <div className="connection-lane governance-lane" aria-label="Report connects to Governance">
            <span>Report connects to</span>
            <strong>Governance Trail</strong>
          </div>
        </section>

        <section className="safe-meaning" aria-label="Safe LabLex meaning">
          {['LabLex guides.', 'LabLex records.', 'LabLex compares recorded values.', 'LabLex produces evidence-bound reports.', 'LabLex preserves governance history.', 'External systems perform execution.'].map((item) => (
            <span key={item}>{item}</span>
          ))}
        </section>

        <section className="reference-note" aria-label="Approved wireflow reference">
          <span>Approved wireflow structure: {approvedWireflowSource}</span>
          <strong>Keep Improving</strong>
        </section>
      </main>

      <style jsx>{`
        :global(body) {
          margin: 0;
          background: #06110f;
        }

        .wireflow-page {
          min-height: 100vh;
          padding: 32px;
          color: #17231f;
          background:
            linear-gradient(120deg, rgba(25, 145, 119, 0.2), transparent 28%),
            linear-gradient(180deg, #eef7ef 0%, #dceee3 48%, #f3efe0 100%);
          font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }

        .hero-band,
        .poster-frame,
        .connection-map,
        .safe-meaning,
        .reference-note {
          max-width: 1480px;
          margin: 0 auto;
        }

        .hero-band {
          display: grid;
          grid-template-columns: minmax(0, 1.25fr) minmax(320px, 0.75fr);
          gap: 18px;
          align-items: stretch;
        }

        .hero-copy,
        .boundary-panel,
        .poster-frame,
        .connection-map,
        .safe-meaning,
        .reference-note {
          border: 2px solid #1f6d5b;
          border-radius: 8px;
          background: rgba(255, 252, 237, 0.84);
          box-shadow: 0 18px 50px rgba(10, 42, 36, 0.16);
        }

        .hero-copy {
          padding: 30px;
          min-height: 236px;
          display: grid;
          align-content: center;
          gap: 12px;
          background:
            linear-gradient(135deg, rgba(26, 138, 116, 0.16), rgba(255, 255, 255, 0.72)),
            rgba(255, 252, 237, 0.92);
        }

        .eyebrow {
          margin: 0;
          color: #1f6d5b;
          font-size: 12px;
          font-weight: 900;
          letter-spacing: 0;
          text-transform: uppercase;
        }

        .flow-stage p {
          margin: 0;
          color: #1f6d5b;
          font-size: 12px;
          font-weight: 900;
          letter-spacing: 0;
        }

        h1 {
          margin: 0;
          color: #0c2c26;
          font-size: clamp(56px, 9vw, 128px);
          line-height: 0.9;
          letter-spacing: 0;
        }

        .identity {
          margin: 0;
          color: #36524a;
          font-size: 20px;
          font-weight: 760;
          letter-spacing: 0;
        }

        .principle {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }

        .principle span,
        .stage-tags span,
        .safe-meaning span {
          border-radius: 8px;
          border: 1px solid rgba(31, 109, 91, 0.26);
          background: #ffffff;
          color: #0f3d35;
          font-size: 13px;
          font-weight: 850;
        }

        .principle span {
          padding: 10px 12px;
        }

        .boundary-panel {
          padding: 24px;
          display: grid;
          align-content: center;
          gap: 14px;
          color: #fff7db;
          background: #173d36;
        }

        .boundary-panel strong {
          color: #fff8cf;
          font-size: 22px;
          line-height: 1.2;
        }

        .boundary-panel span {
          color: #d9fff2;
          font-size: 15px;
          line-height: 1.45;
        }

        .poster-frame {
          margin-top: 18px;
          padding: 26px;
          background:
            linear-gradient(90deg, rgba(48, 155, 127, 0.12) 0 1px, transparent 1px),
            linear-gradient(0deg, rgba(48, 155, 127, 0.1) 0 1px, transparent 1px),
            #fffbed;
          background-size: 32px 32px;
        }

        .flow-ribbon {
          display: grid;
          grid-template-columns: repeat(6, minmax(170px, 1fr));
          gap: 10px;
          align-items: stretch;
        }

        .flow-stage {
          position: relative;
          display: grid;
          grid-template-rows: auto 1fr;
          gap: 10px;
          min-height: 310px;
        }

        .stage-marker {
          width: 54px;
          height: 54px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          color: #fffbed;
          background: #1f6d5b;
          border: 4px solid #f6c85f;
          font-size: 15px;
          font-weight: 950;
          box-shadow: 0 8px 22px rgba(31, 109, 91, 0.24);
        }

        .stage-card {
          padding: 18px;
          display: grid;
          gap: 12px;
          align-content: start;
          border: 2px solid rgba(31, 109, 91, 0.3);
          border-radius: 8px;
          background: rgba(255, 255, 255, 0.88);
        }

        h2 {
          margin: 0;
          color: #122e29;
          font-size: 24px;
          line-height: 1.05;
          letter-spacing: 0;
        }

        .stage-detail {
          color: #405d55;
          font-size: 13px;
          line-height: 1.55;
        }

        .stage-tags {
          display: grid;
          gap: 8px;
        }

        .stage-tags span,
        .safe-meaning span {
          padding: 8px 9px;
        }

        .flow-joint {
          position: absolute;
          top: 24px;
          right: -18px;
          z-index: 2;
          width: 38px;
          height: 28px;
          display: grid;
          place-items: center;
          border-radius: 999px;
          color: #173d36;
          background: #f6c85f;
          font-weight: 950;
          box-shadow: 0 8px 18px rgba(82, 70, 16, 0.18);
        }

        .connection-map {
          margin-top: 18px;
          padding: 18px;
          display: grid;
          grid-template-columns: 1fr auto 1fr auto 1fr auto 1fr auto 1fr;
          gap: 10px;
          align-items: stretch;
          background: #163d36;
        }

        .connection-lane {
          min-height: 126px;
          padding: 14px;
          display: grid;
          align-content: center;
          gap: 8px;
          border-radius: 8px;
          border: 1px solid rgba(255, 248, 207, 0.28);
          background: rgba(255, 255, 255, 0.08);
        }

        .connection-lane span {
          color: #9ee8d4;
          font-size: 12px;
          font-weight: 800;
          text-transform: uppercase;
        }

        .connection-lane strong {
          color: #fffbed;
          font-size: 20px;
          line-height: 1.1;
        }

        .flow-arrow {
          display: grid;
          place-items: center;
          color: #f6c85f;
          font-size: 24px;
          font-weight: 950;
        }

        .safe-meaning {
          margin-top: 18px;
          padding: 16px;
          display: grid;
          grid-template-columns: repeat(6, minmax(140px, 1fr));
          gap: 10px;
        }

        .reference-note {
          margin-top: 18px;
          padding: 16px;
          display: flex;
          justify-content: space-between;
          gap: 16px;
          color: #325249;
          font-size: 13px;
        }

        .reference-note strong {
          color: #1f6d5b;
        }

        @media (max-width: 1180px) {
          .hero-band,
          .flow-ribbon,
          .connection-map,
          .safe-meaning {
            grid-template-columns: 1fr;
          }

          .flow-joint,
          .flow-arrow {
            display: none;
          }

          .flow-stage {
            min-height: auto;
          }
        }

        @media (max-width: 680px) {
          .wireflow-page {
            padding: 16px;
          }

          .hero-copy,
          .boundary-panel,
          .poster-frame {
            padding: 16px;
          }

          h1 {
            font-size: 52px;
          }
        }
      `}</style>
    </>
  );
}
