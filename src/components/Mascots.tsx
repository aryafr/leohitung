import React from 'react';
import type { ArithmeticItemKind, WormItem } from '../types/game';

export const LionFace: React.FC<{ size?: number; className?: string }> = ({
  size = 44,
  className = '',
}) => (
  <svg width={size} height={size} viewBox="0 0 80 80" className={className}>
    {/* Scalloped fluffy mane */}
    {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((deg) => {
      const rad = (deg * Math.PI) / 180;
      const cx = 40 + 27 * Math.cos(rad);
      const cy = 40 + 27 * Math.sin(rad);
      return <circle key={deg} cx={cx} cy={cy} r="11.5" fill="#E68A2E" />;
    })}
    <circle cx="40" cy="40" r="28" fill="#EB9638" />
    {/* Ears */}
    <circle cx="21" cy="24" r="7.5" fill="#F9C74F" />
    <circle cx="21" cy="24" r="4" fill="#E68A2E" />
    <circle cx="59" cy="24" r="7.5" fill="#F9C74F" />
    <circle cx="59" cy="24" r="4" fill="#E68A2E" />
    {/* Inner golden face */}
    <circle cx="40" cy="42" r="22" fill="#FFD35C" />
    {/* Cheeks */}
    <circle cx="27" cy="45" r="4" fill="#FF9E7D" opacity="0.55" />
    <circle cx="53" cy="45" r="4" fill="#FF9E7D" opacity="0.55" />
    {/* Eyes */}
    <circle cx="31.5" cy="39" r="3.2" fill="#4A2511" />
    <circle cx="30.5" cy="37.8" r="1.1" fill="#FFFFFF" />
    <circle cx="48.5" cy="39" r="3.2" fill="#4A2511" />
    <circle cx="47.5" cy="37.8" r="1.1" fill="#FFFFFF" />
    {/* Cute snout & smile */}
    <ellipse cx="40" cy="46" rx="5.5" ry="3.8" fill="#9E4B18" />
    <path
      d="M34 51.5 Q40 56.5 46 51.5"
      fill="none"
      stroke="#7C340B"
      strokeWidth="2.6"
      strokeLinecap="round"
    />
  </svg>
);

export const LionOnBike: React.FC<{ size?: number }> = ({ size = 186 }) => (
  <svg width={size} height={size} viewBox="0 0 220 210">
    {/* Fluffy background clouds */}
    <g fill="#E6F5FF">
      <circle cx="44" cy="70" r="18" />
      <circle cx="64" cy="64" r="22" />
      <circle cx="84" cy="72" r="15" />
      <circle cx="158" cy="54" r="16" />
      <circle cx="176" cy="50" r="20" />
      <circle cx="192" cy="58" r="14" />
    </g>
    {/* Ground soft shadow */}
    <ellipse cx="112" cy="186" rx="64" ry="10" fill="#E3EDF7" />

    {/* Bike wheels */}
    <circle cx="72" cy="166" r="22" fill="#2A7CEB" stroke="#1B4D9E" strokeWidth="6" />
    <circle cx="72" cy="166" r="7" fill="#FFFFFF" />
    <circle cx="148" cy="166" r="22" fill="#2A7CEB" stroke="#1B4D9E" strokeWidth="6" />
    <circle cx="148" cy="166" r="7" fill="#FFFFFF" />

    {/* Bike frame */}
    <path
      d="M72 166 L108 134 L148 166 M108 134 L132 108 M124 108 L142 108"
      fill="none"
      stroke="#3B93FF"
      strokeWidth="7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Seat */}
    <rect x="88" y="128" width="26" height="8" rx="4" fill="#1B4D9E" />

    {/* Leo Body */}
    <ellipse cx="102" cy="116" rx="20" ry="22" fill="#FFD35C" />
    {/* Arms reaching handlebar */}
    <path
      d="M112 108 Q126 106 134 110"
      fill="none"
      stroke="#FFD35C"
      strokeWidth="10"
      strokeLinecap="round"
    />
    {/* Legs pedaling */}
    <path
      d="M96 132 L106 154 L118 158"
      fill="none"
      stroke="#F5BE3F"
      strokeWidth="10"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Leo Mane & Head */}
    <g transform="translate(66, 26)">
      {[0, 40, 80, 120, 160, 200, 240, 280, 320].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        return (
          <circle
            key={deg}
            cx={38 + 25 * Math.cos(rad)}
            cy={46 + 25 * Math.sin(rad)}
            r="10.5"
            fill="#E68A2E"
          />
        );
      })}
      <circle cx="38" cy="46" r="24" fill="#FFD35C" />
      <circle cx="29" cy="45" r="3" fill="#4A2511" />
      <circle cx="47" cy="45" r="3" fill="#4A2511" />
      <circle cx="24" cy="51" r="4" fill="#FF9E7D" opacity="0.55" />
      <circle cx="52" cy="51" r="4" fill="#FF9E7D" opacity="0.55" />
      <ellipse cx="38" cy="52" rx="5" ry="3.4" fill="#9E4B18" />
      <path
        d="M32 57 Q38 62 44 57"
        fill="none"
        stroke="#7C340B"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Bright Blue Sports Helmet with White Racing Stripes */}
      <path
        d="M10 38 C10 10, 66 10, 66 38 Z"
        fill="#248BFF"
      />
      <rect x="29" y="13" width="6" height="25" rx="3" fill="#FFFFFF" />
      <rect x="41" y="13" width="6" height="25" rx="3" fill="#FFFFFF" />
      <path
        d="M8 38 H68"
        stroke="#1B6AD4"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </g>
  </svg>
);

