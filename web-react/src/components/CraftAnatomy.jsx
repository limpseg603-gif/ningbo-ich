import { useCallback, useEffect, useRef, useState } from 'react';
import { INK } from '../data/inkScenes.jsx';

/**
 * 器物构成 · 逐件拆解
 *
 * 每一件都单独画，不用同一套图形换颜色：
 *   越窑   —— 碗的中剖断面（弧形，釉在刀痕里积厚）
 *   朱金   —— 花板的横剖（木胎浮雕起伏，漆灰 / 朱漆 / 金一层层压上去）
 *   泥金   —— 圆奁拆成五个圆盘（柱形，由胎到光）
 *   金银绣 —— 嫁衣被剥成五张衣片（平铺错开）
 *   骨木   —— 嵌屏的横剖（槽里嵌片、与木面齐平，所以罩漆是平的一条）
 */

const GOLD = '#C9A961';
const INKLINE = '#1B140E';
const CN = ['壹', '贰', '叁', '肆', '伍', '陆', '柒'];

function dark(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.round(((n >> 16) & 255) * (1 - amt)));
  const g = Math.max(0, Math.round(((n >> 8) & 255) * (1 - amt)));
  const b = Math.max(0, Math.round((n & 255) * (1 - amt)));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}
function light(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) + (255 - ((n >> 16) & 255)) * amt);
  const g = Math.round(((n >> 8) & 255) + (255 - ((n >> 8) & 255)) * amt);
  const b = Math.round((n & 255) + (255 - (n & 255)) * amt);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

/* 一层：可点、可聚焦 */
function Layer({ i, idx, pick, children }) {
  const on = i === idx;
  return (
    <g
      className={`an-layer${on ? ' on' : ''}`}
      style={{ opacity: on ? 1 : idx === null ? 0.94 : 0.58, transition: 'opacity .4s ease' }}
      onClick={() => pick(i)}
      role="button"
      tabIndex={0}
      aria-label={`第 ${i + 1} 层`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          pick(i);
        }
      }}
    >
      {children}
    </g>
  );
}

/* 右侧的层号 + 名字（也可点） */
function Anno({ i, idx, pick, x, y, name, en, on }) {
  return (
    <g onClick={() => pick(i)} style={{ cursor: 'pointer' }}>
      <path d={`M${x - 34} ${y} H${x - 14}`} stroke={on ? GOLD : '#7E7360'} strokeWidth={on ? 1.1 : 0.9} />
      <circle cx={x} cy={y} r="10" fill={on ? GOLD : 'none'} stroke={on ? GOLD : '#8C8069'} strokeWidth="1" />
      <text x={x} y={y + 3.6} fontSize="10" textAnchor="middle" fill={on ? '#241C14' : '#B6A98E'} fontFamily="Songti SC, serif">
        {CN[i]}
      </text>
      <text x={x + 18} y={y - 1} fontSize="12.5" fill={on ? '#E8DCBE' : 'rgba(226,216,190,.44)'} fontFamily="Songti SC, serif" letterSpacing="2">
        {name}
      </text>
      <text x={x + 18} y={y + 11} fontSize="8" fill="rgba(226,216,190,.26)" letterSpacing="1.4">
        {en}
      </text>
    </g>
  );
}

/* =================================================================
   壹 · 越窑青瓷：碗的中剖
   ================================================================= */
