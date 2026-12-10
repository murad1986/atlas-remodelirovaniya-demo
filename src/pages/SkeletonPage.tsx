import React, { useEffect, useRef, useState } from 'react';
import {
  BONES,
  BONES_ORDER,
  BoneId,
  FREQUENT_FRACTURES_OVERVIEW,
  REGIONS,
  RegionId,
} from '../data/bonesData';
import { SkeletonArtwork } from '../components/SkeletonArtwork';
import { BoneArtwork } from '../components/BoneArtwork';
import { AppRoute } from '../components/Header';
import './SkeletonPage.css';

interface SkeletonPageProps {
  initialBone: BoneId | null;
  onBoneChange: (bone: BoneId | null) => void;
  onNavigate: (route: AppRoute, param?: string) => void;
}

export const SkeletonPage: React.FC<SkeletonPageProps> = ({
  initialBone,
  onBoneChange,
  onNavigate,
}) => {
  const [selectedBone, setSelectedBone] = useState<BoneId | null>(initialBone);
  const [hoveredBone, setHoveredBone] = useState<BoneId | null>('fibula');
  const [hoveredRegion, setHoveredRegion] = useState<RegionId | null>(null);
  const [transitionPhase, setTransitionPhase] = useState<
    'overview' | 'isolating' | 'isolated' | 'returning'
  >(initialBone ? 'isolated' : 'overview');

  const [autoDrift, setAutoDrift] = useState(false);
  const [activePinId, setActivePinId] = useState<string | null>(null);
  const [hoverPhysis, setHoverPhysis] = useState<'prox' | 'dist' | null>(null);
  const [scrollZone, setScrollZone] = useState<0 | 1 | 2>(0);
  const [zoomReadout, setZoomReadout] = useState<string>('1.0×');
  const overviewZoomTarget = useRef(1);
  const overviewZoomCurrent = useRef(1);

  // Refs for 60fps direct transform updates (no React re-render per frame!)
  const l0Ref = useRef<HTMLDivElement>(null);
  const l1Ref = useRef<HTMLDivElement>(null);
  const l2Ref = useRef<HTMLDivElement>(null);
  const l3Ref = useRef<HTMLDivElement>(null);
  const l4Ref = useRef<HTMLDivElement>(null);
  const l5Ref = useRef<HTMLDivElement>(null);
  const pinsRef = useRef<HTMLDivElement>(null);
  const overviewCenterRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const pointerTarget = useRef({ x: 0, y: 0 });
  const pointerCurrent = useRef({ x: 0, y: 0 });
  const scrollProgressRef = useRef(0);

  // Sync external hash bone changes
  useEffect(() => {
    if (initialBone && initialBone !== selectedBone) {
      setSelectedBone(initialBone);
      setTransitionPhase('isolated');
      setActivePinId(null);
    } else if (!initialBone && selectedBone && transitionPhase === 'isolated') {
      setSelectedBone(null);
      setTransitionPhase('overview');
    }
  }, [initialBone]);

  // Select bone with 1.2s isolation transition (or 300ms under reduced motion)
  const handleSelectBone = (bone: BoneId) => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setHoveredBone(bone);
    setActivePinId(null);
    if (transitionPhase === 'isolated') {
      setSelectedBone(bone);
      onBoneChange(bone);
      return;
    }
    setSelectedBone(bone);
    setTransitionPhase('isolating');
    window.setTimeout(() => {
      setTransitionPhase('isolated');
      onBoneChange(bone);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }, reduced ? 120 : 280);
  };

  // Return to skeleton with smooth reverse animation
  const handleReturnToSkeleton = () => {
    setTransitionPhase('returning');
    setActivePinId(null);
    setAutoDrift(false);
    window.setTimeout(() => {
      setSelectedBone(null);
      setTransitionPhase('overview');
      onBoneChange(null);
    }, 220);
  };

  // Keyboard navigation: ← → cycle bones, Enter opens, Esc returns, Space toggles auto-drift
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }

      if (transitionPhase === 'isolated' && selectedBone) {
        if (e.key === 'Escape') {
          e.preventDefault();
          handleReturnToSkeleton();
        } else if (e.key === ' ') {
          e.preventDefault();
          setAutoDrift((prev) => !prev);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          const idx = BONES_ORDER.indexOf(selectedBone);
          handleSelectBone(BONES_ORDER[(idx + 1) % BONES_ORDER.length]);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          const idx = BONES_ORDER.indexOf(selectedBone);
          handleSelectBone(BONES_ORDER[(idx - 1 + BONES_ORDER.length) % BONES_ORDER.length]);
        }
      } else if (transitionPhase === 'overview') {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          const cur = hoveredBone ? BONES_ORDER.indexOf(hoveredBone) : -1;
          setHoveredBone(BONES_ORDER[(cur + 1) % BONES_ORDER.length]);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          const cur = hoveredBone ? BONES_ORDER.indexOf(hoveredBone) : 0;
          setHoveredBone(BONES_ORDER[(cur - 1 + BONES_ORDER.length) % BONES_ORDER.length]);
        } else if (e.key === 'Enter' && hoveredBone) {
          e.preventDefault();
          handleSelectBone(hoveredBone);
        } else if (e.key === ' ') {
          e.preventDefault();
          setAutoDrift((prev) => !prev);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [transitionPhase, selectedBone, hoveredBone]);

  // 60fps Parallax rAF Loop (cursor lerp 0.08 + figure-8 14s auto-drift + scroll depth + gyroscope)
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2; // -1..1
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      pointerTarget.current = { x: nx, y: ny };
    };

    const onDeviceOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      const nx = Math.max(-1, Math.min(1, e.gamma / 15));
      const ny = Math.max(-1, Math.min(1, (e.beta - 45) / 15));
      pointerTarget.current = { x: nx, y: ny };
    };

    const onScroll = () => {
      if (!trackRef.current) return;
      const rect = trackRef.current.getBoundingClientRect();
      const maxScroll = Math.max(1, rect.height - window.innerHeight);
      const p = Math.max(0, Math.min(1, -rect.top / maxScroll));
      scrollProgressRef.current = p;
      const zone: 0 | 1 | 2 = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
      setScrollZone((prev) => (prev === zone ? prev : zone));
      const z = p < 0.04 ? 1 : 1 + Math.min(1, p * 2.4) * 0.58;
      setZoomReadout(`${z.toFixed(1)}×`);
    };

    const onOverviewWheel = (e: WheelEvent) => {
      if (transitionPhase !== 'overview') return;
      // Allow gentle wheel zoom on the skeleton overview (1.0x .. 1.55x)
      const delta = -e.deltaY * 0.0012;
      const next = Math.max(1, Math.min(1.55, overviewZoomTarget.current + delta));
      if (next !== overviewZoomTarget.current) {
        overviewZoomTarget.current = next;
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('deviceorientation', onDeviceOrientation, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('wheel', onOverviewWheel, { passive: true });

    let rafId = 0;
    const startTime = performance.now();
    let smoothScroll = scrollProgressRef.current;

    const tick = (now: number) => {
      const mobileScale = window.innerWidth < 900 ? 0.5 : 1;
      let tx = pointerTarget.current.x;
      let ty = pointerTarget.current.y;

      // Figure-8 auto-drift: 14s period, 60% max amplitude
      if (autoDrift) {
        const t = ((now - startTime) / 14000) * Math.PI * 2;
        tx = Math.sin(t) * 0.6;
        ty = Math.sin(t * 2) * 0.36;
      }

      // Smooth lerp 0.08 per frame
      pointerCurrent.current.x += (tx - pointerCurrent.current.x) * 0.08;
      pointerCurrent.current.y += (ty - pointerCurrent.current.y) * 0.08;
      smoothScroll += (scrollProgressRef.current - smoothScroll) * 0.1;
      overviewZoomCurrent.current += (overviewZoomTarget.current - overviewZoomCurrent.current) * 0.1;

      const px = pointerCurrent.current.x * mobileScale;
      const py = pointerCurrent.current.y * mobileScale;
      const p = smoothScroll; // 0..1 across 300vh
      const baseScale = selectedBone === 'clavicle' ? 0.62 : 1;
      // Camera zoom: 1.0x at top -> smoothly zooms to 1.58x while panning proximal -> diaphysis -> distal
      const scrollZoom = (p < 0.02 ? 1 : 1 + Math.min(1, p * 2.4) * 0.58 * mobileScale) * baseScale;
      // Vertical travel: at p=0.18 focus proximal (+22vh), at p=0.5 diaphysis (0), at p=1.0 focus distal (-24vh)
      const panFactor = p < 0.02 ? 0 : (0.5 - p) * 46 * mobileScale; // in vh units mapped to px
      const panPx = (panFactor / 100) * window.innerHeight;
      const sp = (p - 0.5) * 180 * mobileScale;

      if (transitionPhase === 'isolated') {
        if (l0Ref.current) {
          l0Ref.current.style.transform = `translate3d(${px * 6}px, ${py * 6 - sp * 0.1}px, 0) scale(${1 + (scrollZoom - 1) * 0.18})`;
        }
        if (l1Ref.current) {
          l1Ref.current.style.transform = `translate3d(${px * 14}px, ${py * 14 - sp * 0.25}px, 0) scale(${1 + (scrollZoom - 1) * 0.35})`;
        }
        if (l2Ref.current) {
          l2Ref.current.style.transform = `translate3d(${px * 18}px, ${py * 18 - sp * 0.4}px, 0) scale(${1 + (scrollZoom - 1) * 0.55})`;
        }
        const boneTransform = `translate3d(${px * 24}px, ${py * 24 + panPx}px, 0) scale(${scrollZoom}) perspective(1100px) rotateY(${px * 3}deg) rotateX(${-py * 1.8}deg)`;
        if (l3Ref.current) l3Ref.current.style.transform = boneTransform;
        if (l4Ref.current) l4Ref.current.style.transform = boneTransform;
        if (pinsRef.current) {
          pinsRef.current.style.transform = `translateX(-50%) translate3d(${px * 24}px, ${py * 24 + panPx}px, 0) scale(${scrollZoom})`;
        }
        if (l5Ref.current) {
          l5Ref.current.style.transform = `translate3d(${px * 40}px, ${py * 40 - sp * 1.2}px, 0) scale(${1 + (scrollZoom - 1) * 0.9})`;
        }
      } else if (overviewCenterRef.current) {
        // Overview parallax <= 12px + smooth wheel zoom (1.0x..1.55x)
        const oz = overviewZoomCurrent.current;
        overviewCenterRef.current.style.transform = `translate3d(${px * 10}px, ${py * 8}px, 0) scale(${oz})`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('deviceorientation', onDeviceOrientation);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('wheel', onOverviewWheel);
    };
  }, [transitionPhase, autoDrift]);

  // =========================================================================
  // RENDER: ISOLATED 6-LAYER PARALLAX SCENE (Screen 3)
  // =========================================================================
  if (transitionPhase === 'isolated' && selectedBone) {
    const bone = BONES[selectedBone];
    const activePin = bone.pins.find((p) => p.id === activePinId) || null;

    // Zoom x1.6 toward clicked pin
    const zoomTransform = activePin
      ? `scale(1.55) translate(${(50 - activePin.x) * 0.9}%, ${(50 - activePin.y) * 0.9}%)`
      : 'scale(1)';

    return (
      <div
        className="parallax-scroll-track"
        ref={trackRef}
        style={{ ['--bone-tint' as string]: bone.tintColor }}
      >
        <section
          className="parallax-stage"
          aria-label={`Параллакс-сцена: ${bone.ruName}`}
        >
          {/* L0: Lightbox millimeter grid + 19th-century engraving circles */}
          <div className="parallax-layer layer-l0" ref={l0Ref} aria-hidden="true">
            <svg className="engraving-rings" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
              <circle cx="800" cy="450" r="190" fill="none" stroke="rgba(237,230,214,0.12)" strokeWidth="1" />
              <circle cx="800" cy="450" r="320" fill="none" stroke="rgba(237,230,214,0.08)" strokeDasharray="3 6" />
              <circle cx="800" cy="450" r="460" fill="none" stroke="rgba(237,230,214,0.06)" strokeWidth="1" />
              <line x1="800" y1="0" x2="800" y2="900" stroke="rgba(237,230,214,0.05)" strokeWidth="1" />
              <line x1="0" y1="450" x2="1600" y2="450" stroke="rgba(237,230,214,0.05)" strokeWidth="1" />
            </svg>
          </div>

          {/* L1: Giant Playfair Display Italic stroke-only Latin name */}
          <div className="parallax-layer layer-l1" ref={l1Ref} aria-hidden="true">
            <span className="latin-backdrop-word">{bone.latin}</span>
          </div>

          {/* L2: Floating bone dust particles & distant trabecular fibers */}
          <div className="parallax-layer layer-l2" ref={l2Ref} aria-hidden="true">
            <svg viewBox="0 0 1600 900" style={{ width: '100%', height: '100%' }}>
              {[
                [260, 190, 2.2, '#EDE6D6'],
                [390, 620, 3, '#F2A541'],
                [540, 260, 1.8, '#EDE6D6'],
                [610, 710, 2.5, '#EDE6D6'],
                [990, 210, 2.2, '#F2A541'],
                [1060, 580, 2.6, '#EDE6D6'],
                [1190, 320, 1.8, '#6FD3E8'],
                [1280, 690, 3.2, '#EDE6D6'],
                [480, 480, 1.5, '#F2A541'],
                [1120, 440, 2, '#EDE6D6'],
              ].map(([cx, cy, r, fill], idx) => (
                <circle key={idx} cx={cx as number} cy={cy as number} r={r as number} fill={fill as string} opacity="0.65" />
              ))}
              <path
                d="M180 340 Q260 310 340 360 M1220 520 Q1310 480 1400 540"
                stroke="rgba(237,230,214,0.18)"
                strokeWidth="1.2"
                fill="none"
              />
            </svg>
          </div>

          {/* L3: Hero Bone (78% height) */}
          <div className="parallax-layer layer-l3" ref={l3Ref}>
            <div className="bone-hero-box" style={{ transform: zoomTransform }}>
              <BoneArtwork boneId={selectedBone} layer="L3" />
            </div>
          </div>

          {/* L4: Amber growth-plate glow (blend: screen, 4s pulse) */}
          <div className="parallax-layer layer-l4" ref={l4Ref} aria-hidden="true">
            <div className="bone-hero-box" style={{ transform: zoomTransform }}>
              <BoneArtwork
                boneId={selectedBone}
                layer="L4"
                highlightPhysis={hoverPhysis}
              />
            </div>
          </div>

          {/* L5: Foreground heavily defocused cancellous bone bokeh on far left/right */}
          <div className="parallax-layer layer-l5" ref={l5Ref} aria-hidden="true">
            <svg viewBox="0 0 1600 900" style={{ width: '100%', height: '100%' }}>
              <g stroke="rgba(237,230,214,0.28)" strokeWidth="14" fill="none">
                <circle cx="95" cy="800" r="56" />
                <circle cx="195" cy="760" r="34" />
                <circle cx="160" cy="860" r="42" />
                <circle cx="910" cy="48" r="38" />
                <circle cx="985" cy="30" r="28" />
                <circle cx="1510" cy="790" r="52" />
              </g>
            </svg>
          </div>

          {/* Interactive Pins locked 1:1 to bone coordinate space */}
          <div className="scene-pins-layer" ref={pinsRef}>
            {bone.pins.map((pin, idx) => {
              const isOpen = activePinId === pin.id;
              return (
                <button
                  key={pin.id}
                  type="button"
                  className={`bone-pin ${pin.side} ${pin.kind === 'diaphysis' ? 'diaphysis' : ''} ${isOpen ? 'active' : ''}`}
                  style={{
                    left: `${pin.x}%`,
                    top: `${pin.y}%`,
                    animationDelay: `${200 + idx * 80}ms`,
                  }}
                  onMouseEnter={() => {
                    if (pin.kind === 'physis-prox') setHoverPhysis('prox');
                    if (pin.kind === 'physis-dist') setHoverPhysis('dist');
                  }}
                  onMouseLeave={() => setHoverPhysis(null)}
                  onClick={() => setActivePinId(isOpen ? null : pin.id)}
                  aria-expanded={isOpen}
                >
                  <span className="bone-pin-dot" aria-hidden="true" />
                  <span className="bone-pin-line" aria-hidden="true" />
                  <span className="bone-pin-label">
                    <span className="bone-pin-latin">{pin.latin}</span>
                    <span className="bone-pin-title">{pin.title}</span>
                    <span className="bone-pin-sub">{pin.subtitle}</span>
                    {isOpen && <p className="bone-pin-desc">{pin.description}</p>}
                  </span>
                </button>
              );
            })}
          </div>

          {/* UI Layer (Breadcrumbs, Left Title, Right 3 Cards, Bottom Navigator) */}
          <div className="scene-ui">
            <div className="scene-topbar">
              <nav className="breadcrumbs" aria-label="Навигационная цепочка">
                <button type="button" onClick={handleReturnToSkeleton}>
                  Скелет
                </button>
                <span>/</span>
                <span>{bone.regionName}</span>
                <span>/</span>
                <span className="current">{bone.ruName}</span>
              </nav>

              <div className="scene-controls">
                {activePin && (
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => setActivePinId(null)}
                    style={{ padding: '0.45rem 0.9rem', fontSize: '0.8rem' }}
                  >
                    Сбросить масштаб
                  </button>
                )}
                <button
                  type="button"
                  className="btn"
                  onClick={handleReturnToSkeleton}
                  style={{ padding: '0.48rem 1rem', fontSize: '0.82rem' }}
                >
                  ← К скелету <span className="kbd">Esc</span>
                </button>
                <button
                  type="button"
                  className={`btn ${autoDrift ? 'btn-primary' : ''}`}
                  onClick={() => setAutoDrift((v) => !v)}
                  style={{ padding: '0.48rem 1rem', fontSize: '0.82rem' }}
                  aria-pressed={autoDrift}
                >
                  {autoDrift ? 'Автодрейф: вкл' : 'Автодрейф · Space'}
                </button>
              </div>
            </div>

            <div className="scene-middle">
              {/* Left Info */}
              <div className="scene-left-info">
                <p className="kicker">{bone.ruSubheader}</p>
                <h1 className="display-title scene-bone-title">{bone.ruName}</h1>
                <p className="scene-hint">
                  Двигайте курсор или прокручивайте экран — 6 слоёв сцены смещаются на разной глубине. Нажмите на метку на кости, чтобы приблизить зону (×1,6).
                </p>
                <div className="scene-scroll-indicator" aria-hidden="true">
                  <span>Зона ({zoomReadout}):</span>
                  <div className="scene-scroll-dots">
                    <span className={`scene-scroll-dot ${scrollZone === 0 ? 'active' : ''}`} />
                    <span className={`scene-scroll-dot ${scrollZone === 1 ? 'active' : ''}`} />
                    <span className={`scene-scroll-dot ${scrollZone === 2 ? 'active' : ''}`} />
                  </div>
                  <span>{scrollZone === 0 ? 'Проксимально' : scrollZone === 1 ? 'Диафиз' : 'Дистально'}</span>
                </div>
              </div>

              <div />

              {/* Right 3 Cards */}
              <aside className="scene-right-cards" aria-label="Клинические данные кости">
                {/* Card 1: Remodeling potential */}
                <div className="card scene-card-stagger">
                  <p className="kicker kicker-muted" style={{ marginBottom: '0.7rem' }}>
                    Потенциал ремоделирования
                  </p>
                  <div className="remodel-scale" role="group" aria-label="Уровень потенциала">
                    <div className={`remodel-step ${bone.remodelingLevel === 'low' ? 'active' : ''}`}>
                      Низкий
                    </div>
                    <div className={`remodel-step ${bone.remodelingLevel === 'medium' ? 'active' : ''}`}>
                      Средний
                    </div>
                    <div className={`remodel-step ${bone.remodelingLevel === 'high' ? 'active' : ''}`}>
                      Высокий
                    </div>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    {bone.remodelingNote}
                  </p>
                </div>

                {/* Card 2: Growth plates (hidden if no table data per TZ rule!) */}
                {bone.growthPlates && (
                  <div className="card scene-card-stagger">
                    <p className="kicker kicker-muted" style={{ marginBottom: '0.65rem' }}>
                      Зоны роста · вклад в длину
                    </p>
                    {bone.growthPlates.proximal && (
                      <div
                        className="physis-row"
                        onMouseEnter={() => setHoverPhysis('prox')}
                        onMouseLeave={() => setHoverPhysis(null)}
                      >
                        <div className="physis-row-head">
                          <span style={{ fontSize: '0.88rem', fontWeight: 500 }}>
                            {bone.growthPlates.proximal.label}
                          </span>
                          <span className="physis-pct">≈{bone.growthPlates.proximal.pct}%</span>
                        </div>
                        <div className="physis-bar-track">
                          <div
                            className="physis-bar-fill"
                            style={{ width: `${bone.growthPlates.proximal.pct}%` }}
                          />
                        </div>
                      </div>
                    )}
                    {bone.growthPlates.distal && (
                      <div
                        className="physis-row"
                        onMouseEnter={() => setHoverPhysis('dist')}
                        onMouseLeave={() => setHoverPhysis(null)}
                      >
                        <div className="physis-row-head">
                          <span style={{ fontSize: '0.88rem', fontWeight: 500 }}>
                            {bone.growthPlates.distal.label}
                          </span>
                          <span className="physis-pct" style={{ color: 'var(--accent-remodel)' }}>
                            ≈{bone.growthPlates.distal.pct}%
                          </span>
                        </div>
                        <div className="physis-bar-track">
                          <div
                            className="physis-bar-fill"
                            style={{
                              width: `${bone.growthPlates.distal.pct}%`,
                              background: 'var(--accent-remodel)',
                            }}
                          />
                        </div>
                      </div>
                    )}
                    <p style={{ margin: '0.5rem 0 0', fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                      {bone.growthPlates.sourceNote}
                    </p>
                  </div>
                )}

                {/* Card 3: Frequent fractures + acceptable angulations */}
                <div className="card scene-card-stagger">
                  <p className="kicker kicker-muted" style={{ marginBottom: '0.6rem' }}>
                    Частые переломы и ориентиры
                  </p>
                  {bone.acceptableAngulations && (
                    <div className="ang-table">
                      {bone.acceptableAngulations.map((row, i) => (
                        <div className="ang-row" key={i}>
                          <span className="mono" style={{ color: 'var(--text-secondary)' }}>
                            {row.age}
                          </span>
                          <span className="mono" style={{ color: 'var(--accent-physis)', fontWeight: 600 }}>
                            {row.angle}
                          </span>
                          <span style={{ color: 'var(--bone-ivory)' }}>{row.plane}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginTop: '0.75rem' }}>
                    {bone.frequentFractures.map((f, idx) => (
                      <button
                        key={idx}
                        type="button"
                        className="chip"
                        onClick={() => {
                          if (f.sectionKey) onNavigate('fracture-detail', f.sectionKey);
                          else if (f.targetRoute) onNavigate(f.targetRoute as AppRoute);
                        }}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('growth')}
                    style={{
                      marginTop: '0.85rem',
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      color: 'var(--accent-physis)',
                      fontSize: '0.82rem',
                      fontWeight: 500,
                      cursor: 'pointer',
                    }}
                  >
                    Открыть клинические таблицы →
                  </button>
                </div>
              </aside>
            </div>

            {/* Bottom Neighbor Bone Ribbon */}
            <div className="scene-bottombar">
              <div className="neighbor-ribbon" role="navigation" aria-label="Соседние кости">
                <button
                  type="button"
                  className="chip"
                  onClick={() => handleSelectBone(bone.neighbors[0])}
                >
                  ← {BONES[bone.neighbors[0]].latin}
                </button>
                <span className="chip chip-active" aria-current="true">
                  {bone.latin}
                </span>
                <button
                  type="button"
                  className="chip"
                  onClick={() => handleSelectBone(bone.neighbors[1])}
                >
                  {BONES[bone.neighbors[1]].latin} →
                </button>
              </div>

              <div className="parallax-badge" title="Активны 6 независимых слоёв параллакса">
                <span className="parallax-bars" aria-hidden="true">
                  <i style={{ height: '5px', opacity: 0.45 }} />
                  <i style={{ height: '7px', opacity: 0.55 }} />
                  <i style={{ height: '10px', opacity: 0.7 }} />
                  <i style={{ height: '12px', opacity: 0.85 }} />
                  <i style={{ height: '15px', opacity: 1 }} />
                </span>
                <span>Параллакс · 6 слоёв</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // =========================================================================
  // RENDER: SKELETON OVERVIEW (Screen 1)
  // =========================================================================
  return (
    <main className="skeleton-overview">
      {/* Left: Title + Keyboard Hints (callout now dynamically tracks each bone on the skeleton) */}
      <div className="overview-left">
        <p className="kicker">Анатомический атлас</p>
        <h1 className="display-title overview-title">
          Переломы
          <br />у детей
        </h1>
        <p className="overview-subtitle">
          Выберите кость — посмотрите, как она растёт и ремоделируется после перелома.
        </p>

        <div style={{ marginTop: 'auto' }} className="overview-kbds">
          <span>
            <span className="kbd">←</span>
            <span className="kbd">→</span> выбор кости
          </span>
          <span>
            <span className="kbd">Enter</span> открыть
          </span>
          <span>
            <span className="kbd">Space</span> автодрейф
          </span>
        </div>
      </div>

      {/* Center: Interactive Pediatric Skeleton */}
      <div className="overview-center" ref={overviewCenterRef}>
        <SkeletonArtwork
          hoveredBone={hoveredBone}
          selectedBone={selectedBone}
          hoveredRegion={hoveredRegion}
          transitionPhase={transitionPhase}
          onHoverBone={setHoveredBone}
          onSelectBone={handleSelectBone}
        />
      </div>

      {/* Right: 8 Regions Grid + 6 Frequent Fractures */}
      <aside className="overview-right" aria-label="Области скелета и частые переломы">
        <div>
          <p className="kicker kicker-muted">Выберите область скелета</p>
          <div className="region-grid">
            {REGIONS.map((reg) => {
              const isAct =
                hoveredRegion === reg.id ||
                (hoveredBone != null && reg.bones.includes(hoveredBone));
              return (
                <button
                  key={reg.id}
                  type="button"
                  className={`region-btn ${isAct ? 'active' : ''}`}
                  onMouseEnter={() => {
                    setHoveredRegion(reg.id);
                    setHoveredBone(reg.defaultBone);
                  }}
                  onMouseLeave={() => setHoveredRegion(null)}
                  onClick={() => handleSelectBone(reg.defaultBone)}
                >
                  <span>{reg.title}</span>
                  {reg.badge && <span className="region-btn-sub">{reg.badge}</span>}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="kicker kicker-muted">Частые переломы</p>
          <ul className="frequent-list">
            {FREQUENT_FRACTURES_OVERVIEW.map((item) => (
              <li className="frequent-item" key={item.num}>
                <button
                  type="button"
                  onMouseEnter={() => {
                    setHoveredBone(item.boneId);
                    setHoveredRegion(item.regionId);
                  }}
                  onMouseLeave={() => setHoveredRegion(null)}
                  onClick={() => onNavigate('fracture-detail', item.sectionKey)}
                >
                  <span className="frequent-num">{item.num}</span>
                  <span>{item.title}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </main>
  );
};
