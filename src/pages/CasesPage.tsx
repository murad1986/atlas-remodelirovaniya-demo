import React, { useMemo, useState } from 'react';
import casesRaw from '../data/extracted/cases.json';

interface CaseRecord {
  key: string;
  collection: string;
  sites: [string, string][];
  title: string;
  short: string;
  kicker?: string;
  caption?: string;
  panels?: string[];
  age?: string;
  src?: string;
  localImages?: string[];
  remoteImages?: string[];
  imageCaptions?: string[];
  printedPages?: string[];
  url?: string;
  license?: string;
  licenseUrl?: string;
  study?: string;
  year?: string;
}

const data = casesRaw as unknown as {
  bones: Record<string, string>;
  regions: Record<string, string>;
  records: CaseRecord[];
};

function getPrimaryImage(rec: CaseRecord): string | null {
  if (rec.localImages && rec.localImages.length > 0) return `./${rec.localImages[0]}`;
  if (rec.src) return `./${rec.src}`;
  if (rec.remoteImages && rec.remoteImages.length > 0) return rec.remoteImages[0];
  return null;
}

function getAllImages(rec: CaseRecord): { url: string; caption?: string; remote?: boolean }[] {
  if (rec.localImages && rec.localImages.length > 0) {
    return rec.localImages.map((u, i) => ({
      url: `./${u}`,
      caption: rec.imageCaptions?.[i],
    }));
  }
  if (rec.src) {
    return [{ url: `./${rec.src}`, caption: rec.imageCaptions?.[0] }];
  }
  if (rec.remoteImages && rec.remoteImages.length > 0) {
    return rec.remoteImages.map((u, i) => ({
      url: u,
      caption: rec.imageCaptions?.[i] || rec.panels?.[i],
      remote: true,
    }));
  }
  return [];
}

