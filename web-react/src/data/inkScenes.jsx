/**
 * 五大技艺 · 水墨长卷的图形素材
 *
 * 画法说明：
 * 1. 不画白描轮廓再填色，而是用「墨块 + 淡赭 + 花青」三层叠压——
 *    人物作剪影，器物只勾关键一两笔，剩下交给留白，接近写意人物的处理。
 * 2. 所有人物的脚都落在 y=540 这条地平线上；视平线在 430，
 *    横向按 1200 一段排布，正好是长卷一景的宽度。
 * 3. 全部为矢量示意，非文物实拍；工序顺序取自 data/site.js 的 craftSteps。
 */

const INKBLK = '#26221B';
const INK2 = '#4A4438';
const WASH = '#7E9A94';
const WASH2 = '#B9AE93';
const OCHRE = '#A8865C';
const VERM = '#A2402D';
const BONE = '#DECFB2';

const GROUND = 540;

/* 局部特写（画中画）：由长卷左下角的「细部」窗格调用 */
import { DETAILS } from './inkDetails.jsx';

/* 人物：骨骼式剪影，由 inkFigure 每帧解 IK 驱动 */
import { Figure, handPos } from './inkFigure.jsx';

/* ---------------- 器物与陈设 ---------------- */
/* 木锤：以「握点」为轴起落，锤头正好落在凿尾上。
   写法要点：外层 g 负责摆位与倾角，内层 .ink-strike 只做旋转，
   旋转原点用 fill-box 的 50% 0%（即握点），锤才不会绕着自己乱转。 */
export function Mallet({ x, y, len = 44, base = 0, scl = 1, head = '#4A3A2A' }) {
  /* 扬起的方向＝base 的符号取反方向再放大：base 指向凿尾，反着抬才是「举起来」。
     这样同一套 keyframes 在镜像与未镜像的两景里都能正确起落。 */
  const lk = (base >= 0 ? 1 : -1) * 26;
  return (
    <g transform={`translate(${x} ${y}) rotate(${base}) scale(${scl})`}>
      <g className="ink-strike" style={{ '--lk': `${lk}deg` }}>
        <path d={`M0 2 L0 ${len}`} stroke="#8C7050" strokeWidth="4.6" strokeLinecap="round" />
        <path d={`M0 4 L0 ${len - 2}`} stroke="#C4A87C" strokeWidth="1.4" strokeLinecap="round" opacity=".55" />
        <rect x="-9.5" y={len} width="19" height="15" rx="2" fill={head} />
        <rect x="-9.5" y={len} width="19" height="4.4" rx="1.4" fill="#6E5A42" opacity=".8" />
        <path d={`M-9.5 ${len + 11} h19`} stroke="#2E2418" strokeWidth="1.2" opacity=".8" />
      </g>
    </g>
  );
}

/* 凿子：给定「锤落点」与「刃口落点」两个屏幕坐标，木柄、铁刃、刃口按同一条直线生成。
   之所以用两点直接定线，是因为手的位置由 Person 内部的 K=1.34 放大推出来，
   在 JSX 里手写坐标很容易与拳心错开——写成两点定线，柄必然穿过拳心。 */
export function Chisel({ bx, by, tx, ty, grip = 0.72 }) {
  const dx = tx - bx;
  const dy = ty - by;
  const L = Math.hypot(dx, dy) || 1;
  const ux = dx / L;
  const uy = dy / L;
  const hx = bx + ux * L * grip;
  const hy = by + uy * L * grip;
  return (
    <g>
      {/* 木柄（比板色深，才看得见） */}
      <path d={`M${bx} ${by} L${hx} ${hy}`} stroke="#3E2A18" strokeWidth="6.4" strokeLinecap="round" />
      <path d={`M${bx} ${by} L${hx} ${hy}`} stroke="#9A7550" strokeWidth="2.8" strokeLinecap="round" />
      {/* 铁刃 */}
      <path d={`M${hx} ${hy} L${tx} ${ty}`} stroke="#5D6C72" strokeWidth="4.6" strokeLinecap="round" />
      <path d={`M${hx} ${hy} L${tx} ${ty}`} stroke="#CBD9DB" strokeWidth="1.5" strokeLinecap="round" />
      {/* 箍 */}
      <circle cx={hx} cy={hy} r="3.6" fill="#A8823F" />
      <circle cx={hx} cy={hy} r="1.5" fill="#D8B465" opacity=".8" />
      {/* 刃口：一点亮，表示正吃进木头 */}
      <circle cx={tx} cy={ty} r="2.6" fill="#FAFCFC" opacity=".92" />
    </g>
  );
}

/* 「一人一锤一凿」的整套摆位：只给刃口落点，其余全部反推。
   拳心握凿 → 凿尾露在拳后 → 锤头落在凿尾 → 锤轴从举起的拳连过去。
   这样增删改景时只要改一个点，锤、凿、手不会再各自飘。 */
export function strikeRig({ x, y = GROUND, s = 1, flip = false, tip, out = 21, scl = 1.04 }) {
  const h1 = handPos('hew', 0, { x, y, s, flip });
  const h2 = handPos('hew', 1, { x, y, s, flip });
  const dx = tip[0] - h2[0];
  const dy = tip[1] - h2[1];
  const L = Math.hypot(dx, dy) || 1;
  const ux = dx / L;
  const uy = dy / L;
  const bx = h2[0] - ux * out;
  const by = h2[1] - uy * out;
  const mx = bx - h1[0];
  const my = by - h1[1];
  const mLen = Math.hypot(mx, my) || 1;
  const base = (Math.atan2(-mx, my) * 180) / Math.PI;
  return {
    chisel: { bx, by, tx: tip[0], ty: tip[1], grip: L / (L + out) },
    mallet: { x: h1[0], y: h1[1], base, len: mLen / scl - 7.5, scl },
    h1,
    h2
  };
}

export function Kiln({ x, y = GROUND, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="6" cy="4" rx="152" ry="15" fill="#4A3620" opacity=".18" />

      {/* 窑身：馒头窑，砖砌的壳 */}
      <path d="M-132 0 C-132 -94 -72 -142 0 -142 C72 -142 132 -94 132 0 Z" fill="#57503F" />
      <path d="M-132 0 C-132 -94 -72 -142 0 -142 C72 -142 132 -94 132 0" fill="none" stroke="#2B2419" strokeWidth="2.2" strokeOpacity=".55" />
      <path d="M-92 -104 C-56 -126 -20 -134 10 -132 C44 -130 80 -116 104 -94 C64 -112 20 -116 -18 -108 C-52 -101 -76 -94 -92 -104 Z" fill="#6E6553" opacity=".55" />
      <g stroke="#2B2419" strokeOpacity=".2" strokeWidth="1.2" fill="none">
        <path d="M-120 -32 C-70 -48 70 -48 120 -32" />
        <path d="M-108 -66 C-64 -82 64 -82 108 -66" />
        <path d="M-86 -96 C-48 -110 48 -110 86 -96" />
        <path d="M-58 -18 v-14 M-18 -24 v-24 M26 -24 v-24 M68 -18 v-14" />
      </g>

      {/* 烟囱：从窑顶长出来，不是飘在旁边 */}
      <path d="M30 -124 C34 -148 38 -166 40 -184 L74 -184 C74 -164 72 -146 68 -122 Z" fill="#57503F" />
      <path d="M30 -124 C34 -148 38 -166 40 -184 L74 -184 C74 -164 72 -146 68 -122" fill="none" stroke="#2B2419" strokeWidth="1.8" strokeOpacity=".5" />
      <path d="M36 -184 h42" stroke="#2B2419" strokeWidth="3" strokeOpacity=".55" strokeLinecap="round" />

      {/* 窑门 */}
      <path d="M-46 0 C-46 -64 -24 -88 0 -88 C24 -88 46 -64 46 0 Z" fill="#1B150F" />
      <path d="M-46 0 C-46 -64 -24 -88 0 -88 C24 -88 46 -64 46 0" fill="none" stroke="#8A6234" strokeWidth="2.6" strokeOpacity=".5" />

      {/* 火：不画一整团，只画三簇火舌与炉底的暖光 */}
      <ellipse cx="0" cy="-22" rx="36" ry="24" fill="#B4551F" opacity=".28" className="ink-fire" />
      <g className="ink-fire">
        <path d="M-20 0 C-24 -16 -14 -28 -6 -18 C-2 -34 10 -32 10 -16 C12 -22 20 -18 16 -2 C10 4 -14 4 -20 0 Z" fill="#E8A24A" opacity=".68" />
        <path d="M-8 -2 C-10 -12 -4 -18 0 -10 C4 -18 10 -12 8 -2 Z" fill="#F5D9A0" opacity=".7" />
      </g>
      <circle cx="0" cy="-34" r="3" fill="#F0C98A" opacity=".55" />
      <circle cx="-34" cy="-58" r="2" fill="#F0C98A" opacity=".4" />
      <circle cx="30" cy="-74" r="1.6" fill="#F0C98A" opacity=".35" />
    </g>
  );
}

/** 青瓷碗：圈足着地，口沿是一枚椭圆，碗身向内收 */
export function Bowl({ x, y = GROUND, s = 1, carved = false, glaze = '#8FB6A8', rim = '#5E8B7C' }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="1" cy="1" rx="32" ry="7" fill="#4A3620" opacity=".16" />
      <path d="M-31 -44 C-29 -18 -16 0 0 0 C16 0 29 -18 31 -44 Z" fill={glaze} />
      <path d="M-31 -44 C-29 -18 -16 0 0 0 C16 0 29 -18 31 -44" fill="none" stroke="#2E5A4C" strokeWidth="1.2" strokeOpacity=".45" />
      <ellipse cx="0" cy="-44" rx="31" ry="8.5" fill={rim} />
      <ellipse cx="0" cy="-44" rx="22" ry="5" fill="#22352F" opacity=".55" />
      <path d="M-24 -40 C-22 -24 -14 -10 -6 -4" fill="none" stroke="#EAF7F0" strokeWidth="2" strokeOpacity=".45" strokeLinecap="round" />
      {carved && (
        <g stroke="#2E5A4C" strokeWidth="1.2" strokeOpacity=".6" fill="none">
          <path d="M-18 -38 C-16 -24 -12 -12 -8 -6" />
          <path d="M-6 -40 C-5 -26 -4 -14 -3 -4" />
          <path d="M6 -40 C7 -26 8 -14 9 -5" />
          <path d="M18 -38 C19 -24 20 -14 21 -7" />
        </g>
      )}
    </g>
  );
}

export function Wheel({ x, y = GROUND, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* 轮盘 */}
      <ellipse cx="0" cy="-56" rx="66" ry="15" fill="#6B5C46" opacity=".9" />
      <ellipse cx="0" cy="-56" rx="66" ry="15" fill="none" stroke={INKBLK} strokeWidth="1.6" strokeOpacity=".5" />
      <path d="M-52 -56 C-52 -30 -28 -18 0 -18 C28 -18 52 -30 52 -56" fill="none" stroke={INK2} strokeWidth="2" strokeOpacity=".55" />
      <path d="M0 -56 v-30" stroke={INK2} strokeWidth="5" strokeLinecap="round" opacity=".8" />
      <g className="ink-spin">
        <ellipse cx="0" cy="-70" rx="7" ry="2" fill="#E7DCC4" opacity=".7" />
      </g>
    </g>
  );
}

export function Basin({ x, y = GROUND, w = 104, h = 38 }) {
  const hw = w / 2;
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="2" cy="3" rx={hw + 10} ry="9" fill="#4A3620" opacity=".18" />
      {/* 外壁 */}
      <path d={`M${-hw} ${-h} L${-hw + 10} 0 L${hw - 10} 0 L${hw} ${-h} Z`} fill="#6E6656" />
      <path d={`M${-hw} ${-h} L${-hw + 10} 0 L${-hw + 17} 0 L${-hw + 8} ${-h} Z`} fill="#433C31" opacity=".5" />
      {/* 口沿与内壁 */}
      <ellipse cx="0" cy={-h} rx={hw} ry="10" fill="#8A8271" />
      <ellipse cx="0" cy={-h + 1} rx={hw - 7} ry="7.6" fill="#3A443E" />
      {/* 水面 */}
      <ellipse cx="0" cy={-h + 1.6} rx={hw - 10} ry="6" fill="#7FA79B" opacity=".62" />
      <ellipse cx="-7" cy={-h + 0.4} rx="13" ry="2.2" fill="#CFE3DA" opacity=".5" />
      {/* 壁上高光 */}
      <path d={`M${-hw + 7} ${-h + 9} L${-hw + 13} -4`} stroke="#FFFFFF" strokeOpacity=".14" strokeWidth="5" strokeLinecap="round" />
    </g>
  );
}

export function Jar({ x, y = GROUND, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="2" cy="1" rx="21" ry="6" fill="#4A3620" opacity=".2" />
      {/* 罐身：鼓腹、收颈 */}
      <path d="M-14 0 C-23 -10 -25 -27 -17 -39 C-11 -47 11 -47 17 -39 C25 -27 23 -10 14 0 Z" fill="#6B6353" opacity=".95" />
      <path d="M-14 0 C-23 -10 -25 -27 -17 -39 C-11 -47 11 -47 17 -39 C25 -27 23 -10 14 0" fill="none" stroke="#2B2419" strokeWidth="1.2" strokeOpacity=".4" />
      {/* 肩线 */}
      <path d="M-22 -30 C-12 -26 12 -26 22 -30" fill="none" stroke="#2B2419" strokeWidth="1.1" strokeOpacity=".3" />
      {/* 口沿 */}
      <ellipse cx="0" cy="-41" rx="10.5" ry="4.2" fill="#847B68" />
      <ellipse cx="0" cy="-41" rx="6.6" ry="2.6" fill="#3E362C" opacity=".8" />
      {/* 釉光 */}
      <path d="M-12 -14 C-15 -24 -13 -34 -8 -38" fill="none" stroke="#D8CCB0" strokeWidth="2.4" strokeOpacity=".18" strokeLinecap="round" />
    </g>
  );
}

export function Basket({ x, y = GROUND, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="1" cy="1" rx="24" ry="6" fill="#4A3620" opacity=".16" />
      <path d="M-20 0 L-15 -22 h30 l5 22 z" fill={OCHRE} opacity=".85" />
      <path d="M-17 -6 h34" stroke={INKBLK} strokeWidth="1" strokeOpacity=".35" />
      <path d="M-15 -22 C-8 -34 8 -34 15 -22" fill="none" stroke={OCHRE} strokeWidth="2" opacity=".8" />
    </g>
  );
}

export function Bench({ x, y = GROUND, w = 240, h = 70 }) {
  const hw = w / 2;
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* 落地影 */}
      <ellipse cx="3" cy="4" rx={hw + 16} ry="11" fill="#4A3620" opacity=".18" />
      {/* 台面：后缘略窄，给一点俯角 */}
      <path d={`M${-hw + 10} ${-h - 7} L${hw - 10} ${-h - 7} L${hw} ${-h} L${-hw} ${-h} Z`} fill="#8A7454" />
      {/* 前缘厚度 */}
      <path d={`M${-hw} ${-h} L${hw} ${-h} L${hw} ${-h + 11} L${-hw} ${-h + 11} Z`} fill="#5B4935" />
      <path d={`M${-hw} ${-h + 11} H${hw}`} stroke="#3E2C1C" strokeWidth="1.4" strokeOpacity=".45" />
      <path d={`M${-hw + 16} ${-h - 3} H${hw - 16}`} stroke="#4A3A2A" strokeWidth=".9" strokeOpacity=".22" />
      {/* 后腿淡、前腿实 */}
      <path d={`M${-hw + 24} ${-h + 11} v${h - 11}`} stroke="#4A3A2A" strokeWidth="7" strokeLinecap="round" opacity=".5" />
      <path d={`M${hw - 24} ${-h + 11} v${h - 11}`} stroke="#4A3A2A" strokeWidth="7" strokeLinecap="round" opacity=".5" />
      <path d={`M${-hw + 36} ${-h + 11} v${h - 11}`} stroke="#6E5A42" strokeWidth="9" strokeLinecap="round" />
      <path d={`M${hw - 36} ${-h + 11} v${h - 11}`} stroke="#6E5A42" strokeWidth="9" strokeLinecap="round" />
      {/* 腿间横枨 */}
      <path d={`M${-hw + 32} ${-h / 2 - 4} H${hw - 32}`} stroke="#5B4935" strokeWidth="3.2" strokeOpacity=".75" />
    </g>
  );
}

export function Rack({ x, y = GROUND, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="2" rx="66" ry="8" fill="#4A3620" opacity=".14" />
      <path d="M-52 0 v-86 M52 0 v-86 M-52 -56 h104 M-52 -86 h104" stroke="#6E5A42" strokeWidth="4" strokeLinecap="round" />
      {[-34, 0, 34].map((dx, i) => (
        <g key={dx} transform={`translate(${dx} ${-56 + (i % 2) * 2})`}>
          <path d="M-13 -4 C-11 -14 -5 -18 0 -18 C5 -18 11 -14 13 -4 Z" fill="#CFE3DA" opacity=".85" />
          <ellipse cx="0" cy="-18" rx="13" ry="3.4" fill="#9FBEB4" />
        </g>
      ))}
    </g>
  );
}

export function Box({ x, y = GROUND, s = 1, body = '#4A2A22', lid = null }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-58 0 L-58 -34 L58 -34 L58 0 Z" fill={body} />
      <path d="M-62 -34 L-62 -48 L62 -48 L62 -34 Z" fill={lid || body} opacity=".92" />
      <path d="M-62 -48 L-62 -34 L62 -34 L62 -48" fill="none" stroke={INKBLK} strokeWidth="1.4" strokeOpacity=".45" />
      <path d="M-58 -34 h116" stroke="#000" strokeOpacity=".25" strokeWidth="1.6" />
    </g>
  );
}

export function Panel({ x, y = GROUND, s = 1, fill = '#7A4C33', carved = false }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="6" cy="4" rx="104" ry="12" fill="#4A3620" opacity=".18" />
      <path d="M-96 0 L-96 -128 L96 -128 L96 0 Z" fill={fill} />
      <path d="M-96 0 L-96 -128 L96 -128 L96 0 Z" fill="none" stroke={INKBLK} strokeWidth="2.2" strokeOpacity=".62" />
      <path d="M-88 -8 L-88 -120 L88 -120 L88 -8 Z" fill="none" stroke="#000" strokeOpacity=".3" strokeWidth="1.6" />
      <path d="M-78 -16 L-78 -112 L78 -112 L78 -16 Z" fill="#000" fillOpacity=".07" />
      {carved && (
        /* 折枝花：一枝斜出、两叶、一朵五瓣花，是朱金花板上最常见的起稿纹样 */
        <g fill="none" stroke="#2E1D10" strokeOpacity=".5" strokeWidth="1.8" strokeLinecap="round">
          <path d="M-48 -14 C-26 -28 -8 -44 8 -52" />
          <path d="M-22 -22 C-20 -34 -12 -40 -4 -38" />
          <ellipse cx="-30" cy="-27" rx="10" ry="5" transform="rotate(-30 -30 -27)" />
          <ellipse cx="-12" cy="-39" rx="9" ry="4.5" transform="rotate(-26 -12 -39)" />
          <path d="M8 -52 C16 -60 22 -66 28 -70" />
          <g transform="translate(32 -72)">
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse key={a} cx="0" cy="-9" rx="5" ry="8.5" transform={`rotate(${a})`} />
            ))}
            <circle r="3" fill="#2E1D10" stroke="none" opacity=".45" />
          </g>
        </g>
      )}
      <path d="M-72 0 v-10 M72 0 v-10" stroke="#5B4935" strokeWidth="7" strokeLinecap="round" />
    </g>
  );
}

export function Hoop({ x = 0, y = -60, r = 44, s = 1, fill = '#D8CCB0', motif = 'gold' }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx="0" cy="0" r={r} fill={fill} />
      <circle cx="0" cy="0" r={r} fill="none" stroke="#7C5A34" strokeWidth="3.6" />
      <circle cx="0" cy="0" r={r - 7} fill="none" stroke="#7C5A34" strokeWidth="1" opacity=".45" />
      <g transform={`scale(${r / 46})`} fill="none" strokeLinecap="round">
        {motif === 'gold' && (
          <g stroke="#C9A961" strokeWidth="2.4">
            <path d="M-26 8 C-14 -14 10 -18 24 -2" />
            <path d="M-14 2 C-12 -8 -4 -12 2 -8" />
          </g>
        )}
        {motif === 'silver' && (
          <g stroke="#B9C6C8" strokeWidth="2.2">
            <path d="M-26 8 C-14 -14 10 -18 24 -2" />
            <path d="M-16 14 C-2 6 14 6 26 12" />
          </g>
        )}
        {motif === 'color' && (
          <g>
            <path d="M-24 12 C-10 -12 12 -16 24 2" stroke="#5B7A5E" strokeWidth="2" />
            <path d="M-16 2 C-6 -12 8 -12 14 0 C6 8 -8 10 -16 2 Z" fill={VERM} opacity=".7" stroke="none" />
            <circle cx="16" cy="-8" r="4" fill="#C9A961" stroke="none" opacity=".8" />
          </g>
        )}
      </g>
    </g>
  );
}

export function Tree({ x, y = GROUND, s = 1, o = 0.5 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <path d="M0 0 C-4 -40 -6 -64 -2 -92" fill="none" stroke={INK2} strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="-6" cy="-104" rx="30" ry="18" fill={WASH} opacity=".5" />
      <ellipse cx="14" cy="-92" rx="22" ry="13" fill={WASH} opacity=".4" />
    </g>
  );
}

/* ---------------- 远景（固定层，随进度做视差） ---------------- */
/** 山形：一列峰头，侧边陡、峰顶收平——像远处的山脊，不像草丘 */
function ridge(pks, base) {
  let d = `M${pks[0].x - 90} ${base}`;
  for (const k of pks) {
    d += ` C${k.x - k.w * 0.58} ${base - k.h * 0.24} ${k.x - k.w * 0.32} ${base - k.h} ${k.x} ${base - k.h}`;
    d += ` C${k.x + k.w * 0.24} ${base - k.h} ${k.x + k.w * 0.52} ${base - k.h * 0.26} ${k.x + k.w} ${base}`;
  }
  const last = pks[pks.length - 1];
  return `${d} L${last.x + last.w + 90} ${base} Z`;
}

const RIDGE_FAR = [
  { x: 60, h: 62, w: 440 },
  { x: 520, h: 90, w: 420 },
  { x: 980, h: 56, w: 400 }
];
const RIDGE_MID = [
  { x: -40, h: 34, w: 360 },
  { x: 330, h: 58, w: 380 },
  { x: 740, h: 42, w: 360 },
  { x: 1100, h: 30, w: 300 }
];
const RIDGE_NEAR = [
  { x: 220, h: 20, w: 560 },
  { x: 780, h: 24, w: 500 }
];

