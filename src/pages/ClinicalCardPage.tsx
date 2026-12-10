import React from 'react';
import pelvisRaw from '../data/extracted/pelvis.json';
import methodologyRaw from '../data/extracted/methodology.json';
import { AppRoute } from '../components/Header';

interface ClinicalCardPageProps {
  mode: 'pelvis' | 'methodology';
  onNavigate: (route: AppRoute) => void;
}

interface CardSection {
  title: string;
  paragraphs: string[];
  items: string[];
}

export const ClinicalCardPage: React.FC<ClinicalCardPageProps> = ({ mode, onNavigate }) => {
  const isPelvis = mode === 'pelvis';
  const sections = (isPelvis ? pelvisRaw : methodologyRaw) as CardSection[];

  return (
    <main className="page-shell">
      <nav className="breadcrumbs" aria-label="Навигационная цепочка">
        <button type="button" onClick={() => onNavigate('skeleton')}>Скелет</button>
        <span>/</span>
        <span className="current">{isPelvis ? 'Таз' : 'Методика и безопасность'}</span>
      </nav>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '190px minmax(0, 1.35fr) minmax(260px, 0.75fr)',
          gap: '1.8rem',
          alignItems: 'start',
        }}
      >
        {/* Left TOC */}
        <aside style={{ position: 'sticky', top: '86px' }}>
          <p className="kicker kicker-muted" style={{ marginBottom: '0.75rem' }}>
            Клиническая карточка
          </p>
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, borderLeft: '1px solid var(--border-subtle)' }}>
            {sections.map((s, idx) => (
              <li key={idx}>
                <a
                  href={`#sec-${idx}`}
                  style={{
                    display: 'block',
                    padding: '0.45rem 0 0.45rem 0.9rem',
                    fontSize: '0.82rem',
                    color: idx === 0 ? 'var(--bone-ivory)' : 'var(--text-secondary)',
                    borderLeft: idx === 0 ? '2px solid var(--accent-physis)' : '2px solid transparent',
                    marginLeft: '-1px',
                  }}
                >
                  {s.title || `Раздел ${idx + 1}`}
                </a>
              </li>
            ))}
          </ul>
        </aside>

        {/* Center Section Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
          <h1 className="display-title" style={{ fontSize: 'clamp(2rem, 3.4vw, 2.9rem)', marginBottom: '0.4rem' }}>
            {isPelvis ? 'Переломы таза' : 'Методика и безопасность'}
          </h1>

          {isPelvis && (
            <div className="card card-accent" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <div className="mono" style={{ fontSize: '1.7rem', color: 'var(--accent-physis)' }}>
                  &gt; 2 см
                </div>
                <p style={{ margin: '0.3rem 0 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Тип III-B по Torode–Zieg: повод рассмотреть фиксацию при смещении более 2 см или линии перелома у лобкового симфиза.
                </p>
              </div>
              <div>
                <div className="mono" style={{ fontSize: '1.7rem', color: 'var(--accent-physis)' }}>
                  &gt; 2 мм
                </div>
                <p style={{ margin: '0.3rem 0 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Вертлужная впадина: смещение по суставной поверхности или нарушение конгруэнтности — повод к оперативному восстановлению.
                </p>
              </div>
            </div>
          )}

          {sections.map((sec, idx) => (
            <section id={`sec-${idx}`} key={idx} className="card">
              <h2 className="display-title" style={{ fontSize: '1.18rem', marginBottom: '0.7rem', display: 'flex', gap: '0.6rem', alignItems: 'baseline' }}>
                <span className="mono" style={{ color: 'var(--accent-physis)', fontSize: '0.88rem' }}>
                  0{idx + 1}
                </span>
                <span>{sec.title}</span>
              </h2>
              {sec.paragraphs.map((p, i) => (
                <p key={i} style={{ margin: '0 0 0.65rem', fontSize: '0.88rem', color: 'var(--bone-ivory)' }}>
                  {p}
                </p>
              ))}
              {sec.items.length > 0 && (
                <ul style={{ margin: '0.5rem 0 0', paddingLeft: '1.15rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                  {sec.items.map((it, j) => (
                    <li key={j} style={{ marginBottom: '0.35rem' }}>
                      {it}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        {/* Right Evaluation Order */}
        <aside className="card" style={{ position: 'sticky', top: '86px' }}>
          <p className="kicker" style={{ color: 'var(--danger-urgent)', marginBottom: '0.9rem' }}>
            Порядок оценки
          </p>
          <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            {(isPelvis
              ? [
                  'Состояние ребёнка, гемодинамика, признаки кровотечения',
                  'Стабильность тазового кольца',
                  'Симметрия половин таза и заднее полукольцо',
                  'Сочетанные повреждения и конгруэнтность впадины',
                ]
              : [
                  'Исключение признаков неотложного осмотра',
                  'Сопоставление возраста и костного возраста с таблицами',
                  'Оценка угла в обеих проекциях (прямой и боковой)',
                  'Сверка с первоисточниками и динамический контроль',
                ]
            ).map((step, i) => (
              <li key={step} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', fontSize: '0.84rem' }}>
                <span
                  className="mono"
                  style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    border: '1px solid rgba(242,165,65,0.55)',
                    color: 'var(--accent-physis)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.74rem',
                    flexShrink: 0,
                  }}
                >
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </main>
  );
};