export const CuteFrog: React.FC<{ size?: number }> = ({ size = 64 }) => (
  <svg width={size} height={size} viewBox="0 0 80 80">
    {/* Back feet */}
    <ellipse cx="18" cy="66" rx="10" ry="6" fill="#49A827" />
    <ellipse cx="62" cy="66" rx="10" ry="6" fill="#49A827" />
    {/* Body */}
    <ellipse cx="40" cy="48" rx="25" ry="21" fill="#68CC3C" />
    <ellipse cx="40" cy="54" rx="16" ry="12" fill="#B9F18C" />
    {/* Eye bumps */}
    <circle cx="25" cy="24" r="11" fill="#68CC3C" />
    <circle cx="55" cy="24" r="11" fill="#68CC3C" />
    <circle cx="25" cy="24" r="7" fill="#FFFFFF" />
    <circle cx="55" cy="24" r="7" fill="#FFFFFF" />
    <circle cx="26" cy="24" r="3.8" fill="#1E2918" />
    <circle cx="54" cy="24" r="3.8" fill="#1E2918" />
    <circle cx="24.5" cy="22.5" r="1.3" fill="#FFFFFF" />
    <circle cx="52.5" cy="22.5" r="1.3" fill="#FFFFFF" />
    {/* Cheeks */}
    <circle cx="21" cy="41" r="4" fill="#FF92A5" opacity="0.6" />
    <circle cx="59" cy="41" r="4" fill="#FF92A5" opacity="0.6" />
    {/* Big cheerful open smile */}
    <path d="M29 40 Q40 53 51 40 Z" fill="#234B14" />
    <path d="M34 45 Q40 49 46 45" fill="#FF738B" />
  </svg>
);

