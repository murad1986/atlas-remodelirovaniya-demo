import React, { useEffect, useState } from 'react';
import { BoneArtwork } from '../components/BoneArtwork';
import { BoneId } from '../data/bonesData';
import { AppRoute } from '../components/Header';

interface PresentationModeProps {
  onExit: () => void;
  onJumpToRoute: (route: AppRoute, param?: string) => void;
}

interface Slide {
  chapterIndex: number;
  chapterLabel: string;
  kicker: string;
  title: string;
  body: string;
  boneId: BoneId;
  showSkeleton?: boolean;
  backdropText: string;
  targetRoute: AppRoute;
  targetParam?: string;
  notes: string;
  widget?: 'wilkins' | 'growth-bars' | 'stats' | 'thresholds';
}

const CHAPTER_NAMES = [
  '01 Скелет',
  '02 Рост и ремоделирование',
  '03 Переломы',
  '04 Калькулятор и угломер',
  '05 Клинические примеры',
];

const SLIDES: Slide[] = [
  // Chapter 1: Скелет
  {
    chapterIndex: 0,
    chapterLabel: 'ГЛАВА 01 · СКЕЛЕТ',
    kicker: 'КОНЦЕПЦИЯ СВЕТОВОГО СТОЛА',
    title: 'Изоляция кости в один клик',
    body: 'Выбор любой из 8 областей скелета оставляет на экране только выбранную кость, её зоны роста и клинические ориентиры.',
    boneId: 'fibula',
    showSkeleton: true,
    backdropText: 'Skelet',
    targetRoute: 'skeleton',
    notes: 'Нажмите Enter, чтобы открыть интерактивный обзорный экран «Скелет» со всеми 8 областями.',
    widget: 'stats',
  },
  {
    chapterIndex: 0,
    chapterLabel: 'ГЛАВА 01 · СКЕЛЕТ',
    kicker: 'МАЛОБЕРЦОВАЯ КОСТЬ · ИСТОЧНИК 24',
    title: '≈61% длины даёт проксимальная зона',
    body: 'Проксимальный физис малоберцовой кости обеспечивает основную долю продольного роста и выравнивания оси.',
    boneId: 'fibula',
    backdropText: '61%',
    targetRoute: 'skeleton',
    targetParam: 'fibula',
    notes: 'Подчеркнуть на проекторе янтарное свечение проксимальной зоны роста и связь с источником 24.',
  },
  // Chapter 2: Рост и ремоделирование
  {
    chapterIndex: 1,
    chapterLabel: 'ГЛАВА 02 · РОСТ И РЕМОДЕЛИРОВАНИЕ',
    kicker: 'КАК КОСТЬ ИСПРАВЛЯЕТ УГОЛ',
    title: 'Три четверти коррекции даёт зона роста',
    body: 'Пока ребёнок растёт, ось кости меняется за счёт неравномерного роста ростковой пластинки и перестройки кости в месте перелома.',
    boneId: 'fibula',
    backdropText: '75',
    targetRoute: 'growth',
    notes: 'Ключевой слайд доклада: соотношение 75% (переориентация физиса) / 25% (местная перестройка) по обзору Wilkins (ист. 19).',
    widget: 'wilkins',
  },
  {
    chapterIndex: 1,
    chapterLabel: 'ГЛАВА 02 · РОСТ И РЕМОДЕЛИРОВАНИЕ',
    kicker: 'ВКЛАД ЗОН РОСТА В ДЛИНУ КОСТИ',
    title: 'От ≈57% до ≈85% длины — в одном физисе',
    body: 'Локтевая дистальная (≈85%), плечевая проксимальная и лучевая дистальная (≈80%), бедренная дистальная (≈70%).',
    boneId: 'radius',
    backdropText: '80%',
    targetRoute: 'growth',
    notes: 'Показать интерактивную таблицу и калькулятор прогноза прироста длины (Enter откроет раздел).',
    widget: 'growth-bars',
  },
  // Chapter 3: Переломы
  {
    chapterIndex: 2,
    chapterLabel: 'ГЛАВА 03 · ПЕРЕЛОМЫ',
    kicker: 'ДИСТАЛЬНЫЙ МЕТАФИЗ ЛУЧЕВОЙ КОСТИ',
    title: '≈80% роста лучевой — рядом с переломом',
    body: 'Высокая активность дистальной зоны роста объясняет способность к коррекции тыльной ангуляции у детей младше 10 лет.',
    boneId: 'radius',
    backdropText: 'Radius',
    targetRoute: 'fracture-detail',
    targetParam: 'radius-distal',
    notes: 'Нажать Enter для показа интерактивной таблицы углов по возрасту и направлениям смещения.',
  },
  {
    chapterIndex: 2,
    chapterLabel: 'ГЛАВА 03 · ПЕРЕЛОМЫ',
    kicker: 'ПЛЕЧЕВАЯ КОСТЬ · ДВА ПОЛЮСА',
    title: 'Проксимально — до 50°, в локте — почти 0°',
    body: 'Проксимальный физис плеча даёт 80% роста, тогда как дистальный отдел (чрезмыщелковые переломы) практически не ремоделирует варус.',
    boneId: 'humerus',
    backdropText: 'Humerus',
    targetRoute: 'fracture-detail',
    targetParam: 'humerus-prox',
    notes: 'Контраст между проксимальным и дистальным отделами одной кости.',
  },
  {
    chapterIndex: 2,
    chapterLabel: 'ГЛАВА 03 · ПЕРЕЛОМЫ',
    kicker: 'КЛИНИЧЕСКАЯ КАРТОЧКА · ТАЗ',
    title: 'Жёсткие пороги: > 2 см и > 2 мм',
    body: 'При травме таза приоритет — гемодинамика и стабильность кольца. Ступенька вертлужной впадины > 2 мм требует восстановления.',
    boneId: 'pelvis',
    backdropText: 'Pelvis',
    targetRoute: 'pelvis',
    notes: 'Пороги Torode–Zieg III-B (> 2 см) и суставной поверхности вертлужной впадины (> 2 мм).',
    widget: 'thresholds',
  },
  // Chapter 4: Калькулятор и угломер
  {
    chapterIndex: 3,
    chapterLabel: 'ГЛАВА 04 · КАЛЬКУЛЯТОР И УГЛОМЕР',
    kicker: 'ИНСТРУМЕНТЫ НА ПРИЁМЕ',
    title: 'Угол по снимку → сразу в калькулятор',
    body: 'Угломер работает локально в браузере без отправки снимков на сервер: 4 точки на осях отломков мгновенно передают угол в расчёт.',
    boneId: 'tibia',
    backdropText: 'AO',
    targetRoute: 'goniometer',
    notes: 'Нажмите Enter, чтобы вживую поставить 4 точки на рентгенограмме и перенести угол в калькулятор.',
  },
  {
    chapterIndex: 3,
    chapterLabel: 'ГЛАВА 04 · КАЛЬКУЛЯТОР И УГЛОМЕР',
    kicker: 'КЛАССИФИКАЦИЯ AO PCCF',
    title: '189 детских кодов AO по шагам',
    body: 'Интерактивный конструктор собирает код перелома по ячейкам (кость · отдел · эпифиз/метафиз/диафиз · фрагментация).',
    boneId: 'femur',
    backdropText: 'PCCF',
    targetRoute: 'ao',
    notes: 'Enter откроет интерактивный конструктор кода AO PCCF.',
  },
  // Chapter 5: Клинические примеры
  {
    chapterIndex: 4,
    chapterLabel: 'ГЛАВА 05 · КЛИНИЧЕСКИЕ ПРИМЕРЫ',
    kicker: 'ДОКАЗАТЕЛЬНАЯ БАЗА АТЛАСА',
    title: '254 примера и 78 научных публикаций',
    body: 'Каждый клинический ориентир связан с первоисточником и сериями рентгенограмм в динамике. Работает полностью офлайн.',
    boneId: 'clavicle',
    backdropText: '254',
    targetRoute: 'cases',
    notes: 'Финальный слайд: Enter откроет галерею из 254 примеров с фильтрами по костям и источникам.',
    widget: 'stats',
  },
];

