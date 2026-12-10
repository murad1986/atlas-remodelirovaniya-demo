import React, { useMemo, useRef, useState } from 'react';
import { AppRoute } from '../components/Header';

interface GoniometerPageProps {
  onSendAngleToCalculator: (angle: number) => void;
  onNavigate: (route: AppRoute) => void;
}

interface Pt {
  x: number;
  y: number;
}

export const GoniometerPage: React.FC<GoniometerPageProps> = ({
  onSendAngleToCalculator,
}) => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [points, setPoints] = useState<Pt[]>([
    { x: 46, y: 18 },
    { x: 49, y: 52 },
    { x: 47, y: 69 },
    { x: 42, y: 86 },
  ]);
  const stageRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const angleDeg = useMemo(() => {
    if (points.length < 4) return null;
    const [p1, p2, p3, p4] = points;
    const v1 = { x: p2.x - p1.x, y: p2.y - p1.y };
    const v2 = { x: p4.x - p3.x, y: p4.y - p3.y };
    const m1 = Math.hypot(v1.x, v1.y);
    const m2 = Math.hypot(v2.x, v2.y);
    if (m1 === 0 || m2 === 0) return 0;
    const cos = Math.max(-1, Math.min(1, (v1.x * v2.x + v1.y * v2.y) / (m1 * m2)));
    const deg = (Math.acos(cos) * 180) / Math.PI;
    return Math.round(Math.min(deg, 180 - deg) * 10) / 10;
  }, [points]);

  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (points.length >= 4 || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setPoints((prev) => [...prev, { x, y }]);
  };

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setImageUrl(url);
    setPoints([]);
  };

  return (
    <main className="page-shell">
      <p className="kicker">Инструменты</p>
      <h1 className="display-title" style={{ fontSize: 'clamp(2rem, 3.6vw, 3rem)', marginBottom: '0.5rem' }}>
        Измерение угла по снимку
      </h1>
      <p style={{ margin: '0 0 1.6rem', color: 'var(--text-secondary)' }}>
        Отметьте по две точки на продольной оси каждого отломка.
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(320px, 1.5fr) minmax(280px, 0.8fr)',
          gap: '1.35rem',
          alignItems: 'start',
        }}
      >
        {/* Left Interactive Lightbox Canvas */}
        <section
          className="card"
          style={{ padding: 0, overflow: 'hidden', background: '#070A0E' }}
        >
          <div
            ref={stageRef}
            onClick={handleStageClick}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFile(e.dataTransfer.files?.[0]);
            }}
            style={{
              position: 'relative',
              height: '520px',
              cursor: points.length < 4 ? 'crosshair' : 'default',
              userSelect: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {imageUrl ? (
              <img
                src={imageUrl}
                alt="Загруженная рентгенограмма"
                style={{ width: '100%', height: '100%', objectFit: 'contain', pointerEvents: 'none' }}
              />
            ) : (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', pointerEvents: 'none', zIndex: 1 }}>
                Перетащите рентгенограмму сюда · JPEG, PNG или WebP (или кликните для постановки точек)
              </p>
            )}

            {/* SVG Axis & Points Overlay */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
            >
              {points.length >= 2 && (
                <>
                  <line
                    x1={points[0].x}
                    y1={points[0].y}
                    x2={points[1].x}
                    y2={points[1].y}
                    stroke="#F2A541"
                    strokeWidth="0.45"
                  />
                  {/* Extended dashed guide */}
                  <line
                    x1={points[1].x}
                    y1={points[1].y}
                    x2={points[1].x + (points[1].x - points[0].x) * 1.3}
                    y2={points[1].y + (points[1].y - points[0].y) * 1.3}
                    stroke="#F2A541"
                    strokeWidth="0.3"
                    strokeDasharray="1.2 1.2"
                    opacity="0.7"
                  />
                </>
              )}
              {points.length >= 4 && (
                <line
                  x1={points[2].x}
                  y1={points[2].y}
                  x2={points[3].x}
                  y2={points[3].y}
                  stroke="#6FD3E8"
                  strokeWidth="0.45"
                />
              )}
              {points.map((pt, i) => (
                <circle
                  key={i}
                  cx={pt.x}
                  cy={pt.y}
                  r="1.15"
                  fill="#0B0F14"
                  stroke={i < 2 ? '#F2A541' : '#6FD3E8'}
                  strokeWidth="0.45"
                />
              ))}
            </svg>
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.9rem 1.2rem',
              borderTop: '1px solid var(--border-subtle)',
              background: 'rgba(20, 27, 35, 0.75)',
            }}
          >
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                hidden
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
              <button type="button" className="btn btn-primary" onClick={() => fileRef.current?.click()}>
                Открыть снимок
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => setPoints((p) => p.slice(0, -1))}
                disabled={points.length === 0}
              >
                Убрать точку
              </button>
              <button type="button" className="btn" onClick={() => setPoints([])}>
                Начать заново
              </button>
            </div>
            <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
              Снимок обрабатывается локально на вашем устройстве
            </span>
          </div>
        </section>

        {/* Right: Large Angle Display & Steps */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <section className="card card-accent">
            <p className="kicker kicker-muted" style={{ marginBottom: '0.6rem' }}>
              Угловая деформация
            </p>
            <div className="mono" style={{ fontSize: '3.6rem', fontWeight: 500, color: 'var(--accent-physis)', lineHeight: 1.05 }}>
              {angleDeg != null ? `${angleDeg}°` : '—°'}
            </div>
            <p style={{ margin: '0.6rem 0 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              {angleDeg != null
                ? 'Угол между продольными осями проксимального и дистального отломков.'
                : `Поставьте 4 точки (сейчас ${points.length}/4) — значение появится здесь.`}
            </p>
          </section>

          <section className="card">
            <p className="kicker kicker-muted" style={{ marginBottom: '0.8rem' }}>
              Как поставить точки
            </p>
            <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.84rem' }}>
              {[
                ['01', 'Откройте снимок в прямой или боковой проекции.'],
                ['02', 'Поставьте две точки на продольной оси проксимального отломка.'],
                ['03', 'Поставьте две точки на оси дистального отломка.'],
                ['04', 'Угломер покажет угол между осями в этой проекции.'],
              ].map(([n, txt]) => (
                <li key={n} style={{ display: 'flex', gap: '0.75rem', alignItems: 'baseline' }}>
                  <span className="mono" style={{ color: 'var(--accent-physis)', fontSize: '0.76rem' }}>{n}</span>
                  <span>{txt}</span>
                </li>
              ))}
            </ol>
          </section>

          <button
            type="button"
            className="card"
            onClick={() => onSendAngleToCalculator(angleDeg ?? 18)}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              cursor: 'pointer',
              textAlign: 'left',
              borderColor: angleDeg != null ? 'rgba(242,165,65,0.55)' : undefined,
            }}
          >
            <span style={{ fontSize: '0.88rem', fontWeight: 500 }}>
              Перенести угол {angleDeg != null ? `(${angleDeg}°)` : ''} в калькулятор
            </span>
            <span style={{ color: 'var(--accent-physis)' }}>→</span>
          </button>
        </aside>
      </div>
    </main>
  );
};