function BowlCut({ layers, idx, pick }) {
  const cx = 286;
  const rim = 226;
  const R = 166;
  const T = 17;
  const bottom = rim + R;
  const [glaze, carve, body, foot, spur] = layers;

  const wall =
    `M${cx - R} ${rim} A ${R} ${R} 0 0 0 ${cx + R} ${rim} ` +
    `L${cx + R - T} ${rim} A ${R - T} ${R - T} 0 0 1 ${cx - R + T} ${rim} Z`;

  const at = (t, r) => {
    const a = Math.PI * t;
    return [cx - Math.cos(a) * r, rim + Math.sin(a) * r];
  };

  const chips = [
    [478, 233],
    [478, 293],
    [478, 328],
    [478, 394],
    [478, 430]
  ];

  return (
    <g>
      {/* 完整器形的淡影 */}
      <path d={`M${cx - R} ${rim} A ${R} ${R} 0 0 0 ${cx + R} ${rim}`} fill="none" stroke={GOLD} strokeOpacity=".18" strokeWidth="1" strokeDasharray="4 8" />
      <ellipse cx={cx} cy={rim} rx={R} ry="16" fill="none" stroke={GOLD} strokeOpacity=".12" strokeDasharray="3 7" />

      {/* 伍 垫圈痕 */}
      <Layer i={4} idx={idx} pick={pick}>
        <path d={`M${cx - 74} ${bottom + 24} Q${cx} ${bottom + 36} ${cx + 74} ${bottom + 24}`} fill="none" stroke={spur.color} strokeWidth="1" strokeOpacity=".5" strokeDasharray="2 5" />
        {[-64, -40, -16, 10, 34, 58].map((d) => (
          <rect key={d} x={cx + d} y={bottom + 20} width="5" height="7" rx="1" fill={spur.color} />
        ))}
      </Layer>

      {/* 肆 圈足 */}
      <Layer i={3} idx={idx} pick={pick}>
        <path d={`M${cx - 78} ${bottom - 12} h22 v22 h-22 z`} fill={foot.color} />
        <path d={`M${cx + 56} ${bottom - 12} h22 v22 h-22 z`} fill={foot.color} />
        <path d={`M${cx - 78} ${bottom - 12} h22 M${cx + 56} ${bottom - 12} h22`} stroke={light(foot.color, 0.35)} strokeWidth="1.6" />
        <path d={`M${cx - 78} ${bottom + 10} h156`} stroke={dark(foot.color, 0.55)} strokeWidth="1" strokeOpacity=".55" />
      </Layer>

      {/* 叁 器壁 */}
      <Layer i={2} idx={idx} pick={pick}>
        <path d={wall} fill={body.color} />
        <path d={wall} fill="none" stroke={dark(body.color, 0.55)} strokeWidth="1.2" strokeOpacity=".75" />
        <g fill={dark(body.color, 0.3)} opacity=".3">
          {[0.16, 0.27, 0.38, 0.49, 0.6, 0.71, 0.82].map((t) => {
            const [x, y] = at(t, R - T / 2);
            return <circle key={t} cx={x} cy={y} r="1.5" />;
          })}
        </g>
        <path d={`M${cx - R} ${rim} h${T}`} stroke={light(body.color, 0.42)} strokeWidth="2.4" />
        <path d={`M${cx + R - T} ${rim} h${T}`} stroke={light(body.color, 0.42)} strokeWidth="2.4" />
      </Layer>

      {/* 贰 刻花层：刀痕横过整个壁厚 */}
      <Layer i={1} idx={idx} pick={pick}>
        <path d={`M${cx - R + T / 2} ${rim} A ${R - T / 2} ${R - T / 2} 0 0 0 ${cx + R - T / 2} ${rim}`} fill="none" stroke={carve.color} strokeWidth="5" strokeOpacity=".9" />
        <g stroke={dark(carve.color, 0.5)} strokeWidth="1.6" fill="none" strokeLinecap="round" opacity=".85">
          {[0.26, 0.36, 0.46, 0.56, 0.66, 0.76].map((t) => {
            const [x1, y1] = at(t, R - 1);
            const [x2, y2] = at(t, R - T + 1);
            const [mx, my] = at(t, R - T / 2);
            return <path key={t} d={`M${x1} ${y1} Q${mx + 3} ${my} ${x2} ${y2}`} />;
          })}
        </g>
      </Layer>

      {/* 壹 釉面 */}
      <Layer i={0} idx={idx} pick={pick}>
        <path d={`M${cx - R + T} ${rim} A ${R - T} ${R - T} 0 0 0 ${cx + R - T} ${rim}`} fill="none" stroke={glaze.color} strokeWidth="4.2" />
        <path d={`M${cx - R + T + 1} ${rim} A ${R - T - 1} ${R - T - 1} 0 0 0 ${cx + R - T - 1} ${rim}`} fill="none" stroke={light(glaze.color, 0.6)} strokeWidth="1.2" strokeOpacity=".75" strokeDasharray="34 18" className="ink-glow" />
        <g fill={dark(glaze.color, 0.32)} opacity=".6">
          {[0.3, 0.42, 0.54, 0.66].map((t) => {
            const [x, y] = at(t, R - T);
            return <circle key={t} cx={x} cy={y} r="2.8" />;
          })}
        </g>
      </Layer>

      <text x={cx - R} y={rim - 36} fontSize="9.5" fill="#8C7A56" opacity=".75" letterSpacing="2.4">
        SECTION · 中剖
      </text>
      <path d={`M${cx - R} ${rim - 26} h${R * 2}`} stroke="#8C7A56" strokeOpacity=".18" strokeDasharray="1 5" />

      {chips.map(([x, y], i) => {
        const anchor = [
          at(0.985, R - T),
          at(0.86, R - T / 2),
          at(0.79, R - T / 2),
          [cx + 72, bottom + 2],
          [cx + 40, bottom + 24]
        ][i];
        const on = i === idx;
        return (
          <g key={`a${i}`}>
            <path
              d={`M${anchor[0]} ${anchor[1]} L${x - 14} ${y}`}
              stroke={on ? GOLD : '#6F6553'}
              strokeWidth={on ? 1.1 : 0.8}
              fill="none"
              opacity={on ? 0.95 : 0.45}
            />
            <circle cx={anchor[0]} cy={anchor[1]} r={on ? 3 : 2} fill={on ? GOLD : '#8C8069'} />
            <Anno i={i} idx={idx} pick={pick} x={x} y={y} name={layers[i].name} en={layers[i].en} on={on} />
          </g>
        );
      })}
    </g>
  );
}

