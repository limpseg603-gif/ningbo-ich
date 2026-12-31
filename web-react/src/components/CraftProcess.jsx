import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { crafts, craftSteps } from '../data/site.js';
import '../styles/craft-explode.css';
import '../styles/craft-process.css';

/**
 * 五大技艺 · 工艺流程演示
 *
 * 与「万工轿工艺拆解」是同一套界面语言（同一份 ce-* 样式）：
 * 左侧是舞台，右侧是工序目录与解说。区别在于演示的内容——
 * 拆解是把一件器件按结构分层剥离，流程是把一件器物按工序逐步做出。
 *
 * 每一道工序对应一张完整的步骤画面，切换时交叉淡入；
 * 画面里保留了上一道工序的成果（泥团 → 坯体 → 施釉 → 出窑），
 * 所以看下来是一条连续的制作线，而不是五张互不相干的幻灯片。
 *
 * 素材说明：全部为矢量示意，非文物实拍。
 */

const EASE = [0.16, 1, 0.3, 1];
const STEP_MS = 2200;   // 每道工序停留
const HOLD_MS = 2800;   // 走完一遍后停一下再从头演示

// 各技艺的配色（深底上的低饱和色，避免刺眼）
const P = {
  yueyao: { mud: '#6E563C', mud2: '#8C7050', jade: '#7FB6A6', jade2: '#37705F', gold: '#C9A961' },
  zhujin: { wood: '#6B4A31', wood2: '#8A6642', red: '#9A3A2F', red2: '#6D2417', gold: '#C9A961' },
  nijin: { wood: '#5A3F2A', lacq: '#3A1712', lacq2: '#571F18', gold: '#C9A961' },
  jinyin: { cloth: '#BDB49C', cord: '#D8B65E', silver: '#C2CFD2', c1: '#A8433A', c2: '#5D8C7B' },
  guumu: { wood: '#7A5B3E', wood2: '#96764F', bone: '#E7E0CE', pearl: '#CBD9D6' }
};

/* ============================================================
   一、越窑青瓷：泥 → 坯 → 釉 → 火
   ============================================================ */
const YUEYAO = [
  // 0 采泥
  <g key="a0">
    <path d="M118 342 C124 306 152 286 186 288 C216 290 240 306 248 330 C252 342 244 352 228 352 L138 352 C124 352 116 348 118 342 Z" fill={P.yueyao.mud} />
    <path d="M136 332 C150 312 176 306 200 312 C220 317 234 328 240 342" fill="none" stroke={P.yueyao.mud2} strokeWidth="1.4" opacity=".75" />
    <path d="M156 322 q14 -12 30 -4 M186 316 q16 -8 30 6" fill="none" stroke={P.yueyao.mud2} strokeWidth="1" opacity=".45" />
    <path d="M264 336 l18 -9 l11 9 l-13 9 z" fill={P.yueyao.mud} opacity=".8" />
    <path d="M280 356 l13 -7 l10 7 l-11 8 z" fill={P.yueyao.mud} opacity=".55" />
    <path d="M96 302 q14 -8 28 0 t28 0" fill="none" stroke="#6FA8A4" strokeWidth="1" opacity=".4" />
    <path d="M110 286 q14 -8 28 0 t28 0" fill="none" stroke="#6FA8A4" strokeWidth="1" opacity=".24" />
  </g>,
  // 1 练泥
  <g key="a1">
    <path d="M166 326 C166 268 174 236 200 236 C226 236 234 268 234 326 Z" fill={P.yueyao.mud} />
    <path d="M177 250 C183 284 183 304 181 324" stroke={P.yueyao.mud2} strokeWidth="1.2" fill="none" opacity=".65" />
    <path d="M200 242 C204 282 204 304 202 324" stroke={P.yueyao.mud2} strokeWidth="1.2" fill="none" opacity=".45" />
    <path d="M221 250 C215 284 215 304 217 324" stroke={P.yueyao.mud2} strokeWidth="1.2" fill="none" opacity=".65" />
    <path d="M146 270 q-14 16 0 32" fill="none" stroke={P.yueyao.gold} strokeOpacity=".32" strokeWidth="1.4" />
    <path d="M254 270 q14 16 0 32" fill="none" stroke={P.yueyao.gold} strokeOpacity=".32" strokeWidth="1.4" />
    <circle cx="288" cy="330" r="14" fill={P.yueyao.mud2} opacity=".9" />
    <path d="M279 326 q9 -6 18 0" fill="none" stroke="#241A12" strokeOpacity=".28" strokeWidth="2" />
  </g>,
  // 2 拉坯
  <g key="a2">
    <ellipse cx="200" cy="340" rx="98" ry="20" fill="none" stroke={P.yueyao.mud2} strokeOpacity=".5" strokeWidth="1.4" />
    <ellipse cx="200" cy="340" rx="64" ry="13" fill="none" stroke={P.yueyao.mud2} strokeOpacity=".28" strokeWidth="1" />
    <path d="M142 250 C142 300 166 332 200 332 C234 332 258 300 258 250 C240 258 160 258 142 250 Z" fill={P.yueyao.mud} />
    <ellipse cx="200" cy="250" rx="58" ry="13" fill="#5C4733" stroke={P.yueyao.mud2} strokeOpacity=".55" />
    <path d="M150 274 C176 282 224 282 250 274 M154 294 C178 302 222 302 246 294" fill="none" stroke={P.yueyao.mud2} strokeOpacity=".4" strokeWidth="1.1" />
    <path d="M92 256 q-16 10 -6 24" fill="none" stroke={P.yueyao.gold} strokeOpacity=".28" strokeWidth="1.4" />
    <path d="M308 256 q16 10 6 24" fill="none" stroke={P.yueyao.gold} strokeOpacity=".28" strokeWidth="1.4" />
  </g>,
  // 3 修坯施釉：「刻花」的莲瓣纹在这一步一刀刀划出，与素面的分野从这里开始
  <g key="a3">
    <ellipse cx="200" cy="340" rx="76" ry="16" fill="none" stroke={P.yueyao.mud2} strokeOpacity=".22" strokeWidth="1" />
    <path d="M140 248 C140 300 166 332 200 332 C234 332 260 300 260 248 C242 256 158 256 140 248 Z" fill={P.yueyao.mud} />
    <ellipse cx="200" cy="248" rx="60" ry="13" fill="#4E3B29" />
    <path d="M182 332 C184 344 216 344 218 332" fill="none" stroke={P.yueyao.mud2} strokeWidth="1.6" />
    <path d="M144 252 C144 298 168 326 200 326 C232 326 256 298 256 252 C240 259 160 259 144 252 Z" fill="url(#cp-glaze)" opacity=".5" />
    {/* 刻花：五道瓣线自口沿垂到圈足；刀口压一道暗线，背光侧带一道亮线 */}
    {[-44, -22, 0, 22, 44].map((dx) => (
      <g key={dx}>
        <path
          d={`M${200 + dx * 0.96} ${262 + Math.abs(dx) * 0.1} C${200 + dx * 1.04} 288 ${200 + dx * 1.1} 308 ${200 + dx * 1.16} 326`}
          fill="none" stroke="#33251A" strokeWidth="1.7" strokeOpacity=".7" strokeLinecap="round"
        />
        <path
          d={`M${200 + dx * 0.96 + 3.4} ${264 + Math.abs(dx) * 0.1} C${200 + dx * 1.04 + 3.4} 288 ${200 + dx * 1.1 + 3.4} 308 ${200 + dx * 1.16 + 3.4} 324`}
          fill="none" stroke="#DCEFE8" strokeWidth="1" strokeOpacity=".26" strokeLinecap="round"
        />
      </g>
    ))}
    <path d="M160 262 C164 296 178 316 194 322" fill="none" stroke="#DCEFE8" strokeOpacity=".34" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M282 210 L306 188" stroke="#B9A98A" strokeWidth="3" strokeLinecap="round" />
    <path d="M306 188 l10 -9 l4 4 l-9 10 z" fill="#8C7050" />
    <text x="200" y="366" textAnchor="middle" fontSize="9" letterSpacing="2.4" fill="#C9A961" opacity=".7">刻 花 · 莲 瓣</text>
  </g>,
  // 4 装窑烧成：一窑同烧两只碗——素面取釉色，刻花取刀痕
  <g key="a4">
    {/* 窑壁：比窑膛再外扩一圈，像砖砌的窑门框 */}
    <path d="M92 348 L92 248 C92 188 142 156 200 156 C258 156 308 188 308 248 L308 348" fill="none" stroke="#4A3620" strokeWidth="2" strokeOpacity=".85" />
    <path d="M100 346 L100 252 C100 196 146 168 200 168 C254 168 300 196 300 252 L300 346 Z" fill="#100B07" stroke="#3A2A18" strokeWidth="1.4" />
    <path d="M124 346 L124 256 C124 212 158 190 200 190 C242 190 276 212 276 256 L276 346 Z" fill="url(#cp-fire)" opacity=".85" />
    <circle cx="200" cy="306" r="92" fill="url(#cp-heat)" />
    {/* 匣钵垫台 */}
    <ellipse cx="200" cy="334" rx="82" ry="10" fill="#1A120C" />
    <path d="M118 334 h36 M246 334 h36" stroke="#3A2A18" strokeWidth="1.1" />

    {/* 左：素面秘色 —— 釉层连续，高光是一整条 */}
    <ellipse cx="160" cy="288" rx="35" ry="7" fill={P.yueyao.jade2} />
    <path d="M125 288 C127 308 141 328 160 328 C179 328 193 308 195 288 Z" fill="url(#cp-jade)" />
    <path d="M131 293 C135 309 145 321 157 324" fill="none" stroke="#EAF7F0" strokeOpacity=".62" strokeWidth="2.1" strokeLinecap="round" />

    {/* 右：刻花莲瓣 —— 瓣线积釉发深、瓣脊反光，轮廓因此起棱 */}
    <ellipse cx="241" cy="288" rx="35" ry="7" fill={P.yueyao.jade2} />
    <path d="M206 288 C208 308 222 328 241 328 C260 328 274 308 276 288 Z" fill="url(#cp-jade)" />
    {[-22, -11, 0, 11, 22].map((dx) => (
      <g key={dx}>
        <path
          d={`M${241 + dx * 0.94} ${292 + Math.abs(dx) * 0.12} C${241 + dx * 1.02} 308 ${241 + dx * 1.08} 318 ${241 + dx * 1.14} 326`}
          fill="none" stroke="#20443A" strokeWidth="1.5" strokeOpacity=".62" strokeLinecap="round"
        />
        <path
          d={`M${241 + dx * 0.94 + 2.6} ${293 + Math.abs(dx) * 0.12} C${241 + dx * 1.02 + 2.6} 308 ${241 + dx * 1.08 + 2.6} 318 ${241 + dx * 1.14 + 2.6} 325`}
          fill="none" stroke="#EAF7F0" strokeWidth=".9" strokeOpacity=".34" strokeLinecap="round"
        />
      </g>
    ))}
    <path d="M213 293 C217 309 226 320 236 323" fill="none" stroke="#EAF7F0" strokeOpacity=".34" strokeWidth="1.6" strokeLinecap="round" />

    <text x="160" y="356" textAnchor="middle" fontSize="8.6" letterSpacing="1.6" fill="#C9A961" opacity=".76">素面 · 秘色</text>
    <text x="241" y="356" textAnchor="middle" fontSize="8.6" letterSpacing="1.6" fill="#C9A961" opacity=".76">刻花 · 莲瓣</text>
    <circle cx="152" cy="212" r="1.6" fill="#F0C98A" opacity=".8" />
    <circle cx="258" cy="238" r="1.3" fill="#F0C98A" opacity=".6" />
    <circle cx="236" cy="196" r="1" fill="#F0C98A" opacity=".5" />
  </g>
];