export const CuteMonkey: React.FC<{ size?: number }> = ({ size = 64 }) => (
  <svg width={size} height={size} viewBox="0 0 80 80">
    {/* Curly tail */}
    <path
      d="M18 58 Q6 56 8 44 Q10 36 18 40"
      fill="none"
      stroke="#965624"
      strokeWidth="5"
      strokeLinecap="round"
    />
    {/* Ears */}
    <circle cx="16" cy="34" r="10" fill="#965624" />
    <circle cx="16" cy="34" r="6" fill="#FFD3B0" />
    <circle cx="64" cy="34" r="10" fill="#965624" />
    <circle cx="64" cy="34" r="6" fill="#FFD3B0" />
    {/* Body */}
    <ellipse cx="40" cy="60" rx="17" ry="14" fill="#965624" />
    <ellipse cx="40" cy="62" rx="10" ry="9" fill="#FFD3B0" />
    {/* Head */}
    <circle cx="40" cy="36" r="22" fill="#A8632C" />
    {/* Face mask */}
    <circle cx="32" cy="32" r="11" fill="#FFD8B8" />
    <circle cx="48" cy="32" r="11" fill="#FFD8B8" />
    <ellipse cx="40" cy="43" rx="17" ry="12" fill="#FFD8B8" />
    {/* Eyes */}
    <circle cx="32" cy="33" r="3.4" fill="#3B1D0A" />
    <circle cx="48" cy="33" r="3.4" fill="#3B1D0A" />
    <circle cx="31" cy="31.8" r="1.1" fill="#FFFFFF" />
    <circle cx="47" cy="31.8" r="1.1" fill="#FFFFFF" />
    {/* Smile */}
    <path d="M33 42 Q40 50 47 42 Z" fill="#D94B4B" />
  </svg>
);

export const CuteSheep: React.FC<{ size?: number }> = ({ size = 76 }) => (
  <svg width={size} height={size * 0.82} viewBox="0 0 96 78">
    {/* Little legs */}
    <rect x="28" y="56" width="6" height="16" rx="3" fill="#4A2F22" />
    <rect x="40" y="58" width="6" height="14" rx="3" fill="#4A2F22" />
    <rect x="58" y="56" width="6" height="16" rx="3" fill="#4A2F22" />
    <rect x="68" y="58" width="6" height="14" rx="3" fill="#4A2F22" />
    {/* Fluffy cloud wool */}
    <g fill="#FFFFFF">
      <circle cx="30" cy="34" r="16" />
      <circle cx="48" cy="24" r="18" />
      <circle cx="67" cy="34" r="16" />
      <circle cx="34" cy="48" r="14" />
      <circle cx="52" cy="48" r="16" />
      <circle cx="66" cy="48" r="13" />
    </g>
    {/* Ears */}
    <ellipse cx="32" cy="36" rx="8" ry="4.5" transform="rotate(-20 32 36)" fill="#F9CCB0" />
    <ellipse cx="64" cy="36" rx="8" ry="4.5" transform="rotate(20 64 36)" fill="#F9CCB0" />
    {/* Face */}
    <ellipse cx="48" cy="42" rx="14" ry="15" fill="#FDE0CC" />
    {/* Top wool tuft */}
    <circle cx="43" cy="27" r="6" fill="#FFFFFF" />
    <circle cx="50" cy="26" r="7" fill="#FFFFFF" />
    <circle cx="56" cy="28" r="5" fill="#FFFFFF" />
    {/* Eyes & smile */}
    <circle cx="43" cy="40" r="2.6" fill="#3B251B" />
    <circle cx="53" cy="40" r="2.6" fill="#3B251B" />
    <circle cx="39" cy="45" r="2.5" fill="#FF9FA8" opacity="0.65" />
    <circle cx="57" cy="45" r="2.5" fill="#FF9FA8" opacity="0.65" />
    <path d="M44 47 Q48 52 52 47 Z" fill="#E36270" />
  </svg>
);

const WORM_PALETTES: Record<
  WormItem['id'],
  { light: string; dark: string; cheek: string }
> = {
  purple: { light: '#A88BFF', dark: '#8A65F2', cheek: '#F59ED8' },
  pink: { light: '#FF85C2', dark: '#F255A1', cheek: '#FFC2D9' },
  blue: { light: '#54CFFF', dark: '#27A8EB', cheek: '#FF9AB5' },
  green: { light: '#7CD948', dark: '#54B825', cheek: '#FFB899' },
};