/* =================================================================
   贰 · 朱金漆木雕：一块花板的横剖
   ================================================================= */
function PlaqueSection({ layers, idx, pick }) {
  // 数据：0 贴金 / 1 描金 / 2 朱漆 / 3 漆灰 / 4 木胎
  const x0 = 126;
  const x1 = 402;
  const wave = (y, amp) =>
    `M${x0} ${y} C${x0 + 46} ${y - amp * 1.6} ${x0 + 92} ${y + amp * 0.9} ${x0 + 138} ${y - amp * 0.3} ` +
    `C${x0 + 184} ${y - amp * 1.5} ${x0 + 230} ${y + amp * 1.1} ${x0 + 276} ${y - amp * 0.4}`;

  const band = (y, th, amp) => `${wave(y, amp)} L${x1} ${y + th} L${x0} ${y + th} Z`;

  const levels = {
    4: { y: 368, th: 84, amp: 19 },
    3: { y: 272, th: 26, amp: 19 },
    2: { y: 208, th: 30, amp: 19 },
    1: { y: 158, th: 4, amp: 19 },
    0: { y: 118, th: 9, amp: 19 }
  };

  return (
    <g>
      {[4, 3, 2, 1, 0].map((i) => {
        const L = layers[i];
        const { y, th, amp } = levels[i];
        const on = i === idx;
        return (
          <Layer key={L.name} i={i} idx={idx} pick={pick}>
            <path d={band(y, th, amp)} fill={L.color} />
            <path d={wave(y, amp)} fill="none" stroke={dark(L.color, 0.45)} strokeWidth="1.4" strokeOpacity=".8" />
            <path d={`M${x0} ${y + th} H${x1}`} stroke={dark(L.color, 0.55)} strokeWidth="1.2" strokeOpacity=".55" />
            {i === 4 && (
              <g stroke={dark(L.color, 0.45)} strokeWidth="1" opacity=".45" fill="none">
                <path d={`M${x0 + 26} ${y + 32} C${x0 + 90} ${y + 14} ${x0 + 150} ${y + 46} ${x0 + 200} ${y + 28}`} />
                <path d={`M${x0 + 10} ${y + 58} C${x0 + 80} ${y + 40} ${x0 + 160} ${y + 70} ${x1 - 12} ${y + 52}`} />
              </g>
            )}
            {i === 3 && (
              <g fill={dark(L.color, 0.4)} opacity=".5">
                {Array.from({ length: 22 }).map((_, k) => (
                  <circle key={k} cx={x0 + 8 + ((k * 29) % (x1 - x0 - 16))} cy={y + 8 + ((k * 13) % 14)} r={1 + ((k * 7) % 2) * 0.6} />
                ))}
              </g>
            )}
            {i === 2 && (
              <path d={`M${x0 + 14} ${y + th - 9} C${x0 + 80} ${y + th - 21} ${x0 + 180} ${y + th - 5} ${x1 - 10} ${y + th - 13}`} fill="none" stroke="#F3C9B6" strokeOpacity=".18" strokeWidth="7" />
            )}
            {i === 1 && (
              <path d={wave(y, amp)} fill="none" stroke="#EBD08C" strokeWidth="1.6" strokeOpacity=".9" strokeDasharray="13 6" />
            )}
            {i === 0 && (
              <g>
                {[0.14, 0.33, 0.52, 0.71].map((t) => (
                  <rect key={t} x={x0 + (x1 - x0) * t} y={y - 2} width="24" height="7" fill="#F0D79A" opacity=".85" />
                ))}
              </g>
            )}
          </Layer>
        );
      })}

      {/* 板厚：给你一个「它是一块板」的底 */}
      <path d={`M${x0} ${levels[4].y + levels[4].th} H${x1} l-14 16 H${x0 - 14} Z`} fill="#5E4526" opacity=".5" />

      <text x={x0} y={levels[4].y + levels[4].th + 52} fontSize="9.5" fill="#8C7A56" opacity=".75" letterSpacing="2.4">
        SECTION · 木厚三分，漆金七分
      </text>

      {[4, 3, 2, 1, 0].map((i) => {
        const { y, th } = levels[i];
        const on = i === idx;
        const cy = y + Math.max(th, 8) / 2;
        return (
          <g key={`an${i}`}>
            <path d={`M${x1 + 6} ${cy} H460`} stroke={on ? GOLD : '#6F6553'} strokeWidth={on ? 1.1 : 0.8} opacity={on ? 0.95 : 0.45} />
            <Anno i={i} idx={idx} pick={pick} x={474} y={cy} name={layers[i].name} en={layers[i].en} on={on} />
          </g>
        );
      })}
    </g>
  );
}