export function Mountains() {
  return (
    <g>
      <defs>
        <linearGradient id="ink-hill-far" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4E6A66" stopOpacity="0.22" />
          <stop offset="0.55" stopColor="#78938C" stopOpacity="0.12" />
          <stop offset="1" stopColor="#B9C8BE" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="ink-hill-near" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3E5D58" stopOpacity="0.34" />
          <stop offset="0.62" stopColor="#6E8B84" stopOpacity="0.13" />
          <stop offset="1" stopColor="#AFC1B6" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="ink-hill-earth" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8C7B5C" stopOpacity="0.22" />
          <stop offset="1" stopColor="#B6A585" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="ink-mist" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#EDE3CB" stopOpacity="0" />
          <stop offset="0.45" stopColor="#EDE3CB" stopOpacity="0.72" />
          <stop offset="1" stopColor="#EDE3CB" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id="ink-mist-2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#EDE3CB" stopOpacity="0" />
          <stop offset="0.5" stopColor="#EDE3CB" stopOpacity="0.34" />
          <stop offset="1" stopColor="#EDE3CB" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* 淡月：只留一圈更暖的纸色，不当月亮画 */}
      <circle cx="248" cy="150" r="46" fill="#D8C49A" opacity="0.18" />
      <circle cx="248" cy="150" r="46" fill="none" stroke="#B79E6E" strokeOpacity="0.12" strokeWidth="1.4" />
      <circle cx="248" cy="150" r="64" fill="#CBB98D" opacity="0.05" />

      {/* 三层山，底边由渐变收进纸里，不留硬地平线 */}
      <path d={ridge(RIDGE_FAR, 428)} fill="url(#ink-hill-far)" />
      <path d={ridge(RIDGE_MID, 434)} fill="url(#ink-hill-near)" />
      <path d={ridge(RIDGE_NEAR, 440)} fill="url(#ink-hill-earth)" />

      {/* 山脊上的苔点：几粒浓墨，远山才不是一块色 */}
      <g fill="#3E5D58" opacity="0.2">
        {RIDGE_MID.map((k) => (
          <ellipse key={`d${k.x}`} cx={k.x + 6} cy={434 - k.h + 3} rx="5" ry="1.7" />
        ))}
        {RIDGE_FAR.filter((k) => k.h > 70).map((k) => (
          <ellipse key={`f${k.x}`} cx={k.x - 8} cy={428 - k.h + 2} rx="4" ry="1.5" />
        ))}
      </g>

      {/* 皴擦：几道拉长的淡墨线，交代山势 */}
      <g stroke="#3E5D58" strokeOpacity="0.07" strokeWidth="3.4" fill="none" strokeLinecap="round">
        <path d="M300 408 C330 386 366 378 396 386" />
        <path d="M560 396 C592 372 630 366 664 376" />
        <path d="M906 388 C940 366 978 362 1010 374" />
        <path d="M176 418 C204 400 238 396 264 404" />
      </g>

      {/* 水面：横向短笔 */}
      <g stroke="#5D7E76" strokeOpacity="0.28" strokeWidth="1.2" fill="none" strokeLinecap="round">
        <path d="M806 452 q30 -7 60 0" />
        <path d="M866 470 q30 -7 60 0" />
        <path d="M780 488 q26 -6 52 0" />
        <path d="M900 498 q30 -7 60 0" />
        <path d="M838 516 q26 -6 52 0" />
      </g>

      {/* 雾带：压住山脚，山与地由此接上；再横一道，把山分成前后 */}
      <rect x="-60" y="392" width="1330" height="42" fill="url(#ink-mist)" />
      <rect x="-60" y="312" width="1330" height="54" fill="url(#ink-mist-2)" />

      {/* 飞鸟 */}
      <g stroke="#4A4438" strokeOpacity="0.3" strokeWidth="1.4" fill="none" strokeLinecap="round">
        <path d="M868 262 q7 -7 14 0" />
        <path d="M896 248 q6 -6 12 0" />
        <path d="M850 238 q5 -5 10 0" />
      </g>
    </g>
  );
}

export function GroundWash() {
  return (
    <g>
      {/* 地面：一片淡赭，靠边渐隐，像纸上晕开的一层 */}
      <ellipse cx="600" cy={GROUND + 26} rx="620" ry="86" fill="#B9AE93" opacity="0.16" />
      <path
        d={`M20 ${GROUND} C240 ${GROUND - 10} 420 ${GROUND + 8} 600 ${GROUND} C790 ${GROUND - 8} 980 ${GROUND + 10} 1180 ${GROUND}`}
        fill="none" stroke="#4A4438" strokeWidth="1.6" strokeOpacity="0.3"
      />
      <path
        d={`M120 ${GROUND + 6} C300 ${GROUND - 2} 420 ${GROUND + 12} 600 ${GROUND + 4}`}
        fill="none" stroke="#4A4438" strokeWidth="1" strokeOpacity="0.16"
      />

      {/* 前景：草簇、碎石、远水 */}
      <g stroke="#4A4438" strokeOpacity="0.28" strokeWidth="1.6" fill="none" strokeLinecap="round">
        <path d="M148 592 C152 576 150 566 144 556" />
        <path d="M156 592 C160 578 164 570 170 564" />
        <path d="M162 592 C166 582 174 576 182 574" />
        <path d="M700 604 C704 588 702 578 696 568" />
        <path d="M708 604 C712 590 716 582 722 576" />
        <path d="M1010 588 C1014 572 1012 562 1006 552" />
        <path d="M1018 588 C1022 574 1026 566 1032 560" />
      </g>
      <g fill="#8C7B5C" opacity="0.26">
        <ellipse cx="252" cy="598" rx="16" ry="6" />
        <ellipse cx="286" cy="606" rx="10" ry="4" />
        <ellipse cx="880" cy="596" rx="14" ry="5" />
        <ellipse cx="936" cy="606" rx="9" ry="4" />
      </g>
      <g stroke="#5D7E76" strokeOpacity="0.22" strokeWidth="1" fill="none" strokeLinecap="round">
        <path d="M330 618 q20 -5 40 0" />
        <path d="M520 626 q20 -5 40 0" />
        <path d="M780 620 q20 -5 40 0" />
      </g>
      {/* 底边淡出：画卷在下方化进纸里 */}
      <rect x="0" y="596" width="1200" height="44" fill="url(#ink-bottom-fade)" />
      <defs>
        <linearGradient id="ink-bottom-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E9DEC6" stopOpacity="0" />
          <stop offset="1" stopColor="#E9DEC6" stopOpacity="0.85" />
        </linearGradient>
      </defs>
    </g>
  );
}

/* ============================================================
   一、越窑青瓷
   ============================================================ */
/* ---------------- 环境元件（把画面填满，别让人物孤零零站在空白里） ---------------- */

/** 升腾的蒸汽 / 窑气 */
export function Steam({ x, y = GROUND, s = 1, o = 0.3 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} fill="none" stroke={INK2} strokeWidth="1.8" strokeLinecap="round">
      <path d="M0 0 C-9 -14 6 -24 0 -38 C-6 -50 5 -60 -2 -76" className="ink-smoke" />
      <path d="M15 2 C9 -10 22 -20 16 -34 C10 -46 21 -56 15 -72" className="ink-smoke" style={{ animationDelay: '-2.2s' }} />
      <path d="M-14 4 C-20 -8 -8 -18 -14 -32 C-20 -44 -10 -52 -16 -66" className="ink-smoke" style={{ animationDelay: '-4.1s' }} />
    </g>
  );
}

/** 水面波纹：三圈错开荡开 */
export function Ripple({ x, y, r = 20 }) {
  return (
    <g transform={`translate(${x} ${y})`} fill="none" stroke="#7FA79B" strokeWidth="1.1">
      <ellipse rx={r} ry={r * 0.3} className="ink-ripple" />
      <ellipse rx={r * 0.62} ry={r * 0.19} className="ink-ripple" style={{ animationDelay: '-1.2s' }} opacity=".65" />
      <ellipse rx={r * 0.34} ry={r * 0.1} className="ink-ripple" style={{ animationDelay: '-2.3s' }} opacity=".4" />
    </g>
  );
}

/** 浮尘 / 火星 / 金粉：散在空气里的小点 */
export function Dust({ x, y, n = 7, color = '#8C7A56', spread = 90, s = 1, o = 0.42 }) {
  return (
    <g fill={color}>
      {Array.from({ length: n }, (_, i) => {
        const cx = ((i * 47) % spread) - spread / 2;
        const cy = -((i * 31) % 84);
        const r = (0.9 + (i % 3) * 0.6) * s;
        return (
          <circle
            key={i}
            cx={x + cx}
            cy={y + cy}
            r={r}
            opacity={o}
            className="ink-dust"
            style={{ animationDelay: `${-(i * 0.8)}s` }}
          />
        );
      })}
    </g>
  );
}

/** 粉墙黛瓦：一段院墙，给远景一个界 */
export function Wall({ x, y = GROUND, w = 320, h = 92, s = 1, o = 0.82 }) {
  const hw = w / 2;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <path d={`M${-hw} 0 v${-h} h${w} v${h} z`} fill="#CFC4A9" />
      <path d={`M${-hw} 0 v${-h} h${w} v${h}`} fill="none" stroke="#8A7B60" strokeWidth="1.4" strokeOpacity=".45" />
      {/* 瓦顶：一道压边 + 几片瓦当 */}
      <path d={`M${-hw - 12} ${-h} L${-hw} ${-h - 16} L${hw} ${-h - 16} L${hw + 12} ${-h} Z`} fill="#5A5344" />
      <path d={`M${-hw - 12} ${-h} L${-hw} ${-h - 16} L${hw} ${-h - 16} L${hw + 12} ${-h}`} fill="none" stroke="#2B2419" strokeWidth="1.2" strokeOpacity=".5" />
      {Array.from({ length: Math.max(3, Math.round(w / 56)) }, (_, i) => (
        <path key={i} d={`M${-hw + 18 + i * 56} ${-h - 15} v8`} stroke="#2B2419" strokeWidth="1.1" strokeOpacity=".35" />
      ))}
      {/* 墙根一痕苔 */}
      <path d={`M${-hw} 0 C${-hw + 40} -6 ${hw - 40} -6 ${hw} 0`} fill="none" stroke="#6E7A5E" strokeWidth="3" strokeOpacity=".22" />
    </g>
  );
}

/** 竹篱：几根斜插的竹竿 + 两道横档 */
export function Fence({ x, y = GROUND, w = 170, s = 1, o = 0.5 }) {
  const n = Math.max(4, Math.round(w / 22));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} stroke="#6E5A42" strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const px = -w / 2 + (i * w) / (n - 1);
        return <path key={i} d={`M${px} 0 L${px + 3} -54`} strokeWidth="2.2" />;
      })}
      <path d={`M${-w / 2} -18 H${w / 2} M${-w / 2} -40 H${w / 2}`} strokeWidth="2.6" />
    </g>
  );
}

/** 垂柳：枝条垂下来，随风水摆动 */
export function Willow({ x, y = GROUND, s = 1, o = 0.5 }) {
  // 枝条按固定角度铺开，末端垂下去——柳是「垂」的，不是几根弧线架着
  const boughs = [
    [-30, -96, -44, -60, -40, -18],
    [-18, -104, -26, -72, -24, -32],
    [-6, -106, -10, -76, -8, -30],
    [4, -108, 2, -78, 3, -26],
    [16, -104, 22, -70, 20, -30],
    [28, -98, 40, -64, 38, -20],
    [-40, -88, -56, -62, -50, -34]
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      {/* 冠：一团淡墨，压住枝根 */}
      <ellipse cx="-2" cy="-112" rx="34" ry="17" fill={WASH} opacity=".22" />
      <ellipse cx="10" cy="-120" rx="22" ry="12" fill={WASH} opacity=".16" />
      {/* 干：上细下粗，带一点弯 */}
      <path d="M-3 0 C-3 -34 -8 -62 -6 -84 C-5 -94 -3 -100 0 -106 L5 -105 C3 -98 2 -92 3 -84 C6 -62 6 -34 5 0 Z" fill="#5A4A32" opacity=".9" />
      <path d="M-3 -82 C-12 -88 -22 -92 -30 -92" stroke="#5A4A32" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M4 -88 C13 -94 22 -96 30 -94" stroke="#5A4A32" strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* 垂条 */}
      <g className="ink-sway" fill="none" stroke={WASH} strokeWidth="1.7" strokeLinecap="round" opacity=".85">
        {boughs.map((b, i) => (
          <path key={i} d={`M${b[0]} ${b[1]} C${b[2]} ${b[3]} ${b[4]} ${b[3] + 18} ${b[4]} ${b[5]}`} />
        ))}
      </g>
      {/* 叶：短笔点在各条上 */}
      <g stroke={WASH} strokeWidth="1.1" strokeLinecap="round" opacity=".7">
        {boughs.map((b, i) =>
          [0.35, 0.55, 0.75, 0.9].map((t, j) => {
            const yy = b[1] + (b[5] - b[1]) * t;
            const xx = b[0] + (b[4] - b[0]) * t;
            return <path key={`${i}-${j}`} d={`M${xx} ${yy} l${j % 2 ? 5 : -5} 3`} />;
          })
        )}
      </g>
    </g>
  );
}

/** 灯笼：檐下一只，暗处一点暖 */
export function Lantern({ x, y, s = 1, on = true }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0 v-14" stroke="#4A3620" strokeWidth="1.4" />
      <g className={on ? 'ink-glow' : undefined}>
        <ellipse cx="0" cy="-32" rx="14" ry="18" fill="#B4551F" opacity=".34" />
      </g>
      <ellipse cx="0" cy="-32" rx="12" ry="16" fill="#C4692C" opacity=".86" />
      <path d="M-12 -32 C-12 -44 -6 -50 0 -50 C6 -50 12 -44 12 -32 C12 -20 6 -14 0 -14 C-6 -14 -12 -20 -12 -32 Z"
        fill="none" stroke="#7A3418" strokeWidth="1.2" strokeOpacity=".6" />
      <path d="M-12 -32 h24 M0 -50 v36" stroke="#7A3418" strokeWidth=".9" strokeOpacity=".4" />
      <path d="M-5 -12 h10" stroke="#7A3418" strokeWidth="2.4" strokeLinecap="round" />
    </g>
  );
}

/** 晾着的布 / 绣片：挂在横杆上，随风轻摆 */
export function HangCloth({ x, y, w = 84, h = 120, fill = '#B9AE93', s = 1, accent = null }) {
  const hw = w / 2;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-70 0 H70" stroke="#6E5A42" strokeWidth="4" strokeLinecap="round" />
      <g className="ink-sway">
        <path d={`M${-hw} 2 C${-hw} ${h * 0.4} ${-hw + 4} ${h * 0.8} ${-hw - 3} ${h} L${hw + 3} ${h} C${hw - 4} ${h * 0.8} ${hw} ${h * 0.4} ${hw} 2 Z`}
          fill={fill} opacity=".92" />
        <path d={`M${-hw} 2 C${-hw} ${h * 0.4} ${-hw + 4} ${h * 0.8} ${-hw - 3} ${h}`} fill="none" stroke="#8A7B60" strokeWidth="1" strokeOpacity=".5" />
        {accent && (
          <path d={`M${-hw + 10} ${h * 0.28} C0 ${h * 0.16} 0 ${h * 0.16} ${hw - 10} ${h * 0.3}`}
            fill="none" stroke={accent} strokeWidth="2.2" opacity=".6" />
        )}
        {/* 布面上的两道褶 */}
        <path d={`M-10 6 C-12 ${h * 0.5} -10 ${h * 0.8} -12 ${h - 2}`} stroke="#000" strokeOpacity=".08" strokeWidth="2" fill="none" />
        <path d={`M14 6 C16 ${h * 0.5} 14 ${h * 0.8} 16 ${h - 2}`} stroke="#000" strokeOpacity=".08" strokeWidth="2" fill="none" />
      </g>
    </g>
  );
}

