/**
 * 人物：骨骼式剪影（四分之三侧，面朝 +x）
 *
 * 两条原则，都是被前几版逼出来的：
 *
 * 1) 手的位置不是画出来的，是解出来的。
 *    这里每帧按「肩 → 肘 → 手」解一次两段 IK，直接写 path 的 d 与各关节的 transform。
 *    用 CSS 关键帧做不到——CSS 的 rotate 叠在 transform 属性外层，各段各有原点，
 *    肘永远跟不住肩；之前锤子在空中、胳膊像横棍，病根都在这里。
 *
 * 2) 近侧手臂画在袍身之后，远侧手臂画在袍身之前。
 *    侧身的人，远侧那条胳膊本来就该被身体挡住大半，
 *    这样「两只手都在身前」的姿势（揉泥、拉坯）才不会是两条胳膊横在胸口。
 */
import { useEffect, useRef } from 'react';

const INKBLK = '#26221B';
const OCHRE = '#A8865C';
const BONE = '#DECFB2';

/* ---------------- 造型 ---------------- */
/** 两色相混：从袍色里调出「袖比袍浅一档」，剪影才分得出胳膊 */
function blend(a, b, t) {
  const ai = parseInt(a.slice(1), 16);
  const bi = parseInt(b.slice(1), 16);
  const ch = (v) => Math.round(v).toString(16).padStart(2, '0');
  const r = ((ai >> 16) & 255) + (((bi >> 16) & 255) - ((ai >> 16) & 255)) * t;
  const g = ((ai >> 8) & 255) + (((bi >> 8) & 255) - ((ai >> 8) & 255)) * t;
  const bb = (ai & 255) + ((bi & 255) - (ai & 255)) * t;
  return `#${ch(r)}${ch(g)}${ch(bb)}`;
}

/* 站姿：面朝右，前胸比后背短一截，袍摆后长前短——侧身才立得住 */
const BODY_STAND =
  'M-3 -90 C-8 -88 -11.6 -86.6 -12.6 -83.6 C-16.4 -71 -17.6 -57 -15.4 -43.6 C-20.4 -29.6 -25.4 -13.6 -27.4 -1.6 C-12.4 3.4 6 4 17 0.4 C20 -13.6 21 -29.6 19 -43.6 C19 -57.6 16 -69.6 13 -79.6 C11 -84.6 8 -88 4 -90 Z';
const BODY_SIT =
  'M-2 -56 C-7 -54 -10 -52 -11 -49 C-14 -41 -15 -34 -14 -28 C-18 -20 -21 -12 -22 -4 C-10 2 5 3 15 0 C17 -8 18 -18 16 -26 C16 -34 14 -42 11 -47 C9 -51 5 -55 1 -56 Z';

const FOLDS_STAND = [
  'M-11 -42 C-14 -30 -18 -16 -21 -3',
  'M-3 -44 C-4.6 -32 -5.4 -16 -5 -4',
  'M6 -44 C7 -32 7.6 -16 7.6 -4',
  'M13 -42 C16 -30 19 -16 21 -3'
];
const FOLDS_SIT = [
  'M-12 -26 C-14 -18 -15 -10 -14 -3',
  'M-3 -24 C-4 -16 -4 -8 -3 -2',
  'M6 -24 C7 -16 7 -8 7 -2',
  'M13 -22 C15 -14 16 -8 15 -2'
];

/**
 * 姿态：只写「两只手要落在哪」，中间的肘由 IK 解。
 * sh 指明这只手属于哪边肩：0 = 近侧（面朝方向），1 = 远侧（背后）。
 * act 决定手怎么动——不是整身晃，是真的在来回。
 */