export const CuteWorm: React.FC<{
  color: WormItem['id'];
  segments: number;
  widthPct: number;
}> = ({ color, segments, widthPct }) => {
  const pal = WORM_PALETTES[color];
  const segCount = Math.max(3, segments);
  const segStep = 26;
  const totalW = segCount * segStep + 34;

  return (
    <div style={{ width: `${widthPct}%` }} className="max-w-full">
      <svg
        viewBox={`0 0 ${totalW} 68`}
        className="h-12 w-full overflow-visible sm:h-14"
        preserveAspectRatio="xMinYMid meet"
      >
        {/* Wavy rounded segments from tail to head */}
        {Array.from({ length: segCount }).map((_, idx) => {
          const cx = 20 + idx * segStep;
          const cy = 40 + (idx % 2 === 0 ? 4 : -4);
          const r = idx === segCount - 1 ? 19 : 16;
          return (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r={r}
              fill={idx % 2 === 0 ? pal.light : pal.dark}
            />
          );
        })}

        {/* Cute head details on the rightmost segment */}
        {(() => {
          const hx = 20 + (segCount - 1) * segStep;
          const hy = 40 + ((segCount - 1) % 2 === 0 ? 4 : -4);
          return (
            <g>
              {/* Pink Worm Magician Top Hat! */}
              {color === 'pink' && (
                <g transform={`translate(${hx - 14}, ${hy - 36}) rotate(-10)`}>
                  <rect x="4" y="0" width="16" height="18" rx="3" fill="#232533" />
                  <rect x="4" y="13" width="16" height="3.5" fill="#FF4B7D" />
                  <rect x="0" y="16" width="24" height="4.5" rx="2.2" fill="#232533" />
                </g>
              )}

              {/* Green Worm Cute Round Glasses! */}
              {color === 'green' ? (
                <g>
                  <circle cx={hx - 6} cy={hy - 3} r="6.5" fill="#FFFFFF" stroke="#2D7015" strokeWidth="2.5" />
                  <circle cx={hx + 7} cy={hy - 3} r="6.5" fill="#FFFFFF" stroke="#2D7015" strokeWidth="2.5" />
                  <line x1={hx + 0.5} y1={hy - 3} x2={hx + 0.5} y2={hy - 3} stroke="#2D7015" strokeWidth="2.5" />
                  <circle cx={hx - 5} cy={hy - 3} r="2.4" fill="#1E2918" />
                  <circle cx={hx + 8} cy={hy - 3} r="2.4" fill="#1E2918" />
                </g>
              ) : (
                <g>
                  <circle cx={hx - 5} cy={hy - 3} r="2.7" fill="#241E36" />
                  <circle cx={hx + 6} cy={hy - 3} r="2.7" fill="#241E36" />
                  <circle cx={hx - 6} cy={hy - 4} r="0.9" fill="#FFFFFF" />
                  <circle cx={hx + 5} cy={hy - 4} r="0.9" fill="#FFFFFF" />
                </g>
              )}

              <circle cx={hx - 9} cy={hy + 3} r="3" fill={pal.cheek} opacity="0.65" />
              <circle cx={hx + 10} cy={hy + 3} r="3" fill={pal.cheek} opacity="0.65" />
              <path
                d={`M${hx - 4} ${hy + 5} Q${hx + 1} ${hy + 10} ${hx + 6} ${hy + 5}`}
                fill="none"
                stroke="#2B213A"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </g>
          );
        })()}
      </svg>
    </div>
  );
};