const YUEYAO_STEPS = [
  {
    name: '采泥',
    en: 'CLAY GATHERING',
    caption: '沿上林湖岸取沉积瓷土。表层含腐殖质要刮掉，只取下面灰白的那一层；含铁量高低，决定了烧成后釉色偏青还是偏灰。',
    points: ['刮去表土', '取灰白泥层', '就地粗筛'],
    shot: { z: 1.05, ox: 48, oy: 62 },
    art: (
      <g>
        <defs>
          <linearGradient id="ink-bank" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#9E8B68" stopOpacity=".46" />
            <stop offset="1" stopColor="#C7B693" stopOpacity=".06" />
          </linearGradient>
        </defs>
        {/* 湖面与岸线 */}
        <path d="M300 494 C384 468 502 464 642 478 C724 486 766 494 796 504" fill="none" stroke="#7E9A94" strokeWidth="1.6" strokeOpacity=".26" />
        <path d="M316 512 C396 490 510 486 648 498" fill="none" stroke="#7E9A94" strokeWidth="1.1" strokeOpacity=".15" />
        <Ripple x={356} y={500} r={19} />
        <Ripple x={706} y={512} r={13} />
        {/* 泥坡 */}
        <path d="M286 540 C320 462 400 424 480 440 C548 454 590 498 602 540 Z" fill="url(#ink-bank)" />
        <path d="M286 540 C320 462 400 424 480 440 C548 454 590 498 602 540" fill="none" stroke="#6E5E44" strokeWidth="1.5" strokeOpacity=".38" />
        <path d="M330 502 C360 478 402 472 438 482" fill="none" stroke="#6E5E44" strokeWidth="1.1" strokeOpacity=".22" />
        {/* 坡脚挖开的泥坑 */}
        <ellipse cx="500" cy="524" rx="52" ry="12" fill={INKBLK} opacity=".14" />
        <path d="M462 522 C478 510 536 510 552 522" fill="none" stroke={INKBLK} strokeWidth="1.3" strokeOpacity=".34" />
        {/* 取泥的人 */}
        <Figure x={520} y={540} s={1.06} pose="dig" accent={VERM}>
          <path d="M46 -54 L92 -8" stroke="#6B4A2E" strokeWidth="4.4" strokeLinecap="round" />
          <path d="M84 -12 l20 8 l-9 16 l-18 -9 z" fill="#4A3A2A" />
          <path d="M86 -10 l18 7" stroke="#8C7050" strokeWidth="1.4" strokeLinecap="round" opacity=".7" />
          <path d="M64 -30 l14 10" stroke="#3E2C1C" strokeWidth="3" strokeLinecap="round" opacity=".5" />
        </Figure>
        {/* 刚起的泥、竹篮、水罐 */}
        <g fill="#8A7355" opacity=".78">
          <ellipse cx="614" cy="534" rx="15" ry="6" />
          <ellipse cx="632" cy="540" rx="9" ry="4" />
          <ellipse cx="600" cy="540" rx="10" ry="4.5" opacity=".7" />
        </g>
        <Basket x={690} y={540} s={1.1} />
        <path d="M760 540 C770 508 822 494 852 512 C868 522 872 532 870 540 Z" fill="#C4B292" opacity=".85" />
        <path d="M778 528 C792 514 826 508 848 516" fill="none" stroke="#8C7A58" strokeWidth="1.1" strokeOpacity=".5" />
        <Jar x={912} y={540} s={1.05} />
        <Willow x={330} y={540} s={.85} o={.38} />
        <Fence x={824} y={540} w={140} o={.3} />
        <Dust x={566} y={520} n={6} color="#8C7A56" spread={110} />
      </g>
    )
  },
  {
    name: '淘洗',
    en: 'WASHING',
    caption: '泥块丢进缸里加水化开，木耙反复搅，粗砂沉底、细泥浮在上层。舀出上层泥浆另缸沉淀，缸壁上一圈圈水痕就是分层的记号。',
    points: ['化浆', '搅洗去砂', '舀浆沉淀'],
    shot: { z: 1.28, ox: 50, oy: 64 },
    art: (
      <g>
        {/* 大水缸 */}
        <g transform="translate(650 540) scale(.86)">
          <ellipse cx="0" cy="2" rx="88" ry="14" fill="#4A3620" opacity=".16" />
          <path d="M-74 0 C-86 -36 -82 -72 -58 -90 C-30 -102 30 -102 58 -90 C82 -72 86 -36 74 0 Z" fill="#5E5748" />
          <path d="M-74 0 C-86 -36 -82 -72 -58 -90 C-30 -102 30 -102 58 -90 C82 -72 86 -36 74 0" fill="none" stroke={INKBLK} strokeWidth="2" strokeOpacity=".5" />
          <ellipse cx="0" cy="-94" rx="68" ry="15" fill="#3E362C" />
          <ellipse cx="0" cy="-92" rx="60" ry="12" fill="#9A8B6A" />
          <ellipse cx="0" cy="-92" rx="60" ry="12" fill="#B4A57E" opacity=".55" />
          <ellipse cx="0" cy="-91" rx="34" ry="6.5" fill="#CBBB96" opacity=".7" className="ink-glow" />
          <g fill="none" stroke="#6E6046" strokeWidth="1" strokeOpacity=".3">
            <ellipse cx="0" cy="-92" rx="48" ry="9" />
            <ellipse cx="0" cy="-92" rx="26" ry="5" />
          </g>
          <path d="M-66 -68 C-42 -60 42 -60 66 -68" fill="none" stroke="#8C8266" strokeWidth="2" strokeOpacity=".3" />
          <path d="M-60 -46 C-36 -38 36 -38 60 -46" fill="none" stroke="#8C8266" strokeWidth="2" strokeOpacity=".22" />
          <path d="M-50 -24 C-30 -18 30 -18 50 -24" fill="none" stroke="#8C8266" strokeWidth="2" strokeOpacity=".16" />
        </g>
        <Ripple x={636} y={446} r={26} />
        {/* 扶耙搅洗的人：耙头必须落在缸口里，不能浮在缸沿上方 */}
        <Figure x={508} y={540} s={1.06} pose="knead" accent={VERM}>
          <path d="M38 -44 L96 -49" stroke="#6B4A2E" strokeWidth="4.2" strokeLinecap="round" className="ink-trace" />
          <g transform="translate(101 -50)">
            <path d="M-13 0 h26" stroke="#4A3A2A" strokeWidth="4" strokeLinecap="round" />
            <path d="M-9 2 v8 M0 2 v10 M9 2 v8" stroke="#4A3A2A" strokeWidth="2.6" strokeLinecap="round" />
          </g>
        </Figure>
        {/* 沉淀缸 + 盛粗砂的木桶 */}
        <g transform="translate(812 540) scale(.92)">
          <ellipse cx="0" cy="2" rx="46" ry="8" fill="#4A3620" opacity=".14" />
          <path d="M-38 0 C-44 -26 -42 -50 -30 -60 C-14 -68 14 -68 30 -60 C42 -50 44 -26 38 0 Z" fill="#6B6250" />
          <ellipse cx="0" cy="-62" rx="36" ry="8" fill="#847A63" />
          <ellipse cx="0" cy="-62" rx="28" ry="6" fill="#A9A184" opacity=".8" />
          <path d="M-34 -40 C-20 -34 20 -34 34 -40" fill="none" stroke="#8C8266" strokeWidth="1.6" strokeOpacity=".26" />
        </g>
        <g transform="translate(918 540) scale(.9)">
          <ellipse cx="0" cy="2" rx="26" ry="6" fill="#4A3620" opacity=".14" />
          <path d="M-22 0 L-18 -30 h36 l4 30 z" fill="#7A6448" />
          <path d="M-18 -30 C-10 -36 10 -36 18 -30" fill="none" stroke="#4A3A2A" strokeWidth="2.4" />
          <ellipse cx="0" cy="-30" rx="18" ry="4" fill="#5E5240" />
        </g>
        {/* 舀泥浆的木勺：搭在缸沿 */}
        <g transform="translate(698 452) rotate(-14)">
          <path d="M0 0 L38 -20" stroke="#6B4A2E" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M-9 3 C-16 -8 -5 -17 4 -14 C11 -12 13 -1 6 3 Z" fill="#7A6448" />
        </g>
        <Basket x={368} y={540} s={1.05} />
        <Dust x={640} y={520} n={5} color="#9A8A62" spread={100} s={1.1} />
      </g>
    )
  },
  {
    name: '练泥',
    en: 'KNEADING',
    caption: '捶、揉、陈腐。把泥里的气孔排干净，水分走匀；揉到泥团表面泛出细腻的油光，切口看不到孔隙，才算「熟」。偷这一道懒，坯体进窑一定开裂。',
    points: ['反复捶揉', '陈腐数日', '切口无气孔'],
    shot: { z: 1.5, ox: 48, oy: 68 },
    art: (
      <g>
        {/* 矮几 */}
        <Bench x={648} y={540} w={252} h={44} />
        {/* 泥团：压扁并留指痕 */}
        <path d="M562 500 C570 472 610 462 652 468 C684 472 700 486 698 500 Z" fill="#8A7355" />
        <path d="M574 494 C598 478 644 476 680 490" fill="none" stroke={INKBLK} strokeWidth="1.2" strokeOpacity=".3" />
        <g fill="none" stroke={INKBLK} strokeWidth="1" strokeOpacity=".24">
          <path d="M596 486 q10 6 20 0" />
          <path d="M634 484 q10 6 20 0" />
          <path d="M614 490 q9 5 18 0" />
        </g>
        {/* 揉泥的人：掌根压在泥团左上角，人往前站半步手才够得着 */}
        <Figure x={542} y={540} s={1.08} pose="knead" accent={VERM}>
          <path d="M36 -40 L74 -52" stroke="#6B4A2E" strokeWidth="3" strokeLinecap="round" />
        </Figure>
        {/* 未练的泥块、湿布、木槌、水盆 */}
        <g fill="#7C6849" opacity=".85">
          <path d="M366 540 C360 514 372 500 390 500 C406 500 416 514 412 540 Z" />
          <path d="M376 508 C386 502 400 502 408 508" fill="none" stroke="#4A3A2A" strokeWidth="1.2" strokeOpacity=".3" />
        </g>
        <path d="M354 504 C368 496 404 496 420 504 C412 512 366 512 354 504 Z" fill={BONE} opacity=".45" />
        <g transform="translate(788 500)">
          <path d="M0 0 v-30" stroke="#6B4A2E" strokeWidth="5" strokeLinecap="round" />
          <path d="M-13 -30 h26 v-16 h-26 z" fill="#5B4935" />
        </g>
        <Basin x={866} y={540} w={92} h={30} />
        <path d="M834 516 C846 510 864 510 874 516" fill="none" stroke="#7FA79B" strokeWidth="1.8" opacity=".5" />
        <Jar x={960} y={540} s={1.05} />
        <g fill="#8A7355" opacity=".65">
          <ellipse cx="716" cy="536" rx="13" ry="5" />
          <ellipse cx="742" cy="542" rx="8" ry="3.6" />
        </g>
        <Dust x={600} y={508} n={5} color="#8C7A56" spread={90} />
      </g>
    )
  },
  {
    name: '拉坯',
    en: 'THROWING',
    caption: '轮盘转到稳，泥柱居中开孔，双手由底向口提拉，壁厚自下而上收薄，重心落在圈足。器形的骨相就在这一提一收之间定下。',
    points: ['定中开孔', '提拉收壁', '圈足定重心'],
    shot: { z: 1.72, ox: 50, oy: 66 },
    detail: DETAILS.yueyao,
    art: (
      <g>
        {/* 轮盘 */}
        <Wheel x={596} y={540} s={1.2} />
        {/* 泥柱与初成之形 */}
        <g transform="translate(596 486)">
          <path d="M-22 0 C-22 -26 -13 -40 0 -40 C13 -40 22 -26 22 0 Z" fill="#9C8867" />
          <ellipse cx="0" cy="-40" rx="22" ry="5.5" fill="#7E6D52" />
          <ellipse cx="0" cy="-40" rx="14" ry="3.4" fill="#5E5140" opacity=".55" />
          <path d="M-18 -30 C-16 -16 -10 -6 -4 -2" fill="none" stroke="#C4B18C" strokeWidth="2" opacity=".45" />
        </g>
        {/* 拉坯的人：盘腿坐在轮盘后侧，双手抱住泥柱——手位直接对着泥柱定 */}
        <Figure x={516} y={540} s={1.06} pose="wheel" hands={[[40, -50], [62, -45]]} accent={VERM} />
        {/* 甩出来的泥点 */}
        <g fill="#8A7355" opacity=".5">
          <circle cx="654" cy="472" r="2.4" />
          <circle cx="668" cy="486" r="1.7" />
          <circle cx="540" cy="470" r="1.8" />
        </g>
        <g stroke={INK2} strokeWidth="1.3" opacity=".26" fill="none">
          <path d="M666 502 q24 -10 44 -3" />
          <path d="M670 516 q22 -7 40 -2" />
        </g>
        {/* 搬坯架的人：站在景框之外，只在望远景时露出半身，不抢拉坯的手 */}
        <Figure x={1038} y={540} s={1.02} pose="carry" flip robe={INKBLK} accent={OCHRE}>
          <path d="M-74 -86 L76 -86" stroke="#6B4A2E" strokeWidth="4" strokeLinecap="round" />
          <path d="M-56 -86 v28 M56 -86 v28" stroke="#6B4A2E" strokeWidth="1.6" fill="none" />
          <g transform="translate(-56 -58)">
            <path d="M-19 0 L-12 -17 h24 l7 17 z" fill="#B9AE93" opacity=".9" />
            <ellipse cx="0" cy="-17" rx="12" ry="3" fill="#8E8368" />
          </g>
          <g transform="translate(56 -58)">
            <path d="M-19 0 L-12 -17 h24 l7 17 z" fill="#B9AE93" opacity=".9" />
            <ellipse cx="0" cy="-17" rx="12" ry="3" fill="#8E8368" />
          </g>
        </Figure>
        <Rack x={984} y={540} s={.88} />
        <Dust x={596} y={500} n={5} color="#8C7A56" spread={70} s={.9} />
      </g>
    )
  },
  {
    name: '修坯施釉',
    en: 'TRIMMING & GLAZING',
    caption: '半干时上车修坯，圈足与口沿在这一道定死。素面者只施一层釉；刻花者以竹刀自口沿划到圈足，刀口浅而挺，烧成后釉在刀痕里积厚，纹样才显出来。',
    points: ['修圈足', '素面施釉', '刻花划瓣'],
    shot: { z: 1.62, ox: 42, oy: 66 },
    art: (
      <g>
        {/* 修坯的人，捧碗下刀 */}
        <Figure x={462} y={540} s={1.08} pose="carve" accent={VERM} />
        <Bowl x={508} y={502} s={.78} carved />
        <g strokeLinecap="round">
          <path d="M504 496 L532 474" stroke="#8C7050" strokeWidth="2.6" />
          <path d="M532 474 l6 -5" stroke="#D8CDB4" strokeWidth="2" />
        </g>
        {/* 修坯刀与刮下的泥丝 */}
        <g transform="translate(438 512)">
          <path d="M0 0 L22 -10" stroke="#8C7050" strokeWidth="3" strokeLinecap="round" />
          <path d="M22 -10 l8 -4" stroke="#B9C6C8" strokeWidth="2" />
        </g>
        <g fill="none" stroke="#8A7355" strokeWidth="1.2" opacity=".5">
          <path d="M452 522 q12 4 22 0" />
          <path d="M446 528 q14 5 26 0" />
        </g>
        {/* 釉盆与釉刷 */}
        <Basin x={664} y={540} w={96} h={30} />
        <path d="M628 514 C640 508 660 508 672 514" fill="none" stroke="#7FA79B" strokeWidth="1.8" opacity=".55" />
        <g transform="translate(700 500)">
          <path d="M0 0 L16 -14" stroke="#6B4A2E" strokeWidth="3" strokeLinecap="round" />
          <path d="M16 -14 l8 -6" stroke="#D8CDB4" strokeWidth="4" strokeLinecap="round" />
        </g>
        {/* 已修好的素面碗与刻花碗，摆在碗架上 */}
        <Rack x={812} y={540} s={.95} />
        <Bowl x={900} y={540} s={.72} />
        <Bowl x={968} y={540} s={.72} carved />
        <Dust x={560} y={496} n={4} color="#9A8A62" spread={70} s={.8} />
      </g>
    )
  },
  {
    name: '晾坯',
    en: 'DRYING',
    caption: '坯体不能晒，只能在棚下阴干。翻坯要托底不捏口，一天翻一次，让水分从圈足往外走。干得太急，口沿先裂；干不透，进窑就炸。',
    points: ['棚下阴干', '托底翻坯', '一日一翻'],
    shot: { z: 1.04, ox: 66, oy: 62 },
    art: (
      <g>
        {/* 草棚：两坡顶压住一片阴凉 */}
        <path d="M296 322 L600 268 L904 322 L904 336 L296 336 Z" fill="#8A7A58" opacity=".46" />
        <path d="M296 322 L600 268 L904 322" fill="none" stroke="#5E5340" strokeWidth="2.6" strokeOpacity=".5" />
        <g stroke="#7A6A4E" strokeWidth="1.2" strokeOpacity=".3">
          <path d="M330 322 L600 272 M370 322 L600 274 M410 322 L600 276" />
          <path d="M870 322 L600 272 M830 322 L600 274 M790 322 L600 276" />
        </g>
        {/* 两根立柱 */}
        <path d="M382 322 V540 M806 322 V540" stroke="#6E5A42" strokeWidth="6" strokeLinecap="round" opacity=".75" />
        {/* 三层坯板：厚板承托，碗才不像浮着 */}
        {[0, 1, 2].map((i) => {
          const y = 540 - i * 78;
          return (
            <g key={i}>
              <rect x="370" y={y - 10} width="448" height="11" fill="#7A6448" opacity={0.92 - i * 0.06} />
              <rect x="370" y={y - 10} width="448" height="3" fill="#9C8664" opacity=".7" />
              <path d={`M370 ${y + 1} H818`} stroke="#4A3A2A" strokeWidth="1" strokeOpacity=".3" />
            </g>
          );
        })}
        {/* 板上的碗坯（土色未施釉），逐层错开 */}
        {[1, 2].map((row) =>
          [0, 1, 2, 3, 4].map((c) => {
            const y = 540 - row * 78;
            const x = 412 + c * 96;
            return (
              <g key={`${row}-${c}`} transform={`translate(${x} ${y - 10})`}>
                <ellipse cx="1" cy="0" rx="21" ry="4" fill="#4A3620" opacity=".16" />
                <path d="M-21 0 C-20 -13 -11 -19 0 -19 C11 -19 20 -13 21 0 Z" fill="#A99878" />
                <ellipse cx="0" cy="-19" rx="21" ry="5" fill="#8E7E60" />
                <ellipse cx="0" cy="-19" rx="14" ry="3.1" fill="#6B5E44" opacity=".5" />
                <path d="M-16 -15 C-15 -8 -9 -3 -4 -1" fill="none" stroke="#D2C3A2" strokeWidth="1.6" opacity=".4" />
              </g>
            );
          })
        )}
        {/* 底板上单放一只待翻的坯 + 竹垫 */}
        <path d="M404 540 H500" stroke="#6E5A42" strokeWidth="4" opacity=".5" />
        <g transform="translate(452 540)">
          <ellipse cx="1" cy="0" rx="24" ry="4.4" fill="#4A3620" opacity=".18" />
          <path d="M-24 0 C-23 -14 -13 -21 0 -21 C13 -21 23 -14 24 0 Z" fill="#B3A282" />
          <ellipse cx="0" cy="-21" rx="24" ry="5.4" fill="#97865F" />
          <ellipse cx="0" cy="-21" rx="16" ry="3.4" fill="#6B5E44" opacity=".45" />
        </g>
        {/* 翻坯的人：托底，不捏口 */}
        <Figure x={870} y={540} s={1.02} pose="lift" flip accent={VERM}>
          <g transform="translate(48 -88)">
            <path d="M-21 2 C-20 -12 -11 -18 0 -18 C11 -18 20 -12 21 2 Z" fill="#A99878" />
            <ellipse cx="0" cy="2" rx="21" ry="4.6" fill="#8E7E60" />
            <ellipse cx="0" cy="-18" rx="19" ry="4.6" fill="#B9A986" />
            <ellipse cx="0" cy="-18" rx="13" ry="2.8" fill="#6B5E44" opacity=".4" />
          </g>
        </Figure>
        {/* 地上的水痕与草屑 */}
        <ellipse cx="616" cy="548" rx="86" ry="6" fill="#8C7A58" opacity=".1" />
        <g stroke="#7E7A5A" strokeWidth="1.2" opacity=".28" fill="none">
          <path d="M540 546 q8 -12 16 -2" />
          <path d="M700 550 q10 -10 18 -1" />
        </g>
        <Dust x={600} y={470} n={6} color="#9A8A62" spread={170} s={.9} />
      </g>
    )
  },
  {
    name: '装窑烧成',
    en: 'KILN FIRING',
    caption: '一器一匣钵，装窑时器与器之间要留火路。升温先慢后快，还原气氛下氧化铁转为青绿；窑温到顶还要保温，让釉面「熟透」再熄火。',
    points: ['匣钵装烧', '留火路', '还原气氛'],
    shot: { z: 1.34, ox: 55, oy: 64 },
    art: (
      <g>
        <Kiln x={824} y={540} s={1.0} />
        {/* 装窑的人，递匣钵 */}
        <Figure x={648} y={540} s={1.04} pose="reach" accent={VERM}>
          <path d="M44 -66 L100 -26" stroke="#6B4A2E" strokeWidth="7" strokeLinecap="round" />
          <g transform="translate(104 -24)">
            <path d="M-20 0 L-16 -20 h32 l4 20 z" fill="#8A7355" />
            <ellipse cx="0" cy="-20" rx="16" ry="4" fill="#6B5B44" />
          </g>
        </Figure>
        {/* 地上码好的匣钵 */}
        <g transform="translate(430 540)">
          <path d="M-32 0 L-28 -30 h56 l4 30 z" fill="#8A7355" />
          <ellipse cx="0" cy="-30" rx="28" ry="6.5" fill="#6B5B44" />
          <path d="M-26 -30 L-23 -56 h46 l3 26" fill="#9A8465" />
          <ellipse cx="0" cy="-56" rx="23" ry="5.4" fill="#7A6A4E" />
        </g>
        {/* 同窑两碗：素面秘色 / 刻花莲瓣 */}
        <Bowl x={520} y={540} s={1.02} />
        <Bowl x={596} y={540} s={1.02} carved />
        <g fill="#3B342A" opacity=".42" fontFamily="var(--song, serif)" textAnchor="middle">
          <text x="520" y="580" fontSize="10" letterSpacing="1.6">素面·秘色</text>
          <text x="596" y="580" fontSize="10" letterSpacing="1.6">刻花·莲瓣</text>
        </g>
        <path d="M870 340 C882 318 862 300 874 278 C884 258 868 244 876 222" className="ink-smoke" strokeLinecap="round" fill="none" stroke={INK2} strokeWidth="2" opacity=".3" />
        <path d="M896 344 C906 326 890 310 900 290" className="ink-smoke" strokeLinecap="round" fill="none" stroke={INK2} strokeWidth="2" opacity=".22" />
        <Steam x={870} y={214} s={.9} o={.24} />
        <path d="M930 540 C946 512 966 504 986 512" fill="none" stroke={WASH2} strokeWidth="8" strokeOpacity=".2" strokeLinecap="round" />
        <Dust x={790} y={400} n={7} color="#C08A4A" spread={90} s={.9} o={.5} />
      </g>
    )
  }
];

/* ============================================================
   二、朱金漆木雕
   ============================================================ */
