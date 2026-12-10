export type BoneId =
  | 'clavicle'
  | 'humerus'
  | 'radius'
  | 'ulna'
  | 'pelvis'
  | 'hand'
  | 'femur'
  | 'tibia'
  | 'fibula'
  | 'foot';

export type RegionId =
  | 'clavicle'
  | 'humerus'
  | 'forearm'
  | 'pelvis'
  | 'hand'
  | 'femur'
  | 'shin'
  | 'foot';

export interface BonePin {
  id: string;
  latin: string;
  title: string;
  subtitle: string;
  description: string;
  kind: 'physis-prox' | 'diaphysis' | 'physis-dist' | 'zone';
  /** Percentage coords inside the 16:9 parallax stage (x: 0..100, y: 0..100) */
  x: number;
  y: number;
  side: 'left' | 'right';
}

export interface AcceptableAngulation {
  age: string;
  angle: string;
  plane: string;
}

export interface BoneProfile {
  id: BoneId;
  regionId: RegionId;
  regionName: string;
  latin: string;
  ruName: string;
  ruSubheader: string;
  tintColor: string;
  remodelingLevel: 'high' | 'medium' | 'low';
  remodelingNote: string;
  growthPlates?: {
    proximal?: { pct: number; label: string; source: number };
    distal?: { pct: number; label: string; source: number };
    sourceNote: string;
  };
  acceptableAngulations?: AcceptableAngulation[];
  frequentFractures: { label: string; sectionKey?: string; targetRoute?: string }[];
  sourceFooter: string;
  pins: BonePin[];
  neighbors: [BoneId, BoneId];
}

export interface RegionCardInfo {
  id: RegionId;
  title: string;
  badge?: string;
  defaultBone: BoneId;
  bones: BoneId[];
  directRoute?: string;
}

export const REGIONS: RegionCardInfo[] = [
  { id: 'clavicle', title: 'Ключица', defaultBone: 'clavicle', bones: ['clavicle'] },
  { id: 'humerus', title: 'Плечо', defaultBone: 'humerus', bones: ['humerus'] },
  { id: 'forearm', title: 'Предплечье', defaultBone: 'radius', bones: ['radius', 'ulna'] },
  { id: 'femur', title: 'Бедро', defaultBone: 'femur', bones: ['femur'] },
  { id: 'pelvis', title: 'Таз', badge: 'Клиническая карточка', defaultBone: 'pelvis', bones: ['pelvis'] },
  { id: 'hand', title: 'Кисть', badge: 'Снимки', defaultBone: 'hand', bones: ['hand'] },
  { id: 'shin', title: 'Голень', defaultBone: 'fibula', bones: ['fibula', 'tibia'] },
  { id: 'foot', title: 'Стопа', badge: 'Снимки', defaultBone: 'foot', bones: ['foot'] },
];

export const FREQUENT_FRACTURES_OVERVIEW: {
  num: string;
  title: string;
  boneId: BoneId;
  regionId: RegionId;
  sectionKey: string;
}[] = [
  { num: '01', title: 'Дистальный метафиз лучевой кости', boneId: 'radius', regionId: 'forearm', sectionKey: 'radius-distal' },
  { num: '02', title: 'Диафизы костей предплечья', boneId: 'radius', regionId: 'forearm', sectionKey: 'forearm-shaft' },
  { num: '03', title: 'Чрезмыщелковый перелом плеча', boneId: 'humerus', regionId: 'humerus', sectionKey: 'humerus-distal' },
  { num: '04', title: 'Проксимальный отдел плечевой кости', boneId: 'humerus', regionId: 'humerus', sectionKey: 'humerus-prox' },
  { num: '05', title: 'Средняя треть ключицы', boneId: 'clavicle', regionId: 'clavicle', sectionKey: 'clavicle-shaft' },
  { num: '06', title: 'Диафиз бедренной кости', boneId: 'femur', regionId: 'femur', sectionKey: 'femur-shaft' },
];