/* =================================================================
   叁 · 泥金彩漆：一只圆奁拆成圆盘
   ================================================================= */
function CylinderStack({ layers, idx, pick }) {
  const cx = 300;
  const rx = 118;
  const ry = 34;
  const hgt = { 0: 6, 1: 14, 2: 6, 3: 26, 4: 48 };
  const gap = 34;
  const order = [4, 3, 2, 1, 0];
  let cursor = 424;
  const layout = {};
  order.forEach((i) => {
    layout[i] = { y: cursor - hgt[i] };
    cursor = cursor - hgt[i] - gap;
  });

  return (
    <g>
      {order.map((i) => {
        const L = layers[i];
        const { y } = layout[i];
        const on = i === idx;
        const h = hgt[i];
        let decor = null;
        if (i === 4) {
          decor = (
            <g fill="none" stroke={dark(L.color, 0.42)} strokeOpacity=".5" strokeWidth="1">
              <ellipse cx={cx} cy={y} rx={rx * 0.74} ry={ry * 0.74} />
              <ellipse cx={cx} cy={y} rx={rx * 0.44} ry={ry * 0.44} />
            </g>
          );
        } else if (i === 3) {
          decor = <path d={`M${cx - rx + 8} ${y + 3} A ${rx - 8} ${ry - 3} 0 0 0 ${cx + rx - 8} ${y + 3}`} fill="none" stroke="#8C7A62" strokeWidth="2.4" strokeOpacity=".32" />;
        } else if (i === 2) {
          decor = (
            <g fill="none" stroke="#C9A961" strokeWidth="1.3" strokeOpacity=".95">
              <ellipse cx={cx} cy={y} rx={rx * 0.66} ry={ry * 0.66} />
              <ellipse cx={cx} cy={y} rx={rx * 0.32} ry={ry * 0.32} />
            </g>
          );
        } else if (i === 1) {
          decor = (
            <g>
              <ellipse cx={cx} cy={y} rx={rx * 0.66} ry={ry * 0.66} fill="none" stroke="#E8CE8E" strokeWidth="5" />
              <ellipse cx={cx} cy={y} rx={rx * 0.66} ry={ry * 0.66} fill="none" stroke="#8A6E38" strokeWidth="1" strokeOpacity=".6" />
              <ellipse cx={cx} cy={y} rx={rx * 0.32} ry={ry * 0.32} fill="#E8CE8E" opacity=".92" />
              <ellipse cx={cx} cy={y - 1.5} rx={rx * 0.3} ry={ry * 0.28} fill="#F6E6B8" opacity=".85" />
            </g>
          );
        }
        return (
          <Layer key={L.name} i={i} idx={idx} pick={pick}>
            <path
              d={`M${cx - rx} ${y} L${cx - rx} ${y + h} A ${rx} ${ry} 0 0 0 ${cx + rx} ${y + h} L${cx + rx} ${y} A ${rx} ${ry} 0 0 1 ${cx - rx} ${y} Z`}
              fill={i === 0 ? 'rgba(246,238,216,.34)' : dark(L.color, 0.36)}
              stroke={on ? GOLD : 'none'}
              strokeWidth="1"
            />
            <ellipse
              cx={cx}
              cy={y}
              rx={rx}
              ry={ry}
              fill={L.color}
              fillOpacity={i === 0 ? 0.42 : 1}
              stroke={on ? GOLD : dark(L.color, 0.5)}
              strokeWidth={on ? 1.6 : 1}
              strokeOpacity={on ? 1 : 0.6}
            />
            {decor}
          </Layer>
        );
      })}
      {order.map((i) => {
        const on = i === idx;
        const cy = layout[i].y + hgt[i] / 2;
        const lx = layout[i].y + hgt[i] / 2 + 30 > 440 ? 440 : cy;
        return (
          <g key={`an${i}`}>
            <path d={`M${cx + rx + 6} ${cy} H460`} stroke={on ? GOLD : '#6F6553'} strokeWidth={on ? 1.1 : 0.8} opacity={on ? 0.95 : 0.45} />
            <Anno i={i} idx={idx} pick={pick} x={474} y={lx} name={layers[i].name} en={layers[i].en} on={on} />
          </g>
        );
      })}
      <text x={cx - rx} y={layout[4].y + 100} fontSize="9.5" fill="#8C7A56" letterSpacing="2.4" opacity=".75">
        EXPLODED · 由胎到光
      </text>
    </g>
  );
}