const ZHUJIN_STEPS = [
  {
    name: '选材',
    en: 'WOOD SELECTION',
    caption: '樟木为上、杉木亦可，都要挑纹理直、少节疤的料，刨开后闻得到辛香。木料须架空阴干数年至含水率稳定，不然漆面日后必裂——这一步等的是时间，不是手艺。',
    points: ['樟木为上', '架空阴干', '含水率稳定'],
    shot: { z: 1.06, ox: 54, oy: 62 },
    art: (
      <g>
        {/* 垛起的木料 */}
        <g transform="translate(404 540)">
          <path d="M-76 0 h152 v-26 h-152 z" fill="#7A5535" />
          <path d="M-76 -26 h152 v-24 h-152 z" fill="#8A6642" opacity=".92" />
          <path d="M-76 -50 h152 v-22 h-152 z" fill="#6E4B2E" />
          <g stroke="#3E2A1B" strokeWidth="1.1" opacity=".4">
            <path d="M-60 -12 h120 M-60 -38 h120 M-60 -62 h120" />
          </g>
          {/* 端面年轮 */}
          <ellipse cx="-76" cy="-12" rx="7.5" ry="13" fill="#6E4B2E" />
          <ellipse cx="-76" cy="-12" rx="4" ry="7" fill="none" stroke="#4A3320" strokeWidth=".9" opacity=".7" />
          <ellipse cx="-76" cy="-38" rx="7.5" ry="12" fill="#7A5535" />
          <ellipse cx="-76" cy="-38" rx="4" ry="6.6" fill="none" stroke="#4A3320" strokeWidth=".9" opacity=".7" />
          <ellipse cx="-76" cy="-61" rx="7.5" ry="11" fill="#5E3F27" />
        </g>
        {/* 靠着的新板 */}
        <g transform="translate(512 540) rotate(-7)">
          <path d="M-16 0 L-16 -132 L16 -132 L16 0 Z" fill="#8A6642" />
          <path d="M-16 -132 L16 -132" stroke="#4A3320" strokeWidth="1.6" opacity=".5" />
          <g stroke="#5E3F27" strokeWidth="1" opacity=".35">
            <path d="M-8 -128 C-6 -96 -10 -50 -8 -4" />
            <path d="M4 -128 C6 -92 2 -48 4 -4" />
          </g>
        </g>
        {/* 选料的人：一手扶板、一手拿角尺量 */}
        <Figure x={646} y={540} s={1.04} pose="reach" accent={VERM}>
          <path d="M50 -70 L96 -78" stroke="#4A3A2A" strokeWidth="3.2" strokeLinecap="round" />
          <g transform="translate(102 -80) rotate(-18)">
            <path d="M0 0 h34 M0 0 v22" stroke="#8B7355" strokeWidth="3.4" strokeLinecap="round" />
            <path d="M4 4 h10 M4 4 v8" stroke="#D8CDB4" strokeWidth="1" opacity=".8" />
          </g>
        </Figure>
        {/* 阴干棚：两根立柱撑一根横梁，木料竖着挂在梁上 */}
        <g transform="translate(868 540)">
          <ellipse cx="0" cy="3" rx="96" ry="10" fill="#4A3620" opacity=".14" />
          <path d="M-86 0 V-206 M86 0 V-206" stroke="#6E5A42" strokeWidth="8" strokeLinecap="round" />
          <path d="M-96 -206 H96" stroke="#8A6642" strokeWidth="9" strokeLinecap="round" />
          <path d="M-96 -206 H96" stroke="#4A3A2A" strokeWidth="1.4" strokeOpacity=".35" />
          {/* 挂着的木料：长短不一 */}
          <g stroke="#8A6642" strokeLinecap="round">
            <path d="M-62 -202 v104" strokeWidth="13" />
            <path d="M-30 -202 v88" strokeWidth="11" />
            <path d="M2 -202 v110" strokeWidth="14" />
            <path d="M34 -202 v82" strokeWidth="12" />
            <path d="M64 -202 v96" strokeWidth="11" />
          </g>
          {/* 端面 */}
          <g fill="#6E4B2E">
            <ellipse cx="-62" cy="-98" rx="6.5" ry="3.4" />
            <ellipse cx="-30" cy="-114" rx="5.5" ry="3" />
            <ellipse cx="2" cy="-92" rx="7" ry="3.6" />
            <ellipse cx="34" cy="-120" rx="6" ry="3.2" />
            <ellipse cx="64" cy="-106" rx="5.5" ry="3" />
          </g>
        </g>
        <g fill="#C4A87C" opacity=".55">
          <ellipse cx="720" cy="548" rx="16" ry="4" />
          <ellipse cx="748" cy="554" rx="10" ry="3" />
        </g>
        <Dust x={560} y={470} n={6} color="#A08A62" spread={150} />
      </g>
    )
  },
  {
    name: '打坯',
    en: 'ROUGH CARVING',
    caption: '依画稿凿出高低层次：先定大形，再分小体。人物的动势、花叶的走向，在粗坯阶段就已经决定，后面只做减法，不再加料。',
    points: ['先定大形', '再分小体', '只减不加'],
    shot: { z: 1.7, ox: 61, oy: 64 },
    detail: DETAILS.zhujin,
    art: (
      <g>
        <Bench x={600} y={540} w={280} h={70} />
        <Panel x={600} y={470} s={.82} fill="#7A5535" carved />
        {/* 打坯的人：左手握凿抵在板上，右手举锤。
            锤与凿都画在人物自己的坐标里——手一动它们跟着动，不会浮在原地；
            锤柄从举起的拳 (26,-104) 斜下去，锤头正落在凿尾 (44,-47)。 */}
        <Figure x={742} y={540} s={1.04} pose="hew" flip accent={VERM}>
          {/* 凿：柄过拳心 (52,-56)，铁刃挑到板面上 */}
          <path d="M52 -56 L74 -80" stroke="#3E2A18" strokeWidth="6.4" strokeLinecap="round" />
          <path d="M52 -56 L74 -80" stroke="#9A7550" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="66" cy="-71" r="3.2" fill="#A8823F" />
          <circle cx="66" cy="-71" r="1.3" fill="#D8B465" opacity=".8" />
          <path d="M74 -80 l5 -6" stroke="#CBD9DB" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="79" cy="-86" r="1.8" fill="#FAFCFC" opacity=".9" />
          {/* 锤：握点即举起的拳 */}
          <Mallet x={30} y={-92} len={39} base={-17} scl={1} />
        </Figure>
        {/* 敲击点：木屑从刃口溅起来 */}
        <g fill="#C4A87C" opacity=".85">
          <circle cx="626" cy="434" r="2" />
          <circle cx="618" cy="440" r="1.3" />
          <circle cx="634" cy="442" r="1.1" />
        </g>
        {/* 凿下的木屑 */}
        <g fill="#B79A72" opacity=".85">
          <path d="M676 540 l10 -8 l6 6 l-10 8 z" />
          <path d="M700 546 l8 -6 l5 5 l-8 6 z" />
          <path d="M646 548 l7 -5 l4 4 l-7 5 z" />
          <path d="M714 536 l6 -4 l3 3 l-6 4 z" opacity=".7" />
        </g>
        {/* 工具与备用花板 */}
        <Basket x={392} y={540} s={1} />
        <g transform="translate(452 540)">
          <path d="M-30 0 L-26 -34 h52 l4 34 z" fill="#6B5138" />
          <ellipse cx="0" cy="-34" rx="26" ry="6" fill="#54402C" />
          <g stroke="#B9C6C8" strokeWidth="2.4" strokeLinecap="round">
            <path d="M-8 -38 L-14 -58" />
            <path d="M4 -38 L2 -60" />
            <path d="M14 -38 L22 -56" />
          </g>
        </g>
        <g stroke={INK2} strokeWidth="1" opacity=".2" fill="none">
          <path d="M330 556 q18 -5 36 0" />
          <path d="M360 572 q18 -5 36 0" />
        </g>
      </g>
    )
  },
  {
    name: '修光',
    en: 'REFINING',
    caption: '细刀走线，衣纹的转折、花瓣的翻卷、人脸的眉眼，都在这一步利落。刀口要浅而挺，深了将来朱漆挂不住——「三分雕，七分漆」的根就在这里。',
    points: ['细刀走线', '刀口浅挺', '开脸定神'],
    shot: { z: 1.55, ox: 47, oy: 66 },
    art: (
      <g>
        <Bench x={644} y={540} w={256} h={66} />
        {/* 斜倚的花板，正对光 */}
        <g transform="translate(676 540) rotate(-5)">
          <Panel x={0} y={0} s={.94} fill="#7A5535" carved />
        </g>
        <Figure x={546} y={540} s={1.04} pose="carve" accent={VERM}>
          <path d="M40 -42 L68 -54" stroke="#4A3A2A" strokeWidth="2.8" strokeLinecap="round" className="ink-trace" />
          <path d="M68 -54 l7 -4" stroke="#B9C6C8" strokeWidth="1.8" />
        </Figure>
        {/* 卷起的画稿 */}
        <g transform="translate(428 540)">
          <path d="M-24 0 C-30 -10 -30 -22 -24 -30 L24 -30 C30 -22 30 -10 24 0 Z" fill="#D8CCB0" opacity=".9" />
          <ellipse cx="0" cy="-30" rx="24" ry="6" fill="#C4B694" />
          <g stroke="#6B5B44" strokeWidth="1" opacity=".4" fill="none">
            <path d="M-14 -22 C-8 -18 8 -18 14 -22" />
          </g>
        </g>
        <Jar x={866} y={540} s={1.05} />
        <g fill="#B79A72" opacity=".7">
          <ellipse cx="742" cy="548" rx="12" ry="4" />
          <ellipse cx="768" cy="554" rx="8" ry="3" />
        </g>
        <Dust x={600} y={470} n={5} color="#A08A62" spread={110} s={.9} />
      </g>
    )
  },
  {
    name: '披灰',
    en: 'GROUNDING',
    caption: '木面有缝有孔，先刮一道漆灰填平，干后磨、磨后再刮，反复三五遍。灰底打得好，漆面才平得像镜，金箔贴上去才没有气泡。',
    points: ['漆灰填缝', '干磨再刮', '三五遍'],
    shot: { z: 1.4, ox: 43, oy: 66 },
    art: (
      <g>
        <Bench x={620} y={540} w={268} h={68} />
        {/* 平放的花板，灰已刮上一半 */}
        <g transform="translate(620 466)">
          <path d="M-108 0 L-108 -22 L108 -22 L108 0 Z" fill="#7A5535" />
          <path d="M-108 -22 L-104 -28 L104 -28 L108 -22 Z" fill="#8A6642" />
          <path d="M-104 -22 C-60 -18 40 -18 104 -22 L104 -28 L-104 -28 Z" fill="#9A9284" opacity=".85" />
          <g fill="none" stroke="#6E6A5E" strokeWidth="1" opacity=".5">
            <path d="M-86 -25 h40 M-30 -25 h52 M36 -25 h44" />
          </g>
        </g>
        {/* 刮灰的人 */}
        <Figure x={498} y={540} s={1.05} pose="polish" accent={VERM}>
          <path d="M44 -46 L84 -34" stroke="#4A3A2A" strokeWidth="3" strokeLinecap="round" className="ink-trace" />
          <g transform="translate(88 -32) rotate(14)">
            <path d="M0 0 h26 v-9 h-26 z" fill="#8B8B80" />
            <path d="M26 0 l6 -4" stroke="#C6C6BA" strokeWidth="2" />
          </g>
        </Figure>
        {/* 灰盆与灰刮 */}
        <g transform="translate(760 540)">
          <ellipse cx="0" cy="2" rx="40" ry="8" fill="#4A3620" opacity=".14" />
          <path d="M-34 0 L-28 -26 h56 l6 26 z" fill="#6E6656" />
          <ellipse cx="0" cy="-26" rx="28" ry="6.5" fill="#8A8271" />
          <ellipse cx="0" cy="-26" rx="20" ry="4.4" fill="#9A9284" opacity=".85" />
          <path d="M-16 -30 C-10 -36 10 -36 16 -30" fill="none" stroke="#7A7365" strokeWidth="2" opacity=".5" />
        </g>
        <g transform="translate(832 508) rotate(-24)">
          <path d="M0 0 h34" stroke="#6B4A2E" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M34 0 h12" stroke="#B9BCB0" strokeWidth="2.6" strokeLinecap="round" />
        </g>
        <Jar x={918} y={540} s={.95} />
        <Dust x={620} y={452} n={7} color="#9A9284" spread={140} s={1.1} o={.5} />
      </g>
    )
  },
  {
    name: '髹漆',
    en: 'LACQUERING',
    caption: '朱漆以生漆调朱砂，刷一道、入荫房阴干、打磨，再刷一道。少则七八道，多则数十道，红才温润不刺目。漆层不是涂上去的，是慢慢「养」出来的。',
    points: ['生漆调朱', '荫房阴干', '七八道起'],
    shot: { z: 1.3, ox: 45, oy: 64 },
    art: (
      <g>
        {/* 立着的朱漆花板 */}
        <g transform="translate(700 540)">
          <path d="M-92 0 L-92 -186 L92 -186 L92 0 Z" fill="#9A3A2F" />
          <path d="M-92 0 L-92 -186 L92 -186 L92 0 Z" fill="none" stroke="#5E1E14" strokeWidth="1.8" opacity=".5" />
          <path d="M-84 -186 C-40 -196 40 -196 84 -186" fill="none" stroke="#B9573F" strokeWidth="3" opacity=".35" />
          <path d="M-70 -40 C-40 -120 30 -150 66 -96" fill="none" stroke="#C46A4A" strokeWidth="1.4" opacity=".3" />
          <path d="M-92 -8 h184" stroke="#5E1E14" strokeWidth="1.4" opacity=".35" />
        </g>
        {/* 刷漆的人 */}
        <Figure x={520} y={540} s={1.05} pose="reach" accent={OCHRE}>
          <path d="M50 -76 L98 -84" stroke="#4A3A2A" strokeWidth="3.2" strokeLinecap="round" className="ink-trace" />
          <path d="M98 -84 l16 -6" stroke="#8B4A2C" strokeWidth="7" strokeLinecap="round" />
          <path d="M114 -90 l8 -3" stroke="#B9573F" strokeWidth="3" strokeLinecap="round" />
        </Figure>
        {/* 漆桶与漆刷 */}
        <g transform="translate(432 540)">
          <ellipse cx="0" cy="2" rx="30" ry="7" fill="#4A3620" opacity=".16" />
          <path d="M-25 0 L-21 -40 h42 l4 40 z" fill="#5B4935" />
          <ellipse cx="0" cy="-40" rx="21" ry="5.6" fill="#4A3A2A" />
          <ellipse cx="0" cy="-40" rx="15" ry="4" fill="#8B3A28" />
          <path d="M-21 -40 C-14 -34 14 -34 21 -40" fill="none" stroke="#3E2C1C" strokeWidth="1.6" opacity=".6" />
        </g>
        {/* 荫房晾架：两片已髹好的板 */}
        <g transform="translate(880 540)">
          <path d="M-40 0 v-96 M40 0 v-96 M-46 -96 h92" stroke="#6E5A42" strokeWidth="4" strokeLinecap="round" />
          <path d="M-34 -96 v-52 M34 -96 v-52" stroke="#6E5A42" strokeWidth="2" />
          <path d="M-34 -148 L-34 -100 L4 -100 L4 -148 Z" fill="#8A3125" opacity=".92" />
          <path d="M10 -148 L10 -100 L44 -100 L44 -148 Z" fill="#9A3A2F" opacity=".85" />
        </g>
        {/* 漆面反光 */}
        <path d="M636 452 C652 442 674 442 690 452" fill="none" stroke="#E0A08A" strokeWidth="2" opacity=".3" className="ink-glow" />
        <Dust x={620} y={480} n={5} color="#C08A6A" spread={100} s={.9} o={.4} />
      </g>
    )
  },
  {
    name: '贴金',
    en: 'GILDING',
    caption: '金箔薄得像一口气就能吹破，要用竹夹夹起、屏息贴到将干未干的漆面上，再用棉球轻按。纹样处贴金，底子留朱——金与朱的边界，全靠手稳。',
    points: ['竹夹取箔', '趁漆未干', '棉球压实'],
    shot: { z: 2.02, ox: 56, oy: 62 },
    art: (
      <g>
        <g transform="translate(704 540)">
          <path d="M-94 0 L-94 -190 L94 -190 L94 0 Z" fill="#9A3A2F" />
          <path d="M-94 0 L-94 -190 L94 -190 L94 0 Z" fill="none" stroke="#5E1E14" strokeWidth="1.8" opacity=".5" />
          {/* 已贴好的金纹：折枝花 */}
          <g fill="none" stroke="#C9A961" strokeWidth="2.2" strokeLinecap="round">
            <path d="M-56 -60 C-30 -92 6 -120 44 -138" />
            <path d="M-32 -76 C-28 -96 -14 -108 2 -106" />
            <ellipse cx="-42" cy="-86" rx="15" ry="7" transform="rotate(-30 -42 -86)" fill="#D8B65E" stroke="none" opacity=".9" />
            <ellipse cx="-8" cy="-112" rx="13" ry="6" transform="rotate(-26 -8 -112)" fill="#D8B65E" stroke="none" opacity=".85" />
            <path d="M44 -138 C52 -148 58 -156 64 -164" />
            <g transform="translate(68 -170)">
              {[0, 72, 144, 216, 288].map((a) => (
                <ellipse key={a} cx="0" cy="-10" rx="6" ry="10" transform={`rotate(${a})`} fill="#D8B65E" stroke="none" opacity=".9" />
              ))}
            </g>
          </g>
          {/* 还没贴的那一半：只剩淡红花稿，等箔上去 */}
          <g fill="none" stroke="#C46A4A" strokeWidth="1.4" opacity=".55" strokeDasharray="5 4" strokeLinecap="round">
            <path d="M-74 -150 C-60 -160 -42 -160 -28 -152" />
            <ellipse cx="-78" cy="-128" rx="11" ry="5" transform="rotate(-22 -78 -128)" />
            <path d="M-58 -128 C-50 -138 -38 -140 -30 -134" />
          </g>
          {/* 金与朱的分界：已经贴到这儿 */}
          <path d="M-24 -168 L-24 -74" stroke="#5E1E14" strokeWidth="1" opacity=".3" strokeDasharray="3 5" />
        </g>
        {/* 贴金的人：竹夹夹着一片金箔 */}
        <Figure x={542} y={540} s={1.05} pose="reach" accent={VERM}>
          <path d="M50 -74 L96 -86" stroke="#4A3A2A" strokeWidth="2.4" strokeLinecap="round" className="ink-trace" />
          <g transform="translate(100 -88) rotate(-16)">
            <path d="M0 0 L26 -6" stroke="#8B7355" strokeWidth="2" strokeLinecap="round" />
            <path d="M26 -6 L34 -8" stroke="#8B7355" strokeWidth="1.6" strokeLinecap="round" />
          </g>
          <g transform="translate(104 -92)">
            <path d="M0 0 l16 -4 l4 8 l-16 4 z" fill="#D8B65E" opacity=".95" className="ink-glow" />
          </g>
        </Figure>
        {/* 金箔匣与棉球 */}
        <g transform="translate(430 540)">
          <path d="M-36 0 L-36 -22 L36 -22 L36 0 Z" fill="#6B5138" />
          <path d="M-40 -22 L-40 -30 L40 -30 L40 -22 Z" fill="#7A5C40" />
          <g fill="#D8B65E" opacity=".9">
            <path d="M-26 -24 l14 -2 l1 6 l-14 2 z" />
            <path d="M-4 -24 l14 -2 l1 6 l-14 2 z" />
            <path d="M18 -24 l12 -2 l1 6 l-12 2 z" />
          </g>
        </g>
        <g fill="#E6DCC4" opacity=".85">
          <circle cx="498" cy="520" r="7" />
          <circle cx="512" cy="522" r="5" />
        </g>
        <g fill="#D8B65E" opacity=".6">
          <circle cx="620" cy="470" r="1.8" className="ink-dust" />
          <circle cx="646" cy="494" r="1.4" className="ink-dust" style={{ animationDelay: '-1.6s' }} />
          <circle cx="588" cy="512" r="1.6" className="ink-dust" style={{ animationDelay: '-3.2s' }} />
        </g>
      </g>
    )
  },
  {
    name: '描金',
    en: 'GOLD LINING',
    caption: '最后一道是「醒」：以鼠须笔蘸金泥，把花瓣的筋、衣纹的边、云头的尖一一勾出。线要细、要匀、要一笔到头，接笔的地方看得出，整片就散了。',
    points: ['鼠须细笔', '一笔到头', '不接笔'],
    shot: { z: 1.34, ox: 45, oy: 63 },
    art: (
      <g>
        <g transform="translate(700 540)">
          <path d="M-94 0 L-94 -190 L94 -190 L94 0 Z" fill="#9A3A2F" />
          <path d="M-94 0 L-94 -190 L94 -190 L94 0 Z" fill="none" stroke="#5E1E14" strokeWidth="1.8" opacity=".5" />
          <g fill="none" stroke="#C9A961" strokeWidth="2.2" strokeLinecap="round">
            <path d="M-56 -60 C-30 -92 6 -120 44 -138" />
            <path d="M-32 -76 C-28 -96 -14 -108 2 -106" />
            <ellipse cx="-42" cy="-86" rx="15" ry="7" transform="rotate(-30 -42 -86)" fill="#D8B65E" stroke="none" opacity=".9" />
            <ellipse cx="-8" cy="-112" rx="13" ry="6" transform="rotate(-26 -8 -112)" fill="#D8B65E" stroke="none" opacity=".85" />
            <g transform="translate(68 -170)">
              {[0, 72, 144, 216, 288].map((a) => (
                <ellipse key={a} cx="0" cy="-10" rx="6" ry="10" transform={`rotate(${a})`} fill="#D8B65E" stroke="none" opacity=".9" />
              ))}
            </g>
          </g>
          {/* 正在勾的一道线 */}
          <path d="M-70 -150 C-56 -158 -40 -158 -28 -152" fill="none" stroke="#F0D79A" strokeWidth="1.8" strokeLinecap="round" className="ink-glow" />
        </g>
        {/* 斜光：完工后对光看，线才「醒」得出来 */}
        <path d="M660 250 L860 250 L742 560 L560 560 Z" fill="#F0E4C4" opacity=".12" />
        {/* 描金的人 */}
        <Figure x={544} y={540} s={1.05} pose="reach" accent={VERM}>
          <path d="M50 -74 L94 -84" stroke="#4A3A2A" strokeWidth="2.2" strokeLinecap="round" className="ink-trace" />
          <path d="M94 -84 l10 -4" stroke="#6B4A2E" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M104 -88 l9 -4" stroke="#C9A961" strokeWidth="1.6" strokeLinecap="round" />
        </Figure>
        {/* 金泥碟与笔架 */}
        <g transform="translate(438 540)">
          <ellipse cx="0" cy="2" rx="30" ry="7" fill="#4A3620" opacity=".16" />
          <path d="M-28 0 C-30 -12 -18 -20 0 -20 C18 -20 30 -12 28 0 Z" fill="#7A6A52" />
          <ellipse cx="0" cy="-18" rx="20" ry="5" fill="#C9A961" opacity=".8" />
          <ellipse cx="0" cy="-18" rx="12" ry="3" fill="#E8CE8E" opacity=".9" className="ink-glow" />
        </g>
        <g transform="translate(500 470)">
          <path d="M-18 0 h36" stroke="#6B4A2E" strokeWidth="3" strokeLinecap="round" />
          <path d="M-8 0 v-10 M8 0 v-10" stroke="#8B7355" strokeWidth="2" />
        </g>
        <Jar x={906} y={540} s={.92} />
        <Dust x={650} y={420} n={5} color="#D8B65E" spread={110} s={1.1} o={.5} />
      </g>
    )
  }
];

/* ============================================================
   三、泥金彩漆
   ============================================================ */