export const PresentationMode: React.FC<PresentationModeProps> = ({
  onExit,
  onJumpToRoute,
}) => {
  const [index, setIndex] = useState(0);
  const [autoDrift, setAutoDrift] = useState(true);
  const [showNotes, setShowNotes] = useState(false);
  const [driftOffset, setDriftOffset] = useState({ x: 0, y: 0 });

  const slide = SLIDES[index];

  // Keyboard navigation for presenter remote
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onExit();
      } else if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        setIndex((i) => Math.min(SLIDES.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        setIndex((i) => Math.max(0, i - 1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        onJumpToRoute(slide.targetRoute, slide.targetParam);
      } else if (e.key === ' ') {
        e.preventDefault();
        setAutoDrift((d) => !d);
      } else if (e.key === 'n' || e.key === 'N' || e.key === 'т' || e.key === 'Т') {
        e.preventDefault();
        setShowNotes((s) => !s);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [slide, onExit, onJumpToRoute]);

  // Smooth figure-8 auto-drift
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !autoDrift) {
      setDriftOffset({ x: 0, y: 0 });
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      const t = ((now - t0) / 14000) * Math.PI * 2;
      setDriftOffset({ x: Math.sin(t) * 14, y: Math.sin(t * 2) * 8 });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [autoDrift]);

  const chapterSlides = SLIDES.filter((s) => s.chapterIndex === slide.chapterIndex);
  const posInChapter =
    chapterSlides.findIndex((s) => s === slide) + 1;

  return (
    <div
      role="region"
      aria-label="Режим презентации"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        background: 'var(--bg-night)',
        display: 'grid',
        gridTemplateRows: 'auto 1fr auto',
        padding: '1.6rem 3rem 1.8rem',
        overflow: 'hidden',
      }}
    >
      {/* Top Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="mono" style={{ fontSize: '0.78rem', letterSpacing: '0.14em', color: 'var(--text-secondary)' }}>
          {slide.chapterLabel}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
          <button
            type="button"
            className="btn btn-ghost"
            style={{ padding: '0.32rem 0.7rem', fontSize: '0.76rem' }}
            onClick={() => setShowNotes((v) => !v)}
          >
            <span className="kbd">N</span> заметки
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            style={{ padding: '0.32rem 0.7rem', fontSize: '0.76rem' }}
            onClick={onExit}
          >
            <span className="kbd">Esc</span> выйти
          </button>
        </div>
      </div>

      {/* Slide Content */}
      <div
        key={index}
        style={{
          position: 'relative',
          display: 'grid',
          gridTemplateColumns: 'minmax(360px, 1.25fr) minmax(260px, 0.75fr)',
          alignItems: 'center',
          gap: '2.5rem',
          animation: 'cardStaggerIn 400ms var(--ease-scene) both',
        }}
      >
        {/* Giant backdrop text */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            right: '14%',
            top: '50%',
            transform: `translate3d(${driftOffset.x * 0.5}px, calc(-50% + ${driftOffset.y * 0.5}px), 0)`,
            fontFamily: 'var(--font-serif)',
            fontStyle: 'italic',
            fontSize: 'clamp(160px, 22vw, 320px)',
            color: 'transparent',
            WebkitTextStroke: '1.5px rgba(237,230,214,0.12)',
            pointerEvents: 'none',
            userSelect: 'none',
          }}
        >
          {slide.backdropText}
        </div>

        <div style={{ position: 'relative', zIndex: 2 }}>
          <p className="kicker">{slide.kicker}</p>
          <h1
            className="display-title"
            style={{ fontSize: 'clamp(2.2rem, 4.2vw, 3.8rem)', marginBottom: '1.25rem' }}
          >
            {slide.title}
          </h1>
          <p style={{ fontSize: '1.08rem', color: 'var(--text-secondary)', maxWidth: '640px', margin: '0 0 1.8rem' }}>
            {slide.body}
          </p>

          {/* Slide-specific data visual */}
          {slide.widget === 'wilkins' && (
            <div style={{ maxWidth: '640px' }}>
              <div
                style={{
                  display: 'flex',
                  height: '58px',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '1.25rem',
                  fontWeight: 600,
                }}
              >
                <div
                  style={{
                    width: '75%',
                    background: 'var(--accent-physis)',
                    color: '#0B0F14',
                    display: 'flex',
                    alignItems: 'center',
                    paddingLeft: '1.1rem',
                  }}
                >
                  75%
                </div>
                <div
                  style={{
                    width: '25%',
                    background: 'var(--accent-remodel)',
                    color: '#0B0F14',
                    display: 'flex',
                    alignItems: 'center',
                    paddingLeft: '0.9rem',
                  }}
                >
                  25%
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.6rem', fontSize: '0.88rem' }}>
                <span>Переориентация зоны роста</span>
                <span>Местная перестройка</span>
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.7rem' }}>
                Ориентировочное соотношение для типичной длинной кости по обзору Wilkins (источник 19).
              </p>
            </div>
          )}

          {slide.widget === 'growth-bars' && (
            <div style={{ display: 'grid', gap: '0.6rem', maxWidth: '560px' }}>
              {[
                ['Локтевая · дистальная', 85],
                ['Плечевая · проксимальная', 80],
                ['Лучевая · дистальная', 80],
                ['Бедренная · дистальная', 70],
                ['Малоберцовая · проксимальная', 61],
                ['Большеберцовая · проксимальная', 57],
              ].map(([lbl, pct]) => (
                <div key={lbl as string} style={{ display: 'grid', gridTemplateColumns: '220px 1fr 64px', alignItems: 'center', gap: '0.8rem', fontSize: '0.82rem' }}>
                  <span>{lbl}</span>
                  <div className="physis-bar-track">
                    <div
                      className="physis-bar-fill"
                      style={{
                        width: `${pct}%`,
                        background: pct === 61 ? 'var(--accent-physis)' : 'rgba(237,230,214,0.55)',
                      }}
                    />
                  </div>
                  <span className="mono" style={{ textAlign: 'right', color: pct === 61 ? 'var(--accent-physis)' : 'var(--bone-ivory)' }}>
                    ≈{pct}%
                  </span>
                </div>
              ))}
            </div>
          )}

          {slide.widget === 'thresholds' && (
            <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap' }}>
              <div className="card card-accent" style={{ minWidth: '220px' }}>
                <div className="mono" style={{ fontSize: '1.9rem', color: 'var(--accent-physis)' }}>
                  &gt; 2 см
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  Тазовое кольцо (Torode–Zieg III-B)
                </div>
              </div>
              <div className="card card-accent" style={{ minWidth: '220px' }}>
                <div className="mono" style={{ fontSize: '1.9rem', color: 'var(--accent-physis)' }}>
                  &gt; 2 мм
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  Ступенька вертлужной впадины
                </div>
              </div>
            </div>
          )}

          {slide.widget === 'stats' && (
            <div style={{ display: 'flex', gap: '2.5rem' }}>
              <div>
                <div className="mono" style={{ fontSize: '2.2rem', color: 'var(--accent-physis)' }}>78</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>публикаций</div>
              </div>
              <div>
                <div className="mono" style={{ fontSize: '2.2rem', color: 'var(--bone-ivory)' }}>254</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>примеров</div>
              </div>
              <div>
                <div className="mono" style={{ fontSize: '2.2rem', color: 'var(--accent-remodel)' }}>6 слоёв</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>параллакс 60 fps</div>
              </div>
            </div>
          )}

          {showNotes && (
            <div className="card" style={{ marginTop: '1.4rem', maxWidth: '620px', borderColor: 'rgba(111,211,232,0.4)' }}>
              <p className="kicker" style={{ color: 'var(--accent-remodel)', marginBottom: '0.35rem' }}>
                Заметки докладчика
              </p>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--bone-ivory)' }}>{slide.notes}</p>
            </div>
          )}
        </div>

        {/* Right Parallax Skeleton or Bone (full 76vh height without 16:9 width shrinking) */}
        <div
          style={{
            height: '76vh',
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'visible',
            transform: `translate3d(${driftOffset.x}px, ${driftOffset.y}px, 0)`,
            willChange: 'transform',
          }}
        >
          {slide.showSkeleton ? (
            <img
              src="./layers/skeleton_overview.webp"
              alt="Детский скелет в полный рост"
              style={{
                height: '100%',
                width: 'auto',
                objectFit: 'contain',
                filter: 'drop-shadow(0 0 28px rgba(242,165,65,0.16))',
              }}
            />
          ) : (
            <div style={{ position: 'relative', height: '100%', aspectRatio: '16 / 9', flexShrink: 0 }}>
              <BoneArtwork boneId={slide.boneId} layer="L3" />
              <div style={{ position: 'absolute', inset: 0 }}>
                <BoneArtwork boneId={slide.boneId} layer="L4" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Chapter Progress & Controls */}
      <div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(5, 1fr)',
            gap: '0.75rem',
            marginBottom: '0.85rem',
          }}
        >
          {CHAPTER_NAMES.map((ch, idx) => {
            const isPast = idx < slide.chapterIndex;
            const isCurrent = idx === slide.chapterIndex;
            const firstSlideIdx = SLIDES.findIndex((s) => s.chapterIndex === idx);
            return (
              <button
                key={ch}
                type="button"
                onClick={() => firstSlideIdx >= 0 && setIndex(firstSlideIdx)}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  textAlign: 'left',
                  cursor: 'pointer',
                }}
              >
                <div
                  style={{
                    height: '3px',
                    borderRadius: '2px',
                    background: 'rgba(237,230,214,0.16)',
                    overflow: 'hidden',
                    marginBottom: '0.45rem',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: isPast ? '100%' : isCurrent ? `${(posInChapter / chapterSlides.length) * 100}%` : '0%',
                      background: isCurrent ? 'var(--accent-physis)' : 'var(--bone-ivory)',
                      transition: 'width 260ms ease',
                    }}
                  />
                </div>
                <span
                  style={{
                    fontSize: '0.76rem',
                    color: isCurrent ? 'var(--bone-ivory)' : 'var(--text-secondary)',
                    fontWeight: isCurrent ? 600 : 400,
                  }}
                >
                  {ch}
                </span>
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
          <div style={{ display: 'flex', gap: '1.15rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <button type="button" className="btn btn-ghost" style={{ padding: '0.28rem 0.6rem', fontSize: '0.74rem' }} onClick={() => setIndex((i) => Math.max(0, i - 1))}>
              ←
            </button>
            <button type="button" className="btn btn-ghost" style={{ padding: '0.28rem 0.6rem', fontSize: '0.74rem' }} onClick={() => setIndex((i) => Math.min(SLIDES.length - 1, i + 1))}>
              → слайды
            </button>
            <span>
              <span className="kbd">Space</span> автодрейф ({autoDrift ? 'вкл' : 'выкл'})
            </span>
            <button
              type="button"
              className="btn btn-ghost"
              style={{ padding: '0.28rem 0.7rem', fontSize: '0.74rem', color: 'var(--accent-physis)', borderColor: 'rgba(242,165,65,0.4)' }}
              onClick={() => onJumpToRoute(slide.targetRoute, slide.targetParam)}
            >
              <span className="kbd">Enter</span> открыть в атласе
            </button>
          </div>

          <span className="mono">
            {posInChapter} / {chapterSlides.length} в главе · всего {index + 1}/{SLIDES.length}
          </span>
        </div>
      </div>
    </div>
  );
};