const POSES = {
  stand: {
    act: 'idle', sh: [1, 0],
    hands: [[-18, -50], [18, -50]]
  },
  reach: {
    act: 'reach', sh: [0, 1],
    hands: [[50, -70], [-28, -56]]
  },
  lift: {
    act: 'lift', sh: [0, 1],
    hands: [[48, -84], [-27, -54]]
  },
  carry: {
    act: 'walk', sh: [0, 1],
    hands: [[22, -87], [-16, -48]]
  },
  pull: {
    act: 'pull', tilt: -6, sh: [0, 1],
    hands: [[43, -98], [-28, -94]]
  },
  dig: {
    act: 'dig', tilt: -10, sh: [0, 0],
    hands: [[49, -44], [31, -56]]
  },
  knead: {
    act: 'knead', tilt: -14, sh: [0, 1],
    hands: [[43, -46], [39, -44]]
  },
  polish: {
    act: 'rub', tilt: -11, sh: [0, 1],
    hands: [[43, -48], [33, -48]]
  },
  carve: {
    act: 'carve', sit: true, tilt: -8, sh: [0, 1],
    hands: [[39, -37], [27, -35]]
  },
  wheel: {
    act: 'wheel', sit: true, sh: [0, 1],
    hands: [[44, -41], [33, -39]]
  },
  stitch: {
    act: 'stitch', sit: true, sh: [0, 1],
    hands: [[19, -37], [7, -37]]
  },
  press: {
    act: 'press', sit: true, sh: [0, 1],
    hands: [[39, -40], [27, -38]]
  },
  /* 一手扶凿、一手举锤：锤由 Mallet 自己起落，这里的手只做极小的跟随，
     幅度大于 2px 手就从锤柄上滑开了 */
  hew: {
    act: 'strike', tilt: -7, sh: [0, 1],
    /* 举锤的手不超过头顶：手一旦高过头，画面里就只剩一根柄垂下来，
       看不出是谁在敲 */
    hands: [[30, -92], [52, -56]]
  },
  behind: {
    act: 'hold', sh: [1, 0],
    hands: [[-7, -52], [7, -52]]
  }
};

/* 肩：近侧略低、远侧略高，肩线是斜的 */
const SHOULDER = { stand: [[12, -80], [-11.4, -84]], sit: [[10.2, -47.5], [-10.4, -49.5]] };

/* ---------------- 动作 ---------------- */
const TAU = Math.PI * 2;
const w = (t, T, ph = 0) => Math.sin((t / T) * TAU + ph);

/*
 * 每个动作给出两只手相对静止位置的位移 [dx, dy]，以及上身起伏 body。
 * 量是人物局部坐标（未乘 K=1.34），偏小一档才像手上的巧劲。
 */