const NIJIN_STEPS = [
  {
    name: '制胎',
    en: 'BODY MAKING',
    caption: '泥金彩漆的胎多是木胎旋出来的圆器——妆奁、提桶、果盒。木料拼板、胶合、上车旋圆，壁厚要匀，不然裱布之后一收一涨就变形。',
    points: ['拼板胶合', '上车旋圆', '壁厚均匀'],
    shot: { z: 1.1, ox: 48, oy: 62 },
    art: (
      <g>
        {/* 旋床 */}
        <g transform="translate(676 540)">
          <ellipse cx="0" cy="2" rx="96" ry="12" fill="#4A3620" opacity=".16" />
          <path d="M-88 0 v-30 M88 0 v-30" stroke="#5B4935" strokeWidth="8" strokeLinecap="round" />
          <path d="M-88 -30 h176" stroke="#6E5A42" strokeWidth="10" strokeLinecap="round" />
          {/* 主轴与顶尖：木胎靠它转起来 */}
          <path d="M-52 -30 v-16 M52 -30 v-16" stroke="#4A3A2A" strokeWidth="4" />
          <path d="M-60 -46 h20 M40 -46 h20" stroke="#3E2C1C" strokeWidth="5" strokeLinecap="round" />
          {/* 脚踏板与连杆 */}
          <path d="M-40 0 C-30 -6 -8 -6 2 0" fill="none" stroke="#5B4935" strokeWidth="5" strokeLinecap="round" />
          <path d="M-20 -2 v-26" stroke="#4A3A2A" strokeWidth="2.6" />
          {/* 卡在床上的木胎：一段圆柱 */}
          <g transform="translate(0 -46)">
            <path d="M-52 0 L-52 -44 L52 -44 L52 0 Z" fill="#8A6642" />
            <ellipse cx="0" cy="-44" rx="52" ry="12" fill="#A47C52" />
            <ellipse cx="0" cy="-44" rx="38" ry="8.6" fill="#7A5A3C" />
            <ellipse cx="0" cy="-44" rx="20" ry="4.6" fill="#5E4328" />
            <g className="ink-spin">
              <path d="M-38 -22 C-20 -16 20 -16 38 -22" stroke="#5E4328" strokeWidth="1.4" fill="none" opacity=".5" />
              <path d="M-38 -34 C-20 -28 20 -28 38 -34" stroke="#5E4328" strokeWidth="1.4" fill="none" opacity=".4" />
            </g>
          </g>
        </g>
        {/* 旋木胎的人：抱刀修圆 */}
        <Figure x={540} y={540} s={1.05} pose="reach" accent={VERM}>
          <path d="M50 -72 L92 -60" stroke="#4A3A2A" strokeWidth="3.2" strokeLinecap="round" className="ink-trace" />
          <path d="M92 -60 l16 -4" stroke="#6B4A2E" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M108 -64 l10 -3" stroke="#B9C6C8" strokeWidth="2.2" strokeLinecap="round" />
        </Figure>
        {/* 旋下的木屑与备用胎 */}
        <g fill="#C4A87C" opacity=".7">
          <path d="M622 540 C630 534 646 534 654 540 C646 544 630 544 622 540 Z" />
          <path d="M646 548 C652 543 664 543 670 548 C664 552 652 552 646 548 Z" />
        </g>
        <g transform="translate(420 540)">
          <path d="M-34 0 C-34 -34 -18 -50 0 -50 C18 -50 34 -34 34 0 Z" fill="#7A5B3E" />
          <ellipse cx="0" cy="-50" rx="34" ry="8" fill="#96764F" />
          <ellipse cx="0" cy="-50" rx="22" ry="5" fill="#5E4328" />
        </g>
        <Basket x={360} y={540} s={.95} />
        <Dust x={600} y={480} n={6} color="#A08A62" spread={110} />
      </g>
    )
  },
  {
    name: '裱布刮灰',
    en: 'CLOTH & GROUND',
    caption: '木胎上先裱一层夏布，用生漆粘牢，再刮漆灰填平布纹。干后磨、磨后再刮，直到摸不出接缝——胎被「包」起来，日后才不会随木料涨缩开裂。',
    points: ['夏布裱胎', '漆灰填纹', '磨到无缝'],
    shot: { z: 1.5, ox: 43, oy: 66 },
    art: (
      <g>
        <Bench x={620} y={540} w={270} h={64} />
        {/* 倒扣的圆盒胎，布纹还看得见 */}
        <g transform="translate(620 476)">
          <path d="M-72 0 C-72 -52 -40 -76 0 -76 C40 -76 72 -52 72 0 Z" fill="#9A8465" />
          <ellipse cx="0" cy="0" rx="72" ry="14" fill="#7A6448" />
          <g stroke="#6B5B44" strokeWidth="1" opacity=".35" fill="none">
            <path d="M-66 -18 C-40 -30 40 -30 66 -18" />
            <path d="M-60 -38 C-36 -50 36 -50 60 -38" />
            <path d="M-48 -56 C-28 -66 28 -66 48 -56" />
          </g>
          <path d="M-40 -40 C-30 -56 -12 -64 4 -60" fill="none" stroke="#C4A87C" strokeWidth="2.2" opacity=".45" />
        </g>
        {/* 刮灰的人 */}
        <Figure x={492} y={540} s={1.04} pose="polish" accent={VERM}>
          <path d="M44 -46 L82 -36" stroke="#4A3A2A" strokeWidth="3" strokeLinecap="round" className="ink-trace" />
          <g transform="translate(86 -34) rotate(16)">
            <path d="M0 0 h24 v-8 h-24 z" fill="#8B8B80" />
            <path d="M24 0 l6 -3" stroke="#C6C6BA" strokeWidth="1.8" />
          </g>
        </Figure>
        {/* 夏布卷、灰盆 */}
        <g transform="translate(392 540)">
          <path d="M-30 0 C-30 -18 -16 -28 0 -28 C16 -28 30 -18 30 0 Z" fill="#D8CCB0" />
          <ellipse cx="0" cy="-28" rx="30" ry="7" fill="#C4B694" />
          <path d="M-22 -28 C-22 -40 -10 -48 4 -46" fill="none" stroke="#B0A184" strokeWidth="2" />
        </g>
        <g transform="translate(760 540)">
          <ellipse cx="0" cy="2" rx="38" ry="8" fill="#4A3620" opacity=".14" />
          <path d="M-32 0 L-26 -24 h52 l6 24 z" fill="#6E6656" />
          <ellipse cx="0" cy="-24" rx="26" ry="6" fill="#8A8271" />
          <ellipse cx="0" cy="-24" rx="18" ry="4" fill="#9A9284" />
        </g>
        <Jar x={880} y={540} s={.95} />
        {/* 打磨的砂石 */}
        <g transform="translate(700 540)">
          <path d="M-16 0 L-12 -12 h24 l4 12 z" fill="#8A8271" />
        </g>
        <Dust x={620} y={450} n={7} color="#9A9284" spread={130} s={1.1} o={.45} />
      </g>
    )
  },
  {
    name: '髹漆',
    en: 'LACQUERING',
    caption: '泥金彩漆的底多为黑漆——黑才衬得出金。刷漆要薄、要匀，一道入荫房阴干，再打磨、再刷。黑漆吃光，漆面越深，堆上去的金越亮。',
    points: ['黑漆打底', '薄刷多道', '入荫阴干'],
    shot: { z: 1.3, ox: 46, oy: 64 },
    art: (
      <g>
        {/* 立着的大漆盒身：黑底 */}
        <g transform="translate(704 540)">
          <ellipse cx="4" cy="6" rx="104" ry="14" fill="#4A3620" opacity=".2" />
          {/* 奁身：鼓腹的圆筒，口沿一圈凸箍 */}
          <path d="M-86 0 C-92 -34 -92 -66 -84 -96 L84 -96 C92 -66 92 -34 86 0 Z" fill="#2A211C" />
          <path d="M-86 0 C-92 -34 -92 -66 -84 -96 L84 -96 C92 -66 92 -34 86 0" fill="none" stroke="#14100C" strokeWidth="2.2" strokeOpacity=".7" />
          {/* 盖：浅浅的穹顶，顶上一个小钮 */}
          <path d="M-88 -96 C-88 -132 -54 -152 0 -152 C54 -152 88 -132 88 -96 Z" fill="#332821" />
          <path d="M-88 -96 C-88 -132 -54 -152 0 -152 C54 -152 88 -132 88 -96" fill="none" stroke="#14100C" strokeWidth="2.2" strokeOpacity=".7" />
          <ellipse cx="0" cy="-154" rx="10" ry="5.4" fill="#241C16" />
          <path d="M0 -152 v-8" stroke="#241C16" strokeWidth="4" strokeLinecap="round" />
          {/* 盖缝、弦纹、圈足 */}
          <path d="M-87 -96 C-40 -90 40 -90 87 -96" fill="none" stroke="#0E0B08" strokeWidth="2.4" opacity=".55" />
          <path d="M-84 -62 C-40 -56 40 -56 84 -62" fill="none" stroke="#6E5B44" strokeWidth="1.1" opacity=".26" />
          <path d="M-82 -22 C-38 -16 38 -16 82 -22" fill="none" stroke="#0E0B08" strokeWidth="1.6" opacity=".4" />
          <path d="M-76 2 C-64 -8 -34 -10 0 -10 C34 -10 64 -8 76 2" fill="none" stroke="#0E0B08" strokeWidth="2.6" opacity=".5" />
          {/* 漆面反光：一道竖直的高光 */}
          <path d="M-58 -26 C-62 -60 -58 -96 -44 -122" fill="none" stroke="#8A7A62" strokeWidth="7" opacity=".18" strokeLinecap="round" />
          <path d="M-54 -30 C-58 -60 -54 -94 -42 -118" fill="none" stroke="#C4B49A" strokeWidth="2.4" opacity=".22" strokeLinecap="round" className="ink-glow" />
          <ellipse cx="0" cy="0" rx="86" ry="16" fill="#1A1410" />
          <ellipse cx="0" cy="0" rx="70" ry="12" fill="#231A14" />
        </g>
        {/* 髹漆的人 */}
        <Figure x={542} y={540} s={1.04} pose="reach" accent={OCHRE}>
          <path d="M50 -76 L94 -84" stroke="#4A3A2A" strokeWidth="3.2" strokeLinecap="round" className="ink-trace" />
          <path d="M94 -84 l14 -6" stroke="#3E2C1C" strokeWidth="7" strokeLinecap="round" />
          <path d="M108 -90 l9 -3" stroke="#5E4328" strokeWidth="3" strokeLinecap="round" />
        </Figure>
        {/* 漆桶（黑漆）与刷 */}
        <g transform="translate(436 540)">
          <ellipse cx="0" cy="2" rx="30" ry="7" fill="#4A3620" opacity=".16" />
          <path d="M-25 0 L-21 -40 h42 l4 40 z" fill="#4A3A2A" />
          <ellipse cx="0" cy="-40" rx="21" ry="5.6" fill="#2E2418" />
          <ellipse cx="0" cy="-40" rx="15" ry="4" fill="#1A1410" />
          <path d="M-14 -42 C-8 -46 8 -46 14 -42" fill="none" stroke="#6B5B44" strokeWidth="1.6" opacity=".6" />
        </g>
        {/* 荫房架上的两只待干漆盒 */}
        <g transform="translate(894 540)">
          <path d="M-44 0 v-100 M44 0 v-100 M-50 -100 h100" stroke="#6E5A42" strokeWidth="4" strokeLinecap="round" />
          <g transform="translate(-24 -100)">
            <path d="M-22 0 C-22 -30 -12 -40 0 -40 C12 -40 22 -30 22 0 Z" fill="#2A211C" />
          </g>
          <g transform="translate(26 -100)">
            <path d="M-18 0 C-18 -24 -10 -32 0 -32 C10 -32 18 -24 18 0 Z" fill="#2A211C" />
          </g>
        </g>
        <Dust x={630} y={480} n={4} color="#8A7A62" spread={90} s={.9} o={.35} />
      </g>
    )
  },
  {
    name: '描金',
    en: 'LINE DRAFTING',
    caption: '在黑漆上先用金泥勾一遍线稿——这一步还是「画线」，平的。花瓣的轮廓、云头的回旋、锦地的格，全靠这一遍定位，后面堆金就沿着这些线走。',
    points: ['金泥勾线', '定位纹样', '线仍是平的'],
    shot: { z: 2.5, ox: 56, oy: 58 },
    art: (
      <g>
        <g transform="translate(704 540)">
          <ellipse cx="4" cy="6" rx="104" ry="14" fill="#4A3620" opacity=".2" />
          {/* 奁身：鼓腹的圆筒，口沿一圈凸箍 */}
          <path d="M-86 0 C-92 -34 -92 -66 -84 -96 L84 -96 C92 -66 92 -34 86 0 Z" fill="#2A211C" />
          <path d="M-86 0 C-92 -34 -92 -66 -84 -96 L84 -96 C92 -66 92 -34 86 0" fill="none" stroke="#14100C" strokeWidth="2.2" strokeOpacity=".7" />
          {/* 盖：浅浅的穹顶，顶上一个小钮 */}
          <path d="M-88 -96 C-88 -132 -54 -152 0 -152 C54 -152 88 -132 88 -96 Z" fill="#332821" />
          <path d="M-88 -96 C-88 -132 -54 -152 0 -152 C54 -152 88 -132 88 -96" fill="none" stroke="#14100C" strokeWidth="2.2" strokeOpacity=".7" />
          <ellipse cx="0" cy="-154" rx="10" ry="5.4" fill="#241C16" />
          <path d="M0 -152 v-8" stroke="#241C16" strokeWidth="4" strokeLinecap="round" />
          {/* 盖缝、弦纹、圈足 */}
          <path d="M-87 -96 C-40 -90 40 -90 87 -96" fill="none" stroke="#0E0B08" strokeWidth="2.4" opacity=".55" />
          <path d="M-84 -62 C-40 -56 40 -56 84 -62" fill="none" stroke="#6E5B44" strokeWidth="1.1" opacity=".26" />
          <path d="M-82 -22 C-38 -16 38 -16 82 -22" fill="none" stroke="#0E0B08" strokeWidth="1.6" opacity=".4" />
          <path d="M-76 2 C-64 -8 -34 -10 0 -10 C34 -10 64 -8 76 2" fill="none" stroke="#0E0B08" strokeWidth="2.6" opacity=".5" />
          {/* 已勾好的线稿：折枝 + 回纹 */}
          <g fill="none" stroke="#C9A961" strokeWidth="1.8" strokeLinecap="round" opacity=".92">
            <path d="M-52 -40 C-34 -84 -4 -118 30 -134" />
            <path d="M-30 -62 C-24 -84 -8 -94 8 -90" />
            <ellipse cx="-40" cy="-72" rx="14" ry="6" transform="rotate(-32 -40 -72)" />
            <ellipse cx="-6" cy="-96" rx="12" ry="5.4" transform="rotate(-26 -6 -96)" />
            <g transform="translate(36 -140)">
              {[0, 72, 144, 216, 288].map((a) => (
                <ellipse key={a} cx="0" cy="-9" rx="5.4" ry="9" transform={`rotate(${a})`} />
              ))}
            </g>
            <path d="M-56 -150 h34 v22 h-34 z" strokeWidth="1.4" />
            <path d="M18 -60 C40 -56 56 -46 64 -30" strokeWidth="1.4" />
          </g>
          {/* 刚勾到一半的一笔 */}
          <path d="M-52 -40 C-56 -30 -56 -20 -52 -12" fill="none" stroke="#F0D79A" strokeWidth="2" strokeLinecap="round" className="ink-glow" />
        </g>
        {/* 描金的人 */}
        <Figure x={544} y={540} s={1.04} pose="reach" accent={VERM}>
          <path d="M50 -74 L92 -84" stroke="#4A3A2A" strokeWidth="2.2" strokeLinecap="round" className="ink-trace" />
          <path d="M92 -84 l10 -4" stroke="#6B4A2E" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M102 -88 l9 -4" stroke="#C9A961" strokeWidth="1.5" strokeLinecap="round" />
        </Figure>
        {/* 金泥碟 + 笔架 */}
        <g transform="translate(432 540)">
          <ellipse cx="0" cy="2" rx="30" ry="7" fill="#4A3620" opacity=".16" />
          <path d="M-28 0 C-30 -12 -18 -20 0 -20 C18 -20 30 -12 28 0 Z" fill="#7A6A52" />
          <ellipse cx="0" cy="-18" rx="20" ry="5" fill="#C9A961" opacity=".85" />
          <ellipse cx="0" cy="-18" rx="12" ry="3" fill="#E8CE8E" className="ink-glow" />
        </g>
        <g transform="translate(494 470)">
          <path d="M-18 0 h36" stroke="#6B4A2E" strokeWidth="3" strokeLinecap="round" />
          <path d="M-8 0 v-10 M8 0 v-10" stroke="#8B7355" strokeWidth="2" />
        </g>
        <Dust x={640} y={430} n={5} color="#D8B65E" spread={100} s={1.1} o={.45} />
      </g>
    )
  },
  {
    name: '泥金',
    en: 'GOLD RELIEF',
    caption: '这一道才是「泥金」：金粉调进漆里成膏，用竹签一点点堆到线上，堆出半毫米的高度。描金是画，泥金是塑——侧光一照，纹样真的从漆面立起来。',
    points: ['金粉调漆成膏', '竹签堆塑', '高出漆面毫厘'],
    shot: { z: 1.72, ox: 63, oy: 66 },
    detail: DETAILS.nijin,
    art: (
      <g>
        <g transform="translate(704 540)">
          <ellipse cx="4" cy="6" rx="104" ry="14" fill="#4A3620" opacity=".2" />
          {/* 奁身：鼓腹的圆筒，口沿一圈凸箍 */}
          <path d="M-86 0 C-92 -34 -92 -66 -84 -96 L84 -96 C92 -66 92 -34 86 0 Z" fill="#2A211C" />
          <path d="M-86 0 C-92 -34 -92 -66 -84 -96 L84 -96 C92 -66 92 -34 86 0" fill="none" stroke="#14100C" strokeWidth="2.2" strokeOpacity=".7" />
          {/* 盖：浅浅的穹顶，顶上一个小钮 */}
          <path d="M-88 -96 C-88 -132 -54 -152 0 -152 C54 -152 88 -132 88 -96 Z" fill="#332821" />
          <path d="M-88 -96 C-88 -132 -54 -152 0 -152 C54 -152 88 -132 88 -96" fill="none" stroke="#14100C" strokeWidth="2.2" strokeOpacity=".7" />
          <ellipse cx="0" cy="-154" rx="10" ry="5.4" fill="#241C16" />
          <path d="M0 -152 v-8" stroke="#241C16" strokeWidth="4" strokeLinecap="round" />
          {/* 盖缝、弦纹、圈足 */}
          <path d="M-87 -96 C-40 -90 40 -90 87 -96" fill="none" stroke="#0E0B08" strokeWidth="2.4" opacity=".55" />
          <path d="M-84 -62 C-40 -56 40 -56 84 -62" fill="none" stroke="#6E5B44" strokeWidth="1.1" opacity=".26" />
          <path d="M-82 -22 C-38 -16 38 -16 82 -22" fill="none" stroke="#0E0B08" strokeWidth="1.6" opacity=".4" />
          <path d="M-76 2 C-64 -8 -34 -10 0 -10 C34 -10 64 -8 76 2" fill="none" stroke="#0E0B08" strokeWidth="2.6" opacity=".5" />
          {/* 已堆起的金纹：双线带高光，看得出厚度 */}
          <g fill="none" strokeLinecap="round">
            <path d="M-52 -40 C-34 -84 -4 -118 30 -134" stroke="#8A6A32" strokeWidth="5.4" opacity=".7" />
            <path d="M-52 -40 C-34 -84 -4 -118 30 -134" stroke="#C9A961" strokeWidth="4" />
            <path d="M-52 -42 C-34 -86 -4 -120 30 -136" stroke="#F0D79A" strokeWidth="1.2" opacity=".8" />
            <ellipse cx="-40" cy="-72" rx="14" ry="6" transform="rotate(-32 -40 -72)" stroke="#8A6A32" strokeWidth="4" fill="#C9A961" fillOpacity=".9" />
            <ellipse cx="-40" cy="-74" rx="10" ry="3.4" transform="rotate(-32 -40 -72)" fill="#F0D79A" fillOpacity=".5" stroke="none" />
          </g>
          {/* 正在堆的一段：还没拉平 */}
          <path d="M30 -134 C40 -138 50 -142 58 -144" fill="none" stroke="#E8CE8E" strokeWidth="5" strokeLinecap="round" opacity=".9" />
          <circle cx="58" cy="-144" r="3.4" fill="#F5E4B8" className="ink-glow" />
        </g>
        {/* 堆金的人：绕到奁的右侧、俯身用竹签挑膏堆线——与前后几景的站位刻意错开 */}
        <Figure x={910} y={540} s={1.04} pose="reach" flip accent={VERM}>
          <path d="M50 -74 L90 -86" stroke="#4A3A2A" strokeWidth="2.2" strokeLinecap="round" className="ink-trace" />
          <path d="M90 -86 l12 -6" stroke="#8B7355" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M102 -92 l4 -2" stroke="#E8CE8E" strokeWidth="2.6" strokeLinecap="round" />
        </Figure>
        {/* 金泥盒（膏状） */}
        <g transform="translate(432 540)">
          <ellipse cx="0" cy="2" rx="28" ry="7" fill="#4A3620" opacity=".16" />
          <path d="M-26 0 C-28 -14 -16 -22 0 -22 C16 -22 28 -14 26 0 Z" fill="#6E5A40" />
          <ellipse cx="0" cy="-20" rx="19" ry="5" fill="#C9A961" />
          <ellipse cx="0" cy="-21" rx="13" ry="3.6" fill="#E8CE8E" opacity=".95" />
          <path d="M-6 -24 C-2 -28 6 -28 10 -24" fill="none" stroke="#F5E4B8" strokeWidth="1.4" opacity=".7" />
        </g>
        <g transform="translate(496 486) rotate(-14)">
          <path d="M0 0 L28 -4" stroke="#8B7355" strokeWidth="2" strokeLinecap="round" />
        </g>
        <Dust x={660} y={420} n={5} color="#E8CE8E" spread={90} s={1} o={.55} />
      </g>
    )
  },
  {
    name: '罩漆',
    en: 'TOP COAT',
    caption: '堆好的金纹上再罩一道透明漆，把金封在里面——不罩，金会氧化发黑；罩厚了，凸起的棱又被填平。这一道要薄得刚够盖住，手上没数就会前功尽弃。',
    points: ['透明漆封面', '薄到刚盖住', '封金防氧化'],
    shot: { z: 1.2, ox: 60, oy: 62 },
    art: (
      <g>
        <g transform="translate(704 540)">
          <ellipse cx="4" cy="6" rx="104" ry="14" fill="#4A3620" opacity=".2" />
          {/* 奁身：鼓腹的圆筒，口沿一圈凸箍 */}
          <path d="M-86 0 C-92 -34 -92 -66 -84 -96 L84 -96 C92 -66 92 -34 86 0 Z" fill="#2A211C" />
          <path d="M-86 0 C-92 -34 -92 -66 -84 -96 L84 -96 C92 -66 92 -34 86 0" fill="none" stroke="#14100C" strokeWidth="2.2" strokeOpacity=".7" />
          {/* 盖：浅浅的穹顶，顶上一个小钮 */}
          <path d="M-88 -96 C-88 -132 -54 -152 0 -152 C54 -152 88 -132 88 -96 Z" fill="#332821" />
          <path d="M-88 -96 C-88 -132 -54 -152 0 -152 C54 -152 88 -132 88 -96" fill="none" stroke="#14100C" strokeWidth="2.2" strokeOpacity=".7" />
          <ellipse cx="0" cy="-154" rx="10" ry="5.4" fill="#241C16" />
          <path d="M0 -152 v-8" stroke="#241C16" strokeWidth="4" strokeLinecap="round" />
          {/* 盖缝、弦纹、圈足 */}
          <path d="M-87 -96 C-40 -90 40 -90 87 -96" fill="none" stroke="#0E0B08" strokeWidth="2.4" opacity=".55" />
          <path d="M-84 -62 C-40 -56 40 -56 84 -62" fill="none" stroke="#6E5B44" strokeWidth="1.1" opacity=".26" />
          <path d="M-82 -22 C-38 -16 38 -16 82 -22" fill="none" stroke="#0E0B08" strokeWidth="1.6" opacity=".4" />
          <path d="M-76 2 C-64 -8 -34 -10 0 -10 C34 -10 64 -8 76 2" fill="none" stroke="#0E0B08" strokeWidth="2.6" opacity=".5" />
          <g fill="none" strokeLinecap="round">
            <path d="M-52 -40 C-34 -84 -4 -118 30 -134" stroke="#8A6A32" strokeWidth="5.4" opacity=".7" />
            <path d="M-52 -40 C-34 -84 -4 -118 30 -134" stroke="#C9A961" strokeWidth="4" />
            <ellipse cx="-40" cy="-72" rx="14" ry="6" transform="rotate(-32 -40 -72)" stroke="#8A6A32" strokeWidth="4" fill="#C9A961" fillOpacity=".9" />
          </g>
          {/* 罩上去的一层湿润光泽 */}
          <path d="M-70 -20 C-72 -96 -50 -164 -18 -184 C14 -198 52 -180 66 -140 C78 -104 76 -60 74 -20 Z" fill="#C4B49A" opacity=".07" />
          <path d="M-58 -34 C-60 -100 -44 -156 -20 -174" fill="none" stroke="#D8CCB0" strokeWidth="5" opacity=".16" strokeLinecap="round" className="ink-glow" />
        </g>
        {/* 罩漆的人 */}
        <Figure x={546} y={540} s={1.04} pose="reach" accent={OCHRE}>
          <path d="M50 -76 L94 -82" stroke="#4A3A2A" strokeWidth="3" strokeLinecap="round" className="ink-trace" />
          <path d="M94 -82 l14 -6" stroke="#5B4935" strokeWidth="7" strokeLinecap="round" />
          <path d="M108 -88 l9 -3" stroke="#8A7A62" strokeWidth="3" strokeLinecap="round" />
        </Figure>
        <g transform="translate(436 540)">
          <ellipse cx="0" cy="2" rx="28" ry="7" fill="#4A3620" opacity=".16" />
          <path d="M-24 0 L-20 -38 h40 l4 38 z" fill="#5B4935" />
          <ellipse cx="0" cy="-38" rx="20" ry="5.4" fill="#4A3A2A" />
          <ellipse cx="0" cy="-38" rx="14" ry="3.6" fill="#8A7A62" opacity=".5" />
        </g>
        <g transform="translate(880 540)">
          <path d="M-40 0 v-92 M40 0 v-92 M-46 -92 h92" stroke="#6E5A42" strokeWidth="4" strokeLinecap="round" />
          <g transform="translate(0 -92)">
            <path d="M-26 0 C-26 -34 -14 -46 0 -46 C14 -46 26 -34 26 0 Z" fill="#2A211C" />
            <path d="M-18 -20 C-14 -34 -6 -40 2 -38" fill="none" stroke="#C9A961" strokeWidth="2" opacity=".7" />
          </g>
        </g>
        <Dust x={640} y={470} n={4} color="#C4B49A" spread={90} s={.9} o={.35} />
      </g>
    )
  },
  {
    name: '侧光验看',
    en: 'INSPECTION',
    caption: '完工后要斜着对光看：金纹凸起的边缘该有一道细影，纹样与漆面高低分明。若影子发虚，说明罩漆厚了，把凸起填平了——这一件就得返工。',
    points: ['斜光验凸起', '影要利', '罩厚则返工'],
    shot: { z: 1.15, ox: 38, oy: 62 },
    art: (
      <g>
        {/* 侧光：从右上斜射的一道淡光带 */}
        <path d="M760 250 L980 250 L860 560 L680 560 Z" fill="#F0D79A" opacity=".12" />
        {/* 成器：一只盖盒，斜侧着 */}
        <g transform="translate(700 540) rotate(-4)">
          <ellipse cx="6" cy="6" rx="118" ry="16" fill="#4A3620" opacity=".22" />
          <path d="M-96 0 C-96 -74 -62 -104 0 -104 C62 -104 96 -74 96 0 Z" fill="#2A211C" />
          <ellipse cx="0" cy="0" rx="96" ry="18" fill="#1A1410" />
          {/* 盖 */}
          <path d="M-104 -104 C-104 -150 -66 -176 0 -176 C66 -176 104 -150 104 -104 Z" fill="#2E241C" />
          <ellipse cx="0" cy="-104" rx="104" ry="20" fill="#241B15" />
          <path d="M-104 -104 C-104 -150 -66 -176 0 -176 C66 -176 104 -150 104 -104" fill="none" stroke="#14100C" strokeWidth="2" strokeOpacity=".7" />
          {/* 盖上的泥金纹：双线 + 投影 */}
          <g fill="none" strokeLinecap="round">
            <path d="M-60 -120 C-40 -150 -6 -168 28 -170" stroke="#7A5A2A" strokeWidth="6" opacity=".5" transform="translate(3 3)" />
            <path d="M-60 -120 C-40 -150 -6 -168 28 -170" stroke="#C9A961" strokeWidth="4" />
            <path d="M-60 -122 C-40 -152 -6 -170 28 -172" stroke="#F5E4B8" strokeWidth="1.2" opacity=".85" />
            <ellipse cx="-44" cy="-138" rx="15" ry="6.5" transform="rotate(-34 -44 -138)" stroke="#7A5A2A" strokeWidth="4" opacity=".5" />
            <ellipse cx="-44" cy="-138" rx="15" ry="6.5" transform="rotate(-34 -44 -138)" stroke="#C9A961" strokeWidth="3.4" fill="#C9A961" fillOpacity=".9" />
            <g transform="translate(36 -176)">
              {[0, 72, 144, 216, 288].map((a) => (
                <ellipse key={a} cx="0" cy="-9" rx="5" ry="9" transform={`rotate(${a})`} fill="#C9A961" fillOpacity=".92" stroke="#8A6A32" strokeWidth="1.6" />
              ))}
            </g>
          </g>
          {/* 口沿一道光 */}
          <path d="M-104 -104 C-70 -92 70 -92 104 -104" fill="none" stroke="#C4B49A" strokeWidth="2" opacity=".3" />
          <path d="M-96 -6 C-70 2 70 2 96 -6" fill="none" stroke="#8A7A62" strokeWidth="1.6" opacity=".2" />
        </g>
        {/* 验看的人：侧身，抬手遮光 */}
        <Figure x={436} y={540} s={1.05} pose="reach" accent={VERM}>
          <path d="M50 -78 L88 -90" stroke="#4A3A2A" strokeWidth="3" strokeLinecap="round" />
          <path d="M88 -90 l6 -5" stroke="#4A3A2A" strokeWidth="3" strokeLinecap="round" />
        </Figure>
        {/* 案几与余下的两只小盒 */}
        <g transform="translate(880 540)">
          <path d="M-56 0 v-40 M56 0 v-40 M-62 -40 h124" stroke="#6E5A42" strokeWidth="5" strokeLinecap="round" />
          <g transform="translate(-26 -40)">
            <path d="M-20 0 C-20 -18 -11 -24 0 -24 C11 -24 20 -18 20 0 Z" fill="#2A211C" />
            <ellipse cx="0" cy="-24" rx="20" ry="5" fill="#241B15" />
          </g>
          <g transform="translate(28 -40)">
            <path d="M-16 0 C-16 -14 -9 -19 0 -19 C9 -19 16 -14 16 0 Z" fill="#2A211C" />
            <ellipse cx="0" cy="-19" rx="16" ry="4" fill="#241B15" />
          </g>
        </g>
        <Dust x={720} y={400} n={6} color="#F0D79A" spread={120} s={1} o={.4} />
      </g>
    )
  }
];

