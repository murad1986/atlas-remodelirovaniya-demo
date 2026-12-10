import React, { useState } from 'react';
import { BoneId } from '../data/bonesData';

interface BoneArtworkProps {
  boneId: BoneId;
  layer: 'L3' | 'L4';
  highlightPhysis?: 'prox' | 'dist' | null;
  className?: string;
}

/**
 * Museum-grade anatomical bone artwork (L3) & volumetric amber physis glow (L4).
 * Automatically upgrades to external Nano Banana 3 WebP/PNG layers if dropped into
 * `public/layers/{bone}_L3_bone.webp` or `{bone}_L4_glow.webp`.
 */
export const BoneArtwork: React.FC<BoneArtworkProps> = ({
  boneId,
  layer,
  highlightPhysis,
  className,
}) => {
  const [rasterFailed, setRasterFailed] = useState(false);
  const rasterSrc =
    layer === 'L3'
      ? `./layers/${boneId}_L3_bone.webp`
      : `./layers/${boneId}_L4_glow.webp`;

  // If external Nano Banana 3 / Codex ImageGen 16:9 raster asset exists in public/layers/, render it at full stage scale
  if (!rasterFailed) {
    return (
      <img
        src={rasterSrc}
        alt={layer === 'L3' ? boneId : ''}
        aria-hidden={layer === 'L4' ? true : undefined}
        className={className}
        onError={() => setRasterFailed(true)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          mixBlendMode: layer === 'L4' ? 'screen' : 'normal',
          pointerEvents: 'none',
        }}
      />
    );
  }

  // Museum-grade procedural 3D-shaded anatomical SVG fallback (zero white halo, crisp at 4K)
  const uid = `${boneId}-${layer}`;

  if (layer === 'L4') {
    const glowCoords: Record<BoneId, { x: number; y: number; r: number; kind: 'prox' | 'dist' }[]> = {
      fibula: [
        { x: 262, y: 128, r: 44, kind: 'prox' },
        { x: 232, y: 540, r: 38, kind: 'dist' },
      ],
      tibia: [
        { x: 250, y: 122, r: 62, kind: 'prox' },
        { x: 250, y: 545, r: 46, kind: 'dist' },
      ],
      femur: [
        { x: 222, y: 122, r: 48, kind: 'prox' },
        { x: 254, y: 542, r: 64, kind: 'dist' },
      ],
      radius: [
        { x: 248, y: 126, r: 34, kind: 'prox' },
        { x: 252, y: 538, r: 60, kind: 'dist' },
      ],
      ulna: [
        { x: 250, y: 124, r: 36, kind: 'prox' },
        { x: 250, y: 544, r: 58, kind: 'dist' },
      ],
      humerus: [
        { x: 248, y: 126, r: 66, kind: 'prox' },
        { x: 250, y: 534, r: 44, kind: 'dist' },
      ],
      clavicle: [
        { x: 118, y: 340, r: 46, kind: 'prox' },
        { x: 388, y: 318, r: 42, kind: 'dist' },
      ],
      pelvis: [
        { x: 175, y: 365, r: 50, kind: 'dist' },
        { x: 325, y: 365, r: 50, kind: 'dist' },
      ],
      hand: [
        { x: 250, y: 360, r: 68, kind: 'prox' },
        { x: 250, y: 210, r: 46, kind: 'dist' },
      ],
      foot: [
        { x: 250, y: 245, r: 56, kind: 'dist' },
        { x: 250, y: 460, r: 50, kind: 'prox' },
      ],
    };

    return (
      <svg
        viewBox="0 0 500 660"
        className={className}
        aria-hidden="true"
        style={{ width: '100%', height: '100%', pointerEvents: 'none', mixBlendMode: 'screen' }}
      >
        <defs>
          <radialGradient id={`${uid}-amber`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F2A541" stopOpacity="0.95" />
            <stop offset="38%" stopColor="#F2A541" stopOpacity="0.48" />
            <stop offset="72%" stopColor="#F2A541" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#F2A541" stopOpacity="0" />
          </radialGradient>
        </defs>
        {glowCoords[boneId].map((g, i) => {
          const isBoosted = highlightPhysis === g.kind;
          return (
            <ellipse
              key={i}
              cx={g.x}
              cy={g.y}
              rx={isBoosted ? g.r * 1.45 : g.r * 1.15}
              ry={isBoosted ? g.r * 0.9 : g.r * 0.68}
              fill={`url(#${uid}-amber)`}
              style={{
                transition: 'all 260ms ease',
                opacity: isBoosted ? 1 : 0.78,
              }}
            />
          );
        })}
      </svg>
    );
  }

  // L3: Photorealistically shaded ivory anatomical bone
  return (
    <svg
      viewBox="0 0 500 660"
      className={className}
      role="img"
      aria-label={`Анатомическая модель кости: ${boneId}`}
      style={{ width: '100%', height: '100%', pointerEvents: 'none' }}
    >
      <defs>
        {/* 35-degree upper-left studio key light + warm rim light */}
        <linearGradient id={`${uid}-ivory`} x1="12%" y1="10%" x2="92%" y2="85%">
          <stop offset="0%" stopColor="#FAF5E9" />
          <stop offset="22%" stopColor="#EDE6D6" />
          <stop offset="56%" stopColor="#D6C9B2" />
          <stop offset="84%" stopColor="#A89A82" />
          <stop offset="96%" stopColor="#E6C99E" />
          <stop offset="100%" stopColor="#C9A878" />
        </linearGradient>

        <linearGradient id={`${uid}-ivory-h`} x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#FBF6EB" />
          <stop offset="30%" stopColor="#EDE6D6" />
          <stop offset="70%" stopColor="#BFB199" />
          <stop offset="94%" stopColor="#E3C394" />
          <stop offset="100%" stopColor="#9C8D75" />
        </linearGradient>

        <linearGradient id={`${uid}-physis`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#F2A541" stopOpacity="0.3" />
          <stop offset="50%" stopColor="#F7BE6D" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#F2A541" stopOpacity="0.3" />
        </linearGradient>

        <filter id={`${uid}-rim`} x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#F2A541" floodOpacity="0.16" />
          <feDropShadow dx="-2" dy="4" stdDeviation="10" floodColor="#000000" floodOpacity="0.65" />
        </filter>
      </defs>

      <g filter={`url(#${uid}-rim)`}>
        {boneId === 'fibula' && (
          <g>
            {/* Anatomically proportioned slender pediatric fibula with slight 8-deg tilt */}
            <path
              d="M266 76 C278 76 286 88 283 108 C280 122 273 128 270 140 L246 518 C246 534 252 548 250 568 C248 586 240 598 232 598 C224 598 219 585 220 564 C221 546 226 534 228 518 L252 140 C250 126 244 118 245 102 C246 84 254 76 266 76 Z"
              fill={`url(#${uid}-ivory)`}
              stroke="rgba(255,248,235,0.28)"
              strokeWidth="1"
            />
            {/* Longitudinal cortical ridge highlight */}
            <path
              d="M262 112 L235 552"
              stroke="rgba(255,252,244,0.48)"
              strokeWidth="3.2"
              strokeLinecap="round"
              fill="none"
            />
            {/* Proximal & distal translucent amber growth plates */}
            <path
              d="M250 127 Q262 132 274 127"
              stroke={`url(#${uid}-physis)`}
              strokeWidth="4.2"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M222 540 Q234 544 246 539"
              stroke={`url(#${uid}-physis)`}
              strokeWidth="3.8"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        )}

        {boneId === 'tibia' && (
          <g>
            <path
              d="M214 82 C230 74 272 74 288 82 C300 90 302 108 292 124 C282 140 274 152 271 174 L265 494 C266 514 278 532 284 548 C288 564 282 586 268 590 C252 594 236 592 224 584 C214 576 214 556 220 540 C226 524 234 510 234 494 L229 174 C226 152 216 138 208 124 C198 108 202 90 214 82 Z"
              fill={`url(#${uid}-ivory)`}
              stroke="rgba(255,248,235,0.28)"
              strokeWidth="1.2"
            />
            <path
              d="M244 138 L244 530"
              stroke="rgba(255,252,244,0.42)"
              strokeWidth="5"
              strokeLinecap="round"
              fill="none"
            />
            <path d="M212 122 Q250 130 288 122" stroke={`url(#${uid}-physis)`} strokeWidth="5.2" strokeLinecap="round" fill="none" />
            <path d="M222 546 Q250 552 278 546" stroke={`url(#${uid}-physis)`} strokeWidth="4.6" strokeLinecap="round" fill="none" />
          </g>
        )}

        {boneId === 'femur' && (
          <g>
            <path
              d="M210 92 C228 84 244 96 244 114 C244 128 236 138 242 146 C252 138 268 136 276 146 C284 156 280 178 274 196 L268 486 C272 508 288 524 294 546 C298 568 286 590 268 592 C258 592 252 582 248 576 C244 584 236 594 224 592 C206 588 198 568 204 546 C210 524 228 506 232 486 L236 186 C230 170 216 158 204 146 C192 132 194 100 210 92 Z"
              fill={`url(#${uid}-ivory)`}
              stroke="rgba(255,248,235,0.28)"
              strokeWidth="1.2"
            />
            <path d="M248 168 L248 518" stroke="rgba(255,252,244,0.4)" strokeWidth="5.5" strokeLinecap="round" fill="none" />
            <path d="M204 124 Q224 118 240 128" stroke={`url(#${uid}-physis)`} strokeWidth="4.5" strokeLinecap="round" fill="none" />
            <path d="M210 542 Q250 552 290 542" stroke={`url(#${uid}-physis)`} strokeWidth="5.8" strokeLinecap="round" fill="none" />
          </g>
        )}

        {boneId === 'radius' && (
          <g>
            <path
              d="M234 90 C244 82 260 84 266 94 C270 104 264 116 258 124 C256 138 258 152 262 172 L270 492 C274 516 284 536 284 560 C282 580 268 592 250 592 C232 592 218 578 218 558 C218 536 230 516 236 492 L238 172 C240 152 242 138 238 124 C232 114 226 100 234 90 Z"
              fill={`url(#${uid}-ivory)`}
              stroke="rgba(255,248,235,0.28)"
              strokeWidth="1.1"
            />
            <path d="M248 140 Q256 320 250 520" stroke="rgba(255,252,244,0.45)" strokeWidth="4" strokeLinecap="round" fill="none" />
            <path d="M238 122 Q250 126 260 122" stroke={`url(#${uid}-physis)`} strokeWidth="3.8" strokeLinecap="round" fill="none" />
            <path d="M222 542 Q250 550 280 542" stroke={`url(#${uid}-physis)`} strokeWidth="5.4" strokeLinecap="round" fill="none" />
          </g>
        )}

        {boneId === 'ulna' && (
          <g>
            <path
              d="M224 84 C238 74 266 76 278 90 C286 104 280 128 270 144 L260 508 C264 528 268 548 266 568 C264 584 254 594 246 594 C236 594 228 582 228 566 C228 548 234 528 238 508 L230 152 C222 134 214 100 224 84 Z"
              fill={`url(#${uid}-ivory)`}
              stroke="rgba(255,248,235,0.28)"
              strokeWidth="1.1"
            />
            <path d="M248 136 L246 534" stroke="rgba(255,252,244,0.42)" strokeWidth="4" strokeLinecap="round" fill="none" />
            <path d="M226 124 Q250 130 274 124" stroke={`url(#${uid}-physis)`} strokeWidth="4" strokeLinecap="round" fill="none" />
            <path d="M232 546 Q248 550 264 546" stroke={`url(#${uid}-physis)`} strokeWidth="5" strokeLinecap="round" fill="none" />
          </g>
        )}

        {boneId === 'humerus' && (
          <g>
            <path
              d="M214 96 C226 78 258 74 276 88 C290 100 292 126 280 148 L272 178 L270 486 C276 508 292 528 292 550 C292 570 276 588 258 588 C248 588 242 580 236 588 C218 588 206 570 208 550 C210 528 226 508 230 486 L228 178 C220 156 204 118 214 96 Z"
              fill={`url(#${uid}-ivory)`}
              stroke="rgba(255,248,235,0.28)"
              strokeWidth="1.2"
            />
            <path d="M248 148 L248 518" stroke="rgba(255,252,244,0.44)" strokeWidth="5" strokeLinecap="round" fill="none" />
            <path d="M216 128 Q250 138 282 128" stroke={`url(#${uid}-physis)`} strokeWidth="5.8" strokeLinecap="round" fill="none" />
            <path d="M214 540 Q250 546 286 540" stroke={`url(#${uid}-physis)`} strokeWidth="4.2" strokeLinecap="round" fill="none" />
          </g>
        )}

        {boneId === 'clavicle' && (
          <g>
            <path
              d="M78 336 C96 312 138 308 188 318 C240 328 286 336 334 316 C368 302 406 294 422 312 C432 324 426 346 408 352 C378 362 344 352 308 362 C262 374 214 364 166 356 C130 350 96 368 82 356 C72 348 72 342 78 336 Z"
              fill={`url(#${uid}-ivory-h)`}
              stroke="rgba(255,248,235,0.28)"
              strokeWidth="1.2"
            />
            <path d="M108 334 Q220 342 396 322" stroke="rgba(255,252,244,0.45)" strokeWidth="4" strokeLinecap="round" fill="none" />
            <path d="M114 322 L120 356" stroke={`url(#${uid}-physis)`} strokeWidth="4.5" strokeLinecap="round" />
            <path d="M388 304 L394 342" stroke={`url(#${uid}-physis)`} strokeWidth="4.2" strokeLinecap="round" />
          </g>
        )}

        {boneId === 'pelvis' && (
          <g>
            {/* Left & right iliac wings + pubic arch + sacrum */}
            <path
              d="M250 220 L282 224 C328 190 388 198 408 242 C422 276 404 334 374 366 C384 396 374 446 344 466 C318 482 288 462 274 434 L250 422 L226 434 C212 462 182 482 156 466 C126 446 116 396 126 366 C96 334 78 276 92 242 C112 198 172 190 218 224 Z
                 M212 296 C190 296 176 322 182 348 C188 372 212 386 232 378 C242 372 244 334 236 312 C230 298 222 296 212 296 Z
                 M288 296 C278 296 270 298 264 312 C256 334 258 372 268 378 C288 386 312 372 318 348 C324 322 310 296 288 296 Z"
              fill={`url(#${uid}-ivory)`}
              fillRule="evenodd"
              stroke="rgba(255,248,235,0.28)"
              strokeWidth="1.2"
            />
            <circle cx="174" cy="368" r="14" stroke={`url(#${uid}-physis)`} strokeWidth="4" fill="none" />
            <circle cx="326" cy="368" r="14" stroke={`url(#${uid}-physis)`} strokeWidth="4" fill="none" />
          </g>
        )}

        {boneId === 'hand' && (
          <g>
            {/* Carpals + 5 metacarpals & phalanges */}
            {[
              { x1: 185, y1: 440, x2: 142, y2: 310, w: 14 },
              { x1: 215, y1: 430, x2: 205, y2: 155, w: 13 },
              { x1: 248, y1: 426, x2: 248, y2: 128, w: 14 },
              { x1: 280, y1: 430, x2: 290, y2: 158, w: 13 },
              { x1: 310, y1: 442, x2: 334, y2: 212, w: 11 },
            ].map((ray, idx) => (
              <g key={idx}>
                <line
                  x1={ray.x1}
                  y1={ray.y1}
                  x2={ray.x2}
                  y2={ray.y2}
                  stroke={`url(#${uid}-ivory)`}
                  strokeWidth={ray.w}
                  strokeLinecap="round"
                />
                <circle cx={(ray.x1 + ray.x2) / 2} cy={(ray.y1 + ray.y2) / 2 + 24} r="5" fill="#F2A541" opacity="0.85" />
              </g>
            ))}
            <ellipse cx="248" cy="468" rx="68" ry="36" fill={`url(#${uid}-ivory)`} />
          </g>
        )}

        {boneId === 'foot' && (
          <g>
            {[
              { x1: 210, y1: 440, x2: 196, y2: 162, w: 18 },
              { x1: 234, y1: 440, x2: 232, y2: 148, w: 13 },
              { x1: 256, y1: 442, x2: 262, y2: 164, w: 12 },
              { x1: 278, y1: 448, x2: 290, y2: 186, w: 11 },
              { x1: 298, y1: 458, x2: 316, y2: 218, w: 10 },
            ].map((ray, idx) => (
              <g key={idx}>
                <line
                  x1={ray.x1}
                  y1={ray.y1}
                  x2={ray.x2}
                  y2={ray.y2}
                  stroke={`url(#${uid}-ivory)`}
                  strokeWidth={ray.w}
                  strokeLinecap="round"
                />
                <circle cx={ray.x2} cy={ray.y2 + 62} r="4.5" fill="#F2A541" opacity="0.85" />
              </g>
            ))}
            <path
              d="M196 456 C194 494 212 560 252 566 C292 568 314 504 306 458 Z"
              fill={`url(#${uid}-ivory)`}
            />
          </g>
        )}
      </g>
    </svg>
  );
};