export const WormHeadAvatar: React.FC<{ color: WormItem['id']; size?: number }> = ({
  color,
  size = 44,
}) => {
  const pal = WORM_PALETTES[color];
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" className="overflow-visible">
      {color === 'pink' && (
        <g transform="translate(17, -6) rotate(-8)">
          <rect x="4" y="0" width="16" height="16" rx="3" fill="#232533" />
          <rect x="4" y="11" width="16" height="3" fill="#FF4B7D" />
          <rect x="0" y="14" width="24" height="4" rx="2" fill="#232533" />
        </g>
      )}
      <circle cx="30" cy="33" r="21" fill={pal.light} />
      {color === 'green' ? (
        <g>
          <circle cx="22" cy="30" r="7" fill="#FFFFFF" stroke="#2D7015" strokeWidth="2.5" />
          <circle cx="38" cy="30" r="7" fill="#FFFFFF" stroke="#2D7015" strokeWidth="2.5" />
          <circle cx="22" cy="30" r="2.6" fill="#1E2918" />
          <circle cx="38" cy="30" r="2.6" fill="#1E2918" />
        </g>
      ) : (
        <g>
          <circle cx="23" cy="30" r="3" fill="#241E36" />
          <circle cx="37" cy="30" r="3" fill="#241E36" />
        </g>
      )}
      <circle cx="17" cy="37" r="3.5" fill={pal.cheek} opacity="0.65" />
      <circle cx="43" cy="37" r="3.5" fill={pal.cheek} opacity="0.65" />
      <path d="M25 39 Q30 45 35 39" fill="none" stroke="#241E36" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
};

export const CuteGiraffeHead: React.FC<{ size?: number }> = ({ size = 64 }) => (
  <svg width={size} height={size} viewBox="0 0 80 80">
    {/* Ossicones */}
    <line x1="28" y1="22" x2="24" y2="10" stroke="#F6C33D" strokeWidth="5" strokeLinecap="round" />
    <circle cx="24" cy="9" r="5" fill="#B45309" />
    <line x1="52" y1="22" x2="56" y2="10" stroke="#F6C33D" strokeWidth="5" strokeLinecap="round" />
    <circle cx="56" cy="9" r="5" fill="#B45309" />
    {/* Ears */}
    <ellipse cx="15" cy="30" rx="9" ry="5" transform="rotate(-18 15 30)" fill="#F6C33D" />
    <ellipse cx="65" cy="30" rx="9" ry="5" transform="rotate(18 65 30)" fill="#F6C33D" />
    {/* Head */}
    <ellipse cx="40" cy="43" rx="23" ry="24" fill="#FFD449" />
    {/* Giraffe spots */}
    <circle cx="24" cy="32" r="4" fill="#D97706" opacity="0.65" />
    <circle cx="56" cy="34" r="3.5" fill="#D97706" opacity="0.65" />
    {/* Eyes */}
    <circle cx="31" cy="39" r="3.3" fill="#3D220A" />
    <circle cx="49" cy="39" r="3.3" fill="#3D220A" />
    <circle cx="30" cy="37.8" r="1.1" fill="#FFFFFF" />
    <circle cx="48" cy="37.8" r="1.1" fill="#FFFFFF" />
    {/* Warm snout */}
    <ellipse cx="40" cy="54" rx="15" ry="11" fill="#FFE699" />
    <circle cx="35" cy="51" r="2" fill="#92400E" />
    <circle cx="45" cy="51" r="2" fill="#92400E" />
    <path d="M34 57 Q40 62 46 57" fill="none" stroke="#92400E" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);