/* ============================================================
   四、金银彩绣
   ============================================================ */
const JINYIN_STEPS = [
  {
    name: '描稿',
    en: 'PATTERN DRAFTING',
    caption: '绣之前先有样。白布绷平，用毛笔蘸淡墨把花样勾上去——龙凤、折枝、云头，位置差一分，后面几百针就都跟着偏。老绣娘多不用画，样在脑子里。',
    points: ['白布上绷', '淡墨勾样', '位置定死'],
    shot: { z: 1.45, ox: 43, oy: 66 },
    art: (
      <g>
        {/* 绣案：一张矮长案，铺着白布 */}
        <Bench x={628} y={540} w={280} h={60} />
        <g transform="translate(628 476)">
          {/* 铺开的布：一块有俯角的平面，前沿垂下来 */}
          <path d="M-132 16 L-96 -42 L132 -42 L108 16 Z" fill="#EDE4CE" />
          <path d="M-132 16 L108 16 L104 30 L-128 30 Z" fill="#D8CBAE" />
          <path d="M-132 16 L-96 -42 L132 -42 L108 16 Z" fill="none" stroke="#B0A184" strokeWidth="1.2" opacity=".55" />
          <path d="M-120 12 C-96 -8 96 -8 100 12" fill="none" stroke="#C4B694" strokeWidth="1" opacity=".5" />
          {/* 布上的墨线花样：一枝折花 */}
          <g fill="none" stroke="#5A5142" strokeWidth="1.7" strokeLinecap="round" opacity=".82">
            <path d="M-92 4 C-58 -18 -10 -32 48 -30" />
            <path d="M-46 -8 C-38 -24 -22 -30 -8 -26" />
            <ellipse cx="-70" cy="-6" rx="13" ry="5.6" transform="rotate(-28 -70 -6)" fill="#5A5142" fillOpacity=".14" />
            <ellipse cx="-20" cy="-28" rx="12" ry="5" transform="rotate(-24 -20 -28)" fill="#5A5142" fillOpacity=".14" />
            <g transform="translate(56 -30)">
              {[0, 72, 144, 216, 288].map((a) => (
                <ellipse key={a} cx="0" cy="-8" rx="5" ry="8.4" transform={`rotate(${a})`} />
              ))}
            </g>
            <path d="M-92 4 C-84 -8 -76 -14 -68 -18" strokeWidth="1.2" opacity=".5" />
          </g>
        </g>
        {/* 描稿的人：俯身下笔 */}
        <Figure x={498} y={540} s={1.04} pose="knead" accent={VERM}>
          <path d="M42 -46 L74 -40" stroke="#4A3A2A" strokeWidth="2.6" strokeLinecap="round" className="ink-trace" />
          <path d="M74 -40 l12 -4" stroke="#6B4A2E" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M86 -44 l7 -2" stroke="#3B342A" strokeWidth="1.6" strokeLinecap="round" />
        </Figure>
        {/* 墨碟与花样册 */}
        <g transform="translate(408 540)">
          <ellipse cx="0" cy="2" rx="24" ry="6" fill="#4A3620" opacity=".16" />
          <path d="M-22 0 C-24 -10 -14 -16 0 -16 C14 -16 24 -10 22 0 Z" fill="#6E6656" />
          <ellipse cx="0" cy="-14" rx="14" ry="4" fill="#3B342A" />
        </g>
        <g transform="translate(830 540)">
          <path d="M-34 0 L-34 -44 L34 -44 L34 0 Z" fill="#D8CCB0" />
          <path d="M-34 -44 L-30 -48 L30 -48 L34 -44 Z" fill="#C4B694" />
          <g stroke="#6B5B44" strokeWidth="1" opacity=".4" fill="none">
            <path d="M-24 -20 C-14 -30 10 -30 22 -20" />
            <path d="M-20 -34 C-10 -40 12 -40 20 -34" />
          </g>
        </g>
        <Dust x={600} y={440} n={4} color="#A08A62" spread={110} s={.8} />
      </g>
    )
  },
  {
    name: '配线',
    en: 'THREAD SORTING',
    caption: '金线立骨、银线铺陈、彩丝填韵，一件绣片要用几十种色阶。线按色系绕在牌上，从左到右排开，用的时候一眼能取——配色不对，绣到一半就救不回来。',
    points: ['金线立骨', '银线铺陈', '几十种色阶'],
    shot: { z: 1.15, ox: 66, oy: 62 },
    art: (
      <g>
        {/* 线架：一排绕好线的竹牌（整体左移，让出右侧站位，人才不压在架子上） */}
        <g transform="translate(556 540)">
          <path d="M-140 0 v-116 M140 0 v-116 M-146 -116 h292" stroke="#6E5A42" strokeWidth="4.4" strokeLinecap="round" />
          <path d="M-146 -74 h292" stroke="#6E5A42" strokeWidth="3" opacity=".8" />
        </g>
        {[
          { c: '#C9A961', x: 438 },
          { c: '#D8B65E', x: 484 },
          { c: '#C2CFD2', x: 530 },
          { c: '#A8433A', x: 576 },
          { c: '#5D8C7B', x: 622 },
          { c: '#7A6A8C', x: 668 }
        ].map((t) => (
          <g key={t.x} transform={`translate(${t.x} 424)`}>
            <rect x="-13" y="0" width="26" height="46" rx="3" fill="#D8CCB0" />
            <g stroke={t.c} strokeWidth="3" strokeLinecap="round" opacity=".9">
              <path d="M-10 8 h20 M-10 16 h20 M-10 24 h20 M-10 32 h20 M-10 40 h20" />
            </g>
            <path d="M0 -4 v-10" stroke="#6E5A42" strokeWidth="1.6" />
          </g>
        ))}
        {/* 绕线的人 */}
        <Figure x={792} y={540} s={1.04} pose="reach" flip accent={VERM}>
          <path d="M52 -72 L18 -62" stroke="#4A3A2A" strokeWidth="2.6" strokeLinecap="round" />
          <g transform="translate(12 -58) rotate(-8)">
            <path d="M0 0 h22 v-34 h-22 z" fill="#D8CCB0" />
            <g stroke="#A8433A" strokeWidth="2.6">
              <path d="M2 -6 h18 M2 -14 h18 M2 -22 h18 M2 -30 h18" />
            </g>
          </g>
        </Figure>
        {/* 线篮与散线 */}
        <Basket x={438} y={540} s={1.1} />
        <g fill="none" strokeLinecap="round" opacity=".55">
          <path d="M420 520 C428 500 448 494 462 506" stroke="#C9A961" strokeWidth="1.6" />
          <path d="M424 526 C434 508 452 502 464 512" stroke="#A8433A" strokeWidth="1.4" />
        </g>
        <g transform="translate(760 540)">
          <path d="M-30 0 v-30 M30 0 v-30 M-36 -30 h72" stroke="#6E5A42" strokeWidth="4" strokeLinecap="round" />
          <g transform="translate(0 -30)">
            <path d="M-26 0 L-26 -22 L26 -22 L26 0 Z" fill="#C9A961" opacity=".5" />
          </g>
        </g>
        <Dust x={600} y={480} n={5} color="#C9A961" spread={140} s={.9} o={.4} />
      </g>
    )
  },
  {
    name: '盘金银',
    en: 'GOLD & SILVER COUCHING',
    caption: '金线不穿布，是「盘」在布面上，用细线一针针钉住。金线立骨、银线铺陈：金在上、银在下，界线要清——两样一起盘，光才有冷暖。钉得密了金线被压死，稀了就松。',
    points: ['金上银下', '细线钉住', '界线分明'],
    shot: { z: 2.15, ox: 52, oy: 54 },
    detail: DETAILS.jinyin,
    art: (
      <g>
        {/* 绣绷：架在木腿上 */}
        <path d="M600 540 L618 462 M716 540 L698 462" stroke="#6E5A42" strokeWidth="4" strokeLinecap="round" opacity=".85" />
        <Hoop x={658} y={452} r={72} motif="gold" />
        {/* 绷面上盘好的金线：已盘到一半 */}
        <g transform="translate(658 452)" fill="none" strokeLinecap="round">
          <path d="M-46 26 C-26 -10 10 -30 42 -24" stroke="#8A6A32" strokeWidth="4.4" opacity=".6" transform="translate(1.5 2)" />
          <path d="M-46 26 C-26 -10 10 -30 42 -24" stroke="#C9A961" strokeWidth="3.6" />
          <path d="M-46 26 C-26 -10 10 -30 42 -24" stroke="#F0D79A" strokeWidth="1" opacity=".8" transform="translate(0 -1)" />
          <g stroke="#8A6A32" strokeWidth="1.6" opacity=".8">
            {[-36, -24, -12, 0, 12, 24, 32].map((x, i) => (
              <path key={x} d={`M${x} ${18 - i * 4.6} l3 7`} />
            ))}
          </g>
          {/* 银线铺在下缘，冷光压住金的热 */}
          <g fill="none" strokeLinecap="round">
            <path d="M-46 34 C-24 22 -2 40 20 30 C36 22 44 26 50 32" stroke="#7E8C90" strokeWidth="3.4" opacity=".5" transform="translate(1 2)" />
            <path d="M-46 34 C-24 22 -2 40 20 30 C36 22 44 26 50 32" stroke="#C2CFD2" strokeWidth="2.8" />
            <path d="M-38 42 C-18 32 4 48 24 39 C38 33 46 36 52 41" stroke="#C2CFD2" strokeWidth="2.4" opacity=".75" />
          </g>
        </g>
        {/* 盘金的人：一手送线、一手下针 */}
        <Figure x={534} y={540} s={1.04} pose="reach" accent={VERM}>
          <path d="M50 -72 L92 -66" stroke="#4A3A2A" strokeWidth="2.4" strokeLinecap="round" className="ink-trace" />
          <path d="M92 -66 l10 -2" stroke="#C9A961" strokeWidth="2" strokeLinecap="round" />
          <path d="M0 -78 C-10 -66 -12 -56 -10 -48" stroke="#4A3A2A" strokeWidth="2.4" fill="none" className="ink-trace" />
        </Figure>
        {/* 金线轴与钉线 */}
        <g transform="translate(776 540)">
          <path d="M-32 0 v-40 M32 0 v-40 M-38 -40 h76" stroke="#6E5A42" strokeWidth="3.6" strokeLinecap="round" />
          <g transform="translate(0 -40)">
            <ellipse cx="0" cy="0" rx="14" ry="5" fill="#C9A961" />
            <rect x="-14" y="-22" width="28" height="22" fill="#C9A961" opacity=".85" />
            <ellipse cx="0" cy="-22" rx="14" ry="5" fill="#E8CE8E" />
          </g>
        </g>
        <path d="M776 494 C744 476 700 470 664 466" fill="none" stroke="#C9A961" strokeWidth="1.2" opacity=".6" />
        <Dust x={658} y={430} n={5} color="#E8CE8E" spread={110} s={1} o={.5} />
      </g>
    )
  },
  {
    name: '彩绣',
    en: 'COLOR FILLING',
    caption: '金线定了骨，彩丝来填肉。花瓣从深到浅要分五六个色阶，一针压一针，针脚顺花瓣的方向走，绣面才平、才齐、才细、才密——这八个字是甬上绣工的尺子。',
    points: ['分色阶', '针脚顺纹', '平齐细密'],
    shot: { z: 1.68, ox: 58, oy: 62 },
    art: (
      <g>
        <path d="M596 540 L616 458 M724 540 L704 458" stroke="#6E5A42" strokeWidth="4" strokeLinecap="round" opacity=".85" />
        <Hoop x={660} y={448} r={76} motif="color" />
        {/* 绷面上的彩绣：一瓣从深到浅 */}
        <g transform="translate(660 448)">
          <g fill="none" strokeLinecap="round">
            {[
              { c: '#7E2E28', d: 'M-40 22 C-24 -6 2 -20 30 -18' },
              { c: '#A8433A', d: 'M-34 26 C-18 0 6 -14 32 -12' },
              { c: '#C46A4A', d: 'M-28 30 C-12 6 10 -6 34 -4' },
              { c: '#E0A08A', d: 'M-22 34 C-6 12 14 2 36 4' }
            ].map((s, i) => (
              <path key={i} d={s.d} stroke={s.c} strokeWidth="5" />
            ))}
            {/* 针脚：短促的斜线 */}
            <g stroke="#5A2A24" strokeWidth="1" opacity=".45">
              {[-30, -20, -10, 0, 10, 20].map((x, i) => (
                <path key={x} d={`M${x} ${26 - i * 4} l4 6`} />
              ))}
            </g>
            {/* 未绣的底布留白 */}
            <path d="M-46 -18 C-30 -34 10 -40 42 -26" stroke="#B0A184" strokeWidth="1" strokeDasharray="3 4" opacity=".6" />
          </g>
        </g>
        {/* 填色的人：绕到绷子右手边落针，与前两景的站位错开 */}
        <Figure x={790} y={540} s={1.04} pose="reach" flip accent={VERM}>
          <path d="M50 -72 L90 -64" stroke="#4A3A2A" strokeWidth="2.4" strokeLinecap="round" className="ink-trace" />
          <path d="M90 -64 l10 -2" stroke="#A8433A" strokeWidth="2" strokeLinecap="round" />
        </Figure>
        {/* 彩线篮 */}
        <Basket x={404} y={540} s={1.15} />
        <g fill="none" strokeWidth="1.6" opacity=".7" strokeLinecap="round">
          <path d="M766 516 C774 500 790 496 802 504" stroke="#A8433A" />
          <path d="M770 522 C778 508 794 504 806 512" stroke="#5D8C7B" />
          <path d="M774 528 C782 516 796 512 808 518" stroke="#C9A961" />
        </g>
        <Dust x={660} y={424} n={6} color="#C46A4A" spread={120} s={.9} o={.45} />
      </g>
    )
  },
  {
    name: '装裱',
    en: 'MOUNTING',
    caption: '绣完只是布。四周要镶绫边、上浆糊、绷到木框上，背面再托一层纸。绫边的颜色得压得住绣面——裱得好是衬，裱得糟就抢。',
    points: ['镶绫边', '上浆绷框', '背纸托底'],
    shot: { z: 1.25, ox: 48, oy: 62 },
    art: (
      <g>
        {/* 待裱的绣片：摊在案上，四边留白 */}
        <Bench x={640} y={540} w={300} h={56} />
        <g transform="translate(640 484)">
          <path d="M-136 0 L-136 -8 L136 -8 L136 0 Z" fill="#7A6448" />
          <path d="M-130 0 C-130 -10 130 -10 130 0" fill="none" stroke="#4A3A2A" strokeWidth="1" opacity=".3" />
          {/* 绣片本体 */}
          <path d="M-92 -10 L-92 -118 L92 -118 L92 -10 Z" fill="#E6DCC4" />
          {/* 绫边 */}
          <path d="M-92 -10 L-92 -118 L92 -118 L92 -10 Z" fill="none" stroke="#B0A184" strokeWidth="1" />
          <path d="M-72 -10 L-72 -98 L72 -98 L72 -10 Z" fill="none" stroke="#93764E" strokeWidth="9" opacity=".55" />
          {/* 绣面：金线折枝 */}
          <g transform="translate(0 -54)" fill="none" strokeLinecap="round">
            <path d="M-46 22 C-26 -14 10 -32 40 -28" stroke="#C9A961" strokeWidth="3" />
            <ellipse cx="-30" cy="4" rx="11" ry="5" transform="rotate(-30 -30 4)" fill="#C9A961" fillOpacity=".85" stroke="none" />
            <g transform="translate(44 -26)">
              {[0, 72, 144, 216, 288].map((a) => (
                <ellipse key={a} cx="0" cy="-8" rx="4.6" ry="8" transform={`rotate(${a})`} fill="#D8B65E" fillOpacity=".9" stroke="none" />
              ))}
            </g>
            <path d="M-46 22 C-40 10 -34 2 -26 -4" stroke="#A8433A" strokeWidth="2" opacity=".7" />
          </g>
        </g>
        {/* 刷浆糊的人 */}
        <Figure x={462} y={540} s={1.03} pose="polish" accent={VERM}>
          <path d="M44 -46 L84 -38" stroke="#4A3A2A" strokeWidth="3" strokeLinecap="round" className="ink-trace" />
          <path d="M84 -38 l14 -4" stroke="#8B7355" strokeWidth="5" strokeLinecap="round" />
        </Figure>
        {/* 浆糊盆与绫边卷 */}
        <g transform="translate(392 540)">
          <ellipse cx="0" cy="2" rx="26" ry="6" fill="#4A3620" opacity=".16" />
          <path d="M-24 0 C-26 -12 -16 -18 0 -18 C16 -18 26 -12 24 0 Z" fill="#6E6656" />
          <ellipse cx="0" cy="-16" rx="16" ry="4.4" fill="#D8CCB0" opacity=".9" />
        </g>
        <g transform="translate(836 540)">
          <path d="M-30 0 C-30 -16 -16 -24 0 -24 C16 -24 30 -16 30 0 Z" fill="#93764E" opacity=".8" />
          <ellipse cx="0" cy="-24" rx="30" ry="7" fill="#7A5E3C" />
          <path d="M-22 -24 C-22 -36 -10 -42 4 -40" fill="none" stroke="#B09A72" strokeWidth="2" />
        </g>
        <Dust x={620} y={460} n={4} color="#B0A184" spread={120} s={.8} o={.35} />
      </g>
    )
  },
  {
    name: '裁片',
    en: 'CUT & STRETCH',
    caption: '嫁衣不能整幅绣——衣服一做成，就再也上不了绷架。所以先照纸样把前襟、后背、两袖裁开，一片一片绷起来绣；绣的是「片」，不是布。绣片与嫁衣，就是从这一刀分开的。',
    points: ['照样裁片', '分片上绷', '绣的是片'],
    shot: { z: 1.6, ox: 45, oy: 64 },
    art: (
      <g>
        {/* 案与绷架 */}
        <Bench x={600} y={540} w={300} h={58} />
        <g transform="translate(600 478)">
          <path d="M-104 6 L-104 -98 M104 6 L104 -98 M-112 -98 h216" stroke="#6E5A42" strokeWidth="4.4" strokeLinecap="round" />
          <path d="M-112 -58 h216" stroke="#6E5A42" strokeWidth="2.6" opacity=".7" />
          {/* 前襟衣片：斜襟的弧形衣片，不是一整块方布 */}
          <path d="M-88 -8 C-92 -56 -46 -86 6 -86 C52 -86 88 -62 88 -22 L88 -8 C42 2 -42 2 -88 -8 Z" fill="#A8433A" opacity=".93" />
          <path d="M-88 -8 C-92 -56 -46 -86 6 -86 C52 -86 88 -62 88 -22" fill="none" stroke="#7E2E28" strokeWidth="1.4" opacity=".6" />
          {/* 斜襟：一道金边压过来，只有衣片才有这道襟 */}
          <path d="M-86 -10 C-58 -32 -26 -46 8 -50 L86 -42" fill="none" stroke="#C9A961" strokeWidth="3.2" strokeLinecap="round" />
          {/* 已绣的一段折枝与钉线 */}
          <g fill="none" strokeLinecap="round">
            <path d="M-52 2 C-34 -22 -6 -36 22 -34" stroke="#C9A961" strokeWidth="2.8" />
            <ellipse cx="-34" cy="-14" rx="10" ry="4.6" transform="rotate(-28 -34 -14)" fill="#D8B65E" fillOpacity=".85" stroke="none" />
            <g transform="translate(28 -36)">
              {[0, 72, 144, 216, 288].map((a) => (
                <ellipse key={a} cx="0" cy="-7" rx="4.2" ry="7.4" transform={`rotate(${a})`} fill="#D8B65E" fillOpacity=".8" stroke="none" />
              ))}
            </g>
          </g>
          {/* 还没绣到的地方：一道淡粉的定位线 */}
          <path d="M-40 2 C-16 -8 14 -12 44 -8" fill="none" stroke="#E8C9B4" strokeWidth="1.6" strokeDasharray="4 5" opacity=".8" />
        </g>
        {/* 绣的人：坐在绷后，一手按片、一手落针 */}
        <Figure x={704} y={540} s={1.03} pose="stitch" hands={[[44, -44], [30, -38]]} flip accent={VERM}>
          <path d="M44 -44 L26 -56" stroke="#3B342A" strokeWidth="2" strokeLinecap="round" />
          <path d="M26 -56 l-6 -6" stroke="#C9A961" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M20 -62 C14 -52 16 -40 22 -32" stroke="#C9A961" strokeWidth="1" fill="none" opacity=".8" />
        </Figure>
        {/* 纸样与剪刀 */}
        <g transform="translate(432 540)">
          <path d="M-34 0 L-34 -40 L26 -40 L26 0 Z" fill="#D8CCB0" />
          <path d="M-28 -34 C-12 -40 4 -40 18 -32" fill="none" stroke="#8A7355" strokeWidth="1.2" opacity=".6" />
          <path d="M-20 -18 C-6 -26 8 -26 20 -18" fill="none" stroke="#8A7355" strokeWidth="1.2" opacity=".6" />
        </g>
        <g transform="translate(806 528) rotate(-14)">
          <path d="M0 0 L30 6 M0 8 L30 2" stroke="#8A9A9E" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="4" cy="4" r="2.6" fill="none" stroke="#8A9A9E" strokeWidth="1.4" />
        </g>
        <Dust x={600} y={430} n={4} color="#C9A961" spread={100} s={.8} o={.4} />
      </g>
    )
  },
  {
    name: '缝合',
    en: 'JOINING THE PIECES',
    caption: '分片绣完，才轮到针脚：前襟对后背、两袖上肩、云肩压住领口。绣片是绣完就装框挂起来；嫁衣是绣完还得缝成一件能穿的衣裳——针脚藏在里头，穿的人才不觉硌。',
    points: ['拼片成衣', '上袖合襟', '云肩压领'],
    shot: { z: 1.0, ox: 55, oy: 60 },
    art: (
      <g>
        {/* 衣架：横杆从侧柱伸出，钩在顶上；衣挂在杆下 */}
        <path d="M906 540 V252" stroke="#6E5A42" strokeWidth="6" strokeLinecap="round" />
        <path d="M906 540 h-52" stroke="#6E5A42" strokeWidth="7" strokeLinecap="round" />
        <path d="M906 252 C906 222 884 212 866 220" stroke="#6E5A42" strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M906 252 H660" stroke="#6E5A42" strokeWidth="4.4" strokeLinecap="round" />
        <path d="M672 252 L700 288 M728 252 L700 288" stroke="#8A7355" strokeWidth="2.4" fill="none" opacity=".8" />

        {/* 嫁衣：对襟褂，宽袖，云肩压肩，下摆满绣 */}
        <g transform="translate(700 300) scale(.68)" className="ink-sway">
          {/* 身：肩斜、宽袖、下摆微张 */}
          <path
            d="M0 -8 C-14 -8 -30 -4 -42 8 C-62 26 -96 62 -118 96 L-124 112 C-104 126 -88 126 -76 118 C-58 104 -48 76 -40 44 C-38 100 -40 172 -44 234 C-16 242 16 242 44 234 C40 172 38 100 40 44 C48 76 58 104 76 118 C88 126 104 126 124 112 L118 96 C96 62 62 26 42 8 C30 -4 14 -8 0 -8 Z"
            fill="#A8433A"
          />
          {/* 暗部：右半压一层深红 */}
          <path d="M0 -8 C14 -8 30 -4 42 8 C62 26 96 62 118 96 L124 112 C104 126 88 126 76 118 C58 104 48 76 40 44 C38 100 40 172 44 234 C16 242 0 242 0 242 Z" fill="#8F342C" opacity=".45" />
          {/* 云肩：一片如意披肩，压住两肩 */}
          <path d="M-54 4 C-54 40 -30 58 0 58 C30 58 54 40 54 4 C36 -4 14 -8 0 -8 C-14 -8 -36 -4 -54 4 Z" fill="#B25046" opacity=".85" />
          <g fill="none" stroke="#D8B65E" strokeWidth="1.9" opacity=".95" strokeLinecap="round">
            <path d="M-54 4 C-54 40 -30 58 0 58 C30 58 54 40 54 4" />
            <path d="M-36 34 C-28 46 -14 52 0 52" />
            <path d="M36 34 C28 46 14 52 0 52" />
            <path d="M-54 6 C-40 22 -22 30 0 30" opacity=".7" />
            <path d="M54 6 C40 22 22 30 0 30" opacity=".7" />
          </g>
          {/* 立领 */}
          <path d="M-15 -6 C-15 -20 -8 -26 0 -26 C8 -26 15 -20 15 -6 L15 0 L-15 0 Z" fill="#8F342C" />
          <path d="M-15 -6 C-15 -20 -8 -26 0 -26 C8 -26 15 -20 15 -6" fill="none" stroke="#C9A961" strokeWidth="1.6" />
          {/* 对襟金边：从领口直落到下摆 */}
          <g fill="none" stroke="#C9A961" strokeWidth="2.4" strokeLinecap="round">
            <path d="M-5 0 L-5 232" />
            <path d="M5 0 L5 232" />
          </g>
          {/* 袖口：宽袖口一道金边 */}
          <g stroke="#C9A961" strokeWidth="2.2" fill="none" strokeLinecap="round">
            <path d="M-120 100 L-124 112 C-104 126 -88 126 -76 118" />
            <path d="M120 100 L124 112 C104 126 88 126 76 118" />
          </g>
          {/* 下摆：海水江崖 + 折枝花 */}
          <g fill="none" stroke="#D8B65E" strokeWidth="1.5" opacity=".9">
            <path d="M-32 208 C-10 216 10 216 32 208" />
            <path d="M-26 218 C-18 212 -8 212 -2 218 C4 212 14 212 22 218" />
          </g>
          <g fill="none">
            <ellipse cx="-16" cy="172" rx="13" ry="5.4" transform="rotate(-24 -16 172)" fill="#C46A4A" fillOpacity=".8" stroke="none" />
            <ellipse cx="0" cy="166" rx="10" ry="4.4" fill="#D8B65E" fillOpacity=".75" stroke="none" />
            <ellipse cx="16" cy="174" rx="11" ry="4.6" transform="rotate(22 16 174)" fill="#C46A4A" fillOpacity=".7" stroke="none" />
            <path d="M-28 180 C-14 192 12 192 26 180" stroke="#C9A961" strokeWidth="1.2" fill="none" />
            <path d="M0 178 L0 192" stroke="#C9A961" strokeWidth="1.1" />
          </g>
          {/* 衣褶 */}
          <g stroke="#6E1E18" strokeWidth="1.4" fill="none" opacity=".24">
            <path d="M-20 70 C-22 118 -23 174 -23 226" />
            <path d="M20 70 C22 118 23 174 23 226" />
            <path d="M-12 100 C-13 142 -13 182 -12 224" />
          </g>
          {/* 受光：左上来的光落在左袖与左肩 */}
          <path d="M-46 10 C-66 30 -94 62 -114 94" stroke={BONE} strokeOpacity=".3" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M-30 6 C-40 14 -48 26 -54 40" stroke={BONE} strokeOpacity=".22" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        </g>
        {/* 光：金线在红底上的一点反光 */}
        <g fill="#F0D79A" opacity=".7">
          <circle cx="668" cy="392" r="2" className="ink-dust" />
          <circle cx="736" cy="470" r="1.8" className="ink-dust" style={{ animationDelay: '-1.4s' }} />
          <circle cx="690" cy="512" r="1.6" className="ink-dust" style={{ animationDelay: '-2.8s' }} />
        </g>
        {/* 缝合的人：站在衣右侧，一手把袖口捏住，一手引针过去 */}
        <Figure x={858} y={540} s={1.03} pose="reach" hands={[[55, -112], [34, -92]]} flip accent={VERM}>
          {/* 针与线：从手直上袖口，缝的那一针落在袖缘 */}
          <path d="M55 -112 L58 -122" stroke="#3B342A" strokeWidth="2" strokeLinecap="round" />
          <path d="M58 -122 l2 -7" stroke="#C9A961" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M60 -129 C66 -134 72 -130 70 -124" stroke="#C9A961" strokeWidth="1" fill="none" opacity=".85" />
          <path d="M44 -122 C50 -116 56 -118 58 -124" stroke="#C9A961" strokeWidth="1" fill="none" opacity=".6" strokeDasharray="3 4" />
        </Figure>
        <g transform="translate(860 540)">
          <path d="M-36 0 v-34 M36 0 v-34 M-42 -34 h84" stroke="#6E5A42" strokeWidth="4" strokeLinecap="round" />
          <g transform="translate(0 -34)">
            <path d="M-28 0 L-28 -18 L28 -18 L28 0 Z" fill="#8A6642" />
            <path d="M-10 -18 C-10 -26 -2 -30 6 -28" fill="none" stroke="#C9A961" strokeWidth="2" />
          </g>
        </g>
        <Dust x={700} y={420} n={6} color="#E8CE8E" spread={130} s={.9} o={.45} />
      </g>
    )
  },
];

