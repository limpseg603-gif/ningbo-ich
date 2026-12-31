/**
 * 小青的"活气"：让静态立绘像桌宠一样有反应。
 *
 * 这个虚拟形象的运行时本身有呼吸、眨眼和自动待机动作，但注视点是随机的，
 * 幅度又小，看起来就像一张会呼吸的图片。这里补三件事：
 *   1. 眼神、头部跟指针走 —— 眼球先到，头随后，像真的"看到"了你；
 *   2. 无人理时偶尔自己动一下（歪头、瞟一眼、发呆）；
 *   3. 被点、被打开、提问时给一次情绪反馈。
 *
 * 关键：运行时把 setParameters 的结果按权重混进自动动画，而不是替换，
 * 所以呼吸、眨眼、发丝摆动都还在，不需要我们自己重做。
 */

import { useCallback, useEffect, useRef } from 'react';

const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
/** 一阶阻尼：让值慢慢逼近目标，避免机械地"贴住"指针 */
const damp = (cur, target, k) => cur + (target - cur) * k;

const IDLE_ACTS = ['tilt', 'glance', 'lookAround', 'fidget', 'sway', 'spaceOut'];
/**
 * 被戳时的反应。避开 giggle / no / wink：
 * 前两个把双眼按到 0 并保持 1.3–1.6 秒，wink 单眼闭 1.1 秒，
 * 看起来都像"眼睛掉了"。这里选的四个动作眼睛始终在。
 */
const POKE_ACTS = ['shy', 'nod', 'surprise', 'tilt'];
/** 首页（未展开）状态下的待机间隔 */
const IDLE_GAP = [9000, 18000];
/** 展开对话后人物是主体，动得勤一点，但仍然不打断说话 */
const IDLE_GAP_OPEN = [6000, 12000];
/** 指针静止多久后，视线慢慢松回观者 */
const REST_AFTER = 6200;