/* =================================================================
   肆 · 金银彩绣：一件嫁衣被剥成五片
   ================================================================= */
const GARMENT =
  'M0 -6 C-14 -12 -32 -10 -44 2 C-66 20 -92 54 -100 80 L-84 90 C-68 74 -56 58 -46 42 ' +
  'C-44 96 -46 162 -50 216 C-18 226 18 226 50 216 C46 162 44 96 46 42 ' +
  'C56 58 68 74 84 90 L100 80 C92 54 66 20 44 2 C32 -10 14 -12 0 -6 Z';

function GarmentStack({ layers, idx, pick }) {
  const base = { x: 232, y: 284 };
  const step = { x: 30, y: -34 };
  const s = 0.86;
  const order = [4, 3, 2, 1, 0];
  const rank = { 4: 0, 3: 1, 2: 2, 1: 3, 0: 4 };

  return (
    <g>
      {order.map((i) => {
        const L = layers[i];
        const k = rank[i];
        const tx = base.x + k * step.x;
        const ty = base.y + k * step.y;
        const isGold = i === 0;
        return (
          <Layer key={L.name} i={i} idx={idx} pick={pick}>
            <g transform={`translate(${tx} ${ty}) scale(${s})`}>
              {i === 4 ? (
                <path d={GARMENT} fill="#6B4A2E" fillOpacity=".14" stroke={L.color} strokeWidth="16" strokeOpacity=".9" />
              ) : (
                <path
                  d={GARMENT}
                  fill={isGold ? 'rgba(232,201,120,.10)' : L.color}
                  fillOpacity={isGold ? 1 : i === 3 ? 0.95 : 0.9}
                  stroke={isGold ? 'rgba(232,201,120,.42)' : dark(L.color, 0.34)}
                  strokeWidth={isGold ? 1.6 : 1.3}
                  strokeOpacity={isGold ? 1 : 0.5}
                  strokeDasharray={isGold ? '5 5' : undefined}
                />
              )}

              {i === 3 && (
                <g stroke={dark(L.color, 0.14)} strokeWidth=".8" opacity=".6">
                  {Array.from({ length: 10 }).map((_, k2) => (
                    <path key={k2} d={`M-38 ${34 + k2 * 19} H38`} />
                  ))}
                </g>
              )}

              {i === 2 && (
                <g>
                  {[
                    [-26, 128, '#B25046'],
                    [8, 150, '#C46A4A'],
                    [32, 126, '#9E4A3C'],
                    [-6, 180, '#B25046'],
                    [22, 190, '#C46A4A'],
                    [-34, 168, '#C46A4A']
                  ].map(([x, y, c], k2) => (
                    <ellipse key={k2} cx={x} cy={y} rx="13" ry="6" fill={c} transform={`rotate(${k2 % 2 ? 22 : -22} ${x} ${y})`} opacity=".92" />
                  ))}
                  <path d="M-32 168 C-16 180 12 182 28 166" fill="none" stroke="#8A3A2E" strokeWidth="1.1" opacity=".7" />
                </g>
              )}

              {i === 1 && (
                <g fill="none" stroke="#C2CFD2" strokeOpacity=".92" strokeWidth="1.7">
                  {[74, 94, 114, 134, 154, 174].map((y) => (
                    <path key={y} d={`M-36 ${y} q18 -9 36 0 q18 9 36 0`} />
                  ))}
                </g>
              )}

              {isGold && (
                <g fill="none" stroke="#E8C978" strokeWidth="2.6" strokeOpacity=".95" strokeLinecap="round">
                  <path d="M-5 -2 V214" />
                  <path d="M5 -2 V214" />
                  <path d="M-46 40 C-30 62 -16 76 0 80 C16 76 30 62 46 40" />
                  <path d="M-38 96 C-18 108 18 108 38 96" opacity=".85" />
                  <path d="M-30 40 C-16 54 -8 62 0 64 C8 62 16 54 30 40" opacity=".75" />
                  <path d="M-42 132 C-26 146 -12 152 0 152 C12 152 26 146 42 132" opacity=".6" />
                </g>
              )}
            </g>
          </Layer>
        );
      })}

      {order.map((i) => {
        const k = rank[i];
        const ty = base.y + k * step.y;
        const cy = ty + 70;
        const on = i === idx;
        return (
          <g key={`an${i}`}>
            <path d={`M${base.x + k * step.x + 88} ${cy - 4} H460`} stroke={on ? GOLD : '#6F6553'} strokeWidth={on ? 1.1 : 0.8} opacity={on ? 0.95 : 0.45} />
            <Anno i={i} idx={idx} pick={pick} x={474} y={cy} name={layers[i].name} en={layers[i].en} on={on} />
          </g>
        );
      })}

      <text x={104} y={504} fontSize="9.5" fill="#8C7A56" letterSpacing="2.4" opacity=".75">
        PEELED · 金线不穿布，是钉在布上的
      </text>
    </g>
  );
}