/* ============================================================
   二、朱金漆木雕：木 → 坯 → 刻 → 漆 → 金
   ============================================================ */
// 团花：八瓣外层 + 五瓣内层错位叠压，深色勾边保证在红底上仍有花瓣层次。
// 修光只描轮廓、髹漆染底、贴金填实，同一套几何三层递进。
function Bloom({ cx, cy, r, fill = 'none', stroke = 'none', sw = 0 }) {
  const outer = [0, 45, 90, 135, 180, 225, 270, 315];
  const inner = [22, 94, 166, 238, 310];
  return (
    <g>
      {outer.map((a) => {
        const rad = (a * Math.PI) / 180;
        return (
          <circle key={`o${a}`} cx={cx + Math.cos(rad) * r * 0.5} cy={cy + Math.sin(rad) * r * 0.5}
            r={r * 0.4} fill={fill} stroke={stroke} strokeWidth={sw} />
        );
      })}
      {inner.map((a) => {
        const rad = (a * Math.PI) / 180;
        return (
          <circle key={`i${a}`} cx={cx + Math.cos(rad) * r * 0.22} cy={cy + Math.sin(rad) * r * 0.22}
            r={r * 0.27} fill={fill} stroke={stroke} strokeWidth={sw} />
        );
      })}
      <circle cx={cx} cy={cy} r={r * 0.17} fill={fill} stroke={stroke} strokeWidth={sw} />
    </g>
  );
}

const ZHUJIN_FLOWER = { x: 186, y: 280, r: 26 };

function ZhujinMotif({ stroke = 'none', fill = 'none', sw = 0 }) {
  const line = stroke === 'none' ? fill : stroke;
  return (
    <g>
      {/* 主花 */}
      <Bloom cx={ZHUJIN_FLOWER.x} cy={ZHUJIN_FLOWER.y} r={ZHUJIN_FLOWER.r} fill={fill} stroke={stroke} sw={sw} />
      {/* 两侧卷草 */}
      <path d="M154 302 C140 296 138 280 149 275 C158 271 165 278 160 285" fill="none" stroke={line} strokeWidth={sw || 1.5} strokeLinecap="round" />
      <path d="M218 302 C232 296 234 280 223 275 C214 271 207 278 212 285" fill="none" stroke={line} strokeWidth={sw || 1.5} strokeLinecap="round" />
      {/* 枝叶 */}
      <path d="M186 300 C186 310 180 316 172 320" fill="none" stroke={line} strokeWidth={sw || 1.5} strokeLinecap="round" />
      <path d="M186 300 C186 310 192 316 200 320" fill="none" stroke={line} strokeWidth={sw || 1.5} strokeLinecap="round" />
    </g>
  );
}