const ACTS = {
  idle: (t) => ({ d: [[0, w(t, 4400) * 0.9], [0, w(t, 4400, 1) * 0.9]], body: 0 }),
  /* 前伸下笔：手腕上下点，肩跟着压 */
  reach: (t) => ({
    d: [[w(t, 2400) * 6, -1.5 + w(t, 1200) * 3.6], [0, w(t, 4400) * 0.8]],
    body: w(t, 2400) * 0.6
  }),
  /* 来回擦、刷、抹 */
  rub: (t) => ({
    d: [[w(t, 1500) * 10, 1.8 + w(t, 750, 1) * 2.2], [0, w(t, 4400) * 0.8]],
    body: w(t, 1500) * 0.8
  }),
  /* 揉泥：两手一压一翻，反向使劲 */
  knead: (t) => ({
    d: [[w(t, 1900, -1) * 3, -3.4 + w(t, 1900) * 5.6], [w(t, 1900, 2) * 3, -3.4 + w(t, 1900, Math.PI) * 5.6]],
    body: -1 + w(t, 1900) * 1.6
  }),
  /* 拉坯：双手贴着泥柱，一起往上一提 */
  wheel: (t) => ({
    d: [[-1 + w(t, 2200) * 1.8, -5 + w(t, 2200) * 7], [1 + w(t, 2200, 0.5) * 1.8, -5 + w(t, 2200, 0.5) * 7]],
    body: w(t, 2200) * 0.7
  }),
  /* 穿针：一只手从布面抬起又扎下去，另一只按住布 */
  stitch: (t) => ({
    d: [[w(t, 1350) * 2.6, -6 + w(t, 1350) * 6.6], [0, -2.4 + w(t, 1350, 2.2) * 2.2]],
    body: w(t, 1350) * 0.5
  }),
  /* 锤：手几乎不动，起落交给 .ink-strike */
  strike: (t) => ({ d: [[0, w(t, 1700) * 1.8], [0, 0]], body: w(t, 1700) * 0.4 }),
  /* 挖泥：一下一下往下掏 */
  dig: (t) => ({
    d: [[w(t, 1650) * 4.4, 2.6 + w(t, 1650, 1) * 6.4], [0, w(t, 1650, 1) * 2.6]],
    body: w(t, 1650) * 1.1
  }),
  /* 雕：短促地推一刀，再退回来 */
  carve: (t) => ({
    d: [[w(t, 1250) * 5.2, 1.6 + w(t, 1250, 1) * 3.2], [0, w(t, 1250, 0.8) * 2.4]],
    body: w(t, 1250) * 0.8
  }),
  /* 下压 */
  press: (t) => ({
    d: [[0, -1.8 + w(t, 1450) * 4.6], [0, -1 + w(t, 1450, 1.4) * 2.6]],
    body: -0.6 + w(t, 1450) * 1.1
  }),
  /* 抬起 */
  lift: (t) => ({ d: [[0, -2.6 + w(t, 2700) * 4.6], [0, w(t, 2700, 2) * 1.8]], body: 0 }),
  /* 拉 */
  pull: (t) => ({
    d: [[-3.6 + w(t, 2100) * 6.4, 0], [-2.6 + w(t, 2100, 0.5) * 5.4, 0]],
    body: w(t, 2100) * -0.9
  }),
  /* 挑担走：脚下一顿一顿 */
  walk: (t) => ({
    d: [[w(t, 1700) * 2.6, w(t, 850) * 1.4], [w(t, 1700, 3.1) * 2.6, w(t, 850, 3.1) * 1.4]],
    body: Math.abs(w(t, 850)) * 1.4
  }),
  hold: (t) => ({ d: [[0, w(t, 3600) * 1.1], [0, w(t, 3600, 1) * 1.1]], body: 0 })
};

/* 各动作错开相位，一屏之内几个人不会同频点 */
const PHASE = { knead: 0, wheel: 700, reach: 300, rub: 900, stitch: 500, dig: 200, press: 800, carve: 150 };

/**
 * 两段 IK：肩 S、手 H、上臂 a、前臂 b。
 * 两个解里取「肘更低」的那枚——干活的人肘是垂的，取外侧就成了横在胸前的棍子。
 */
function solveArm(S, H, a, b, side) {
  const dx = H.x - S.x;
  const dy = H.y - S.y;
  const dRaw = Math.hypot(dx, dy) || 0.001;
  const d = Math.min(Math.max(dRaw, Math.abs(a - b) + 0.6), a + b - 0.3);
  const cosA = (a * a + d * d - b * b) / (2 * a * d);
  const ang = Math.acos(Math.min(1, Math.max(-1, cosA)));
  const base = Math.atan2(dy, dx);
  const E1 = { x: S.x + a * Math.cos(base + ang), y: S.y + a * Math.sin(base + ang) };
  const E2 = { x: S.x + a * Math.cos(base - ang), y: S.y + a * Math.sin(base - ang) };
  let E = E2.y > E1.y + 0.6 ? E2 : E1.y > E2.y + 0.6 ? E1 : side > 0 ? E1 : E2;
  if (E.y < S.y + 2) E = { x: E.x, y: S.y + 2 };
  const Hc = { x: S.x + (dx / dRaw) * d, y: S.y + (dy / dRaw) * d };
  return { E, H: Hc };
}