/* =================================================================
   伍 · 骨木镶嵌：嵌屏的横剖（槽深与片厚相等）
   ================================================================= */
function InlaySection({ layers, idx, pick }) {
  // 数据：0 罩漆 / 1 骨片 / 2 螺钿 / 3 木胎与槽 / 4 嵌缝
  const x0 = 122;
  const x1 = 400;
  const top = 392;
  const bot = 474;
  const g1 = { a: 166, b: 234, d: 34 };
  const g2 = { a: 266, b: 322, d: 26 };

  return (
    <g>
      {/* 叁 木胎与槽 */}
      <Layer i={3} idx={idx} pick={pick}>
        <path
          d={`M${x0} ${top} H${g1.a} V${top + g1.d} H${g1.b} V${top} H${x1} V${bot} H${x0} Z`}
          fill={layers[3].color}
        />
        <path
          d={`M${x0} ${top} H${g1.a} V${top + g1.d} H${g1.b} V${top} H${x1}`}
          fill="none"
          stroke={INKLINE}
          strokeWidth="1.4"
          strokeOpacity=".6"
        />
        <path d={`M${g2.a} ${top} V${top + g2.d} H${g2.b} V${top}`} fill="#6B4E2C" opacity=".6" />
        <path d={`M${g2.a} ${top} V${top + g2.d} H${g2.b}`} fill="none" stroke={INKLINE} strokeWidth="1.4" strokeOpacity=".6" />
        <g stroke="#6E5232" strokeWidth=".9" fill="none" opacity=".45">
          <path d={`M${x0 + 6} ${top + 56} C${x0 + 80} ${top + 48} ${x0 + 180} ${top + 66} ${x1 - 6} ${top + 54}`} />
          <path d={`M${x0 + 6} ${top + 68} C${x0 + 90} ${top + 60} ${x0 + 190} ${top + 76} ${x1 - 6} ${top + 64}`} />
        </g>
      </Layer>

      {/* 肆 嵌缝 */}
      <Layer i={4} idx={idx} pick={pick}>
        <g stroke={layers[4].color} strokeWidth="2.4" strokeOpacity=".95">
          <path d={`M${g1.a} ${top - 56} V${top - 56 + g1.d}`} />
          <path d={`M${g1.b} ${top - 56} V${top - 56 + g1.d}`} />
          <path d={`M${g2.a} ${top - 112} V${top - 112 + 30}`} />
          <path d={`M${g2.b} ${top - 112} V${top - 112 + 30}`} />
        </g>
      </Layer>

      {/* 贰 螺钿：贝片薄，先垫一层才与槽齐平 */}
      <Layer i={2} idx={idx} pick={pick}>
        <rect x={g2.a} y={top - 112} width={g2.b - g2.a} height="12" fill={layers[2].color} />
        <rect x={g2.a} y={top - 112} width={g2.b - g2.a} height="3" fill={light(layers[2].color, 0.5)} opacity=".85" />
        <rect x={g2.a + 2} y={top - 100} width={g2.b - g2.a - 4} height="18" fill="#8A7A5C" opacity=".55" />
        <path d={`M${g2.a + 8} ${top - 106} q18 8 ${g2.b - g2.a - 16} 0`} fill="none" stroke="#EDF6F7" strokeWidth="1.2" opacity=".8" />
      </Layer>

      {/* 壹 骨片：厚度与槽深相等，嵌进去正好齐平 */}
      <Layer i={1} idx={idx} pick={pick}>
        <rect x={g1.a} y={top - 56} width={g1.b - g1.a} height={g1.d} fill={layers[1].color} />
        <rect x={g1.a} y={top - 56} width={g1.b - g1.a} height="3.4" fill={light(layers[1].color, 0.6)} opacity=".9" />
        <path d={`M${g1.a} ${top - 56 + g1.d} H${g1.b}`} stroke="#B9AC8C" strokeWidth="1" />
        <path d={`M${g1.a + 10} ${top - 38} q20 -10 ${g1.b - g1.a - 20} 0`} fill="none" stroke="#D6C9A8" strokeWidth="1.2" opacity=".9" />
      </Layer>

      {/* 伍 罩漆：因为嵌面与木面齐平，这一层是平的一条 */}
      <Layer i={0} idx={idx} pick={pick}>
        <rect x={x0 - 16} y={top - 176} width={x1 - x0 + 32} height="7" fill={layers[0].color} fillOpacity=".9" />
        <rect x={x0 - 16} y={top - 176} width={x1 - x0 + 32} height="2" fill="#FFF9EA" opacity=".55" />
        <path d={`M${x0 - 16} ${top - 176} H${x1 + 16}`} stroke={GOLD} strokeOpacity=".3" strokeWidth="1" />
      </Layer>

      <text x={x0} y={bot + 44} fontSize="9.5" fill="#8C7A56" letterSpacing="2.4" opacity=".75">
        SECTION · 槽深＝片厚，嵌面与木面齐平
      </text>

      {/* 槽深与片厚：一对尺寸线，说明为什么嵌面是平的 */}
      <g opacity={idx === 1 || idx === 3 ? 0.95 : 0.5}>
        <path d={`M${g1.b + 16} ${top - 56} V${top - 56 + g1.d}`} stroke="#8C7A56" strokeWidth=".9" />
        <path d={`M${g1.b + 12} ${top - 56} h8 M${g1.b + 12} ${top - 56 + g1.d} h8`} stroke="#8C7A56" strokeWidth=".9" />
        <text x={g1.b + 22} y={top - 34} fontSize="8.5" fill="#B9A98A" letterSpacing="1">
          片厚
        </text>
        <path d={`M${g1.b + 64} ${top} V${top + g1.d}`} stroke="#8C7A56" strokeWidth=".9" />
        <path d={`M${g1.b + 60} ${top} h8 M${g1.b + 60} ${top + g1.d} h8`} stroke="#8C7A56" strokeWidth=".9" />
        <text x={g1.b + 70} y={top + 22} fontSize="8.5" fill="#B9A98A" letterSpacing="1">
          槽深
        </text>
      </g>

      {[
        [0, 216],
        [2, 280],
        [1, 340],
        [3, 414],
        [4, 470]
      ].map(([i, cy]) => {
        const on = i === idx;
        // 嵌缝在槽壁上，引线直接从缝里拉出来
        const from = i === 4 ? [g1.b + 2, top - 56 + 6] : [x1 + 6, cy];
        return (
          <g key={`an${i}`}>
            <path
              d={`M${from[0]} ${from[1]} H460`}
              stroke={on ? GOLD : '#6F6553'}
              strokeWidth={on ? 1.1 : 0.8}
              opacity={on ? 0.95 : 0.45}
            />
            <Anno i={i} idx={idx} pick={pick} x={474} y={cy} name={layers[i].name} en={layers[i].en} on={on} />
          </g>
        );
      })}
    </g>
  );
}

