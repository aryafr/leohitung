import React from 'react';
import type { ArithmeticItemKind, GenderType, WormItem } from '../types/game';

interface AssetImgProps {
  src: string;
  alt: string;
  size: number;
  height?: number;
  className?: string;
}

const AssetImg: React.FC<AssetImgProps> = ({
  src,
  alt,
  size,
  height,
  className = '',
}) => (
  <img
    src={src}
    alt={alt}
    width={size}
    height={height ?? size}
    draggable={false}
    decoding="async"
    style={{ width: size, height: height ?? size }}
    className={`pointer-events-none shrink-0 object-contain select-none ${className}`}
  />
);

export const LionFace: React.FC<{ size?: number; className?: string }> = ({
  size = 46,
  className = '',
}) => (
  <AssetImg
    src="./assets/leo/leo-avatar.webp"
    alt="Leo si Singa"
    size={size}
    className={`drop-shadow-xs ${className}`}
  />
);

export const LionHappy: React.FC<{ size?: number; className?: string }> = ({
  size = 112,
  className = '',
}) => (
  <AssetImg
    src="./assets/leo/leo-happy.webp"
    alt="Leo bersorak gembira"
    size={size}
    className={`drop-shadow-sm ${className}`}
  />
);

export const LionCheer: React.FC<{ size?: number; className?: string }> = ({
  size = 92,
  className = '',
}) => (
  <AssetImg
    src="./assets/leo/leo-cheer.webp"
    alt="Leo menyemangati"
    size={size}
    className={`drop-shadow-sm ${className}`}
  />
);

export const LionOnBike: React.FC<{ size?: number; className?: string }> = ({
  size = 200,
  className = '',
}) => (
  <AssetImg
    src="./assets/leo/leo-bike.webp"
    alt="Leo naik sepeda"
    size={size}
    className={`drop-shadow-sm ${className}`}
  />
);

export const ChildGenderAvatar: React.FC<{
  gender: GenderType;
  size?: number;
  className?: string;
}> = ({ gender, size = 28, className = '' }) => (
  <AssetImg
    src={
      gender === 'girl'
        ? './assets/ui/avatar-girl.webp'
        : './assets/ui/avatar-boy.webp'
    }
    alt={gender === 'girl' ? 'Anak perempuan' : 'Anak laki-laki'}
    size={size}
    className={className}
  />
);

export const CuteFrog: React.FC<{ size?: number; className?: string }> = ({
  size = 64,
  className = '',
}) => (
  <AssetImg
    src="./assets/characters/char-frog.webp"
    alt="Katak ceria"
    size={size}
    className={`drop-shadow-xs ${className}`}
  />
);

export const CuteMonkey: React.FC<{ size?: number; className?: string }> = ({
  size = 64,
  className = '',
}) => (
  <AssetImg
    src="./assets/characters/char-monkey.webp"
    alt="Monyet lucu"
    size={size}
    className={`drop-shadow-xs ${className}`}
  />
);

export const CuteSheep: React.FC<{ size?: number; className?: string }> = ({
  size = 76,
  className = '',
}) => (
  <AssetImg
    src="./assets/characters/char-sheep.webp"
    alt="Domba lucu"
    size={size}
    className={`drop-shadow-xs ${className}`}
  />
);

const WORM_PALETTES: Record<
  WormItem['id'],
  { light: string; mid: string; dark: string; headSrc: string }
> = {
  purple: {
    light: '#C5B0FF',
    mid: '#A285FA',
    dark: '#7F5CE8',
    headSrc: './assets/characters/worm-head-purple.webp',
  },
  pink: {
    light: '#FFAAD5',
    mid: '#FF7AB9',
    dark: '#E94D98',
    headSrc: './assets/characters/worm-head-pink.webp',
  },
  blue: {
    light: '#8CE0FF',
    mid: '#4AC6FA',
    dark: '#1D9BE0',
    headSrc: './assets/characters/worm-head-blue.webp',
  },
  green: {
    light: '#A5E874',
    mid: '#72D140',
    dark: '#48A81C',
    headSrc: './assets/characters/worm-head-green.webp',
  },
};