/** 手在屏幕上的真实位置：内部先按 pose.tilt 转、再乘 s*K 缩放 */
export function handPos(pose, i, { x, y = 540, s = 1, flip = false }) {
  const p = POSES[pose] || POSES.stand;
  const a = ((p.tilt || 0) * Math.PI) / 180;
  const [lx, ly] = p.hands[i];
  const rx = lx * Math.cos(a) - ly * Math.sin(a);
  const ry = lx * Math.sin(a) + ly * Math.cos(a);
  const k = s * 1.34;
  return [x + (flip ? -k : k) * rx, y + k * ry];
}

/* ---------------- 组件 ---------------- */
export function Figure({ x, y = 540, s = 1, flip = false, pose = 'stand', hands, robe = INKBLK, accent = null, children }) {
  const p = POSES[pose] || POSES.stand;
  /* 手落在哪，由每一景自己定：pose 给的只是这一类动作的大致姿势，
     景里要摸的是泥柱、是绷面、还是凿尾，只有那一景知道。 */
  const HANDS = hands || p.hands;
  const sit = !!p.sit;
  const headY = sit ? -68 : -103;
  const K = 1.34;
  const sleeve = blend(robe, '#8E7E60', 0.17);
  const skin = '#D2BB94';
  const folds = sit ? FOLDS_SIT : FOLDS_STAND;

  const upRef = useRef([]);
  const foRef = useRef([]);
  const handRef = useRef([]);
  const elbowRef = useRef([]);
  const ghostRef = useRef(null);
  const bodyRef = useRef(null);
  const toolRef = useRef(null);

  useEffect(() => {
    const SH = sit ? SHOULDER.sit : SHOULDER.stand;
    const S = p.sh.map((k) => ({ x: SH[k][0], y: SH[k][1] }));
    const H0 = HANDS.map(([hx, hy]) => ({ x: hx, y: hy }));
    const reach = Math.max(
      Math.hypot(H0[0].x - S[0].x, H0[0].y - S[0].y),
      Math.hypot(H0[1].x - S[1].x, H0[1].y - S[1].y)
    );
    const armLen = Math.max(reach * 0.56, sit ? 15 : 19);
    const act = ACTS[p.act || 'idle'] || ACTS.idle;
    const ph = PHASE[p.act] || 0;

    let raf = 0;
    let tick = 0;
    let live = true;

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      // 隔几帧才问一次「这一景是不是正在演」，省得每帧都碰 DOM
      if ((tick++ & 7) === 0) {
        const sc = upRef.current[0] && upRef.current[0].closest('.ink-scene');
        live = !sc || sc.classList.contains('on');
      }
      if (!live) return;

      const { d, body } = act(now + ph);
      for (let i = 0; i < 2; i++) {
        const H = { x: H0[i].x + d[i][0], y: H0[i].y + d[i][1] };
        const { E, H: Hc } = solveArm(S[i], H, armLen, armLen, p.sh[i] === 0 ? 1 : -1);
        const up = upRef.current[i];
        const fo = foRef.current[i];
        if (!up || !fo) continue;
        up.setAttribute('d', `M${S[i].x.toFixed(2)} ${S[i].y.toFixed(2)} L${E.x.toFixed(2)} ${E.y.toFixed(2)}`);
        fo.setAttribute('d', `M${E.x.toFixed(2)} ${E.y.toFixed(2)} L${Hc.x.toFixed(2)} ${Hc.y.toFixed(2)}`);
        // 手掌顺着手臂长出去，掌心朝里
        const ang = (Math.atan2(Hc.y - E.y, Hc.x - E.x) * 180) / Math.PI;
        if (handRef.current[i])
          handRef.current[i].setAttribute('transform', `translate(${Hc.x.toFixed(2)} ${Hc.y.toFixed(2)}) rotate(${ang.toFixed(1)})`);
        if (elbowRef.current[i]) {
          elbowRef.current[i].setAttribute('cx', E.x.toFixed(2));
          elbowRef.current[i].setAttribute('cy', E.y.toFixed(2));
        }
      }
      // 并在一处的第二只手：只画掌，从近侧臂后探出来
      if (merged && ghostRef.current) {
        const g = { x: H0[1].x + d[1][0], y: H0[1].y + d[1][1] };
        ghostRef.current.setAttribute('transform', `translate(${g.x.toFixed(2)} ${g.y.toFixed(2)})`);
      }

      // 上身：真使劲时人跟着压下去，不是原地呼吸
      if (bodyRef.current) {
        const tl = p.tilt || 0;
        bodyRef.current.setAttribute('transform', `rotate(${tl} 0 0) translate(0 ${(body * 0.9).toFixed(2)})`);
      }
      // 手里的东西跟着「双手中点」的整体位移走：只平移不转，器物就不会被转歪
      if (toolRef.current && children) {
        const dx = (d[0][0] + d[1][0]) / 2;
        const dy = (d[0][1] + d[1][1]) / 2;
        toolRef.current.setAttribute('transform', `translate(${dx.toFixed(2)} ${dy.toFixed(2)})`);
      }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [pose, sit, HANDS, p.sh, p.tilt, p.act, children]);

  /* 一条手臂：上臂 → 肘 → 前臂 → 手。d 由 IK 每帧写 */
  const arm = (i) => (
    <g key={`arm${i}`}>
      <path
        ref={(el) => (upRef.current[i] = el)}
        d="M0 0 L0 0"
        fill="none" stroke={sleeve} strokeWidth="6.6" strokeLinecap="round"
      />
      <path
        ref={(el) => (foRef.current[i] = el)}
        d="M0 0 L0 0"
        fill="none" stroke={sleeve} strokeWidth="5.4" strokeLinecap="round"
      />
      {/* 肘：一颗圆压住接缝，弯下去不会有断口 */}
      <circle ref={(el) => (elbowRef.current[i] = el)} cx="0" cy="0" r="3.7" fill={sleeve} />
      {/* 手：掌顺着手臂长出去，袖口压掉一半 */}
      <g ref={(el) => (handRef.current[i] = el)}>
        <ellipse cx="0.2" cy="0" rx="3.5" ry="3.9" fill={sleeve} />
        <ellipse cx="2" cy="0.2" rx="2.2" ry="2.7" fill={skin} opacity=".84" />
        <ellipse cx="3.4" cy="-1.9" rx="1.2" ry="1.5" fill={skin} opacity=".6" transform="rotate(26 3.4 -1.9)" />
        <ellipse cx="2.1" cy="1.7" rx="1.4" ry="1.6" fill="#000" opacity=".1" />
      </g>
    </g>
  );

  /* 近侧手臂画在最上层，远侧压在袍子下面——侧身的人本来就该这样 */
  const near = p.sh[0] === 0 ? 0 : 1;
  const far = 1 - near;
  /* 两只手并在一处（揉泥、拉坯、雕刻、穿针）时，只画一条胳膊，
     另一只手从臂后探出来。否则远侧那条会横穿胸口，跟近侧绞成一个 X。 */
  const merged =
    Math.abs(HANDS[0][0] - HANDS[1][0]) < 26 && Math.abs(HANDS[0][1] - HANDS[1][1]) < 20;

  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s * K : s * K} ${s * K})`}>
      {/* 落在纸上的接地影，人不是贴上去的 */}
      <ellipse cx="3" cy="1.5" rx="30" ry="6" fill="#4A3620" opacity=".22" />
      <ellipse cx="1" cy="1" rx="20" ry="3.4" fill="#2B2419" opacity=".16" />
      <g className="ink-breathe">
        <g ref={bodyRef} transform={p.tilt ? `rotate(${p.tilt} 0 0)` : undefined}>
          {/* 鞋：只露鞋尖，被下摆压住大半 */}
          {!sit && (
            <>
              <path d="M-16 -1.6 C-16 1.6 -11.6 3 -6 3 C-1.6 3 0 1.4 0 0 Z" fill="#15120E" opacity=".92" />
              <path d="M18 -1.6 C18 1.6 13.6 3 8 3 C3.6 3 2 1.4 2 0 Z" fill="#15120E" opacity=".9" />
            </>
          )}
          {/* 远侧手臂：压在袍子底下；两手并在一处时，只留腕与掌 */}
          {!merged && arm(far)}

          {/* 袍身：侧身，前胸短、后背长 */}
          <path d={sit ? BODY_SIT : BODY_STAND} fill={robe} opacity=".96" />

          {/* 盘腿：一前一后两支压在袍摆上，膝顶在最前面，人才真坐在地上 */}
          {sit && (
            <>
              <g stroke={blend(robe, '#000000', 0.2)} strokeWidth="11" fill="none" strokeLinecap="round">
                <path d="M-2 -23 L-17 -12 L0 -7" />
                <path d="M5 -25 L17 -14 L1 -9" />
              </g>
              <circle cx="-17" cy="-12" r="5" fill={blend(robe, '#000000', 0.2)} />
              <circle cx="17" cy="-14" r="5" fill={blend(robe, '#000000', 0.2)} />
              {/* 膝上一道受光，盘腿才有体积 */}
              <path d="M-21 -15 C-19 -18 -15 -18 -12 -16" stroke={BONE} strokeOpacity=".14" strokeWidth="1.6" fill="none" strokeLinecap="round" />
              <path d="M13 -17 C15 -20 19 -20 21 -17" stroke={BONE} strokeOpacity=".14" strokeWidth="1.6" fill="none" strokeLinecap="round" />
            </>
          )}

          {/* 下摆：一层压在里子上，边缘才不是一条硬线 */}
          <path
            d={sit ? 'M-22 -3 C-10 2 10 2 20 -1' : 'M-27 -2 C-13 3 4 3.4 17 0.6'}
            fill="none" stroke="#000" strokeOpacity=".22" strokeWidth="1.6"
          />
          {/* 中缝 */}
          <path d={sit ? 'M2 -3 v-18' : 'M1 2 v-26'} stroke="#000" strokeOpacity=".2" strokeWidth="1.3" fill="none" />

          {/* 衣纹 */}
          <g stroke="#000" strokeOpacity=".13" strokeWidth="1.25" fill="none" strokeLinecap="round">
            {folds.map((d) => (
              <path key={d} d={d} />
            ))}
          </g>
          <g stroke={BONE} strokeOpacity=".1" strokeWidth="1.1" fill="none" strokeLinecap="round">
            {folds.map((d) => (
              <path key={`l${d}`} d={d} transform="translate(-1.6 0)" />
            ))}
          </g>

          {/* 斜方肌：颈根滑到肩端，肩才不是一刀切平的 */}
          <path
            d={sit ? 'M-2 -55 C-6 -54 -8 -53 -10 -51 M2 -55 C5 -53 6 -52 7 -50'
                   : 'M-2 -92 C-7 -90 -10 -88 -12 -86 M3 -92 C6 -89 7 -86 8 -84'}
            stroke={BONE} strokeOpacity=".14" strokeWidth="2.6" fill="none" strokeLinecap="round"
          />

          {/* 交领：两道斜线夹出领口，领口朝前 */}
          <path
            d={sit ? 'M-2 -55 L9 -34 M3 -54 L11 -33' : 'M-2 -91 L11 -64 M3 -90 L12 -63'}
            stroke={BONE} strokeOpacity=".22" strokeWidth="1.7" fill="none" strokeLinecap="round"
          />
          <path
            d={sit ? 'M-2 -55 L9 -34 L11 -33 L3 -54 Z' : 'M-2 -91 L11 -64 L12 -63 L3 -90 Z'}
            fill={BONE} opacity=".07"
          />

          {/* 腰带：一道横束，底下一道朱线，再垂一条绦 */}
          <path
            d={sit ? 'M-13 -30 C-3 -33 10 -33 17 -29' : 'M-15 -59 C-3 -55 12 -56 19 -60'}
            stroke="#000" strokeOpacity=".36" strokeWidth="5.2" fill="none" strokeLinecap="round"
          />
          {accent && (
            <path
              d={sit ? 'M-12 -26 C-2 -31 9 -31 16 -27' : 'M-14 -64 C-3 -60 11 -61 18 -65'}
              fill="none" stroke={accent} strokeWidth="2.2" opacity=".82"
            />
          )}
          <g className="ink-swing">
            <path
              d={sit ? 'M8 -26 C10 -16 8 -10 6 -7' : 'M10 -56 C11 -42 8 -30 6 -24'}
              stroke={accent || sleeve} strokeWidth="2" fill="none" strokeLinecap="round"
              opacity={accent ? 0.75 : 0.5}
            />
          </g>

          {/* 颈：短一截，头才不是浮在肩上 */}
          <path d={`M-2.6 ${headY + 10.6} L3.4 ${headY + 10.6} L3.2 ${headY + 3} L-2.4 ${headY + 3} Z`} fill={robe} />

          {/* 头：四分之三侧，发髻在后、鼻尖朝前 */}
          <g className="ink-nod">
            <ellipse cx="0.6" cy={headY} rx="8" ry="9.4" fill={robe} />
            {/* 鼻与下颌：一点突起就足够读出面朝哪边 */}
            <path d={`M8 ${headY - 2.4} L11.6 ${headY - 0.2} L8.2 ${headY + 2} Z`} fill={robe} />
            <path
              d={`M6.6 ${headY + 5} C4.6 ${headY + 8.6} 1 ${headY + 10} -1.4 ${headY + 8}`}
              stroke={BONE} strokeOpacity=".22" strokeWidth="1.4" fill="none" strokeLinecap="round"
            />
            {/* 颜面受光：只一道侧光带出脸颊 */}
            <path
              d={`M3 ${headY - 6.4} C4.6 ${headY - 1} 4.4 ${headY + 3.6} 2.6 ${headY + 6.6}`}
              stroke={BONE} strokeOpacity=".18" strokeWidth="3" fill="none" strokeLinecap="round"
            />
            {/* 发髻在脑后，簪横过 */}
            <ellipse cx="-4.6" cy={headY - 8.6} rx="4.2" ry="3.6" fill={robe} />
            <path d={`M-8.4 ${headY - 9.6} L1 ${headY - 11.4}`} stroke={OCHRE} strokeWidth="1.2" strokeLinecap="round" opacity=".7" />
            {/* 鬓发：从额前压到耳下 */}
            <path d={`M-7 ${headY - 6} C-8.6 ${headY - 1} -8 ${headY + 4} -6.6 ${headY + 7}`} stroke={robe} strokeWidth="2.6" fill="none" strokeLinecap="round" />
            <ellipse cx="-5.6" cy={headY + 1.6} rx="1.4" ry="2" fill={robe} />
          </g>

          {/* 近侧手臂：画在最上面，伸手时不会被袍子切掉 */}
          {arm(near)}
          {merged && (
            <g ref={ghostRef}>
              <ellipse cx="0" cy="0" rx="3.4" ry="3.8" fill={sleeve} />
              <ellipse cx="1.6" cy="0.4" rx="2.1" ry="2.6" fill={skin} opacity=".8" />
            </g>
          )}

          {/* 受光边：光从左上过来，背与后肩留一道极淡的亮线 */}
          <path
            d={sit ? 'M-13 -30 C-16 -40 -14 -48 -8 -53' : 'M-16 -20 C-19 -44 -18 -70 -11 -85'}
            fill="none" stroke={BONE} strokeOpacity=".16" strokeWidth="2.2" strokeLinecap="round"
          />
        </g>
      </g>
      {/* 手里的东西：跟着双手中点走，绝不脱手 */}
      <g ref={toolRef}>{children}</g>
    </g>
  );
}

export { POSES, TAU };