export const CasesPage: React.FC = () => {
  const [boneFilter, setBoneFilter] = useState('');
  const [regionFilter, setRegionFilter] = useState('');
  const [sourceFilter, setSourceFilter] = useState('');
  const [selectedCase, setSelectedCase] = useState<CaseRecord | null>(null);
  const [visibleCount, setVisibleCount] = useState(24);

  const filtered = useMemo(() => {
    const matches = data.records.filter((rec) => {
      if (boneFilter && !rec.sites.some(([b]) => b === boneFilter)) return false;
      if (regionFilter && !rec.sites.some(([, r]) => r === regionFilter)) return false;
      if (sourceFilter && rec.collection !== sourceFilter) return false;
      return true;
    });

    // Show cases with real X-ray images first so the gallery opens with visual evidence
    if (!sourceFilter) {
      return [...matches].sort((a, b) => {
        const aHasImg = getPrimaryImage(a) ? 0 : 1;
        const bHasImg = getPrimaryImage(b) ? 0 : 1;
        return aHasImg - bHasImg;
      });
    }
    return matches;
  }, [boneFilter, regionFilter, sourceFilter]);

  return (
    <main className="page-shell">
      <p className="kicker">Клинические разделы</p>
      <h1 className="display-title" style={{ fontSize: 'clamp(2rem, 3.6vw, 3rem)', marginBottom: '1.25rem' }}>
        Клинические примеры
      </h1>

      {/* Filters + Live Counter */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          gap: '1rem',
          marginBottom: '1.8rem',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', flex: 1 }}>
          <label className="field-label" style={{ minWidth: '200px' }}>
            <span>Кость или область</span>
            <select
              className="field-select"
              value={boneFilter}
              onChange={(e) => {
                setBoneFilter(e.target.value);
                setVisibleCount(24);
              }}
            >
              <option value="">Все области</option>
              {Object.entries(data.bones).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </label>

          <label className="field-label" style={{ minWidth: '200px' }}>
            <span>Отдел</span>
            <select
              className="field-select"
              value={regionFilter}
              onChange={(e) => {
                setRegionFilter(e.target.value);
                setVisibleCount(24);
              }}
            >
              <option value="">Все отделы</option>
              {Object.entries(data.regions).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </label>

          <label className="field-label" style={{ minWidth: '200px' }}>
            <span>Источник</span>
            <select
              className="field-select"
              value={sourceFilter}
              onChange={(e) => {
                setSourceFilter(e.target.value);
                setVisibleCount(24);
              }}
            >
              <option value="">Все источники (254)</option>
              <option value="papers">Публикации со снимками (132)</option>
              <option value="scan">Скан печатного издания (122)</option>
            </select>
          </label>
        </div>

        <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.6rem' }}>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Примеров в подборке</span>
          <span className="mono" style={{ fontSize: '1.85rem', color: 'var(--accent-physis)', fontWeight: 500 }}>
            {filtered.length}
          </span>
        </div>
      </div>

      {/* 4-Column Cards Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '1rem',
        }}
      >
        {filtered.slice(0, visibleCount).map((rec) => {
          const isScan = rec.collection === 'scan';
          const thumb = getPrimaryImage(rec);
          return (
            <button
              key={rec.key}
              type="button"
              className="card"
              onClick={() => setSelectedCase(rec)}
              style={{
                padding: 0,
                overflow: 'hidden',
                textAlign: 'left',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              {thumb ? (
                <div
                  style={{
                    height: '176px',
                    width: '100%',
                    background: '#06080B',
                    borderBottom: '1px solid var(--border-subtle)',
                    overflow: 'hidden',
                  }}
                >
                  <img
                    src={thumb}
                    alt={rec.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                  />
                </div>
              ) : (
                <div
                  style={{
                    minHeight: '132px',
                    width: '100%',
                    padding: '1rem 1.1rem',
                    background: 'linear-gradient(180deg, rgba(111,211,232,0.06), rgba(11,15,20,0.92))',
                    borderBottom: '1px solid var(--border-subtle)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--accent-remodel)' }}>
                      {rec.printedPages?.length ? `ПЕЧАТНОЕ ИЗДАНИЕ · С. ${rec.printedPages.join(', ')}` : 'ОПИСАНИЕ СЛУЧАЯ'}
                    </span>
                    {rec.panels && rec.panels.length > 0 && (
                      <span className="mono" style={{ fontSize: '0.66rem', color: 'var(--text-secondary)' }}>
                        {rec.panels.join(' → ')}
                      </span>
                    )}
                  </div>
                  {rec.caption && (
                    <p
                      style={{
                        margin: 0,
                        fontSize: '0.78rem',
                        color: 'var(--text-secondary)',
                        lineHeight: 1.45,
                        display: '-webkit-box',
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {rec.caption}
                    </p>
                  )}
                </div>
              )}
              <div style={{ padding: '1rem 1.1rem' }}>
                <div
                  className="mono"
                  style={{
                    fontSize: '0.66rem',
                    letterSpacing: '0.1em',
                    color: isScan ? 'var(--accent-remodel)' : 'var(--accent-physis)',
                    marginBottom: '0.35rem',
                    textTransform: 'uppercase',
                  }}
                >
                  {isScan ? 'Скан издания' : 'Публикация'}
                </div>
                <div style={{ fontWeight: 600, fontSize: '0.92rem', marginBottom: '0.35rem', color: 'var(--bone-ivory)' }}>
                  {rec.title}
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>{rec.short}</div>
              </div>
            </button>
          );
        })}
      </div>

      {visibleCount < filtered.length && (
        <div style={{ textAlign: 'center', marginTop: '2rem' }}>
          <button
            type="button"
            className="btn"
            onClick={() => setVisibleCount((c) => c + 24)}
          >
            Показать ещё ({filtered.length - visibleCount} осталось)
          </button>
        </div>
      )}

      {/* Case Detail Modal with Full X-ray Series */}
      {selectedCase && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedCase.title}
          onClick={() => setSelectedCase(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 90,
            background: 'rgba(5, 8, 12, 0.86)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
            overflowY: 'auto',
          }}
        >
          <div
            className="card"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: '860px', width: '100%', maxHeight: '90vh', overflowY: 'auto', padding: '1.75rem' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', marginBottom: '0.75rem' }}>
              <p className="kicker" style={{ margin: 0 }}>
                {selectedCase.kicker || (selectedCase.collection === 'scan' ? 'Скан издания' : 'Публикация')}
              </p>
              <button type="button" className="btn btn-ghost" style={{ padding: '0.3rem 0.7rem', fontSize: '0.78rem' }} onClick={() => setSelectedCase(null)}>
                Закрыть
              </button>
            </div>
            <h2 className="display-title" style={{ fontSize: '1.35rem', marginBottom: '0.5rem' }}>
              {selectedCase.title}
            </h2>
            <p style={{ margin: '0 0 1rem', fontSize: '0.82rem', color: 'var(--accent-physis)' }}>
              {selectedCase.short}
            </p>

            {/* Real X-ray Images */}
            {(() => {
              const imgs = getAllImages(selectedCase);
              if (imgs.length === 0) {
                return (
                  <p style={{ margin: '0 0 1rem', padding: '0.9rem 1rem', borderRadius: '10px', background: 'rgba(11,15,20,0.7)', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    {selectedCase.collection === 'scan' && selectedCase.printedPages
                      ? `Описание по печатному изданию, с. ${selectedCase.printedPages.join(', ')}. Снимки доступны в локальной библиотеке издания.`
                      : 'Рентгенограммы доступны в первоисточнике по ссылке ниже.'}
                  </p>
                );
              }
              return (
                <div style={{ display: 'grid', gap: '0.85rem', marginBottom: '1.1rem' }}>
                  {imgs.map((img, i) => (
                    <figure key={i} style={{ margin: 0, background: '#05070A', borderRadius: '10px', overflow: 'hidden', border: '1px solid var(--border-subtle)' }}>
                      <img
                        src={img.url}
                        alt={img.caption || selectedCase.title}
                        referrerPolicy={img.remote ? 'no-referrer' : undefined}
                        style={{ width: '100%', maxHeight: '480px', objectFit: 'contain', display: 'block' }}
                      />
                      {img.caption && (
                        <figcaption style={{ padding: '0.55rem 0.85rem', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                          {img.caption}
                        </figcaption>
                      )}
                    </figure>
                  ))}
                </div>
              );
            })()}

            {selectedCase.caption && (
              <p style={{ margin: '0 0 1rem', fontSize: '0.9rem', color: 'var(--bone-ivory)' }}>
                {selectedCase.caption}
              </p>
            )}

            {selectedCase.panels && selectedCase.panels.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '1rem' }}>
                {selectedCase.panels.map((p, i) => (
                  <span key={i} className="chip">
                    {i + 1}. {p}
                  </span>
                ))}
              </div>
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', fontSize: '0.82rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.85rem' }}>
              {selectedCase.collection === 'scan' && (
                <a
                  href={`./Скан.pdf${selectedCase.printedPages?.[0] ? `#page=${selectedCase.printedPages[0]}` : ''}`}
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: 'var(--accent-remodel)' }}
                >
                  Открыть скан в PDF (Скан.pdf) ↗
                </a>
              )}
              {selectedCase.url && (
                <a href={selectedCase.url} target="_blank" rel="noreferrer" style={{ color: 'var(--accent-physis)' }}>
                  Открыть публикацию ↗
                </a>
              )}
              {selectedCase.licenseUrl ? (
                <a href={selectedCase.licenseUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--text-secondary)' }}>
                  Лицензия: {selectedCase.license || 'подробнее'} ↗
                </a>
              ) : selectedCase.license ? (
                <span style={{ color: 'var(--text-secondary)' }}>{selectedCase.license}</span>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