/* ============================================================
   五、骨木镶嵌
   ============================================================ */
const GUUMU_STEPS = [
  {
    name: '选料',
    en: 'MATERIALS',
    caption: '黄杨木作底，牛骨作亮部，鲍贝取虹彩。木要干透、骨要脱脂、贝壳要取厚实的中层——三种材料的涨缩率不同，配不好，日子一久嵌片就会翘起来。',
    points: ['黄杨作底', '牛骨脱脂', '贝壳取中层'],
    shot: { z: 1.05, ox: 50, oy: 62 },
    art: (
      <g>
        <defs>
          <linearGradient id="ink-shell" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#D8E4DE" />
            <stop offset="0.35" stopColor="#B9C6D6" />
            <stop offset="0.7" stopColor="#D6C4CE" />
            <stop offset="1" stopColor="#C9D8CF" />
          </linearGradient>
        </defs>
        {/* 木料 */}
        <g transform="translate(420 540)">
          <path d="M-72 0 h144 v-22 h-144 z" fill="#96764F" />
          <path d="M-72 -22 h144 v-20 h-144 z" fill="#A8865C" opacity=".95" />
          <path d="M-72 -42 h144 v-18 h-144 z" fill="#8A6A48" />
          <g stroke="#5E4328" strokeWidth="1" opacity=".35">
            <path d="M-58 -10 h116 M-58 -32 h116 M-58 -52 h116" />
          </g>
          <ellipse cx="-72" cy="-32" rx="7" ry="21" fill="#8A6A48" />
          <ellipse cx="-72" cy="-32" rx="3.6" ry="11" fill="none" stroke="#5E4328" strokeWidth=".9" opacity=".6" />
        </g>
        {/* 骨片：一叠，切面白 */}
        <g transform="translate(602 540)">
          <path d="M-44 0 L-44 -14 L44 -14 L44 0 Z" fill="#E7E0CE" />
          <path d="M-42 -14 L-42 -26 L42 -26 L42 -14 Z" fill="#F2ECDC" />
          <path d="M-40 -26 L-40 -36 L40 -36 L40 -26 Z" fill="#DED5C0" />
          <path d="M-44 0 L-44 -14 L44 -14 L44 0" fill="none" stroke="#A89C82" strokeWidth="1" opacity=".5" />
        </g>
        {/* 贝壳：一片翻开的鲍贝，虹彩） */}
        <g transform="translate(724 540)">
          <path d="M-38 0 C-44 -30 -24 -50 0 -50 C24 -50 44 -30 38 0 Z" fill="url(#ink-shell)" />
          <path d="M-38 0 C-44 -30 -24 -50 0 -50 C24 -50 44 -30 38 0" fill="none" stroke="#8A9AA0" strokeWidth="1.2" opacity=".6" />
          <g stroke="#8A9AA0" strokeWidth="1" opacity=".35" fill="none">
            <path d="M0 -48 C-6 -34 -10 -18 -12 0" />
            <path d="M0 -48 C6 -34 10 -18 12 0" />
            <path d="M0 -48 C-16 -34 -24 -18 -28 0" />
            <path d="M0 -48 C16 -34 24 -18 28 0" />
          </g>
          <ellipse cx="-8" cy="-32" rx="10" ry="6" fill="#E8F0F4" opacity=".5" transform="rotate(-20 -8 -32)" />
        </g>
        {/* 挑料的人：弯腰把骨片从料堆里拈起来看断面 */}
        <Figure x={540} y={540} s={1.03} pose="polish" accent={VERM}>
          <path d="M43 -48 L84 -42" stroke="#4A3A2A" strokeWidth="3" strokeLinecap="round" />
          <path d="M84 -42 l14 -4" stroke="#E7E0CE" strokeWidth="6" strokeLinecap="round" />
        </Figure>
        {/* 料盘 */}
        <g transform="translate(830 540)">
          <path d="M-46 0 L-42 -18 L42 -18 L46 0 Z" fill="#7A5B3E" />
          <ellipse cx="0" cy="-18" rx="42" ry="8" fill="#8A6A48" />
          <g fill="#E7E0CE">
            <path d="M-32 -20 C-28 -28 -18 -28 -14 -20 C-18 -15 -28 -15 -32 -20 Z" />
            <path d="M-2 -18 C2 -26 12 -26 16 -18 C12 -13 2 -13 -2 -18 Z" />
          </g>
          <g fill="url(#ink-shell)">
            <path d="M20 -22 C24 -29 34 -29 38 -22 C34 -17 24 -17 20 -22 Z" />
          </g>
        </g>
        <Dust x={600} y={470} n={5} color="#B0A184" spread={110} s={.9} />
      </g>
    )
  },
  {
    name: '拉花',
    en: 'SAWING',
    caption: '骨片要先锯出形状。钢丝锯从钻好的小孔穿进去，沿线一点点拉——骨脆，推快了就崩口。一朵花要拉几十个转折，锯完的边还得修得能插进槽里。',
    points: ['钻孔穿锯', '沿线慢拉', '边要修直'],
    shot: { z: 1.6, ox: 46, oy: 66 },
    art: (
      <g>
        <Bench x={628} y={540} w={272} h={62} />
        {/* 案上的骨片，已锯出一半花形 */}
        <g transform="translate(628 478)">
          <path d="M-88 0 L-88 -22 L88 -22 L88 0 Z" fill="#DED5C0" />
          <path d="M-88 -22 L-84 -28 L84 -28 L88 -22 Z" fill="#F2ECDC" />
          <g fill="#7A5B3E" opacity=".85">
            <path d="M-60 0 C-56 -14 -44 -18 -34 -10 C-26 -3 -30 0 -38 0 Z" />
            <path d="M-10 0 C-6 -16 8 -18 16 -8 C22 -1 18 0 10 0 Z" />
            <path d="M38 0 C42 -12 54 -14 60 -6 C64 0 60 0 52 0 Z" />
          </g>
          {/* 锯缝 */}
          <g stroke="#8A8271" strokeWidth="1.2" opacity=".7" fill="none">
            <path d="M-34 -10 C-26 -18 -14 -16 -12 -8" />
            <path d="M16 -8 C22 -16 34 -14 36 -6" />
          </g>
        </g>
        {/* 拉花的人：双手握弓锯 */}
        <Figure x={512} y={540} s={1.04} pose="polish" accent={VERM}>
          <g className="ink-trace" transform="translate(70 -40)">
            <path d="M-6 0 C10 10 22 4 24 -10" stroke="#6B4A2E" strokeWidth="3" fill="none" />
            <path d="M-6 0 L6 -4" stroke="#6B4A2E" strokeWidth="3.4" strokeLinecap="round" />
            <path d="M-6 0 C6 8 16 4 18 -8" stroke="#B9C6C8" strokeWidth="1.2" fill="none" />
          </g>
          <path d="M44 -46 L74 -44" stroke="#4A3A2A" strokeWidth="2.6" strokeLinecap="round" />
        </Figure>
        {/* 钻与小锤 */}
        <g transform="translate(418 540)">
          <path d="M-14 0 L-10 -30 h20 l4 30 z" fill="#6B5138" />
          <ellipse cx="0" cy="-30" rx="10" ry="3.4" fill="#54402C" />
          <path d="M0 -34 v-22" stroke="#B9C6C8" strokeWidth="2.4" />
          <path d="M-6 -56 h12 v-10 h-12 z" fill="#5B4935" />
        </g>
        {/* 锯下的骨屑 */}
        <g fill="#F2ECDC" opacity=".8">
          <circle cx="690" cy="540" r="2" />
          <circle cx="704" cy="546" r="1.6" />
          <circle cx="676" cy="548" r="1.4" />
        </g>
        <Dust x={620} y={470} n={5} color="#DED5C0" spread={100} s={1} o={.5} />
      </g>
    )
  },
  {
    name: '开槽',
    en: 'GROOVING',
    caption: '在木胎上刻出与骨片等厚、等形的凹槽。槽壁要直、槽底要平，深一分嵌片陷进去，浅一分压不平——「严丝合缝」四个字，全在这一刀上。',
    points: ['槽形等片', '槽壁要直', '深浅等厚'],
    shot: { z: 1.7, ox: 48, oy: 66 },
    art: (
      <g>
        <Bench x={640} y={540} w={286} h={66} />
        {/* 木胎板：已开三条槽 */}
        <g transform="translate(640 474)">
          <path d="M-108 0 L-108 -26 L108 -26 L108 0 Z" fill="#A8865C" />
          <path d="M-108 -26 L-104 -32 L104 -32 L108 -26 Z" fill="#B99772" />
          <g fill="#6E5232">
            <path d="M-72 -26 C-64 -20 -52 -20 -44 -26 Z" />
            <path d="M-16 -26 C-8 -20 4 -20 12 -26 Z" />
            <path d="M40 -26 C48 -20 60 -20 68 -26 Z" />
          </g>
          <g stroke="#5E4328" strokeWidth="1" opacity=".45" fill="none">
            <path d="M-72 -26 C-64 -22 -52 -22 -44 -26" />
            <path d="M-16 -26 C-8 -22 4 -22 12 -26" />
            <path d="M40 -26 C48 -22 60 -22 68 -26" />
          </g>
        </g>
        {/* 开槽的人：一手斜握凿子咬住木面，一手举木锤敲凿尾。
            锤凿都挂在人物坐标里，手怎么动它们就怎么跟，不会脱手。 */}
        <Figure x={520} y={540} s={1.04} pose="hew" accent={VERM}>
          <path d="M52 -56 L76 -74" stroke="#3E2A18" strokeWidth="6.4" strokeLinecap="round" />
          <path d="M52 -56 L76 -74" stroke="#9A7550" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="67" cy="-66" r="3.2" fill="#A8823F" />
          <path d="M76 -74 l6 -3" stroke="#CBD9DB" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="82" cy="-77" r="1.8" fill="#FAFCFC" opacity=".9" />
          <Mallet x={30} y={-92} len={39} base={-15} scl={1} />
        </Figure>
        <g fill="#C4A87C" opacity=".8">
          <circle cx="637" cy="441" r="1.8" />
          <circle cx="646" cy="446" r="1.2" />
        </g>
        {/* 木屑卷 */}
        <g fill="none" stroke="#C4A87C" strokeWidth="2" opacity=".7" strokeLinecap="round">
          <path d="M712 540 C720 532 734 532 740 540" />
          <path d="M726 548 C732 542 742 542 746 548" />
        </g>
        {/* 待嵌的骨片（与槽形对应） */}
        <g transform="translate(788 540)">
          <path d="M-30 0 L-26 -34 h52 l4 34 z" fill="#7A5B3E" />
          <ellipse cx="0" cy="-34" rx="26" ry="6" fill="#6E5232" />
          <g fill="#F2ECDC">
            <path d="M-20 -36 C-16 -42 -8 -42 -4 -36 C-8 -32 -16 -32 -20 -36 Z" />
            <path d="M0 -38 C4 -44 12 -44 16 -38 C12 -34 4 -34 0 -38 Z" />
          </g>
        </g>
        <Dust x={630} y={466} n={5} color="#C4A87C" spread={100} s={.9} />
      </g>
    )
  },
  {
    name: '嵌片',
    en: 'INLAY',
    caption: '骨片涂一点鱼胶，对准槽口压进去——不能敲，一敲就崩。压到与木面齐平，边角不许有缝。螺钿比骨薄，要垫一层，不然磨的时候先磨掉它。',
    points: ['鱼胶定位', '手压不敲', '压到齐平'],
    shot: { z: 1.72, ox: 48, oy: 66 },
    detail: DETAILS.guumu,
    art: (
      <g>
        <Bench x={632} y={540} w={280} h={62} />
        {/* 木胎：两块已嵌、一块正在嵌 */}
        <g transform="translate(632 478)">
          <path d="M-104 0 L-104 -24 L104 -24 L104 0 Z" fill="#A8865C" />
          <path d="M-104 -24 L-100 -30 L100 -30 L104 -24 Z" fill="#B99772" />
          {/* 已嵌的骨花（凸出齐平） */}
          <g fill="#F2ECDC" stroke="#A89C82" strokeWidth=".9">
            <path d="M-72 -24 C-66 -34 -52 -34 -46 -24 C-52 -18 -66 -18 -72 -24 Z" />
            <path d="M-20 -24 C-14 -36 2 -36 8 -24 C2 -16 -14 -16 -20 -24 Z" />
          </g>
          <g fill="url(#ink-shell)" stroke="#8A9AA0" strokeWidth=".9">
            <path d="M36 -24 C42 -32 56 -32 62 -24 C56 -18 42 -18 36 -24 Z" />
          </g>
          {/* 空槽 */}
          <path d="M74 -24 C82 -18 94 -18 100 -24 Z" fill="#6E5232" />
        </g>
        {/* 嵌片的人：俯身，双手压在骨片上 */}
        <Figure x={536} y={540} s={1.04} pose="knead" accent={VERM}>
          <path d="M42 -46 L86 -38" stroke="#4A3A2A" strokeWidth="4.6" strokeLinecap="round" />
          <path d="M28 -44 L64 -40" stroke="#4A3A2A" strokeWidth="4.6" strokeLinecap="round" />
          <ellipse cx="90" cy="-38" rx="5.5" ry="4.4" fill="#26221B" />
          <ellipse cx="68" cy="-40" rx="5.2" ry="4.2" fill="#26221B" />
          <path d="M90 -36 l2 6" stroke="#4A3A2A" strokeWidth="2" strokeLinecap="round" />
        </Figure>
        {/* 鱼胶小碟、镊子、料盘 */}
        <g transform="translate(418 540)">
          <ellipse cx="0" cy="2" rx="22" ry="6" fill="#4A3620" opacity=".16" />
          <path d="M-20 0 C-22 -10 -12 -16 0 -16 C12 -16 22 -10 20 0 Z" fill="#6E6656" />
          <ellipse cx="0" cy="-14" rx="13" ry="4" fill="#B0A184" opacity=".85" />
        </g>
        <g transform="translate(486 500) rotate(-24)">
          <path d="M0 0 L24 -6" stroke="#8A9AA0" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M0 2 L22 2" stroke="#8A9AA0" strokeWidth="1.8" strokeLinecap="round" />
        </g>
        <g transform="translate(786 540)">
          <path d="M-34 0 L-30 -18 L30 -18 L34 0 Z" fill="#7A5B3E" />
          <ellipse cx="0" cy="-18" rx="30" ry="6.4" fill="#8A6A48" />
          <g fill="#F2ECDC">
            <path d="M-24 -20 C-20 -26 -12 -26 -8 -20 C-12 -16 -20 -16 -24 -20 Z" />
          </g>
          <g fill="url(#ink-shell)">
            <path d="M4 -22 C8 -28 16 -28 20 -22 C16 -18 8 -18 4 -22 Z" />
          </g>
        </g>
        <Dust x={620} y={470} n={4} color="#E7E0CE" spread={90} s={.9} o={.4} />
      </g>
    )
  },
  {
    name: '打磨',
    en: 'SANDING',
    caption: '嵌面与木面必须磨成一个平面。先用粗石去高，再用细石收光，最后用木贼草擦——磨过头骨片会凹，磨不够摸得出棱。手在面上横着一抹，才知道平不平。',
    points: ['粗石去高', '细石收光', '一抹知平'],
    shot: { z: 1.95, ox: 50, oy: 62 },
    art: (
      <g>
        <Bench x={636} y={540} w={286} h={64} />
        <g transform="translate(636 476)">
          <path d="M-108 0 L-108 -26 L108 -26 L108 0 Z" fill="#A8865C" />
          <path d="M-108 -26 L-104 -32 L104 -32 L108 -26 Z" fill="#B99772" />
          <g fill="#F2ECDC" stroke="#A89C82" strokeWidth=".8">
            <path d="M-72 -26 C-66 -36 -52 -36 -46 -26 C-52 -20 -66 -20 -72 -26 Z" />
            <path d="M-20 -26 C-14 -38 2 -38 8 -26 C2 -18 -14 -18 -20 -26 Z" />
            <path d="M36 -26 C42 -34 56 -34 62 -26 C56 -20 42 -20 36 -26 Z" />
          </g>
          <g fill="url(#ink-shell)" opacity=".95">
            <path d="M74 -26 C80 -33 92 -33 98 -26 C92 -21 80 -21 74 -26 Z" />
          </g>
        </g>
        {/* 打磨的人：手掌压在木块上横磨 */}
        <Figure x={514} y={540} s={1.04} pose="polish" accent={VERM}>
          <g className="ink-trace" transform="translate(52 -40)">
            <path d="M-4 0 h30 v-10 h-30 z" fill="#8A8271" />
            <path d="M26 0 l6 -3" stroke="#C6C6BA" strokeWidth="1.6" />
          </g>
        </Figure>
        {/* 磨石与草束 */}
        <g transform="translate(414 540)">
          <path d="M-26 0 L-22 -16 h44 l4 16 z" fill="#8A8271" />
          <path d="M-22 -16 h44" stroke="#B9BCB0" strokeWidth="2" opacity=".6" />
        </g>
        <g transform="translate(806 540)">
          <path d="M-16 0 C-20 -20 -12 -34 -2 -36 C8 -34 16 -20 14 0 Z" fill="#7E8A5E" opacity=".8" />
          <g stroke="#5E6B44" strokeWidth="1" opacity=".6">
            <path d="M-8 -4 v-26 M0 -2 v-32 M8 -4 v-26" />
          </g>
        </g>
        {/* 磨下的粉 */}
        <g fill="#E7E0CE" opacity=".55">
          <ellipse cx="700" cy="542" rx="26" ry="3" />
          <circle cx="676" cy="536" r="1.6" />
          <circle cx="722" cy="538" r="1.4" />
        </g>
        <Dust x={640} y={460} n={6} color="#E7E0CE" spread={130} s={1} o={.45} />
      </g>
    )
  },
  {
    name: '罩漆',
    en: 'LACQUER COAT',
    caption: '最后罩一层透明漆：木色被提亮，骨片透出温润的黄，螺钿则从各个角度看都是另一种颜色。漆只薄薄一道，厚了会发闷，把嵌片的层次糊死。',
    points: ['透明薄漆', '提亮木色', '螺钿转色'],
    shot: { z: 1.08, ox: 55, oy: 60 },
    art: (
      <g>
        <Bench x={636} y={540} w={286} h={64} />
        <g transform="translate(636 476)">
          <path d="M-108 0 L-108 -26 L108 -26 L108 0 Z" fill="#B99772" />
          <path d="M-108 -26 L-104 -32 L104 -32 L108 -26 Z" fill="#C9A87E" />
          <g fill="#F7F1E0" stroke="#B0A184" strokeWidth=".8">
            <path d="M-72 -26 C-66 -36 -52 -36 -46 -26 C-52 -20 -66 -20 -72 -26 Z" />
            <path d="M-20 -26 C-14 -38 2 -38 8 -26 C2 -18 -14 -18 -20 -26 Z" />
            <path d="M36 -26 C42 -34 56 -34 62 -26 C56 -20 42 -20 36 -26 Z" />
          </g>
          <g fill="url(#ink-shell)">
            <path d="M74 -26 C80 -33 92 -33 98 -26 C92 -21 80 -21 74 -26 Z" />
          </g>
          {/* 湿亮的一道反光 */}
          <path d="M-104 -29 C-40 -34 40 -34 104 -29" fill="none" stroke="#FFFFFF" strokeWidth="2.4" opacity=".3" className="ink-glow" />
        </g>
        {/* 罩漆的人 */}
        <Figure x={514} y={540} s={1.04} pose="polish" accent={OCHRE}>
          <path d="M44 -48 L80 -42" stroke="#4A3A2A" strokeWidth="3" strokeLinecap="round" className="ink-trace" />
          <path d="M80 -42 l14 -4" stroke="#5B4935" strokeWidth="5" strokeLinecap="round" />
          <path d="M94 -46 l8 -2" stroke="#8A7A62" strokeWidth="2.6" strokeLinecap="round" />
        </Figure>
        <g transform="translate(424 540)">
          <ellipse cx="0" cy="2" rx="24" ry="6" fill="#4A3620" opacity=".16" />
          <path d="M-22 0 L-18 -30 h36 l4 30 z" fill="#5B4935" />
          <ellipse cx="0" cy="-30" rx="18" ry="5" fill="#4A3A2A" />
          <ellipse cx="0" cy="-30" rx="12" ry="3.4" fill="#8A7A62" opacity=".55" />
        </g>
        <g transform="translate(818 540)">
          <path d="M-34 0 v-74 M34 0 v-74 M-40 -74 h80" stroke="#6E5A42" strokeWidth="4" strokeLinecap="round" />
          <g transform="translate(0 -74)">
            <path d="M-28 0 L-28 -34 L28 -34 L28 0 Z" fill="#A8865C" />
            <path d="M-16 -18 C-12 -26 -4 -26 0 -18 C-4 -13 -12 -13 -16 -18 Z" fill="#F2ECDC" />
          </g>
        </g>
        <Dust x={640} y={466} n={4} color="#C9A87E" spread={100} s={.9} o={.35} />
      </g>
    )
  },
  {
    name: '成器',
    en: 'THE FINISHED PIECE',
    caption: '一件嵌屏要走完这七道。骨为白、钿为彩、木为底，光斜着照过来，嵌面与木面一样平，只在颜色上分出层次——摸过去，是整块木头的手感。',
    points: ['三色分层', '嵌面齐平', '摸如整木'],
    shot: { z: 1.0, ox: 52, oy: 60 },
    art: (
      <g>
        {/* 侧光 */}
        <path d="M712 258 L924 258 L802 560 L642 560 Z" fill="#F0E4C4" opacity=".13" />
        {/* 嵌屏：一张立屏 */}
        <g transform="translate(700 540)">
          <ellipse cx="6" cy="4" rx="126" ry="16" fill="#4A3620" opacity=".2" />
          {/* 屏框 */}
          <path d="M-114 0 L-114 -232 L114 -232 L114 0 Z" fill="#8A6A48" />
          <path d="M-114 0 L-114 -232 L114 -232 L114 0 Z" fill="none" stroke="#5E4328" strokeWidth="2.4" strokeOpacity=".6" />
          {/* 屏心：黄杨木面 */}
          <path d="M-94 -18 L-94 -214 L94 -214 L94 -18 Z" fill="#C9A87E" />
          <path d="M-94 -18 L-94 -214 L94 -214 L94 -18 Z" fill="none" stroke="#7A5B3E" strokeWidth="2" opacity=".55" />
          {/* 嵌出的图案：折枝 + 一对鸟 */}
          <g fill="none" strokeLinecap="round">
            {/* 枝：骨白 */}
            <path d="M-76 30 C-52 -34 -12 -76 34 -96" stroke="#F2ECDC" strokeWidth="5" />
            <path d="M-32 -8 C-18 -34 4 -46 24 -44" stroke="#F2ECDC" strokeWidth="3.6" />
            {/* 叶：螺钿，虹彩 */}
            <g fill="url(#ink-shell)" stroke="#8A9AA0" strokeWidth="1">
              <ellipse cx="-58" cy="4" rx="19" ry="8" transform="rotate(-34 -58 4)" />
              <ellipse cx="-16" cy="-34" rx="16" ry="7" transform="rotate(-28 -16 -34)" />
              <ellipse cx="18" cy="-66" rx="15" ry="6.6" transform="rotate(-24 18 -66)" />
            </g>
            {/* 花：骨白 */}
            <g transform="translate(44 -104)" stroke="#F2ECDC" strokeWidth="1.6" fill="#F7F1E0">
              {[0, 72, 144, 216, 288].map((a) => (
                <ellipse key={a} cx="0" cy="-13" rx="7" ry="13" transform={`rotate(${a})`} />
              ))}
              <circle r="4" fill="#D8B65E" stroke="none" />
            </g>
            {/* 鸟：骨白剪影 */}
            <g transform="translate(-24 -96)" stroke="none" fill="#F2ECDC">
              <path d="M0 0 C10 -8 26 -10 34 -4 C40 0 38 8 30 8 C20 8 6 6 0 0 Z" />
              <path d="M34 -4 C40 -10 46 -12 50 -10 C46 -6 42 -4 38 -3 Z" />
              <circle cx="40" cy="-4" r="1.4" fill="#5E4328" />
              <path d="M10 8 C14 16 22 18 26 14" stroke="#F2ECDC" strokeWidth="2" fill="none" />
            </g>
            {/* 骨片接缝的细影：证明是嵌进去的 */}
            <g stroke="#6E5232" strokeWidth=".9" opacity=".4">
              <path d="M-58 10 C-46 2 -36 -2 -26 0" />
              <path d="M-16 -28 C-6 -34 4 -36 12 -34" />
            </g>
          </g>
          {/* 屏框上的浅刻回纹 */}
          <g stroke="#6E5232" strokeWidth="1" opacity=".35" fill="none">
            <path d="M-104 -8 h20 v-16 h-20 M84 -8 h20 v-16 h-20" />
          </g>
        </g>
        {/* 观器的人：伸手摸平面 */}
        <Figure x={452} y={540} s={1.04} pose="reach" accent={VERM}>
          <path d="M50 -70 L96 -66" stroke="#4A3A2A" strokeWidth="3" strokeLinecap="round" />
          <path d="M96 -66 l8 -2" stroke="#4A3A2A" strokeWidth="2.6" strokeLinecap="round" />
        </Figure>
        {/* 落地的两只小盒 */}
        <g transform="translate(872 540)">
          <path d="M-30 0 L-30 -30 L30 -30 L30 0 Z" fill="#8A6A48" />
          <path d="M-34 -30 L-30 -40 L30 -40 L34 -30 Z" fill="#A8865C" />
          <path d="M-14 -14 C-8 -22 4 -22 10 -14 C4 -9 -8 -9 -14 -14 Z" fill="#F2ECDC" />
        </g>
        <Dust x={720} y={380} n={6} color="#F0E4C4" spread={130} s={1} o={.4} />
      </g>
    )
  }
];

