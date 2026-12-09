import { ExternalLink } from 'lucide-react';
import { WEEKLY_SPLIT_SCHEDULE } from '../data/program';
import { EIGHT_WEEK_ROADMAP, SCIENCE_CITATIONS } from '../data/science';

export function ScienceView() {
  return (
    <section>
      <div className="hero-banner">
        <div>
          <div className="hero-kicker">Peer-Reviewed Coaching Evidence</div>
          <h1 className="hero-title">Science & 8-Week Blueprint</h1>
          <p className="hero-desc">
            Why this exact 7-day home program works for your baseline (23 yrs, 178 cm, 75 kg, 4 months off training) using 2–6 kg dumbbells, a weighted backpack, and a pull-up bar.
          </p>
        </div>
      </div>

      <div className="panel panel-pad" style={{ marginBottom: 18 }}>
        <h2 style={{ fontSize: 18, marginBottom: 8 }}>Your 7-Day Weekly Rhythm</h2>
        <p style={{ margin: '0 0 14px', color: 'var(--muted)', fontSize: 14 }}>
          Four months off after having a lean, vascular athletic build does not erase your myonuclei or epigenetic muscle memory. Expect rapid neurological strength return in Weeks 1–2, visible chest/shoulder/arm fullness in Weeks 3–5, and most lost size back in Weeks 6–10.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 8 }}>
          {WEEKLY_SPLIT_SCHEDULE.map((slot) => (
            <div
              key={slot.day}
              style={{
                padding: '10px 12px',
                border: '1px solid var(--border)',
                borderRadius: 8,
                background: 'var(--surface-2)'
              }}
            >
              <div style={{ fontWeight: 700, fontSize: 13 }}>{slot.day}</div>
              <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 2 }}>{slot.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="panel panel-pad" style={{ marginBottom: 18 }}>
        <h2 style={{ fontSize: 18, marginBottom: 10 }}>8-Week Progression Roadmap</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 14, fontSize: 13.5 }}>
          {EIGHT_WEEK_ROADMAP.map((stage) => (
            <div key={stage.phase} style={{ padding: '10px 12px', border: '1px solid var(--border)', borderRadius: 8, background: 'var(--surface-2)' }}>
              <strong>{stage.phase}</strong>
              <p style={{ margin: '4px 0 0', color: 'var(--muted)' }}>{stage.focus}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="panel panel-pad" style={{ marginBottom: 18 }}>
        <h2 style={{ fontSize: 18, marginBottom: 8 }}>How to Overload Limited Home Weights (2–6 kg + Backpack)</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14, fontSize: 13.5 }}>
          <div>
            <strong>1. Single-limb leverage first</strong>
            <p style={{ margin: '4px 0 0', color: 'var(--muted)' }}>
              Bulgarian split squats, single-leg RDLs, and single-leg calf raises double the effective load on each muscle compared to bilateral lifts.
            </p>
          </div>
          <div>
            <strong>2. Backpack progressive loading</strong>
            <p style={{ margin: '4px 0 0', color: 'var(--muted)' }}>
              Pack your 2 kg dumbbells, filled 1.5 L water bottles, or heavy books tightly with a towel cushion to scale push-ups, rows, pull-ups, and split squats from 5 kg up to 20+ kg.
            </p>
          </div>
          <div>
            <strong>3. Deep stretch + slow eccentrics</strong>
            <p style={{ margin: '4px 0 0', color: 'var(--muted)' }}>
              Push-ups on books (deficit), overhead triceps extensions, and 3-second lowering phases make light dumbbells brutally effective near failure (0–2 RIR).
            </p>
          </div>
        </div>
      </div>

      <div className="science-grid">
        {SCIENCE_CITATIONS.map((item) => (
          <article key={item.pillar} className="panel panel-pad" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10 }}>
            <div>
              <h3 style={{ fontSize: 17, marginBottom: 6 }}>{item.pillar}</h3>
              <p style={{ margin: '0 0 8px', fontSize: 13.5, color: 'var(--ink)' }}>{item.claim}</p>
              <p style={{ margin: '0 0 8px', fontSize: 12.5, color: 'var(--muted)' }}>
                <strong>Evidence:</strong> {item.study}
              </p>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--accent)', fontWeight: 600 }}>
                {item.takeaway}
              </p>
            </div>
            <div>
              <a className="form-link" href={item.url} target="_blank" rel="noopener noreferrer">
                <ExternalLink size={13} />
                <span>View PubMed evidence</span>
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