const ZHUJIN = [
  // 0 选材
  <g key="b0">
    <rect x="116" y="228" width="168" height="116" rx="3" fill={P.zhujin.wood} stroke={P.zhujin.wood2} strokeWidth="1" />
    <path d="M126 250 C160 242 200 254 274 246 M126 276 C170 268 214 280 274 272 M126 302 C164 296 208 306 274 298 M126 328 C170 322 212 330 274 324" fill="none" stroke={P.zhujin.wood2} strokeOpacity=".42" strokeWidth="1" />
    <path d="M116 344 L284 344 M132 344 L132 356 M268 344 L268 356" stroke={P.zhujin.wood2} strokeOpacity=".5" strokeWidth="1.2" />
    <path d="M300 236 l16 40 M306 232 l16 40" stroke="#8E9A93" strokeOpacity=".5" strokeWidth="1.4" />
  </g>,
  // 1 打坯
  <g key="b1">
    <rect x="116" y="228" width="168" height="116" rx="3" fill={P.zhujin.wood} />
    <circle cx="186" cy="280" r="24" fill="#4A3220" />
    <path d="M154 300 C146 292 150 282 158 282" fill="none" stroke="#4A3220" strokeWidth="6" strokeLinecap="round" />
    <path d="M218 300 C226 292 222 282 214 282" fill="none" stroke="#4A3220" strokeWidth="6" strokeLinecap="round" />
    <path d="M186 304 L176 320 M186 304 L196 320" stroke="#4A3220" strokeWidth="5" strokeLinecap="round" />
    <path d="M138 312 L266 312" stroke="#4A3220" strokeWidth="3" strokeOpacity=".7" />
  </g>,
  // 2 修光
  <g key="b2">
    <rect x="116" y="228" width="168" height="116" rx="3" fill={P.zhujin.wood} />
    <ZhujinMotif stroke="#E7D9BE" sw={1.4} />
    <path d="M132 240 L268 240 M132 314 L268 314" stroke="#E7D9BE" strokeOpacity=".5" strokeWidth="1.2" />
    <path d="M132 314 l-9 13 l11 -2" fill="#B9A98A" />
  </g>,
  // 3 髹漆
  <g key="b3">
    <rect x="116" y="228" width="168" height="116" rx="3" fill={P.zhujin.red} stroke={P.zhujin.red2} strokeWidth="1.4" />
    <rect x="116" y="228" width="168" height="26" rx="3" fill="#A8462F" opacity=".45" />
    <ZhujinMotif stroke="#D9A08C" sw={1.4} />
    <path d="M132 240 L268 240 M132 314 L268 314" stroke="#D9A08C" strokeOpacity=".4" strokeWidth="1.2" />
    <path d="M126 240 L126 336" stroke="#F3D9C9" strokeOpacity=".2" strokeWidth="3" strokeLinecap="round" />
    <path d="M286 236 L286 340" stroke="#3A0F09" strokeOpacity=".4" strokeWidth="3" />
  </g>,
  // 4 贴金描金
  <g key="b4">
    <rect x="116" y="228" width="168" height="116" rx="3" fill={P.zhujin.red} stroke={P.zhujin.red2} strokeWidth="1.4" />
    <ZhujinMotif fill={P.zhujin.gold} stroke="#7A2415" sw={0.9} />
    <path d="M132 240 L268 240 M132 314 L268 314" stroke={P.zhujin.gold} strokeWidth="1.3" />
    <g fill={P.zhujin.gold} opacity=".85">
      <circle cx="150" cy="248" r="1.8" /><circle cx="252" cy="250" r="1.6" /><circle cx="256" cy="304" r="1.6" />
    </g>
    <path d="M120 232 L280 232" stroke="#F2DCB2" strokeOpacity=".45" strokeWidth="1" />
    <circle cx="200" cy="284" r="98" fill="url(#cp-goldglow)" />
  </g>
];

/* ============================================================
   三、泥金彩漆：胎 → 漆 → 描 → 堆 → 罩
   ============================================================ */
// 五瓣莲：以中心点旋转五片尖瓣，描金只描轮廓、泥金填实，同一个组件两种用法
function Lotus({ cx, cy, r, fill = 'none', stroke = 'none', sw = 0 }) {
  const petal = `M0 ${-r} C${r * 0.44} ${-r * 0.7} ${r * 0.44} ${-r * 0.06} 0 ${r * 0.82} C${-r * 0.44} ${-r * 0.06} ${-r * 0.44} ${-r * 0.7} 0 ${-r} Z`;
  return (
    <g fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round">
      {[0, 72, 144, 216, 288].map((a) => (
        <path key={a} d={petal} transform={`translate(${cx} ${cy}) rotate(${a})`} />
      ))}
      <circle cx={cx} cy={cy} r={r * 0.24} fill={fill === 'none' ? 'none' : fill} stroke={fill === 'none' ? stroke : 'none'} strokeWidth={sw} />
    </g>
  );
}

// 缠枝莲：一枝上引、一枝侧出，顶端一朵五瓣莲。描金、泥金、罩漆共用同一套几何。
const NIJIN_STEM = 'M154 320 C164 300 178 300 188 288 C196 278 200 270 206 262';
const NIJIN_BRANCH = 'M188 288 C202 296 214 298 224 292';
const NIJIN_LEAVES = [
  { x: 172, y: 306, r: 40 },
  { x: 198, y: 268, r: -34 },
  { x: 222, y: 292, r: 24 }
];
const NIJIN_LOTUS = { x: 206, y: 260, r: 12 };

