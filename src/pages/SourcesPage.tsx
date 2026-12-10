import React, { useMemo, useState } from 'react';
import sourcesRaw from '../data/extracted/sources.json';

interface SourceItem {
  number: number;
  title: string;
  authorYear: string;
  studyType: string;
  access: string;
  accessLabel: string;
  finding: string;
  citation: string;
  sections: string[];
  url: string;
}

const data = sourcesRaw as unknown as {
  sources: SourceItem[];
  sectionOptions: string[];
};

const LITERATURE_TOPICS = [
  {
    topic: 'Общие принципы ремоделирования и роль зоны роста',
    note: 'Обзор Wilkins (ист. 19): соотношение 75% переориентации зоны роста к 25% локальной периостальной перестройки.',
  },
  {
    topic: 'Вклад зон роста верхней и нижней конечностей',
    note: 'Локтевая дистальная ≈85%, плечевая проксимальная ≈80%, лучевая дистальная ≈80% (ист. 21); бедренная дистальная ≈70%, большеберцовая проксимальная ≈57% (ист. 23); малоберцовая проксимальная ≈61% (ист. 24).',
  },
  {
    topic: 'Дистальный метафиз лучевой кости и диафизы предплечья',
    note: 'Ориентиры Waters, Chia и клинические наблюдения коррекции тыльной ангуляции у детей с открытым дистальным физисом.',
  },
  {
    topic: 'Классификация детских переломов AO PCCF',
    note: 'Компендиум AO/OTA 2018 и валидация воспроизводимости педиатрических кодов.',
  },
];

export const SourcesPage: React.FC = () => {
  const [tab, setTab] = useState<'sources' | 'lit'>('sources');
  const [query, setQuery] = useState('');
  const [sectionFilter, setSectionFilter] = useState('');
  const [accessFilter, setAccessFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [expandedNum, setExpandedNum] = useState<number | null>(null);

  const studyTypes = useMemo(
    () => Array.from(new Set(data.sources.map((s) => s.studyType).filter(Boolean))),
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase().replaceAll('ё', 'е');
    return data.sources.filter((s) => {
      if (sectionFilter && !s.sections.includes(sectionFilter)) return false;
      if (accessFilter && s.access !== accessFilter) return false;
      if (typeFilter && s.studyType !== typeFilter) return false;
      if (q) {
        const hay = `${s.number} ${s.title} ${s.authorYear} ${s.finding} ${s.citation}`
          .toLowerCase()
          .replaceAll('ё', 'е');
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [query, sectionFilter, accessFilter, typeFilter]);

  const resetFilters = () => {
    setQuery('');
    setSectionFilter('');
    setAccessFilter('');
    setTypeFilter('');
  };

  return (
    <main className="page-shell">
      <p className="kicker">Библиография атласа</p>
      <h1 className="display-title" style={{ fontSize: 'clamp(2rem, 3.6vw, 3rem)', marginBottom: '1.1rem' }}>
        Научные источники
      </h1>

      <div role="tablist" style={{ display: 'flex', gap: '0.55rem', marginBottom: '1.8rem', flexWrap: 'wrap' }}>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'sources'}
          className={`chip ${tab === 'sources' ? 'chip-active' : ''}`}
          onClick={() => setTab('sources')}
        >
          Научные источники <span className="mono">{data.sources.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'lit'}
          className={`chip ${tab === 'lit' ? 'chip-active' : ''}`}
          onClick={() => setTab('lit')}
        >
          Литература по ремоделированию
        </button>
      </div>

      {tab === 'lit' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.1rem' }}>
          {LITERATURE_TOPICS.map((item, idx) => (
            <section key={item.topic} className="card">
              <p className="kicker">Тема 0{idx + 1}</p>
              <h2 className="display-title" style={{ fontSize: '1.12rem', marginBottom: '0.6rem' }}>
                {item.topic}
              </h2>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{item.note}</p>
            </section>
          ))}
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '280px minmax(0, 1fr)',
            gap: '1.6rem',
            alignItems: 'start',
          }}
        >
          {/* Left Filters Panel */}
          <aside className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', position: 'sticky', top: '86px' }}>
            <label className="field-label">
              <span>Поиск по публикациям</span>
              <input
                type="search"
                className="field-input"
                placeholder="Автор, название или номер"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>

            <label className="field-label">
              <span>Раздел атласа</span>
              <select className="field-select" value={sectionFilter} onChange={(e) => setSectionFilter(e.target.value)}>
                <option value="">Все разделы</option>
                {data.sectionOptions.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>

            <label className="field-label">
              <span>Доступ к тексту</span>
              <select className="field-select" value={accessFilter} onChange={(e) => setAccessFilter(e.target.value)}>
                <option value="">Все варианты</option>
                <option value="full">Полный текст</option>
                <option value="abstract">Аннотация / DOI</option>
              </select>
            </label>

            <label className="field-label">
              <span>Тип исследования</span>
              <select className="field-select" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                <option value="">Все типы</option>
                {studyTypes.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </label>

            <button type="button" className="btn" onClick={resetFilters} style={{ marginTop: '0.35rem' }}>
              Сбросить фильтры
            </button>
          </aside>

          {/* Right Publications List */}
          <section>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                paddingBottom: '0.75rem',
                borderBottom: '1px solid var(--border-subtle)',
                fontSize: '0.8rem',
                color: 'var(--text-secondary)',
              }}
            >
              <span>{filtered.length} публикаций о переломах у детей</span>
              <span className="mono" style={{ letterSpacing: '0.1em', fontSize: '0.7rem' }}>
                РАЗДЕЛ АТЛАСА
              </span>
            </div>

            <div>
              {filtered.map((src) => {
                const isOpen = expandedNum === src.number;
                return (
                  <article
                    key={src.number}
                    style={{ borderBottom: '1px solid var(--border-subtle)' }}
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedNum(isOpen ? null : src.number)}
                      aria-expanded={isOpen}
                      style={{
                        width: '100%',
                        display: 'grid',
                        gridTemplateColumns: '48px 1fr auto 24px',
                        alignItems: 'center',
                        gap: '0.9rem',
                        padding: '1rem 0.25rem',
                        background: 'none',
                        border: 'none',
                        textAlign: 'left',
                        cursor: 'pointer',
                      }}
                    >
                      <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--accent-physis)' }}>
                        № {src.number}
                      </span>
                      <div>
                        <div style={{ fontSize: '0.95rem', fontWeight: 500, color: 'var(--bone-ivory)' }}>
                          {src.title}
                        </div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                          {src.authorYear} · {src.studyType}
                        </div>
                      </div>
                      <span className="chip" style={{ fontSize: '0.74rem', pointerEvents: 'none' }}>
                        {src.sections[0] || 'Атлас'}
                      </span>
                      <span style={{ color: 'var(--accent-physis)', textAlign: 'right' }}>
                        {isOpen ? '↓' : '→'}
                      </span>
                    </button>

                    {isOpen && (
                      <div style={{ padding: '0 0 1.1rem 3.5rem', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                        {src.finding && (
                          <p style={{ margin: '0 0 0.5rem', color: 'var(--bone-ivory)' }}>{src.finding}</p>
                        )}
                        {src.citation && <p style={{ margin: '0 0 0.5rem', fontSize: '0.78rem' }}>{src.citation}</p>}
                        {src.url && (
                          <a
                            href={src.url}
                            target="_blank"
                            rel="noreferrer"
                            style={{ color: 'var(--accent-physis)', fontSize: '0.8rem' }}
                          >
                            Открыть публикацию ↗
                          </a>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </main>
  );
};