/* ---------------- 出口 ---------------- */
export const INK = {
  yueyao: {
    name: '越窑青瓷',
    em: '从泥到器',
    en: 'YUE KILN CELADON',
    place: '慈溪 · 上林湖',
    lead: '取土、淘洗、练泥、拉坯、修坯施釉、晾坯、装窑——七道手上功夫，把一堆湖岸的泥变成「千峰翠色」。',
    note: '越窑是唐宋贡瓷产地，「秘色」本指名器釉色不示外人，后泛指越窑顶级青瓷。七景按工序铺开，人物作剪影，器物只勾关键一两笔。',
    steps: YUEYAO_STEPS,
    anatomy: {
      title: '一只碗的构成',
      note: '青瓷看着是一体，其实是「胎、釉、足、纹」四件事叠起来的。点一层看一层，从圈足到釉面。',
      layers: [
        { name: '釉面', en: 'GLAZE', desc: '石灰釉薄薄一层，烧成后玻璃化。釉厚处色深，薄处透胎，所谓「千峰翠色」全靠这一层的光。', color: '#8FB6A8' , role: '隔绝胎体、决定呈色。厚一分色沉，薄一分露胎。' },
        { name: '刻花层', en: 'CARVING', desc: '半干时用竹刀斜切入胎，刀口外深内浅。烧成后釉在刀痕里积厚，纹样才浮出来。', color: '#6E9A8A' , role: '给釉一个落脚的深浅，纹样才浮得出来。' },
        { name: '器壁', en: 'BODY', desc: '拉坯时自下而上收薄，口沿最薄、近底最厚。壁厚差一点，烧成就会偏。', color: '#B8A98C' , role: '承重与成型。口沿薄、近底厚，重心才稳。' },
        { name: '圈足', en: 'FOOT', desc: '足墙要直、要稳，重心落在这里。足端不施釉，垫圈支烧，免得粘连。', color: '#9C8D70' , role: '把整器的重量收在一圈上，烧时不变形。' },
        { name: '垫圈痕', en: 'SPUR MARKS', desc: '底足一圈细密的支烧痕，是匣钵装烧留下的「身份证」。', color: '#8A7B60' , role: '支烧留下的痕迹，也是判窑口、断年代的依据。' }
      ]
    }
  },
  zhujin: {
    name: '朱金漆木雕',
    em: '从木到金',
    en: 'GILDED LACQUER WOODCARVING',
    place: '宁波 · 宁海',
    lead: '选材、打坯、修光、披灰、髹漆、贴金、描金——一根阴干数年的樟木，经凿、刻、髹、贴，最终朱底金线，成了万工轿上的一场热闹。',
    note: '「三分雕、七分漆」——朱红压得住金黄，金黄提得起朱红，是浙东漆作的独门配比。',
    steps: ZHUJIN_STEPS,
    anatomy: {
      title: '一块花板的构成',
      note: '万工轿上一块花板，剖面看是「木、灰、漆、金」四层叠起来的。点一层看一层。',
      layers: [
        { name: '贴金层', en: 'GOLD LEAF', desc: '金箔薄如蝉翼，贴在将干未干的漆上，棉球压实。远看是亮，近看是薄薄一层皮。', color: '#D8B65E' , role: '把亮留给主体，暗处也跳得出来。' },
        { name: '描金线', en: 'GOLD LINE', desc: '鼠须笔蘸金泥勾边，一笔到头不接笔。线是「醒」出来的，让贴金有边有骨。', color: '#C9A961' , role: '给金面立骨，边清了才不糊成一片。' },
        { name: '朱漆层', en: 'VERMILION', desc: '生漆调朱砂，刷一道、入荫、打磨，反复七八道。红是「养」出来的，不是涂出来的。', color: '#9A3A2F' , role: '底色：压得住金，也衬得起金。' },
        { name: '漆灰层', en: 'GROUND', desc: '夏布裱胎后刮漆灰填缝，干磨再刮三五遍。灰底平了，漆面才像镜。', color: '#9A9284' , role: '填平木缝，漆面才平得像镜、金才不起泡。' },
        { name: '木胎', en: 'WOOD BODY', desc: '樟木阴干数年，凿出高低层次。人物的动势在粗坯时就定了，后面只做减法。', color: '#7A5535' , role: '一切的形体。动势在粗坯时已经定了。' }
      ]
    }
  },
  nijin: {
    name: '泥金彩漆',
    em: '从胎到光',
    en: 'GOLD-MUD LACQUER',
    place: '宁波 · 宁海',
    lead: '制胎、裱布刮灰、髹漆、描金、泥金、罩漆、侧光验看——七道之后，金粉调漆堆出的花纹第一次真正从漆面立起来。',
    note: '泥金与描金不同：描金是「画线」，泥金是「堆金」。侧光看过去，花纹高出漆面毫厘，边缘有一道细影。',
    steps: NIJIN_STEPS,
    anatomy: {
      title: '一只妆奁的构成',
      note: '泥金彩漆最见功力的是「堆」——剖面上一道道凸起的金纹，是漆灰堆出来再罩住的。',
      layers: [
        { name: '罩漆层', en: 'TOP COAT', desc: '透明漆封住金纹，薄到刚盖住。厚了就把凸起的棱填平，前功尽弃。', color: '#C4B49A' , role: '封住金、防氧化；薄到不把凸棱填平。' },
        { name: '泥金凸纹', en: 'GOLD RELIEF', desc: '金粉调漆成膏，竹签一点点堆上去，高出漆面半毫米。这是「塑」，不是「画」。', color: '#E8CE8E' , role: '让纹样从漆面立起来，侧光下才有影。' },
        { name: '描金线', en: 'LINE', desc: '堆金之前先用金泥勾一遍线稿，定位纹样。这一遍还是平的。', color: '#C9A961' , role: '定位。有了这一遍，堆金才有准头。' },
        { name: '黑漆层', en: 'BLACK LACQUER', desc: '底多用黑漆——黑才衬得出金。漆面越深，堆上去的金越亮。', color: '#2A211C' , role: '最深的底。金压黑上，才显得亮。' },
        { name: '木胎', en: 'WOOD BODY', desc: '拼板胶合、上车旋圆，壁厚要匀。裱布之后一收一涨，胎不匀就变形。', color: '#8A6642' , role: '骨架。壁厚匀，裱布后才不随湿涨变形。' }
      ]
    }
  },
  jinyin: {
    name: '金银彩绣',
    em: '从稿到衣',
    en: 'GOLD & SILVER EMBROIDERY',
    place: '宁波 · 鄞州',
    lead: '描稿、配线、盘金、银线、彩绣、装裱、成衣——金线立骨，银线铺陈，彩丝填韵。一件绣片走完几十种色阶，远看是一朵花，近看是几百针。',
    note: '金银彩绣昔为甬上婚俗与礼仪服饰的专属工艺。金线盘绕定型、彩丝填色，讲究「平、齐、细、密」。',
    steps: JINYIN_STEPS,
    anatomy: {
      title: '一件嫁衣的构成',
      note: '绣片看着是一块布，其实是「底布、金银线、彩丝、绫边」一层层压上去的。金线不穿布，是钉在布面上的。',
      layers: [
        { name: '金线', en: 'GOLD THREAD', desc: '金线不穿布，是「盘」在面上，用细线一针针钉住。线要顺纹样走，钉距要匀。', color: '#C9A961' , role: '勾骨：对襟、云肩的轮廓靠它定住。' },
        { name: '银线', en: 'SILVER THREAD', desc: '比金线软、更吃光，用来铺水波云气。金在上、银在下，界线要清。', color: '#C2CFD2' , role: '铺冷光，压一压金的火气。' },
        { name: '彩丝', en: 'COLOR SILK', desc: '一瓣花分五六个色阶，一针压一针，针脚顺花瓣方向走。平、齐、细、密。', color: '#A8433A' , role: '填色分层。一瓣花要五六个色阶。' },
        { name: '底布', en: 'GROUND CLOTH', desc: '白布上绷、刮浆、绷平。布不紧，几百针下去就起皱。', color: '#E6DCC4' , role: '承载几百针的底子，绷不紧就起皱。' },
        { name: '绫边', en: 'SILK BORDER', desc: '四周镶绫、上浆、绷框。绫色要压得住绣面——裱得好是衬，裱得糟就抢。', color: '#93764E' , role: '收边定幅，把绣面框住。' }
      ]
    }
  },
  guumu: {
    name: '骨木镶嵌',
    em: '从料到器',
    en: 'BONE & WOOD INLAY',
    place: '宁波 · 鄞州',
    lead: '选料、拉花、开槽、嵌片、打磨、罩漆、成器——牛骨作亮部，螺钿泛彩，黄杨木承底。直到嵌面与木胎齐平如一体。',
    note: '「严丝合缝」是这门手艺的底线：槽深与嵌片厚度相等，槽壁要直，差之毫厘就压不实。',
    steps: GUUMU_STEPS,
    anatomy: {
      title: '一张嵌屏的构成',
      note: '嵌屏摸过去是整块木头的手感——因为骨片、螺钿都压进了槽里，与木面齐平，只在颜色上分层。',
      layers: [
        { name: '罩漆', en: 'LACQUER', desc: '透明薄漆一道：木色提亮、骨片透黄、螺钿转色。厚了会发闷。', color: '#C9A87E' , role: '提亮木色、护住嵌片，也统一光泽。' },
        { name: '骨片', en: 'BONE', desc: '牛骨脱脂后锯形、修边，嵌进等厚的槽。白得温润，是画面里的亮部。', color: '#F2ECDC' , role: '画面里的白，最亮的一层。' },
        { name: '螺钿', en: 'MOTHER-OF-PEARL', desc: '鲍贝中层，随角度看是另一种颜色。比骨薄，要垫一层再磨。', color: '#C2CFD2' , role: '换个角度换一种颜色，是活的彩。' },
        { name: '木胎与槽', en: 'WOOD & GROOVE', desc: '黄杨木开槽，槽深等于片厚、槽壁要直。深浅差一分，就压不平。', color: '#A8865C' , role: '槽深等于片厚，嵌面才与木面齐平。' },
        { name: '嵌缝', en: 'SEAM', desc: '严丝合缝处只留一道极细的暗线。磨过头骨片会凹，磨不够摸得出棱。', color: '#6E5232' , role: '严丝合缝处只留一线暗影，摸不出接缝。' }
      ]
    }
  }
};

export const INK_KEYS = Object.keys(INK);