const NIJIN = [
  // 0 制胎
  <g key="c0">
    <rect x="140" y="206" width="120" height="26" rx="4" fill={P.nijin.wood} />
    <rect x="148" y="232" width="104" height="94" rx="4" fill={P.nijin.wood} />
    <rect x="148" y="232" width="104" height="94" rx="4" fill="none" stroke="#7A5B3A" strokeWidth="1" />
    <path d="M148 250 L252 250 M148 268 L252 268 M148 286 L252 286 M148 304 L252 304" stroke="#6B4F33" strokeOpacity=".4" strokeWidth="1" />
    <path d="M166 326 L166 344 M234 326 L234 344" stroke="#6B4F33" strokeOpacity=".5" strokeWidth="3" strokeLinecap="round" />
    <path d="M274 240 q14 6 12 22" fill="none" stroke="#8A6E4B" strokeOpacity=".45" strokeWidth="1.4" />
  </g>,
  // 1 髹漆
  <g key="c1">
    <rect x="140" y="206" width="120" height="26" rx="4" fill={P.nijin.lacq2} />
    <rect x="148" y="232" width="104" height="94" rx="4" fill={P.nijin.lacq} />
    <path d="M152 236 L248 236" stroke="#8A4A38" strokeOpacity=".5" strokeWidth="2" />
    <path d="M152 326 L248 326" stroke="#180807" strokeOpacity=".7" strokeWidth="2" />
    <path d="M156 246 C156 280 156 310 156 322" stroke="#B06A4F" strokeOpacity=".26" strokeWidth="4" strokeLinecap="round" />
    <rect x="148" y="232" width="104" height="94" rx="4" fill="none" stroke="#1A0908" strokeWidth="1.2" />
  </g>,
  // 2 描金：只走线，定骨架
  <g key="c2">
    <rect x="140" y="206" width="120" height="26" rx="4" fill={P.nijin.lacq2} />
    <rect x="148" y="232" width="104" height="94" rx="4" fill={P.nijin.lacq} />
    <g fill="none" stroke={P.nijin.gold} strokeWidth="1" strokeOpacity=".92" strokeLinecap="round">
      <path d={NIJIN_STEM} />
      <path d={NIJIN_BRANCH} />
      {NIJIN_LEAVES.map((l) => (
        <ellipse key={l.x} cx={l.x} cy={l.y} rx="9.5" ry="4.4" transform={`rotate(${l.r} ${l.x} ${l.y})`} />
      ))}
    </g>
    <Lotus cx={NIJIN_LOTUS.x} cy={NIJIN_LOTUS.y} r={NIJIN_LOTUS.r} stroke={P.nijin.gold} sw={1} />
    <path d="M152 240 L248 240" stroke={P.nijin.gold} strokeOpacity=".45" strokeWidth="1" />
  </g>,
  // 3 泥金：金泥堆起，纹样高出漆面（右下留一层暗边作抬升）
  <g key="c3">
    <rect x="140" y="206" width="120" height="26" rx="4" fill={P.nijin.lacq2} />
    <rect x="148" y="232" width="104" height="94" rx="4" fill={P.nijin.lacq} />
    <g transform="translate(1 2)" opacity=".55">
      <path d={NIJIN_STEM} fill="none" stroke="#4E3209" strokeWidth="5" strokeLinecap="round" />
      <path d={NIJIN_BRANCH} fill="none" stroke="#4E3209" strokeWidth="5" strokeLinecap="round" />
      {NIJIN_LEAVES.map((l) => (
        <ellipse key={l.x} cx={l.x} cy={l.y} rx="10" ry="5" transform={`rotate(${l.r} ${l.x} ${l.y})`} fill="#4E3209" />
      ))}
      <Lotus cx={NIJIN_LOTUS.x} cy={NIJIN_LOTUS.y} r={NIJIN_LOTUS.r} fill="#4E3209" />
    </g>
    <path d={NIJIN_STEM} fill="none" stroke={P.nijin.gold} strokeWidth="3" strokeLinecap="round" />
    <path d={NIJIN_BRANCH} fill="none" stroke={P.nijin.gold} strokeWidth="2.6" strokeLinecap="round" />
    {NIJIN_LEAVES.map((l) => (
      <ellipse key={l.x} cx={l.x} cy={l.y} rx="9.2" ry="4.6" transform={`rotate(${l.r} ${l.x} ${l.y})`} fill={P.nijin.gold} />
    ))}
    <Lotus cx={NIJIN_LOTUS.x} cy={NIJIN_LOTUS.y} r={NIJIN_LOTUS.r} fill={P.nijin.gold} />
  </g>,
  // 4 罩漆：透明漆压住金彩
  <g key="c4">
    <rect x="140" y="206" width="120" height="26" rx="4" fill={P.nijin.lacq2} />
    <rect x="148" y="232" width="104" height="94" rx="4" fill={P.nijin.lacq} />
    <path d={NIJIN_STEM} fill="none" stroke={P.nijin.gold} strokeWidth="2.8" strokeLinecap="round" />
    <path d={NIJIN_BRANCH} fill="none" stroke={P.nijin.gold} strokeWidth="2.4" strokeLinecap="round" />
    {NIJIN_LEAVES.map((l) => (
      <ellipse key={l.x} cx={l.x} cy={l.y} rx="9" ry="4.4" transform={`rotate(${l.r} ${l.x} ${l.y})`} fill={P.nijin.gold} />
    ))}
    <Lotus cx={NIJIN_LOTUS.x} cy={NIJIN_LOTUS.y} r={NIJIN_LOTUS.r} fill={P.nijin.gold} />
    <rect x="148" y="232" width="104" height="94" rx="4" fill="url(#cp-gloss)" opacity=".5" />
    <path d="M158 244 L188 244 L166 320 L156 320 Z" fill="#FFF6E4" opacity=".06" />
    <rect x="140" y="206" width="120" height="26" rx="4" fill="none" stroke="#2B0F0B" strokeWidth="1.2" />
    <path d="M152 340 L248 340" stroke="#0B0504" strokeOpacity=".7" strokeWidth="3" />
    <circle cx="238" cy="252" r="1.8" fill="#FFF3D6" opacity=".6" />
  </g>
];

/* ============================================================
   四、金银彩绣：稿 → 金 → 银 → 彩 → 裱
   ============================================================ */
const JINYIN = [
  // 0 描稿
  <g key="d0">
    <rect x="120" y="200" width="160" height="140" rx="2" fill={P.jinyin.cloth} opacity=".92" />
    <rect x="120" y="200" width="160" height="140" rx="2" fill="none" stroke="#8E8770" strokeWidth="1" />
    <g stroke="#6E6A58" strokeOpacity=".55" strokeWidth="1" strokeDasharray="3 4" fill="none">
      <ellipse cx="200" cy="268" rx="44" ry="38" />
      <path d="M200 230 C182 244 182 262 200 274 C218 262 218 244 200 230 Z" />
      <path d="M156 268 C176 258 186 276 200 288 C214 276 224 258 244 268" />
    </g>
    <path d="M132 322 q16 -10 32 0" fill="none" stroke="#6E6A58" strokeOpacity=".3" strokeWidth="1" />
  </g>,
  // 1 盘金
  <g key="d1">
    <rect x="120" y="200" width="160" height="140" rx="2" fill={P.jinyin.cloth} opacity=".92" />
    <g fill="none" stroke={P.jinyin.cord} strokeWidth="2.6" strokeLinecap="round">
      <path d="M156 268 C176 258 186 276 200 288 C214 276 224 258 244 268" />
      <path d="M200 230 C182 244 182 262 200 274 C218 262 218 244 200 230 Z" />
    </g>
    <g stroke={P.jinyin.cord} strokeOpacity=".7" strokeWidth="1.2" fill="none">
      <path d="M164 300 C176 312 224 312 236 300" />
    </g>
    <circle cx="200" cy="268" r="2.4" fill={P.jinyin.cord} />
  </g>,
  // 2 盘银
  <g key="d2">
    <rect x="120" y="200" width="160" height="140" rx="2" fill={P.jinyin.cloth} opacity=".92" />
    <g fill="none" stroke={P.jinyin.silver} strokeWidth="1.1" strokeOpacity=".8">
      <path d="M170 258 q10 -10 20 0 q10 10 20 0" />
      <path d="M170 272 q10 -10 20 0 q10 10 20 0" />
      <path d="M170 286 q10 -10 20 0 q10 10 20 0" />
      <path d="M196 240 q12 4 12 14" />
    </g>
    <g fill="none" stroke={P.jinyin.cord} strokeWidth="2.6" strokeLinecap="round">
      <path d="M156 268 C176 258 186 276 200 288 C214 276 224 258 244 268" />
      <path d="M200 230 C182 244 182 262 200 274 C218 262 218 244 200 230 Z" />
    </g>
  </g>,
  // 3 彩绣
  <g key="d3">
    <rect x="120" y="200" width="160" height="140" rx="2" fill={P.jinyin.cloth} opacity=".92" />
    <path d="M200 232 C186 244 186 260 200 272 C214 260 214 244 200 232 Z" fill={P.jinyin.c1} opacity=".8" />
    <path d="M168 266 q12 -12 24 2 q-12 12 -24 -2 Z" fill={P.jinyin.c2} opacity=".75" />
    <path d="M208 266 q12 -12 24 2 q-12 12 -24 -2 Z" fill={P.jinyin.c2} opacity=".75" />
    <path d="M186 288 q14 10 28 0" fill="none" stroke={P.jinyin.c1} strokeWidth="3" strokeOpacity=".7" strokeLinecap="round" />
    <g fill="none" stroke={P.jinyin.cord} strokeWidth="2" strokeLinecap="round" strokeOpacity=".9">
      <path d="M156 268 C176 258 186 276 200 288 C214 276 224 258 244 268" />
      <path d="M200 230 C182 244 182 262 200 274 C218 262 218 244 200 230 Z" />
    </g>
    <g fill={P.jinyin.silver} opacity=".7">
      <circle cx="196" cy="246" r="1.6" /><circle cx="206" cy="252" r="1.4" /><circle cx="198" cy="258" r="1.4" />
    </g>
  </g>,
  // 4 装裱
  <g key="d4">
    <rect x="106" y="186" width="188" height="168" rx="3" fill="#2B2A22" stroke="#6E5F3E" strokeWidth="2" />
    <rect x="120" y="200" width="160" height="140" rx="2" fill={P.jinyin.cloth} />
    <path d="M200 232 C186 244 186 260 200 272 C214 260 214 244 200 232 Z" fill={P.jinyin.c1} opacity=".85" />
    <path d="M168 266 q12 -12 24 2 q-12 12 -24 -2 Z" fill={P.jinyin.c2} opacity=".8" />
    <path d="M208 266 q12 -12 24 2 q-12 12 -24 -2 Z" fill={P.jinyin.c2} opacity=".8" />
    <g fill="none" stroke={P.jinyin.cord} strokeWidth="2" strokeLinecap="round">
      <path d="M156 268 C176 258 186 276 200 288 C214 276 224 258 244 268" />
      <path d="M200 230 C182 244 182 262 200 274 C218 262 218 244 200 230 Z" />
    </g>
    <path d="M106 186 L294 186" stroke="#C9A961" strokeOpacity=".45" strokeWidth="1" />
    <path d="M200 186 L200 168 M200 168 l-14 -10 M200 168 l14 -10" stroke="#6E5F3E" strokeWidth="1.4" fill="none" />
  </g>
];

