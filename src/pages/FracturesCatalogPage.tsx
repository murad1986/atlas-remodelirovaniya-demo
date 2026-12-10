import React, { useMemo, useState } from 'react';
import { AppRoute } from '../components/Header';

interface FracturesCatalogPageProps {
  onNavigate: (route: AppRoute, param?: string) => void;
}

const CATALOG_GROUPS = [
  {
    title: 'Предплечье',
    subtitle: 'Лучевая и локтевая кости',
    count: '06',
    items: [
      { key: 'radius-distal', title: 'Дистальный метафиз лучевой кости', featured: true },
      { key: 'radius-sh2', title: 'Дистальная зона роста лучевой кости' },
      { key: 'radius-diameta', title: 'Дистальный метадиафиз лучевой кости' },
      { key: 'torus', title: 'Торусный перелом лучевой кости' },
      { key: 'forearm-shaft', title: 'Диафизарные переломы костей предплечья' },
      { key: 'neck', title: 'Шейка лучевой кости' },
    ],
  },
  {
    title: 'Плечо',
    subtitle: 'Плечевая кость',
    count: '05',
    items: [
      { key: 'humerus-prox', title: 'Проксимальный отдел плечевой кости' },
      { key: 'humerus-shaft', title: 'Диафиз плечевой кости' },
      { key: 'humerus-distal', title: 'Чрезмыщелковый перелом плечевой кости' },
      { key: 'lateral', title: 'Латеральный мыщелок плечевой кости' },
      { key: 'medial', title: 'Медиальный надмыщелок плечевой кости' },
    ],
  },
  {
    title: 'Ключица и бедро',
    subtitle: 'Ключица · бедренная кость',
    count: '03',
    items: [
      { key: 'clavicle-shaft', title: 'Средняя треть ключицы' },
      { key: 'femur-shaft', title: 'Диафиз бедренной кости' },
      { key: 'distal-femur', title: 'Дистальная зона роста бедренной кости' },
    ],
  },
  {
    title: 'Голень',
    subtitle: 'Большеберцовая кость',
    count: '08',
    items: [
      { key: 'prox-tibia', title: 'Проксимальная зона роста большеберцовой кости' },
      { key: 'tubercle', title: 'Бугристость большеберцовой кости' },
      { key: 'cozen', title: 'Проксимальный метафиз большеберцовой кости' },
      { key: 'tibia-shaft', title: 'Диафиз большеберцовой кости' },
      { key: 'distal-tibia', title: 'Дистальная зона роста большеберцовой кости' },
      { key: 'tillaux', title: 'Перелом Тилло' },
      { key: 'triplane', title: 'Трёхплоскостной перелом' },
      { key: 'toddler', title: 'Перелом голени у ребёнка раннего возраста' },
    ],
  },
];

export const FracturesCatalogPage: React.FC<FracturesCatalogPageProps> = ({ onNavigate }) => {
  const [query, setQuery] = useState('');

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase().replaceAll('ё', 'е');
    if (!q) return CATALOG_GROUPS;
    return CATALOG_GROUPS.map((g) => ({
      ...g,
      items: g.items.filter(
        (it) =>
          it.title.toLowerCase().replaceAll('ё', 'е').includes(q) ||
          g.title.toLowerCase().includes(q)
      ),
    })).filter((g) => g.items.length > 0);
  }, [query]);

  return (
    <main className="page-shell">
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          gap: '1.5rem',
          marginBottom: '2rem',
        }}
      >
        <div>
          <p className="kicker">Клинические таблицы</p>
          <h1 className="display-title" style={{ fontSize: 'clamp(2.2rem, 3.8vw, 3.2rem)', marginBottom: '0.6rem' }}>
            Переломы
          </h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)', maxWidth: '560px' }}>
            Выберите раздел — допустимые смещения по возрасту, снимки в динамике и ориентиры по росту.
          </p>
        </div>

        <label className="field-label" style={{ minWidth: '280px', maxWidth: '360px', flex: 1 }}>
          <span>Поиск раздела</span>
          <input
            type="search"
            className="field-input"
            placeholder="Например: чрезмыщелковый"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ borderRadius: '999px', paddingLeft: '1.1rem' }}
          />
        </label>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(235px, 1fr))',
          gap: '1.1rem',
          alignItems: 'start',
        }}
      >
        {filteredGroups.map((group) => (
          <section key={group.title} className="card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.2rem' }}>
              <h2 className="display-title" style={{ fontSize: '1.12rem', fontWeight: 700 }}>
                {group.title}
              </h2>
              <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--accent-physis)' }}>
                {group.count}
              </span>
            </div>
            <p style={{ margin: '0 0 1rem', fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
              {group.subtitle}
            </p>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {group.items.map((item) => (
                <li key={item.key} style={{ borderTop: '1px solid var(--border-subtle)' }}>
                  <button
                    type="button"
                    onClick={() => onNavigate('fracture-detail', item.key)}
                    style={{
                      width: '100%',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.6rem',
                      padding: '0.72rem 0',
                      background: 'none',
                      border: 'none',
                      textAlign: 'left',
                      fontSize: '0.86rem',
                      color: item.featured ? 'var(--accent-physis)' : 'var(--bone-ivory)',
                      cursor: 'pointer',
                    }}
                  >
                    <span>{item.title}</span>
                    <span style={{ color: 'var(--text-secondary)', flexShrink: 0 }}>→</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}

        {/* Right column: Pelvis Clinical Card + Reference */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
          <button
            type="button"
            className="card card-accent"
            onClick={() => onNavigate('pelvis')}
            style={{ textAlign: 'left', cursor: 'pointer' }}
          >
            <p className="kicker" style={{ marginBottom: '0.35rem' }}>
              Клиническая карточка
            </p>
            <h2 className="display-title" style={{ fontSize: '1.25rem', marginBottom: '0.45rem' }}>
              Таз
            </h2>
            <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Тазовое кольцо, вертлужная впадина, отрывные переломы апофизов →
            </p>
          </button>

          <section className="card">
            <p className="kicker kicker-muted" style={{ marginBottom: '0.6rem' }}>
              Справка к таблицам
            </p>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {[
                { label: 'Рост и ремоделирование', route: 'growth' as AppRoute },
                { label: 'Классификация AO PCCF', route: 'ao' as AppRoute },
                { label: 'Методика и безопасность', route: 'methodology' as AppRoute },
                { label: 'Источники', route: 'sources' as AppRoute },
              ].map((ref) => (
                <li key={ref.label} style={{ borderTop: '1px solid var(--border-subtle)' }}>
                  <button
                    type="button"
                    onClick={() => onNavigate(ref.route)}
                    style={{
                      width: '100%',
                      padding: '0.68rem 0',
                      background: 'none',
                      border: 'none',
                      textAlign: 'left',
                      color: 'var(--bone-ivory)',
                      fontSize: '0.86rem',
                      cursor: 'pointer',
                    }}
                  >
                    {ref.label}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </main>
  );
};