const RENDER = {
  yueyao: BowlCut,
  zhujin: PlaqueSection,
  nijin: CylinderStack,
  jinyin: GarmentStack,
  guumu: InlaySection
};

export default function CraftAnatomy({ craftKey = 'yueyao' }) {
  const data = INK[craftKey] || INK.yueyao;
  const anat = data.anatomy;
  const layers = anat.layers;
  const total = layers.length;
  const [idx, setIdx] = useState(0);
  const [auto, setAuto] = useState(true);
  const timer = useRef(0);
  const Stage = RENDER[craftKey] || BowlCut;

  useEffect(() => {
    setIdx(0);
    setAuto(true);
  }, [craftKey]);

  useEffect(() => {
    if (!auto || total < 2) return undefined;
    timer.current = window.setTimeout(() => setIdx((i) => (i + 1) % total), 4200);
    return () => window.clearTimeout(timer.current);
  }, [auto, idx, total]);

  const pick = useCallback((i) => {
    window.clearTimeout(timer.current);
    setAuto(false);
    setIdx(i);
  }, []);

  const cur = layers[idx];

  return (
    <div className="an">
      <div className="an-head">
        <span className="an-kicker">器 物 构 成</span>
        <h3>{anat.title}</h3>
        <span className="an-en">{data.en}</span>
      </div>

      <div className="an-body">
        <div className="an-stage" onMouseEnter={() => setAuto(false)} onMouseLeave={() => setAuto(true)}>
          <svg viewBox="0 0 660 520" className="an-svg" role="img" aria-label={`${anat.title}：${cur.name}`}>
            <Stage layers={layers} idx={idx} pick={pick} />
          </svg>
          <span className="an-hint">{auto ? '逐层剥离中' : '点一层看一层'}</span>
        </div>

        <div className="an-side">
          <div className="an-side-head">
            <span className="an-no">{String(idx + 1).padStart(2, '0')}</span>
            <b>{cur.name}</b>
            <span className="an-en2">{cur.en}</span>
          </div>
          <p>{cur.desc}</p>
          {cur.role && (
            <p className="an-role">
              <span>作用</span>
              {cur.role}
            </p>
          )}

          <ol className="an-list">
            {layers.map((l, i) => (
              <li key={l.name}>
                <button
                  className={`an-item${i === idx ? ' on' : ''}`}
                  onClick={() => pick(i)}
                  aria-current={i === idx ? 'true' : undefined}
                >
                  <span className="an-swatch" style={{ background: l.color }} aria-hidden="true" />
                  <span className="an-item-name">{l.name}</span>
                  <span className="an-item-en">{l.en}</span>
                </button>
              </li>
            ))}
          </ol>

          <p className="an-note">{anat.note}</p>
        </div>
      </div>
    </div>
  );
}