/* ============================================================
   五、骨木镶嵌：料 → 槽 → 嵌 → 磨 → 漆
   ============================================================ */
// 折枝纹：一段枝 + 三片叶 + 一朵五瓣花。开槽、镶嵌、打磨三道工序共用。
const GUUMU_STEM = 'M148 306 C164 292 174 280 194 274 C210 269 222 272 232 265';
const GUUMU_LEAVES = [
  { x: 164, y: 297, r: 38 },
  { x: 186, y: 281, r: -26 },
  { x: 212, y: 271, r: 22 }
];
const GUUMU_FLOWER = { x: 240, y: 259 };

function GuumuFlower({ fill, stroke = 'none', strokeWidth = 0 }) {
  const petals = [0, 72, 144, 216, 288];
  return (
    <g>
      {petals.map((a) => {
        const rad = (a * Math.PI) / 180;
        const cx = GUUMU_FLOWER.x + Math.cos(rad) * 10.5;
        const cy = GUUMU_FLOWER.y + Math.sin(rad) * 10.5;
        return (
          <ellipse key={a} cx={cx} cy={cy} rx="6.6" ry="4.4" transform={`rotate(${a} ${cx} ${cy})`}
            fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
        );
      })}
      <circle cx={GUUMU_FLOWER.x} cy={GUUMU_FLOWER.y} r="5.6" fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
    </g>
  );
}

const GUUMU = [
  // 0 选料
  <g key="e0">
    <rect x="124" y="222" width="152" height="112" rx="4" fill={P.guumu.wood} />
    <path d="M136 246 C166 240 208 250 264 242 M136 274 C176 268 218 278 264 270 M136 302 C170 296 210 306 264 298" fill="none" stroke={P.guumu.wood2} strokeOpacity=".42" strokeWidth="1" />
    <rect x="290" y="248" width="14" height="46" rx="2" fill={P.guumu.bone} opacity=".9" transform="rotate(12 297 271)" />
    <rect x="294" y="300" width="12" height="34" rx="2" fill={P.guumu.bone} opacity=".7" transform="rotate(-8 300 317)" />
    <path d="M312 246 l14 6 l-4 12 l-14 -6 z" fill={P.guumu.pearl} opacity=".85" />
    <path d="M310 286 l16 4 l-6 10 l-14 -4 z" fill={P.guumu.pearl} opacity=".6" />
  </g>,
  // 1 开槽
  <g key="e1">
    <rect x="124" y="222" width="152" height="112" rx="4" fill={P.guumu.wood} />
    <path d="M136 246 C166 240 208 250 264 242 M136 302 C170 296 210 306 264 298" fill="none" stroke={P.guumu.wood2} strokeOpacity=".28" strokeWidth="1" />
    <g transform="translate(0 1.6)" fill="none" stroke="#241809" strokeOpacity=".78" strokeWidth="5" strokeLinecap="round">
      <path d={GUUMU_STEM} />
      {GUUMU_LEAVES.map((l) => (
        <ellipse key={l.x} cx={l.x} cy={l.y} rx="10" ry="5" transform={`rotate(${l.r} ${l.x} ${l.y})`} />
      ))}
    </g>
    <g transform="translate(0 1.6)">
      <GuumuFlower fill="#241809" />
    </g>
    <path d="M136 238 L264 238" stroke="#241809" strokeOpacity=".55" strokeWidth="3" strokeLinecap="round" />
  </g>,
  // 2 镶嵌：骨片与螺钿入槽
  <g key="e2">
    <rect x="124" y="222" width="152" height="112" rx="4" fill={P.guumu.wood} />
    <path d="M136 246 C166 240 208 250 264 242 M136 302 C170 296 210 306 264 298" fill="none" stroke={P.guumu.wood2} strokeOpacity=".3" strokeWidth="1" />
    <path d={GUUMU_STEM} fill="none" stroke={P.guumu.bone} strokeWidth="3.4" strokeLinecap="round" />
    {GUUMU_LEAVES.map((l) => (
      <ellipse key={l.x} cx={l.x} cy={l.y} rx="8.6" ry="4.2" transform={`rotate(${l.r} ${l.x} ${l.y})`} fill={P.guumu.bone} />
    ))}
    <GuumuFlower fill={P.guumu.pearl} />
    <path d="M136 238 L264 238" stroke={P.guumu.bone} strokeOpacity=".85" strokeWidth="2.4" strokeLinecap="round" />
  </g>,
  // 3 打磨：嵌面与木胎齐平
  <g key="e3">
    <rect x="124" y="222" width="152" height="112" rx="4" fill={P.guumu.wood} />
    <path d={GUUMU_STEM} fill="none" stroke={P.guumu.bone} strokeWidth="3.4" strokeLinecap="round" />
    {GUUMU_LEAVES.map((l) => (
      <ellipse key={l.x} cx={l.x} cy={l.y} rx="8.6" ry="4.2" transform={`rotate(${l.r} ${l.x} ${l.y})`} fill={P.guumu.bone} />
    ))}
    <GuumuFlower fill={P.guumu.pearl} />
    <path d="M136 238 L264 238" stroke={P.guumu.bone} strokeOpacity=".85" strokeWidth="2.4" strokeLinecap="round" />
    <rect x="124" y="222" width="152" height="112" rx="4" fill="url(#cp-gloss)" opacity=".32" />
    <path d="M136 232 L200 232 L152 326 L124 326 Z" fill="#FFF6E4" opacity=".05" />
  </g>,
  // 4 髹漆
  <g key="e4">
    <rect x="124" y="222" width="152" height="112" rx="4" fill="#4A3524" />
    <path d={GUUMU_STEM} fill="none" stroke="#D8CFB8" strokeWidth="3.4" strokeLinecap="round" strokeOpacity=".95" />
    {GUUMU_LEAVES.map((l) => (
      <ellipse key={l.x} cx={l.x} cy={l.y} rx="8.4" ry="4" transform={`rotate(${l.r} ${l.x} ${l.y})`} fill="#D8CFB8" opacity=".95" />
    ))}
    <GuumuFlower fill="#BFD3D0" />
    <path d="M136 238 L264 238" stroke="#D8CFB8" strokeOpacity=".7" strokeWidth="2.2" strokeLinecap="round" />
    <rect x="124" y="222" width="152" height="112" rx="4" fill="url(#cp-gloss)" opacity=".5" />
    <rect x="124" y="222" width="152" height="112" rx="4" fill="none" stroke="#2B1B10" strokeWidth="1.4" />
    <path d="M130 236 L130 320" stroke="#F3E3C4" strokeOpacity=".14" strokeWidth="3" strokeLinecap="round" />
    <circle cx="252" cy="240" r="2" fill="#FFF3D6" opacity=".5" />
  </g>
];

