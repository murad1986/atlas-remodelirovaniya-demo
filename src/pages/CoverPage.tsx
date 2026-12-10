import React from 'react';
import { BoneArtwork } from '../components/BoneArtwork';
import { AppRoute } from '../components/Header';

interface CoverPageProps {
  onNavigate: (route: AppRoute, param?: string) => void;
  onEnterPresentation: () => void;
}

const CHAPTERS: { num: string; title: string; route: AppRoute }[] = [
  { num: '01', title: 'Скелет', route: 'skeleton' },
  { num: '02', title: 'Рост и ремоделирование', route: 'growth' },
  { num: '03', title: 'Переломы', route: 'fractures' },
  { num: '04', title: 'Калькулятор и угломер', route: 'calculator' },
  { num: '05', title: 'Клинические примеры', route: 'cases' },
];

export const CoverPage: React.FC<CoverPageProps> = ({
  onNavigate,
  onEnterPresentation,
}) => {
  return (
    <main
      style={{
        position: 'relative',
        minHeight: 'calc(100vh - 64px)',
        display: 'grid',
        gridTemplateRows: '1fr auto',
        maxWidth: '1420px',
        margin: '0 auto',
        padding: '2.5rem 2.5rem 2rem',
        overflow: 'clip',
      }}
    >
      {/* Background giant Playfair Italic outline word */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          right: '-3vw',
          bottom: '8vh',
          fontFamily: 'var(--font-serif)',
          fontStyle: 'italic',
          fontSize: 'clamp(160px, 20vw, 310px)',
          lineHeight: 0.9,
          color: 'transparent',
          WebkitTextStroke: '1.2px rgba(237, 230, 214, 0.11)',
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      >
        Remodeling
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(320px, 1.15fr) minmax(260px, 0.85fr)',
          alignItems: 'center',
          gap: '2rem',
          position: 'relative',
          zIndex: 2,
        }}
      >
        <div>
          <p className="kicker">Детская травматология и ортопедия</p>
          <h1
            className="display-title"
            style={{ fontSize: 'clamp(2.4rem, 4.6vw, 4.3rem)', marginBottom: '1.35rem' }}
          >
            Атлас
            <br />
            ремоделирования
            <br />
            переломов у детей
          </h1>
          <p
            style={{
              fontSize: '1.08rem',
              color: 'var(--text-secondary)',
              maxWidth: '520px',
              margin: '0 0 2rem',
            }}
          >
            Как растущая кость исправляет деформацию после перелома — по данным 78 научных
            публикаций и 254 клинических примеров со снимками.
          </p>

          {/* Primary CTAs */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', marginBottom: '2.6rem' }}>
            <button
              type="button"
              className="btn btn-primary"
              style={{ padding: '0.82rem 1.65rem', fontSize: '0.96rem' }}
              onClick={() => onNavigate('skeleton')}
            >
              Открыть анатомический атлас →
            </button>
            <button
              type="button"
              className="btn"
              style={{ padding: '0.82rem 1.45rem', fontSize: '0.94rem' }}
              onClick={onEnterPresentation}
            >
              Режим презентации <span className="kbd">F</span>
            </button>
          </div>

          {/* Clean 3-column metrics strip */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(120px, 190px))',
              gap: '1.5rem',
            }}
          >
            <div>
              <div
                className="mono"
                style={{ fontSize: '2.35rem', fontWeight: 500, color: 'var(--bone-ivory)', lineHeight: 1.1 }}
              >
                78
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.3rem' }}>
                научных публикаций
              </div>
            </div>
            <div>
              <div
                className="mono"
                style={{ fontSize: '2.35rem', fontWeight: 500, color: 'var(--bone-ivory)', lineHeight: 1.1 }}
              >
                254
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.3rem' }}>
                клинических примера со снимками
              </div>
            </div>
            <div>
              <div
                className="mono"
                style={{ fontSize: '2.35rem', fontWeight: 500, color: 'var(--accent-physis)', lineHeight: 1.1 }}
              >
                ≈61%
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.3rem' }}>
                роста малоберцовой — проксимальная зона
              </div>
            </div>
          </div>
        </div>

        {/* Right Hero Fibula Lightbox Visual */}
        <div
          style={{
            position: 'relative',
            height: '68vh',
            maxHeight: '640px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
          onClick={() => onNavigate('skeleton', 'fibula')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') onNavigate('skeleton', 'fibula');
          }}
          aria-label="Открыть параллакс-сцену малоберцовой кости"
        >
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: '8%',
              borderRadius: '50%',
              background:
                'radial-gradient(circle, rgba(242,165,65,0.16) 0%, rgba(11,15,20,0) 68%)',
              pointerEvents: 'none',
            }}
          />
          <div style={{ position: 'relative', height: '100%', aspectRatio: '16 / 9', flexShrink: 0 }}>
            <BoneArtwork boneId="fibula" layer="L3" />
            <div style={{ position: 'absolute', inset: 0 }}>
              <BoneArtwork boneId="fibula" layer="L4" />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 5 Chapters Bar */}
      <nav
        aria-label="Главы атласа"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '1rem',
          borderTop: '1px solid var(--border-subtle)',
          paddingTop: '1.15rem',
          marginTop: '1.5rem',
          position: 'relative',
          zIndex: 2,
        }}
      >
        {CHAPTERS.map((ch) => (
          <button
            key={ch.num}
            type="button"
            onClick={() => onNavigate(ch.route)}
            style={{
              display: 'flex',
              alignItems: 'baseline',
              gap: '0.6rem',
              background: 'none',
              border: 'none',
              padding: '0.35rem 0',
              textAlign: 'left',
              cursor: 'pointer',
              color: 'var(--bone-ivory)',
              fontSize: '0.86rem',
            }}
          >
            <span className="mono" style={{ color: 'var(--accent-physis)', fontSize: '0.78rem' }}>
              {ch.num}
            </span>
            <span>{ch.title}</span>
          </button>
        ))}
      </nav>
    </main>
  );
};