export const WormHeadAvatar: React.FC<{
  color: WormItem['id'];
  size?: number;
  className?: string;
}> = ({ color, size = 46, className = '' }) => (
  <AssetImg
    src={WORM_PALETTES[color].headSrc}
    alt={`Kepala ulat ${color}`}
    size={size}
    className={`drop-shadow-xs ${className}`}
  />
);

/**
 * Responsive segmented caterpillar combining smooth 3D-shaded scalable body
 * segments with our storybook illustrated caterpillar head sprite.
 */
export const CuteWorm: React.FC<{
  color: WormItem['id'];
  segments: number;
  widthPct: number;
}> = ({ color, segments, widthPct }) => {
  const pal = WORM_PALETTES[color];
  const bodySegs = Math.max(2, segments - 1);
  const segStep = 24;
  const startX = 24;
  const headX = startX + bodySegs * segStep;
  const totalW = headX + 44;
  const lastSegCy = 40 + ((bodySegs - 1) % 2 === 0 ? 4 : -4);
  const headY =
    color === 'pink'
      ? lastSegCy - 30
      : color === 'green'
        ? lastSegCy - 26
        : lastSegCy - 28;
  const gradId = `worm-grad-${color}`;
  const gradDarkId = `worm-grad-dark-${color}`;

  return (
    <div style={{ width: `${widthPct}%` }} className="max-w-full pl-1">
      <svg
        viewBox={`0 0 ${totalW} 72`}
        className="h-13 w-full overflow-visible sm:h-15"
        preserveAspectRatio="xMinYMid meet"
      >
        <defs>
          <radialGradient id={gradId} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor={pal.light} />
            <stop offset="65%" stopColor={pal.mid} />
            <stop offset="100%" stopColor={pal.dark} />
          </radialGradient>
          <radialGradient id={gradDarkId} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor={pal.mid} />
            <stop offset="100%" stopColor={pal.dark} />
          </radialGradient>
        </defs>

        {/* Glossy rounded wavy caterpillar body segments */}
        {Array.from({ length: bodySegs }).map((_, idx) => {
          const cx = startX + idx * segStep;
          const cy = 40 + (idx % 2 === 0 ? 4 : -4);
          const r = idx === 0 ? 14 : 16.5;
          return (
            <g key={idx}>
              <circle
                cx={cx}
                cy={cy}
                r={r}
                fill={`url(#${idx % 2 === 0 ? gradId : gradDarkId})`}
              />
              <ellipse
                cx={cx - 4.5}
                cy={cy - 5.5}
                rx={r * 0.28}
                ry={r * 0.16}
                transform={`rotate(-24 ${cx - 4.5} ${cy - 5.5})`}
                fill="#FFFFFF"
                opacity="0.45"
              />
            </g>
          );
        })}

        {/* Storybook illustrated worm head anchored flush on the neck segment */}
        <image
          href={pal.headSrc}
          x={headX - 24}
          y={headY}
          width="54"
          height="54"
          preserveAspectRatio="xMidYMid meet"
        />
      </svg>
    </div>
  );
};

export const CuteGiraffeHead: React.FC<{ size?: number; className?: string }> = ({
  size = 64,
  className = '',
}) => (
  <AssetImg
    src="./assets/characters/char-giraffe.webp"
    alt="Jerapah ceria"
    size={size}
    className={`drop-shadow-xs ${className}`}
  />
);

export const CuteChick: React.FC<{ size?: number; className?: string }> = ({
  size = 56,
  className = '',
}) => (
  <AssetImg
    src="./assets/characters/char-chick.webp"
    alt="Anak ayam berdasi"
    size={size}
    className={`drop-shadow-xs ${className}`}
  />
);