/* ============================================================
   文案：工序名与简述取自 data/site.js 的 craftSteps（与详情页一致），
   这里只补英文标题与第二条解说。
   ============================================================ */
const META = {
  yueyao: {
    kicker: '越窑青瓷 · 工序速览',
    title: '秘色瓷',
    em: '从泥到器',
    en: 'YUE KILN CELADON',
    note: '上林湖越窑为唐宋贡瓷产地。「秘色」本指名器釉色不示外人，后泛指越窑顶级青瓷。',
    codes: ['CLAY GATHERING', 'KNEADING', 'THROWING', 'TRIMMING & GLAZING', 'KILN FIRING'],
    extra: [
      '瓷土取自上林湖一带的沉积层，须避铁避砂；含铁量决定了烧成后釉色的青与灰。',
      '捶练与陈腐让泥料水分均匀、气孔排出，坯体才不会在窑里开裂。',
      '轮盘转速与提拉速度配合，壁厚由底向口逐步收薄，重心落在圈足。',
      '半干时上车修坯，圈足与口沿在此定型。素面者只施釉；刻花者以竹刀自口沿向圈足划出莲瓣，刀口浅而挺，烧成后积釉成棱。',
      '匣钵装烧隔开烟尘，还原气氛下氧化铁转为青绿。同窑两器：素面取釉色之润，刻花取刀痕之棱——「千峰翠色」与「莲瓣起棱」由此分途。'
    ]
  },
  zhujin: {
    kicker: '朱金漆木雕 · 工序速览',
    title: '花板',
    em: '从木到金',
    en: 'GILDED LACQUER WOODCARVING',
    note: '「三分雕、七分漆」——朱红压得住金黄，金黄提得起朱红，是浙东漆作的独门配比。',
    codes: ['WOOD SELECTION', 'ROUGH CARVING', 'REFINING', 'LACQUERING', 'GILDING'],
    extra: [
      '多用樟木、杉木，纹理直、不易变形；木料需阴干数年至含水率稳定。',
      '依画稿凿出高低层次，先定大形再分小体，人物的动势在粗坯阶段已经决定。',
      '细刀走线，衣纹转折与开脸都在这一步利落；刀口深浅决定后来朱漆挂不挂得住。',
      '朱漆反复髹涂、阴干、打磨，少则七八道，多则数十道，才得温润不刺目的红。',
      '贴金箔于未干的漆面，再以泥金描线；朱为底、金为骨，正是「朱金」二字。'
    ]
  },
  nijin: {
    kicker: '泥金彩漆 · 工序速览',
    title: '缠枝莲纹果盒',
    em: '从胎到光',
    en: 'GOLD-MUD LACQUER',
    note: '泥金是把金粉调进漆里堆出纹样，与描金的「画线」不同，它让花纹真正立起来。',
    codes: ['BODY MAKING', 'LACQUERING', 'GOLD OUTLINE', 'GOLD RELIEF', 'TOP COAT'],
    extra: [
      '木胎或泥胎成型后裱布、刮灰、找平，胎体平整是后面所有工序的前提。',
      '生漆层层髹涂，每层阴干后打磨，漆面由此获得厚而不滞的深度。',
      '以金胶勾出缠枝纹样，只定骨架不着色，为堆金留出准确位置。',
      '金粉调漆成泥，堆填到纹样上，高出漆面毫厘——侧光看过去，花纹是立起来的。',
      '罩一层透明漆锁住金彩再抛光，金被压在漆下，随角度明暗流转。'
    ]
  },
  jinyin: {
    kicker: '金银彩绣 · 工序速览',
    title: '绣片',
    em: '从稿到裱',
    en: 'GOLD & SILVER EMBROIDERY',
    note: '金银彩绣以金属线立骨、彩丝填韵，昔为甬上婚俗与礼仪服饰的专属工艺。',
    codes: ['DRAFTING', 'GOLD CORDING', 'SILVER CORDING', 'SILK FILLING', 'MOUNTING'],
    extra: [
      '纹样先落在纸样上，再以针孔扑粉转到底料，金线与彩线的分区在此定死。',
      '金线沿轮廓盘绕、以细线钉固，立起整幅的骨架，也决定轮廓挺不挺。',
      '银线填辅纹与过渡面，金银相间才有层次；单用金会糊，单用银会冷。',
      '彩丝走针填色，浓淡靠针距与叠色控制，一件绣片往往要用几十种色阶。',
      '熨烫整形后装框或缝制成衣；绣面的挺括程度，全看这一步的水分与张力。'
    ]
  },
  guumu: {
    kicker: '骨木镶嵌 · 工序速览',
    title: '文房清供',
    em: '从料到漆',
    en: 'BONE & WOOD INLAY',
    note: '牛骨作亮部、螺钿泛彩、黄杨木承底；嵌面与木胎齐平如一体，才算「巧夺天工」。',
    codes: ['MATERIAL', 'GROOVING', 'INLAYING', 'POLISHING', 'LACQUERING'],
    extra: [
      '骨、螺钿、黄杨木按纹样配色：骨白作亮部、螺钿泛彩作点缀、木色承底。',
      '依图在木胎上开槽，槽深与嵌片厚度相等，槽壁要直——差之毫厘，嵌片就压不实。',
      '嵌片入槽，以胶与榫咬定，严丝合缝不留空隙，这是「嵌」字最吃功夫的一步。',
      '由粗到细逐道打磨，直到嵌面与木胎齐平如一体，纹样才像「长」在木头里。',
      '髹漆罩面后木色转深、骨片转润，黑白对比反而更沉着。'
    ]
  }
};

const ARTS = { yueyao: YUEYAO, zhujin: ZHUJIN, nijin: NIJIN, jinyin: JINYIN, guumu: GUUMU };

// 器形、绣片本身够高，面板类物件（花板、果盒、文房盒）在同一个舞台里偏小，
// 按各自底板位置等比放大，视觉上与其他技艺齐平。
const ZOOM = {
  zhujin: 'translate(200 342) scale(1.2) translate(-200 -342)',
  nijin: 'translate(200 344) scale(1.16) translate(-200 -344)',
  guumu: 'translate(200 336) scale(1.18) translate(-200 -336)'
};

/* ============================================================
   分层拆解：不是「怎么做」，而是「由哪几层构成」
   朱金漆木雕、骨木镶嵌的结构性最强（胎、雕、漆、金 / 胎、槽、嵌、磨、漆），
   拆开一层层看比按工序走更能说明它为什么「朱金」、为什么「严丝合缝」；
   其余三项是随时间推进的手上动作，仍用工艺流程讲。
   ============================================================ */
const PLATE = { w: 178, h: 52, skew: 13, t: 9, gap: 70, base: 314 };

function plateGeometry(cy) {
  const x0 = 200 - PLATE.w / 2;
  const x1 = 200 + PLATE.w / 2;
  const backY = cy - PLATE.skew;
  const frontY = backY + PLATE.h;
  const y0 = cy + PLATE.h;
  return {
    top: `M${x0} ${cy} L${x1} ${backY} L${x1} ${frontY} L${x0} ${y0} Z`,
    front: `M${x0} ${y0} L${x1} ${frontY} L${x1} ${frontY + PLATE.t} L${x0} ${y0 + PLATE.t} Z`,
    left: `M${x0} ${cy} L${x0} ${y0} L${x0} ${y0 + PLATE.t} L${x0} ${cy + PLATE.t} Z`,
    motifY: cy + PLATE.h / 2 - PLATE.skew / 2
  };
}

