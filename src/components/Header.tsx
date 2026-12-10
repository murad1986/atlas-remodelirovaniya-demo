import React from 'react';

export type AppRoute =
  | 'cover'
  | 'skeleton'
  | 'fractures'
  | 'fracture-detail'
  | 'growth'
  | 'pelvis'
  | 'methodology'
  | 'calculator'
  | 'goniometer'
  | 'ao'
  | 'cases'
  | 'sources';

interface HeaderProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute, param?: string) => void;
  onEnterPresentation: () => void;
}

const NAV_ITEMS: { id: AppRoute; label: string; matchRoutes: AppRoute[] }[] = [
  { id: 'skeleton', label: 'Скелет', matchRoutes: ['skeleton'] },
  {
    id: 'fractures',
    label: 'Переломы',
    matchRoutes: ['fractures', 'fracture-detail', 'growth', 'pelvis', 'methodology', 'ao'],
  },
  { id: 'calculator', label: 'Калькулятор', matchRoutes: ['calculator'] },
  { id: 'goniometer', label: 'Угломер', matchRoutes: ['goniometer'] },
  { id: 'cases', label: 'Клинические примеры', matchRoutes: ['cases'] },
  { id: 'sources', label: 'Источники', matchRoutes: ['sources'] },
];

export const Header: React.FC<HeaderProps> = ({
  activeRoute,
  onNavigate,
  onEnterPresentation,
}) => {
  return (
    <header className="site-header" role="banner">
      <button
        type="button"
        className="brand"
        onClick={() => onNavigate('cover')}
        aria-label="Атлас ремоделирования — на главную"
      >
        <span className="brand-dot" aria-hidden="true" />
        <span className="brand-name">Атлас ремоделирования</span>
        <span className="brand-badge">ALPHA</span>
      </button>

      <nav className="main-nav" aria-label="Основная навигация">
        {NAV_ITEMS.map((item) => {
          const isActive = item.matchRoutes.includes(activeRoute);
          return (
            <button
              key={item.id}
              type="button"
              className={`nav-link ${isActive ? 'active' : ''}`}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onNavigate(item.id)}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      <button
        type="button"
        className="btn"
        onClick={onEnterPresentation}
        title="Включить режим презентации (клавиша F)"
        style={{ padding: '0.45rem 0.95rem', fontSize: '0.82rem' }}
      >
        <span>Презентация</span>
        <span className="kbd" style={{ borderColor: 'rgba(242,165,65,0.45)', color: '#F2A541' }}>
          F
        </span>
      </button>
    </header>
  );
};