export function useQingLife({ avatarRef, ready, paused, mode, anchorRef, talking }) {
  const target = useRef({ x: 0, y: 0 });
  const gaze = useRef({ x: 0, y: 0 });
  const head = useRef({ x: 0, y: 0 });
  const blush = useRef(0);
  const lastMove = useRef(0);
  const lastPoke = useRef(0);
  const playing = useRef(null);
  const modeRef = useRef(mode);
  const talkRef = useRef(talking);
  modeRef.current = mode;
  talkRef.current = talking;

  const playMotion = useCallback(
    (id) => {
      const av = avatarRef.current?.avatar;
      if (!av || !Array.isArray(av.motions)) return false;
      if (!av.motions.some((m) => m.id === id)) return false;
      av.play(id);
      return true;
    },
    [avatarRef]
  );

  const burstBlush = useCallback((amount = 1) => {
    blush.current = Math.max(blush.current, clamp(amount, 0, 1));
  }, []);

  /** 被戳一下：随机一个情绪动作 + 脸红，1.2 秒内不重复，免得抽搐 */
  const poke = useCallback(() => {
    const now = performance.now();
    if (now - lastPoke.current < 1200) return;
    lastPoke.current = now;
    playMotion(POKE_ACTS[Math.floor(Math.random() * POKE_ACTS.length)]);
    burstBlush(0.85);
  }, [playMotion, burstBlush]);

  /** 打招呼：打开对话、收起对话时用 */
  const greet = useCallback(() => {
    // 不用引擎的 greet：它的 eyeOpen 从 0.5 秒到 1.4 秒压到 0，
    // 展开对话的瞬间会有近一秒没有眼睛。改用点头致意，眼睛一直在。
    playMotion('nod');
    burstBlush(0.4);
  }, [playMotion, burstBlush]);

  /** 思考：提问之后、回答出来之前 */
  const think = useCallback(() => playMotion('think'), [playMotion]);

  // 指针 → 归一化方向（-1 到 1）
  useEffect(() => {
    const track = (e) => {
      const a = anchorRef.current;
      if (!a) return;
      // 以脸部为圆心：立绘上方约四分之一处
      const fx = a.x + a.w * 0.5;
      const fy = a.y + a.h * 0.24;
      target.current = {
        x: clamp((e.clientX - fx) / (window.innerWidth * 0.42), -1, 1),
        y: clamp((e.clientY - fy) / (window.innerHeight * 0.42), -1, 1)
      };
      lastMove.current = performance.now();
    };
    const rest = () => {
      target.current = { x: 0, y: 0 };
    };
    window.addEventListener('pointermove', track, { passive: true });
    window.addEventListener('pointerdown', track, { passive: true });
    document.addEventListener('pointerleave', rest);
    window.addEventListener('blur', rest);
    return () => {
      window.removeEventListener('pointermove', track);
      window.removeEventListener('pointerdown', track);
      document.removeEventListener('pointerleave', rest);
      window.removeEventListener('blur', rest);
    };
  }, [anchorRef]);

  // 有动作在播时记下来：头部要交还给动作，不然点头、歪头会被跟随压掉
  useEffect(() => {
    if (!ready) return;
    const av = avatarRef.current?.avatar;
    if (!av) return;

    // 关掉引擎自带的两套随机动作（每 15–25 秒一次情绪动作、每 5–10 秒一次待机动作）。
    // 它们会随机播到 giggle / no，把眼睛按住闭上 1.3–1.6 秒；
    // 而且和下面的待机循环并行，等于两套节奏同时在指挥同一个人。
    // 眨眼是 update() 里独立算的，不受这两个开关影响，所以闭眼节奏仍在。
    try {
      av.setAutoMotion?.(false);
      av.setAutoIdle?.(false);
    } catch {
      /* 旧版本运行时没有这两个接口，忽略 */
    }

    if (typeof av.onMotion !== 'function') return;
    return av.onMotion((id) => {
      playing.current = id;
    });
  }, [ready, avatarRef]);

  // 主循环：每帧把视线与头部推向目标
  useEffect(() => {
    if (!ready || paused) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    const t0 = performance.now();
    let idleAt = t0 + IDLE_GAP[0] + Math.random() * 3000;

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const av = avatarRef.current?.avatar;
      if (!av) return;

      const now = performance.now();
      const t = (now - t0) / 1000;
      // 指针久未动：先从七成降到三成，再慢慢完全回正，像注意力慢慢散掉
      const idleFor = now - lastMove.current;
      const ease = idleFor > REST_AFTER ? Math.max(0, 1 - (idleFor - REST_AFTER) / 4200) : 1;
      const keep = 0.28 + 0.72 * ease;
      const tx = target.current.x * keep;
      const ty = target.current.y * keep;

      // 眼球灵敏、头部迟钝，形成"先瞥一眼、再转头"的层次
      gaze.current.x = damp(gaze.current.x, tx, 0.22);
      gaze.current.y = damp(gaze.current.y, ty, 0.22);
      head.current.x = damp(head.current.x, tx, 0.075);
      head.current.y = damp(head.current.y, ty, 0.075);

      const speaking = talkRef.current;
      const params = {
        // 叠加极低频的漂移，避免瞳孔像被钉住
        gazeX: clamp(gaze.current.x * 0.95 + Math.sin(t * 0.13) * 0.1 + Math.sin(t * 0.31 + 1.7) * 0.045, -1, 1),
        gazeY: clamp(-gaze.current.y * 0.62 + Math.sin(t * 0.19 + 0.6) * 0.05, -1, 1),
        angleX: head.current.x * 15 + Math.sin(t * 0.42) * 0.7,
        angleY: -head.current.y * 6.5,
        angleZ: -head.current.x * head.current.y * 7,
        bodyAngleZ: head.current.x * 2.6,
        bodyAngleX: Math.sin(t * 0.55) * 0.8
      };
      if (blush.current > 0.02) {
        params.blush = blush.current * 0.8;
        blush.current *= 0.988;
      }
      // 眼神始终跟着你；头部让出主导权给正在播的动作；说话时再交还一部分给引擎的律动
      const headWeight = playing.current ? 0.26 : 1;
      const talkWeight = speaking ? 0.55 : 1;
      av.setParameters(params, 1, {
        angleX: headWeight * talkWeight,
        angleY: headWeight * talkWeight,
        angleZ: headWeight * talkWeight,
        bodyAngleX: headWeight,
        bodyAngleZ: headWeight
      });

      // 无人理时自己动一下：说话中不插队，动作没播完也不叠第二个
      const openNow = modeRef.current === 'open';
      if (now > idleAt && !speaking && !playing.current) {
        av.play(IDLE_ACTS[Math.floor(Math.random() * IDLE_ACTS.length)]);
        const [lo, hi] = openNow ? IDLE_GAP_OPEN : IDLE_GAP;
        idleAt = now + lo + Math.random() * (hi - lo);
      } else if (now > idleAt) {
        // 正在说话 / 有动作在播：往后顺延，不要排队积压成一串连播
        idleAt = now + 2400;
      }
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      try {
        avatarRef.current?.avatar?.setParameters({}, 0);
      } catch {
        /* 卸载时忽略 */
      }
    };
  }, [ready, paused, avatarRef]);

  return { poke, greet, think, burstBlush };
}