function Rosette({ color, r = 20, petals = 8, sw = 1.2 }) {
  return (
    <g fill="none" stroke={color} strokeWidth={sw}>
      {Array.from({ length: petals }, (_, i) => (
        <ellipse key={i} cx="0" cy={-r * 0.6} rx={r * 0.28} ry={r * 0.44} transform={`rotate(${(360 / petals) * i})`} />
      ))}
      <circle r={r * 0.19} fill={color} stroke="none" opacity=".45" />
    </g>
  );
}

function PlateMotif({ kind, color }) {
  if (kind === 'grain') {
    return (
      <g stroke={color} strokeWidth="1" fill="none" opacity=".5">
        <path d="M-58 -13 C-30 -19 0 -7 30 -13 C48 -17 58 -11 64 -13" />
        <path d="M-64 6 C-34 0 -6 12 22 6 C42 2 56 8 64 6" />
        <path d="M-50 -26 C-24 -30 -2 -22 20 -26" opacity=".55" />
      </g>
    );
  }
  if (kind === 'rough') {
    return (
      <g fill={color}>
        <rect x="-52" y="-14" width="34" height="18" rx="3" opacity=".5" />
        <rect x="-9" y="-23" width="30" height="26" rx="3" opacity=".72" />
        <rect x="30" y="-9" width="26" height="15" rx="3" opacity=".42" />
        <rect x="-20" y="7" width="54" height="8" rx="3" opacity=".3" />
      </g>
    );
  }
  if (kind === 'carved') return <Rosette color={color} r={22} sw={1.4} />;
  if (kind === 'gold') {
    return (
      <g>
        <Rosette color={color} r={22} sw={1.6} />
        <circle r="30" fill="none" stroke={color} strokeWidth=".7" opacity=".4" />
      </g>
    );
  }
  if (kind === 'sheen') {
    return (
      <g stroke="#FFFFFF" strokeLinecap="round" fill="none">
        <path d="M-58 -20 L-34 6" strokeOpacity=".16" strokeWidth="2" />
        <path d="M-46 -22 L-26 0" strokeOpacity=".1" strokeWidth="1.4" />
        <path d="M16 8 L40 -14" strokeOpacity=".1" strokeWidth="1.4" />
      </g>
    );
  }
  if (kind === 'groove') {
    return (
      <g fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" opacity=".85">
        <path d="M-54 10 C-34 2 -20 -8 -2 -10 C14 -12 24 -6 34 -9" />
        <path d="M-34 3 C-32 -9 -22 -16 -13 -14" />
        <path d="M6 -10 C10 -20 20 -24 27 -21" />
      </g>
    );
  }
  if (kind === 'inlay' || kind === 'polish') {
    return (
      <g>
        <g fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round">
          <path d="M-54 10 C-34 2 -20 -8 -2 -10 C14 -12 24 -6 34 -9" />
          <path d="M-34 3 C-32 -9 -22 -16 -13 -14" />
        </g>
        <g fill={color}>
          <ellipse cx="-44" cy="6" rx="5" ry="3" transform="rotate(-16 -44 6)" />
          <ellipse cx="-24" cy="-1" rx="4.4" ry="2.6" transform="rotate(-24 -24 -1)" />
          <ellipse cx="-6" cy="-8" rx="4" ry="2.4" />
          <ellipse cx="16" cy="-9" rx="4.4" ry="2.6" transform="rotate(12 16 -9)" />
          <circle cx="30" cy="-8" r="3.2" />
        </g>
        {kind === 'polish' && (
          <g stroke="#FFFFFF" strokeOpacity=".3" strokeWidth="1.6" strokeLinecap="round" fill="none">
            <path d="M-50 -4 L-38 4" />
            <path d="M-12 -14 L2 -8" />
          </g>
        )}
      </g>
    );
  }
  return null;
}

const EXPLODE = {
  zhujin: {
    kicker: '朱金漆木雕 · 分层拆解',
    hint: '木胎 → 粗坯 → 修光 → 朱漆 → 金箔',
    plates: [
      { label: '木胎', face: '#6B4A31', edge: '#3E2A1B', motif: 'grain', motifColor: '#95704B' },
      { label: '打坯', face: '#6B4A31', edge: '#3E2A1B', motif: 'rough', motifColor: '#8A6642' },
      { label: '修光', face: '#7A5535', edge: '#432C1C', motif: 'carved', motifColor: '#38220F' },
      { label: '髹漆', face: '#9A3A2F', edge: '#6D2417', motif: 'sheen', motifColor: '#FFFFFF' },
      { label: '贴金', face: '#C9A961', edge: '#8A6E33', motif: 'gold', motifColor: '#8A6E33' }
    ]
  },
  guumu: {
    kicker: '骨木镶嵌 · 分层拆解',
    hint: '木胎 → 开槽 → 嵌片 → 磨平 → 罩漆',
    plates: [
      { label: '木胎', face: '#7A5B3E', edge: '#4A3524', motif: 'grain', motifColor: '#A9855C' },
      { label: '开槽', face: '#6E5136', edge: '#43301F', motif: 'groove', motifColor: '#3A2617' },
      { label: '嵌片', face: '#7A5B3E', edge: '#4A3524', motif: 'inlay', motifColor: '#E7E0CE' },
      { label: '磨平', face: '#7A5B3E', edge: '#4A3524', motif: 'polish', motifColor: '#F0EADA' },
      { label: '罩漆', face: '#4A3626', edge: '#2A1C12', motif: 'sheen', motifColor: '#FFFFFF' }
    ]
  }
};

function ExplodeStack({ plates, step }) {
  return (
    <g>
      <path
        d={`M200 26 L200 ${PLATE.base + PLATE.h + 22}`}
        stroke="#C9A961" strokeOpacity=".15" strokeWidth="1" strokeDasharray="3 7"
      />
      {plates.map((p, i) => {
        const cy = PLATE.base - i * PLATE.gap;
        const g = plateGeometry(cy);
        const on = i === step;
        return (
          <motion.g
            key={p.label}
            animate={{ opacity: on ? 1 : 0.34 }}
            transition={{ duration: 0.44, ease: EASE }}
          >
            <path d={g.top} fill={p.face} />
            <path d={g.front} fill={p.edge} />
            <path d={g.left} fill={p.edge} opacity=".72" />
            <g transform={`translate(200 ${g.motifY}) matrix(1 ${-PLATE.skew / PLATE.w} 0 1 0 0)`}>
              <PlateMotif kind={p.motif} color={p.motifColor} />
            </g>
            <path d={g.top} fill="none" stroke={p.edge} strokeWidth="1" strokeOpacity=".9" />
            {on && <path d={g.top} fill="none" stroke="#C9A961" strokeOpacity=".55" strokeWidth="1.2" />}
            <text
              x={200 - PLATE.w / 2 - 10}
              y={cy + PLATE.h / 2 + 3}
              textAnchor="end"
              fontSize="9"
              letterSpacing="1"
              fill="#C9A961"
              opacity={on ? 0.9 : 0.42}
            >
              {String(i + 1).padStart(2, '0')}
            </text>
          </motion.g>
        );
      })}
    </g>
  );
}

export const CRAFT_KEYS = crafts.map((c) => c.key);