export const CuteChick: React.FC<{ size?: number }> = ({ size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 70 70">
    {/* Top feather tuft */}
    <path d="M35 12 Q32 4 38 6 Q42 5 39 13" fill="#FFE047" />
    {/* Wings */}
    <ellipse cx="14" cy="42" rx="8" ry="11" transform="rotate(20 14 42)" fill="#FFD026" />
    <ellipse cx="56" cy="42" rx="8" ry="11" transform="rotate(-20 56 42)" fill="#FFD026" />
    {/* Round fluffy body */}
    <circle cx="35" cy="40" r="22" fill="#FFE454" />
    {/* Eyes */}
    <circle cx="27" cy="36" r="2.8" fill="#2E2212" />
    <circle cx="43" cy="36" r="2.8" fill="#2E2212" />
    {/* Cheeks */}
    <circle cx="21" cy="41" r="3.4" fill="#FF92A5" opacity="0.6" />
    <circle cx="49" cy="41" r="3.4" fill="#FF92A5" opacity="0.6" />
    {/* Cute orange beak */}
    <polygon points="31,39 39,39 35,45" fill="#FF8426" />
    {/* Little red bowtie */}
    <polygon points="28,50 35,53 28,56" fill="#FF526A" />
    <polygon points="42,50 35,53 42,56" fill="#FF526A" />
    <circle cx="35" cy="53" r="2.2" fill="#D9324A" />
  </svg>
);

export const CuteEgg: React.FC<{ size?: number; counted?: boolean; countNum?: number }> = ({
  size = 54,
  counted = false,
  countNum,
}) => (
  <div className="relative inline-flex items-center justify-center">
    <svg width={size} height={size * 1.15} viewBox="0 0 60 70">
      <path
        d="M30 6 C46 6 54 28 54 44 C54 58 43 66 30 66 C17 66 6 58 6 44 C6 28 14 6 30 6 Z"
        fill={counted ? '#FFF5CC' : '#FFFFFF'}
        stroke={counted ? '#F59E0B' : '#E9DFCE'}
        strokeWidth={counted ? '3.5' : '2'}
      />
      {/* Soft specular shine */}
      <ellipse cx="22" cy="24" rx="4.5" ry="9" transform="rotate(18 22 24)" fill="#FFFFFF" opacity="0.85" />
    </svg>
    {counted && countNum !== undefined && (
      <span className="font-playful absolute inset-0 flex items-center justify-center pt-1 text-[20px] font-bold text-[#D97706]">
        {countNum}
      </span>
    )}
  </div>
);

export const CuteWhale: React.FC<{ size?: number }> = ({ size = 76 }) => (
  <svg width={size} height={size * 0.72} viewBox="0 0 110 78">
    {/* Water spout */}
    <path d="M52 20 Q46 6 38 10 M52 20 Q58 6 66 10" fill="none" stroke="#BDF2FF" strokeWidth="4" strokeLinecap="round" />
    {/* Tail */}
    <path d="M84 48 Q104 34 106 24 Q94 26 88 36 Q104 42 104 56 Q90 56 84 48 Z" fill="#0B79C9" />
    {/* Main whale body */}
    <path d="M12 48 C12 22 44 18 68 24 C84 28 92 40 90 52 C88 64 72 68 48 68 C26 68 12 60 12 48 Z" fill="#1794E8" />
    {/* Belly */}
    <path d="M15 54 C24 64 46 66 64 62 C52 54 34 52 15 54 Z" fill="#A6E4FF" />
    {/* Eye & smile */}
    <circle cx="32" cy="42" r="3.4" fill="#0A2847" />
    <circle cx="31" cy="40.8" r="1.1" fill="#FFFFFF" />
    <path d="M16 50 Q24 55 32 51" fill="none" stroke="#0A2847" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

export const CuteApple: React.FC<{ size?: number }> = ({ size = 50 }) => (
  <svg width={size} height={size} viewBox="0 0 72 72">
    <path d="M36 16 Q38 7 45 6" fill="none" stroke="#7C431C" strokeWidth="4" strokeLinecap="round" />
    <ellipse cx="45" cy="14" rx="9" ry="5" transform="rotate(-24 45 14)" fill="#58C43B" />
    <path
      d="M36 20 C24 14 10 22 10 38 C10 54 22 65 32 65 C34.5 65 35.5 63.5 36 63.5 C36.5 63.5 37.5 65 40 65 C50 65 62 54 62 38 C62 22 48 14 36 20 Z"
      fill="#FF4E5B"
    />
    <ellipse cx="22" cy="32" rx="4.5" ry="9" transform="rotate(18 22 32)" fill="#FF8C94" opacity="0.65" />
    <circle cx="28" cy="40" r="2.9" fill="#3B1518" />
    <circle cx="44" cy="40" r="2.9" fill="#3B1518" />
    <circle cx="27" cy="39" r="1" fill="#FFFFFF" />
    <circle cx="43" cy="39" r="1" fill="#FFFFFF" />
    <circle cx="22" cy="45" r="3.4" fill="#FFB3BA" opacity="0.7" />
    <circle cx="50" cy="45" r="3.4" fill="#FFB3BA" opacity="0.7" />
    <path d="M31 46 Q36 51.5 41 46" fill="none" stroke="#3B1518" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

export const CuteOrange: React.FC<{ size?: number }> = ({ size = 50 }) => (
  <svg width={size} height={size} viewBox="0 0 72 72">
    <path d="M36 14 L36 7" stroke="#6E4422" strokeWidth="4" strokeLinecap="round" />
    <ellipse cx="45" cy="13" rx="9" ry="4.8" transform="rotate(-22 45 13)" fill="#5CC43D" />
    <circle cx="36" cy="41" r="25" fill="#FF9F2E" />
    <circle cx="36" cy="41" r="21" fill="#FFAE3D" />
    <ellipse cx="23" cy="31" rx="4.5" ry="8" transform="rotate(24 23 31)" fill="#FFD38A" opacity="0.65" />
    <circle cx="28" cy="41" r="2.9" fill="#4A250B" />
    <circle cx="44" cy="41" r="2.9" fill="#4A250B" />
    <circle cx="27" cy="40" r="1" fill="#FFFFFF" />
    <circle cx="43" cy="40" r="1" fill="#FFFFFF" />
    <circle cx="22" cy="46" r="3.3" fill="#FF7961" opacity="0.45" />
    <circle cx="50" cy="46" r="3.3" fill="#FF7961" opacity="0.45" />
    <path d="M31 47 Q36 52 41 47" fill="none" stroke="#4A250B" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

export const CuteStrawberry: React.FC<{ size?: number }> = ({ size = 50 }) => (
  <svg width={size} height={size} viewBox="0 0 72 72">
    <path
      d="M36 18 C18 18 12 31 16 45 C20 58 29 66 36 66 C43 66 52 58 56 45 C60 31 54 18 36 18 Z"
      fill="#FF4B7D"
    />
    {/* Leaf crown */}
    <path d="M20 22 Q28 11 36 18 Q44 11 52 22 Q44 25 36 22 Q28 25 20 22 Z" fill="#52C43A" />
    {/* Golden seeds */}
    <circle cx="24" cy="32" r="1.6" fill="#FFE07D" />
    <circle cx="48" cy="32" r="1.6" fill="#FFE07D" />
    <circle cx="22" cy="47" r="1.6" fill="#FFE07D" />
    <circle cx="50" cy="47" r="1.6" fill="#FFE07D" />
    <circle cx="36" cy="57" r="1.6" fill="#FFE07D" />
    {/* Cute face */}
    <circle cx="29" cy="40" r="2.8" fill="#3B1220" />
    <circle cx="43" cy="40" r="2.8" fill="#3B1220" />
    <circle cx="28" cy="39" r="1" fill="#FFFFFF" />
    <circle cx="42" cy="39" r="1" fill="#FFFFFF" />
    <path d="M32 46 Q36 50.5 40 46" fill="none" stroke="#3B1220" strokeWidth="2.3" strokeLinecap="round" />
  </svg>
);

export const CuteBalloon: React.FC<{ size?: number }> = ({ size = 50 }) => (
  <svg width={size} height={size} viewBox="0 0 72 72">
    <path d="M36 54 Q32 61 38 66 Q41 69 36 71" fill="none" stroke="#94A3B8" strokeWidth="2.2" strokeLinecap="round" />
    <polygon points="32,54 40,54 36,49" fill="#3B9BFF" />
    <ellipse cx="36" cy="30" rx="21" ry="23" fill="#46A9FF" />
    <ellipse cx="26" cy="21" rx="4.5" ry="9" transform="rotate(24 26 21)" fill="#BCE3FF" opacity="0.78" />
    <circle cx="29" cy="31" r="2.8" fill="#13294B" />
    <circle cx="43" cy="31" r="2.8" fill="#13294B" />
    <circle cx="28" cy="30" r="1" fill="#FFFFFF" />
    <circle cx="42" cy="30" r="1" fill="#FFFFFF" />
    <circle cx="23" cy="36" r="3.2" fill="#FF9EB8" opacity="0.6" />
    <circle cx="49" cy="36" r="3.2" fill="#FF9EB8" opacity="0.6" />
    <path d="M31 37 Q36 42 41 37" fill="none" stroke="#13294B" strokeWidth="2.3" strokeLinecap="round" />
  </svg>
);

export const CuteCupcake: React.FC<{ size?: number }> = ({ size = 50 }) => (
  <svg width={size} height={size} viewBox="0 0 72 72">
    {/* Cup liner */}
    <path d="M18 40 L54 40 L48 63 Q47 66 43 66 L29 66 Q25 66 24 63 Z" fill="#F9C74F" />
    <line x1="27" y1="42" x2="29" y2="65" stroke="#E2A42B" strokeWidth="2.2" />
    <line x1="36" y1="42" x2="36" y2="65" stroke="#E2A42B" strokeWidth="2.2" />
    <line x1="45" y1="42" x2="43" y2="65" stroke="#E2A42B" strokeWidth="2.2" />
    {/* Fluffy pink frosting */}
    <path
      d="M14 40 C14 27 23 22 27 22 C29 14 43 14 45 22 C49 22 58 27 58 40 C58 44 53 45 48 43 C44 46 39 46 36 43 C33 46 28 46 24 43 C19 45 14 44 14 40 Z"
      fill="#FF85B3"
    />
    {/* Cherry on top */}
    <circle cx="36" cy="14" r="6" fill="#FF3D5A" />
    <circle cx="34" cy="12" r="1.7" fill="#FFB3BF" />
    {/* Cute eyes on frosting */}
    <circle cx="29" cy="34" r="2.6" fill="#4A172D" />
    <circle cx="43" cy="34" r="2.6" fill="#4A172D" />
    <path d="M32 39 Q36 43 40 39" fill="none" stroke="#4A172D" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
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

export const ArithmeticHeroBadge: React.FC<{ size?: number }> = ({ size = 92 }) => (
  <svg width={size} height={size * 0.85} viewBox="0 0 116 98" className="overflow-visible">
    {/* Soft translucent halo */}
    <circle cx="60" cy="52" r="40" fill="rgba(255,255,255,0.18)" />
    {/* Playful + bubble */}
    <g transform="translate(8, 10) rotate(-10)">
      <rect x="0" y="0" width="44" height="44" rx="16" fill="#FFE066" />
      <rect x="18" y="10" width="8" height="24" rx="4" fill="#D97706" />
      <rect x="10" y="18" width="24" height="8" rx="4" fill="#D97706" />
    </g>
    {/* Playful - bubble */}
    <g transform="translate(64, 46) rotate(10)">
      <rect x="0" y="0" width="42" height="42" rx="15" fill="#FF7999" />
      <rect x="10" y="17" width="22" height="8" rx="4" fill="#FFFFFF" />
    </g>
    {/* Cute glossy apple peeking between */}
    <g transform="translate(46, 10)">
      <path d="M22 10 Q24 4 29 3" fill="none" stroke="#6E3916" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="29" cy="9" rx="6" ry="3.5" transform="rotate(-24 29 9)" fill="#6AE04B" />
      <path
        d="M22 13 C14 9 5 15 5 25 C5 36 13 43 20 43 C21.5 43 22 42 22 42 C22 42 22.5 43 24 43 C31 43 39 36 39 25 C39 15 30 9 22 13 Z"
        fill="#FF4E5B"
      />
      <circle cx="17" cy="26" r="2.1" fill="#3B1518" />
      <circle cx="27" cy="26" r="2.1" fill="#3B1518" />
      <path d="M19 31 Q22 34 25 31" fill="none" stroke="#3B1518" strokeWidth="2" strokeLinecap="round" />
    </g>
  </svg>
);