export const CuteEgg: React.FC<{
  size?: number;
  counted?: boolean;
  countNum?: number;
}> = ({ size = 54, counted = false, countNum }) => (
  <div className="relative inline-flex items-center justify-center">
    <div
      className={`rounded-full transition-all ${
        counted ? 'drop-shadow-[0_0_8px_rgba(245,158,11,0.75)]' : 'drop-shadow-xs'
      }`}
    >
      <AssetImg
        src="./assets/items/item-egg.webp"
        alt="Telur"
        size={size}
        height={Math.round(size * 1.18)}
      />
    </div>
    {counted && countNum !== undefined && (
      <span className="font-playful absolute inset-0 flex items-center justify-center pt-1">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FFCA28] text-[15px] font-bold text-[#4A2511] shadow ring-2 ring-white">
          {countNum}
        </span>
      </span>
    )}
  </div>
);

export const CuteWhale: React.FC<{ size?: number; className?: string }> = ({
  size = 86,
  className = '',
}) => (
  <AssetImg
    src="./assets/characters/world-whale.webp"
    alt="Paus biru ceria"
    size={size}
    height={Math.round(size * 0.85)}
    className={`drop-shadow-sm ${className}`}
  />
);

export const ClockLionFrame: React.FC<{ size?: number; className?: string }> = ({
  size = 64,
  className = '',
}) => (
  <AssetImg
    src="./assets/characters/clock-lion-frame.webp"
    alt="Jam Singa Leo"
    size={size}
    className={`drop-shadow-xs ${className}`}
  />
);

export const RedBarnScene: React.FC<{ size?: number; className?: string }> = ({
  size = 104,
  className = '',
}) => (
  <AssetImg
    src="./assets/ui/scene-barn.webp"
    alt="Kandang peternakan merah"
    size={size}
    className={className}
  />
);

export const CuteApple: React.FC<{ size?: number }> = ({ size = 50 }) => (
  <AssetImg
    src="./assets/items/item-apple.webp"
    alt="Apel merah"
    size={size}
    className="drop-shadow-xs"
  />
);

export const CuteOrange: React.FC<{ size?: number }> = ({ size = 50 }) => (
  <AssetImg
    src="./assets/items/item-orange.webp"
    alt="Jeruk ceria"
    size={size}
    className="drop-shadow-xs"
  />
);

export const CuteStrawberry: React.FC<{ size?: number }> = ({ size = 50 }) => (
  <AssetImg
    src="./assets/items/item-strawberry.webp"
    alt="Stroberi manis"
    size={size}
    className="drop-shadow-xs"
  />
);

export const CuteBalloon: React.FC<{ size?: number }> = ({ size = 50 }) => (
  <AssetImg
    src="./assets/items/item-balloon.webp"
    alt="Balon biru"
    size={size}
    className="drop-shadow-xs"
  />
);

export const CuteCupcake: React.FC<{ size?: number }> = ({ size = 50 }) => (
  <AssetImg
    src="./assets/items/item-cupcake.webp"
    alt="Kue cupcake"
    size={size}
    className="drop-shadow-xs"
  />
);

export const ArithmeticItemSvg: React.FC<{
  kind: ArithmeticItemKind;
  size?: number;
}> = ({ kind, size = 50 }) => {
  switch (kind) {
    case 'apple':
      return <CuteApple size={size} />;
    case 'orange':
      return <CuteOrange size={size} />;
    case 'strawberry':
      return <CuteStrawberry size={size} />;
    case 'balloon':
      return <CuteBalloon size={size} />;
    case 'cupcake':
      return <CuteCupcake size={size} />;
  }
};

export const ArithmeticHeroBadge: React.FC<{
  size?: number;
  className?: string;
}> = ({ size = 108, className = '' }) => (
  <AssetImg
    src="./assets/ui/world-arithmetic.webp"
    alt="Tambah dan Kurang"
    size={size}
    height={Math.round(size * 0.68)}
    className={`drop-shadow-sm ${className}`}
  />
);