export default function CraftProcess({ open, onClose, craftKey = 'yueyao' }) {
  const key = ARTS[craftKey] ? craftKey : 'yueyao';
  const meta = META[key];
  const art = ARTS[key];
  const steps = useMemo(
    () => (craftSteps[key] || []).map((s, i) => ({
      ...s,
      en: meta.codes[i] || '',
      detail: meta.extra[i] || ''
    })),
    [key, meta]
  );
  const total = steps.length;

  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(true);
  const timer = useRef(0);
  // 打开 / 换技艺：回到第一道工序，并立刻开始演示
  // 注：这里不检测 prefers-reduced-motion —— 工艺流程本身就是内容，
  // 停掉动画等于什么都没讲。装饰性的呼吸/火星才该减弱。
  useEffect(() => {
    if (!open) return;
    setStep(0);
    setAuto(true);
  }, [open, key, total]);

  // 自动演示：走到最后停一下，再从头来
  useEffect(() => {
    if (!open || !auto || total < 2) return undefined;
    const last = total - 1;
    timer.current = window.setTimeout(() => {
      setStep((s) => (s >= last ? 0 : s + 1));
    }, step === last ? HOLD_MS : STEP_MS);
    return () => window.clearTimeout(timer.current);
  }, [open, auto, step, total]);

  const pick = useCallback((i) => {
    window.clearTimeout(timer.current);
    setAuto(false);
    setStep(i);
  }, []);

  const replay = useCallback(() => {
    window.clearTimeout(timer.current);
    setStep(0);
    setAuto(true);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') { onClose?.(); return; }
      if (e.key === 'ArrowRight') { e.preventDefault(); pick(Math.min(step + 1, total - 1)); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); pick(Math.max(step - 1, 0)); }
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, step, total, pick, onClose]);

  const active = steps[step];
  const craft = crafts.find((c) => c.key === key);
  const explode = EXPLODE[key];
  if (!active) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="ce cp"
          role="dialog"
          aria-modal="true"
          aria-label={`${craft?.name || ''}工艺流程演示`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.32 }}
          onClick={onClose}
        >
          <div className="ce-inner" onClick={(e) => e.stopPropagation()}>
            <div className="ce-head">
              <div>
                <span className="ce-kicker">{explode ? explode.kicker : meta.kicker}</span>
                <h2>{meta.title} <em>{meta.em}</em></h2>
              </div>
              <div className="ce-head-actions">
                <a className="ce-btn ghost ce-to-page" href={`craft.html?c=${key}`}>
                  看完整长卷
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M7 17 17 7M9 7h8v8" />
                  </svg>
                </a>
                <button className="ce-btn" onClick={replay}>重新演示</button>
                <button
                  className="ce-btn ghost"
                  onClick={() => { window.clearTimeout(timer.current); setAuto((v) => !v); }}
                >
                  {auto ? '暂停' : '继续'}
                </button>
                <button className="ce-close" onClick={onClose} aria-label="关闭演示">✕</button>
              </div>
            </div>

            <div className="ce-body">
              <div className="ce-stage cp-stage">
                <svg viewBox="0 0 400 420" className="cp-svg" role="img" aria-label={`${craft?.name}的${active.name}工序示意`}>
                  <defs>
                    <linearGradient id="cp-glaze" x1="0" y1="0" x2="0.4" y2="1">
                      <stop offset="0" stopColor="#EAF6F0" stopOpacity=".9" />
                      <stop offset="0.45" stopColor="#8FBEB0" stopOpacity=".55" />
                      <stop offset="1" stopColor="#2E4A40" stopOpacity=".2" />
                    </linearGradient>
                    <linearGradient id="cp-jade" x1="0.1" y1="0" x2="0.9" y2="1">
                      <stop offset="0" stopColor="#9ACBBC" />
                      <stop offset="0.42" stopColor="#5E9384" />
                      <stop offset="1" stopColor="#2A4B40" />
                    </linearGradient>
                    <radialGradient id="cp-heat" cx="50%" cy="72%" r="58%">
                      <stop offset="0" stopColor="#E8A24C" stopOpacity=".38" />
                      <stop offset="0.55" stopColor="#B4551F" stopOpacity=".16" />
                      <stop offset="1" stopColor="#B4551F" stopOpacity="0" />
                    </radialGradient>
                    <linearGradient id="cp-fire" x1="0" y1="1" x2="0" y2="0">
                      <stop offset="0" stopColor="#C4611F" stopOpacity=".7" />
                      <stop offset="0.5" stopColor="#7A3410" stopOpacity=".35" />
                      <stop offset="1" stopColor="#2A1206" stopOpacity=".1" />
                    </linearGradient>
                    <radialGradient id="cp-goldglow" cx="50%" cy="50%" r="50%">
                      <stop offset="0" stopColor="#C9A961" stopOpacity=".2" />
                      <stop offset="1" stopColor="#C9A961" stopOpacity="0" />
                    </radialGradient>
                    <linearGradient id="cp-gloss" x1="0" y1="0" x2="0.6" y2="1">
                      <stop offset="0" stopColor="#FFFFFF" stopOpacity=".16" />
                      <stop offset="0.5" stopColor="#FFFFFF" stopOpacity=".03" />
                      <stop offset="1" stopColor="#000000" stopOpacity=".16" />
                    </linearGradient>
                    <radialGradient id="cp-ground" cx="50%" cy="50%" r="50%">
                      <stop offset="0" stopColor="#000000" stopOpacity=".5" />
                      <stop offset="1" stopColor="#000000" stopOpacity="0" />
                    </radialGradient>
                  </defs>
                  {/* 落地投影：无论画到哪一道工序，器物都踩在地面上，舞台不会发飘 */}
                  {!explode && <ellipse cx="200" cy="350" rx="124" ry="16" fill="url(#cp-ground)" />}
                  {explode ? (
                    <ExplodeStack plates={explode.plates} step={step} />
                  ) : (
                    <g transform={ZOOM[key] || undefined}>
                      {art.map((layer, i) => (
                        <motion.g
                          key={`${key}-${i}`}
                          initial={false}
                          animate={{ opacity: i === step ? 1 : 0, scale: i === step ? 1 : 0.985 }}
                          transition={{ duration: i === step ? 0.55 : 0.35, ease: EASE }}
                          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                          aria-hidden={i !== step}
                        >
                          {layer}
                        </motion.g>
                      ))}
                    </g>
                  )}
                </svg>

                <div className="cp-rail" aria-hidden="true">
                  <span className="cp-rail-no">
                    {String(step + 1).padStart(2, '0')}<i>/{String(total).padStart(2, '0')}</i>
                  </span>
                  <span className="cp-rail-bar"><span style={{ width: `${((step + 1) / total) * 100}%` }} /></span>
                  <span className="cp-rail-name">{active.name}</span>
                  <span className="cp-rail-auto">{auto ? '演示中' : '已暂停'}</span>
                </div>
              </div>

              <div className="ce-side">
                <div className="ce-side-label">{explode ? '层序 · 点击剥离' : '工序 · 点击查看'}</div>
                <ol className="ce-list cp-list">
                  {steps.map((s, i) => (
                    <li key={s.name}>
                      <button
                        className={`ce-item${i === step ? ' on' : ''}`}
                        onClick={() => pick(i)}
                        aria-pressed={i === step}
                      >
                        <span className="ce-item-no">{String(i + 1).padStart(2, '0')}</span>
                        <span className="ce-item-copy">
                          <b>{s.name}</b>
                          <small>{s.en}</small>
                        </span>
                        <span className="ce-item-arrow" aria-hidden="true">›</span>
                      </button>
                    </li>
                  ))}
                </ol>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${key}-${step}`}
                    className="ce-detail"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.28, ease: EASE }}
                  >
                    <div className="ce-detail-en">{active.en}</div>
                    <p>{active.desc}</p>
                    <p className="ce-detail-more">{active.detail}</p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            <div className="ce-foot">
              <span>{meta.note}</span>
              <span>矢量工序示意 · 非实拍 · 具体做法因传承人而异</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