export const BONES_ORDER: BoneId[] = [
  'clavicle',
  'humerus',
  'radius',
  'ulna',
  'pelvis',
  'hand',
  'femur',
  'tibia',
  'fibula',
  'foot',
];

export const BONES: Record<BoneId, BoneProfile> = {
  fibula: {
    id: 'fibula',
    regionId: 'shin',
    regionName: 'Голень',
    latin: 'Fibula',
    ruName: 'Малоберцовая кость',
    ruSubheader: 'ГОЛЕНЬ · ЛАТЕРАЛЬНАЯ КОСТЬ',
    tintColor: 'rgba(242, 165, 65, 0.11)',
    remodelingLevel: 'medium',
    remodelingNote: 'Коррекция угловых деформаций идёт преимущественно в сагиттальной плоскости рядом с активной проксимальной зоной роста.',
    growthPlates: {
      proximal: { pct: 61, label: 'Проксимальная', source: 24 },
      sourceNote: 'Источник 24 · «Продольный рост малоберцовой кости»',
    },
    acceptableAngulations: [
      { age: '< 8 лет', angle: 'до 10–15°', plane: 'Сагиттальная' },
      { age: '8–12 лет', angle: 'до 10°', plane: 'В плоскости движения' },
      { age: '> 12 лет', angle: 'до 5°', plane: 'Контроль оси голени' },
    ],
    frequentFractures: [
      { label: 'Диафиз большеберцовой и малоберцовой', sectionKey: 'tibia-shaft' },
      { label: 'Классификация AO PCCF · 41f / 42f', targetRoute: 'ao' },
    ],
    sourceFooter: 'Источник 24 · Таблица вклада зон роста',
    neighbors: ['tibia', 'femur'],
    pins: [
      {
        id: 'fib-prox',
        latin: 'PHYSIS PROXIMALIS',
        title: 'Проксимальная зона роста',
        subtitle: '≈61% роста кости в длину',
        description: 'Обеспечивает большую часть продольного роста малоберцовой кости (источник 24). Максимальный потенциал выравнивания оси.',
        kind: 'physis-prox',
        x: 50.3,
        y: 15.8,
        side: 'right',
      },
      {
        id: 'fib-dia',
        latin: 'DIAPHYSIS',
        title: 'Диафиз',
        subtitle: 'Зона ремоделирования угла',
        description: 'Местная периостальная перестройка обеспечивает около 25% коррекции оси (обзор Wilkins, ист. 19); ротационные деформации не ремоделируются.',
        kind: 'diaphysis',
        x: 48.8,
        y: 50.0,
        side: 'left',
      },
      {
        id: 'fib-dist',
        latin: 'PHYSIS DISTALIS',
        title: 'Дистальная зона роста',
        subtitle: 'Латеральная лодыжка',
        description: 'Критична для конгруэнтности голеностопного сустава. При внутрисуставном смещении требуется точное сопоставление.',
        kind: 'physis-dist',
        x: 49.9,
        y: 82.5,
        side: 'left',
      },
    ],
  },

  tibia: {
    id: 'tibia',
    regionId: 'shin',
    regionName: 'Голень',
    latin: 'Tibia',
    ruName: 'Большеберцовая кость',
    ruSubheader: 'ГОЛЕНЬ · МЕДИАЛЬНАЯ КОСТЬ',
    tintColor: 'rgba(111, 211, 232, 0.10)',
    remodelingLevel: 'medium',
    remodelingNote: 'Варусная и рекурвационная деформация ремоделируются ограниченно; при проксимальном метафизарном переломе возможен феномен Козена.',
    growthPlates: {
      proximal: { pct: 57, label: 'Проксимальная', source: 23 },
      distal: { pct: 43, label: 'Дистальная', source: 23 },
      sourceNote: 'Источник 23 · Проксимальная зона даёт ≈57% (≈6 мм/год)',
    },
    acceptableAngulations: [
      { age: '< 8 лет', angle: 'до 10°', plane: 'Сагиттальная · 5–10° варус/вальгус' },
      { age: '8–12 лет', angle: 'до 5–10°', plane: 'Сагиттальная · < 5° вальгус' },
      { age: '> 12 лет', angle: '< 5°', plane: 'Любая плоскость' },
    ],
    frequentFractures: [
      { label: 'Диафиз большеберцовой кости', sectionKey: 'tibia-shaft' },
      { label: 'Проксимальный метафиз (Козен)', sectionKey: 'cozen' },
      { label: 'Дистальная зона роста', sectionKey: 'distal-tibia' },
      { label: 'Перелом Тилло / Трёхплоскостной', sectionKey: 'tillaux' },
    ],
    sourceFooter: 'Источник 23 · Данные разделов голени',
    neighbors: ['femur', 'fibula'],
    pins: [
      {
        id: 'tib-prox',
        latin: 'PHYSIS PROXIMALIS',
        title: 'Проксимальная зона роста',
        subtitle: '≈57% роста · ≈6 мм/год',
        description: 'Даёт около 57% длины большеберцовой кости (ист. 23). При переломе проксимального метафиза контролируют риск вальгусного отклонения (феномен Козена).',
        kind: 'physis-prox',
        x: 49.9,
        y: 17.4,
        side: 'right',
      },
      {
        id: 'tib-dia',
        latin: 'DIAPHYSIS',
        title: 'Диафиз большеберцовой',
        subtitle: 'Опора оси нижней конечности',
        description: 'У детей раннего возраста стабильные спиральные переломы (toddler) срастаются без репозиции; важна профилактика компартмент-синдрома.',
        kind: 'diaphysis',
        x: 49.3,
        y: 50.0,
        side: 'left',
      },
      {
        id: 'tib-dist',
        latin: 'PHYSIS DISTALIS',
        title: 'Дистальная зона роста',
        subtitle: '≈43% роста · переходные переломы',
        description: 'Закрывается асимметрично у подростков, что обуславливает переходные внутрисуставные переломы Тилло и трёхплоскостные переломы.',
        kind: 'physis-dist',
        x: 49.8,
        y: 82.8,
        side: 'right',
      },
    ],
  },

  femur: {
    id: 'femur',
    regionId: 'femur',
    regionName: 'Бедро',
    latin: 'Femur',
    ruName: 'Бедренная кость',
    ruSubheader: 'БЕДРО · САМАЯ ДЛИННАЯ ТРУБЧАТАЯ КОСТЬ',
    tintColor: 'rgba(242, 165, 65, 0.12)',
    remodelingLevel: 'high',
    remodelingNote: 'Высокий потенциал коррекции у детей до 10 лет в сагиттальной плоскости; характерно избыточное удлинение после перелома диафиза (до 1–1,5 см).',
    growthPlates: {
      proximal: { pct: 30, label: 'Проксимальная', source: 23 },
      distal: { pct: 70, label: 'Дистальная', source: 23 },
      sourceNote: 'Источник 23 · Дистальная зона даёт ≈70% (≈9 мм/год)',
    },
    acceptableAngulations: [
      { age: '0–2 года', angle: 'до 30°', plane: 'Сагиттальная · до 30° варус/вальгус' },
      { age: '2–5 лет', angle: 'до 20°', plane: 'Сагиттальная · до 15° варус/вальгус' },
      { age: '6–10 лет', angle: 'до 15°', plane: 'Сагиттальная · до 10° варус/вальгус' },
    ],
    frequentFractures: [
      { label: 'Диафиз бедренной кости', sectionKey: 'femur-shaft' },
      { label: 'Дистальная зона роста бедра', sectionKey: 'distal-femur' },
    ],
    sourceFooter: 'Источник 23 · Таблица диафиза бедренной кости',
    neighbors: ['pelvis', 'tibia'],
    pins: [
      {
        id: 'fem-prox',
        latin: 'PHYSIS PROXIMALIS',
        title: 'Проксимальная зона роста',
        subtitle: '≈30% роста бедра',
        description: 'Головка и шейка бедренной кости чувствительны к сосудистым нарушениям — при смещении требуется бережная анатомическая репозиция.',
        kind: 'physis-prox',
        x: 47.4,
        y: 17.0,
        side: 'left',
      },
      {
        id: 'fem-dia',
        latin: 'DIAPHYSIS',
        title: 'Диафиз бедренной кости',
        subtitle: 'Стимуляция продольного роста',
        description: 'У детей 2–10 лет перелом диафиза стимулирует рост на 10–15 мм, поэтому небольшое укорочение при сращении часто компенсируется.',
        kind: 'diaphysis',
        x: 50.6,
        y: 50.0,
        side: 'right',
      },
      {
        id: 'fem-dist',
        latin: 'PHYSIS DISTALIS',
        title: 'Дистальная зона роста',
        subtitle: '≈70% роста · ≈9 мм/год',
        description: 'Самая активная зона роста в организме ребёнка (до 9 мм в год). Высокий риск преждевременного закрытия при переломах Salter–Harris.',
        kind: 'physis-dist',
        x: 50.3,
        y: 81.9,
        side: 'right',
      },
    ],
  },

  radius: {
    id: 'radius',
    regionId: 'forearm',
    regionName: 'Предплечье',
    latin: 'Radius',
    ruName: 'Лучевая кость',
    ruSubheader: 'ПРЕДПЛЕЧЬЕ · ЛАТЕРАЛЬНАЯ КОСТЬ',
    tintColor: 'rgba(242, 165, 65, 0.13)',
    remodelingLevel: 'high',
    remodelingNote: 'Дистальный метафиз лучевой кости обладает одним из самых высоких потенциалов ремоделирования в детском скелете.',
    growthPlates: {
      proximal: { pct: 20, label: 'Проксимальная', source: 21 },
      distal: { pct: 80, label: 'Дистальная', source: 21 },
      sourceNote: 'Источник 21 · Дистальная зона даёт ≈80% длины лучевой кости',
    },
    acceptableAngulations: [
      { age: '< 5 лет', angle: 'до 30–35°', plane: 'Сагиттальная (к тылу)' },
      { age: '5–10 лет', angle: 'до 20–25°', plane: 'Сагиттальная · 10–15° фронт.' },
      { age: '> 10 лет', angle: 'до 10–15°', plane: 'Сагиттальная (< 10° фронт.)' },
    ],
    frequentFractures: [
      { label: 'Дистальный метафиз лучевой', sectionKey: 'radius-distal' },
      { label: 'Диафизы костей предплечья', sectionKey: 'forearm-shaft' },
      { label: 'Дистальная зона роста (SH II)', sectionKey: 'radius-sh2' },
      { label: 'Шейка лучевой кости', sectionKey: 'neck' },
    ],
    sourceFooter: 'Источники 1, 2, 3, 21 · Ориентиры лучевой кости',
    neighbors: ['humerus', 'ulna'],
    pins: [
      {
        id: 'rad-prox',
        latin: 'COLLUM RADII',
        title: 'Шейка и проксимальный физис',
        subtitle: '≈20% роста кости',
        description: 'Угловое смещение головки/шейки лучевой кости до 30° у детей младшего возраста способно к ремоделированию; > 30–45° ограничивает пронацию/супинацию.',
        kind: 'physis-prox',
        x: 49.9,
        y: 15.2,
        side: 'left',
      },
      {
        id: 'rad-dia',
        latin: 'DIAPHYSIS',
        title: 'Диафиз лучевой кости',
        subtitle: 'Сохранение межкостного промежутка',
        description: 'В средней трети предплечья потенциал коррекции ниже, чем в дистальном метафизе; ротация и потеря радиальной дуги ограничивают вращение.',
        kind: 'diaphysis',
        x: 48.9,
        y: 50.0,
        side: 'right',
      },
      {
        id: 'rad-dist',
        latin: 'PHYSIS DISTALIS',
        title: 'Дистальная зона роста',
        subtitle: '≈80% роста лучевой кости',
        description: 'Главный двигатель ремоделирования предплечья (ист. 21). В сагиттальной плоскости (плоскость сгибания кисти) исправляются значительные углы.',
        kind: 'physis-dist',
        x: 49.9,
        y: 79.9,
        side: 'right',
      },
    ],
  },

  ulna: {
    id: 'ulna',
    regionId: 'forearm',
    regionName: 'Предплечье',
    latin: 'Ulna',
    ruName: 'Локтевая кость',
    ruSubheader: 'ПРЕДПЛЕЧЬЕ · МЕДИАЛЬНАЯ КОСТЬ',
    tintColor: 'rgba(111, 211, 232, 0.11)',
    remodelingLevel: 'high',
    remodelingNote: 'Дистальная зона роста обеспечивает ≈85% длины локтевой кости — максимальная доля среди всех длинных трубчатых костей.',
    growthPlates: {
      proximal: { pct: 15, label: 'Проксимальная', source: 21 },
      distal: { pct: 85, label: 'Дистальная', source: 21 },
      sourceNote: 'Источник 21 · Дистальная зона даёт ≈85% длины локтевой кости',
    },
    acceptableAngulations: [
      { age: '< 8 лет', angle: 'до 15–20°', plane: 'Диафиз (в паре с лучевой)' },
      { age: '8–10 лет', angle: 'до 10–15°', plane: 'Диафиз' },
      { age: '> 10 лет', angle: '< 10°', plane: 'Контроль лучелоктевого сустава' },
    ],
    frequentFractures: [
      { label: 'Диафизы костей предплечья', sectionKey: 'forearm-shaft' },
      { label: 'Клинические примеры локтевой', targetRoute: 'cases' },
    ],
    sourceFooter: 'Источник 21 · Вклад зон роста верхней конечности',
    neighbors: ['radius', 'hand'],
    pins: [
      {
        id: 'uln-prox',
        latin: 'OLECRANON',
        title: 'Локтевой отросток',
        subtitle: '≈15% роста · стабильность локтя',
        description: 'При изолированном переломе локтевой кости обязательно исключают вывих головки лучевой кости (повреждение Монтеджи).',
        kind: 'physis-prox',
        x: 50.6,
        y: 14.8,
        side: 'right',
      },
      {
        id: 'uln-dia',
        latin: 'DIAPHYSIS',
        title: 'Диафиз локтевой кости',
        subtitle: 'Ось вращения предплечья',
        description: 'Служит стабильной осью, вокруг которой вращается лучевая кость при пронации и супинации.',
        kind: 'diaphysis',
        x: 48.7,
        y: 50.0,
        side: 'left',
      },
      {
        id: 'uln-dist',
        latin: 'PHYSIS DISTALIS',
        title: 'Дистальная зона роста',
        subtitle: '≈85% роста локтевой кости',
        description: 'Наибольший процентный вклад в длину среди всех длинных костей (ист. 21). Травма зоны роста может вести к относительному укорочению локтевой кости.',
        kind: 'physis-dist',
        x: 50.2,
        y: 83.7,
        side: 'right',
      },
    ],
  },

  humerus: {
    id: 'humerus',
    regionId: 'humerus',
    regionName: 'Плечо',
    latin: 'Humerus',
    ruName: 'Плечевая кость',
    ruSubheader: 'ПЛЕЧО · ВЫСОКИЙ ПОТЕНЦИАЛ ПРОКСИМАЛЬНО',
    tintColor: 'rgba(242, 165, 65, 0.12)',
    remodelingLevel: 'high',
    remodelingNote: 'Проксимальная зона роста даёт ≈80% длины и исправляет углы до 40–60° у младших детей. Дистальный отдел (локоть) ремоделируется слабо.',
    growthPlates: {
      proximal: { pct: 80, label: 'Проксимальная', source: 21 },
      distal: { pct: 20, label: 'Дистальная', source: 21 },
      sourceNote: 'Источник 21 · Проксимальная зона даёт ≈80% длины плечевой кости',
    },
    acceptableAngulations: [
      { age: '< 5 лет', angle: 'до 50–70°', plane: 'Проксимальный отдел' },
      { age: '5–12 лет', angle: 'до 40–50°', plane: 'Проксимальный отдел' },
      { age: 'Дистальный', angle: 'минимально', plane: 'Варус/вальгус почти не уходит' },
    ],
    frequentFractures: [
      { label: 'Проксимальный отдел плеча', sectionKey: 'humerus-prox' },
      { label: 'Чрезмыщелковый перелом', sectionKey: 'humerus-distal' },
      { label: 'Диафиз плечевой кости', sectionKey: 'humerus-shaft' },
      { label: 'Латеральный мыщелок', sectionKey: 'lateral' },
    ],
    sourceFooter: 'Источники 1, 21 · Проксимальный и дистальный отделы плеча',
    neighbors: ['clavicle', 'radius'],
    pins: [
      {
        id: 'hum-prox',
        latin: 'PHYSIS PROXIMALIS',
        title: 'Проксимальная зона роста',
        subtitle: '≈80% роста · максимальная коррекция',
        description: 'Обеспечивает ≈80% роста плечевой кости (ист. 21) в сочетании с шаровидным плечевым суставом — исправляются значительные угловые смещения.',
        kind: 'physis-prox',
        x: 50.5,
        y: 18.5,
        side: 'right',
      },
      {
        id: 'hum-dia',
        latin: 'DIAPHYSIS',
        title: 'Диафиз плечевой кости',
        subtitle: 'Канал лучевого нерва',
        description: 'Угловые деформации до 20–30° в средней трети часто компенсируются подвижностью плечевого сустава и ростом.',
        kind: 'diaphysis',
        x: 48.6,
        y: 50.0,
        side: 'left',
      },
      {
        id: 'hum-dist',
        latin: 'PHYSIS DISTALIS',
        title: 'Дистальный отдел (локоть)',
        subtitle: '≈20% роста · низкое ремоделирование',
        description: 'Низкий вклад в рост означает, что фронтальные деформации (cubitus varus) не исправляются с возрастом и требуют точной репозиции.',
        kind: 'physis-dist',
        x: 49.5,
        y: 79.9,
        side: 'right',
      },
    ],
  },

  clavicle: {
    id: 'clavicle',
    regionId: 'clavicle',
    regionName: 'Ключица',
    latin: 'Clavicula',
    ruName: 'Ключица',
    ruSubheader: 'ПЛЕЧЕВОЙ ПОЯС · ИСКЛЮЧИТЕЛЬНОЕ РЕМОДЕЛИРОВАНИЕ',
    tintColor: 'rgba(111, 211, 232, 0.11)',
    remodelingLevel: 'high',
    remodelingNote: 'Один из самых частых переломов у детей. Костная мозоль и смещение по ширине полностью перестраиваются за 6–12 месяцев.',
    acceptableAngulations: [
      { age: '< 10 лет', angle: 'полное смещение', plane: 'Консервативное лечение почти всегда' },
      { age: '10–14 лет', angle: 'индивидуально', plane: 'Оценка укорочения > 15–20 мм' },
      { age: 'Подростки', angle: 'по клинике', plane: 'Угроза перфорации кожи — срочно' },
    ],
    frequentFractures: [
      { label: 'Средняя треть ключицы', sectionKey: 'clavicle-shaft' },
      { label: 'Снимки в динамике (ключица)', targetRoute: 'cases' },
    ],
    sourceFooter: 'Источники 48, 49 · Средняя треть ключицы',
    neighbors: ['foot', 'humerus'],
    pins: [
      {
        id: 'clav-med',
        latin: 'EXTREMITAS STERNALIS',
        title: 'Грудинный конец',
        subtitle: 'Закрывается к 22–25 годам',
        description: 'Медиальный физис ключицы закрывается последним в скелете; задний эпифизиолиз требует исключения сдавления сосудов средостения.',
        kind: 'physis-prox',
        x: 19.8,
        y: 55.0,
        side: 'right',
      },
      {
        id: 'clav-body',
        latin: 'CORPUS CLAVICULAE',
        title: 'Средняя треть (тело)',
        subtitle: '≈80% переломов ключицы',
        description: 'Обладает мощным периостальным футляром у детей — даже выраженное смещение отломков ремоделируется до анатомического контура.',
        kind: 'diaphysis',
        x: 49.3,
        y: 53.0,
        side: 'left',
      },
      {
        id: 'clav-lat',
        latin: 'EXTREMITAS ACROMIALIS',
        title: 'Акромиальный конец',
        subtitle: 'Толстая надкостница',
        description: 'У детей часто происходит «псевдовывих» с сохранением нижней надкостничной трубки, которая восстанавливает кость.',
        kind: 'physis-dist',
        x: 82.6,
        y: 44.6,
        side: 'left',
      },
    ],
  },

  pelvis: {
    id: 'pelvis',
    regionId: 'pelvis',
    regionName: 'Таз',
    latin: 'Pelvis',
    ruName: 'Кости таза',
    ruSubheader: 'ТАЗОВОЕ КОЛЬЦО · КЛИНИЧЕСКАЯ КАРТОЧКА',
    tintColor: 'rgba(255, 122, 107, 0.10)',
    remodelingLevel: 'low',
    remodelingNote: 'При высокоэнергетической травме приоритет — гемодинамика и стабильность кольца. Пороги: > 2 см по кольцу, > 2 мм по вертлужной впадине.',
    acceptableAngulations: [
      { age: 'Кольцо III-B', angle: '> 2 см', plane: 'Повод рассмотреть фиксацию' },
      { age: 'Впадина', angle: '> 2 мм', plane: 'Ступенька суставной поверхности' },
      { age: 'Апофизы', angle: 'консервативно', plane: 'При умеренном смещении' },
    ],
    frequentFractures: [
      { label: 'Открыть клиническую карточку «Таз»', targetRoute: 'pelvis' },
      { label: 'Методика и безопасность', targetRoute: 'methodology' },
    ],
    sourceFooter: 'Раздел «Таз» · Torode–Zieg',
    neighbors: ['hand', 'femur'],
    pins: [
      {
        id: 'pelv-ring',
        latin: 'ANNULUS PELVICUS',
        title: 'Тазовое кольцо',
        subtitle: 'Порог смещения > 2 см',
        description: 'Оценивают стабильность кольца, симметрию половин таза и целостность заднего полукольца. Тип IV по Torode–Zieg — нестабильное повреждение.',
        kind: 'zone',
        x: 49.8,
        y: 42.0,
        side: 'right',
      },
      {
        id: 'pelv-acet',
        latin: 'ACETABULUM',
        title: 'Вертлужная впадина',
        subtitle: 'Порог > 2 мм · Y-образный хрящ',
        description: 'При открытом Y-образном хряще перелом несёт риск дисплазии впадины. Смещение по суставной поверхности > 2 мм — повод к оперативному восстановлению.',
        kind: 'physis-dist',
        x: 33.6,
        y: 59.0,
        side: 'left',
      },
    ],
  },

  hand: {
    id: 'hand',
    regionId: 'hand',
    regionName: 'Кисть',
    latin: 'Manus',
    ruName: 'Кости кисти',
    ruSubheader: 'КИСТЬ · ПЯСТНЫЕ КОСТИ И ФАЛАНГИ',
    tintColor: 'rgba(111, 211, 232, 0.10)',
    remodelingLevel: 'medium',
    remodelingNote: 'Угловые деформации в плоскости сгибания пястных костей частично ремоделируются; ротационные и перекрещивание пальцев недопустимы.',
    acceptableAngulations: [
      { age: 'V пястная', angle: 'до 30–40°', plane: 'В плоскости сгибания' },
      { age: 'Фаланги', angle: '0° ротации', plane: 'Контроль параллельности пальцев' },
    ],
    frequentFractures: [
      { label: 'Клинические примеры: Кисть', targetRoute: 'cases' },
      { label: 'Классификация AO PCCF', targetRoute: 'ao' },
    ],
    sourceFooter: 'Галерея клинических примеров · Кисть',
    neighbors: ['ulna', 'pelvis'],
    pins: [
      {
        id: 'hand-mc',
        latin: 'OSSA METACARPI',
        title: 'Пястные кости',
        subtitle: 'Дистальные зоны роста II–V',
        description: 'Рост II–V пястных костей идёт за счёт дистальных головок; у I пястной кости физис расположен проксимально.',
        kind: 'physis-prox',
        x: 50.8,
        y: 45.0,
        side: 'right',
      },
      {
        id: 'hand-ph',
        latin: 'PHALANGES',
        title: 'Фаланги пальцев',
        subtitle: 'Контроль ротации при сжатии',
        description: 'Любая ротационная деформация при сгибании пальцев приводит к их перекрещиванию и не исправляется ростом.',
        kind: 'physis-dist',
        x: 45.4,
        y: 64.3,
        side: 'left',
      },
    ],
  },

  foot: {
    id: 'foot',
    regionId: 'foot',
    regionName: 'Стопа',
    latin: 'Pes',
    ruName: 'Кости стопы',
    ruSubheader: 'СТОПА · ПЛЮСНЕВЫЕ КОСТИ И ПРЕДПЛЮСНА',
    tintColor: 'rgba(242, 165, 65, 0.10)',
    remodelingLevel: 'medium',
    remodelingNote: 'У детей младшего возраста угловые смещения плюсневых костей в сагиттальной плоскости хорошо ремоделируются при сохранении опоры.',
    acceptableAngulations: [
      { age: 'Плюсневые', angle: 'до 10–15°', plane: 'Сагиттальная без проседания головки' },
      { age: 'Шейка I плюсневой', angle: 'строго', plane: 'Опора медиального свода' },
    ],
    frequentFractures: [
      { label: 'Клинические примеры: Стопа', targetRoute: 'cases' },
      { label: 'Переломы голени и голеностопа', targetRoute: 'fractures' },
    ],
    sourceFooter: 'Галерея клинических примеров · Стопа',
    neighbors: ['fibula', 'clavicle'],
    pins: [
      {
        id: 'foot-tars',
        latin: 'TARSI',
        title: 'Предплюсна',
        subtitle: 'Таранная и пяточная кости',
        description: 'Высокоэнергетические переломы требуют КТ-оценки суставных поверхностей подтаранного сустава.',
        kind: 'physis-prox',
        x: 46.3,
        y: 49.7,
        side: 'left',
      },
      {
        id: 'foot-mt',
        latin: 'METATARSI',
        title: 'Плюсневые кости',
        subtitle: 'Свод и опора стопы',
        description: 'Важно восстановить плоскость головок плюсневых костей, чтобы избежать локальной перегрузки подошвы.',
        kind: 'physis-dist',
        x: 51.5,
        y: 31.3,
        side: 'right',
      },
    ],
  },
};
