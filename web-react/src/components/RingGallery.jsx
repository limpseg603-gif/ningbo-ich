import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { vesselSvg } from '../data/vessels.js';
import { motifs } from '../data/ip.js';
import { photosFor } from '../data/photos.js';

const CARD_W = 164;
const CARD_H = 232;
const ARC_R = 1340;      // 弧线半径
const ARC_STEP = 9;     // 相邻卡片的角度差（度）
const AUTO_SPEED = 9;   // 自动流转：度/秒
const VISIBLE = 3;      // 左右各露出几张

/**
 * 弧形画廊：卡片沿一条上凸弧线排开，只做平面旋转，不压扁。
 * - 无人操作时缓慢流转；
 * - 指针进入后停下并吸附，悬停卡片前推放大；
 * - 横向拖动整列沿弧线滑行；
 * - 光源在弧心，跟随指针。
 *
 * 性能：旋转不再写入 React state。每帧只把 transform/opacity 直接写到 9 个 DOM 节点，
 * 避免整棵页面树每帧重算样式（实测样式重算占主线程 70%）。React 只在"正中卡片"变化时
 * 更新一次，用于底部计数与 aria。
 */
export default function RingGallery({ items, onOpen }) {
  const total = items.length;
  const step = total ? 360 / total : 1;
  const [active, setActive] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [hovering, setHovering] = useState(false);

  const rotRef = useRef(0);          // 当前转角（不触发渲染）
  const activeRef = useRef(0);
  const cardRefs = useRef([]);
  const cardState = useRef([]);      // 每个卡片的 z / opacity / 可见性缓存，避免重复写
  const drag = useRef(null);
  const moved = useRef(0);
  const pending = useRef(0);
  const paused = useRef(false);
  const hoverRef = useRef(false);
  const stageRef = useRef(null);
  const rafMove = useRef(0);
  const inertiaRaf = useRef(0);
  const velocity = useRef(0);   // deg/ms
  const sample = useRef({ rot: 0, t: 0 });

  const svgs = useMemo(
    () => items.map((i) => vesselSvg(i.name) || motifs[i.motif] || motifs.seal),
    [items]
  );

  const settle = useCallback((value) => {
    if (!total) return 0;
    return Math.round(value / step) * step;
  }, [step, total]);

  /** 把当前转角映射到 9 张卡片的样式；只碰 transform 之外的属性发生变化时才写 */
  const apply = useCallback((r) => {
    if (!total) return;
    const progress = -r / step;
    for (let i = 0; i < total; i++) {
      const el = cardRefs.current[i];
      if (!el) continue;

      let off = i - progress;
      off = ((off % total) + total) % total;
      if (off > total / 2) off -= total;

      const abs = Math.abs(off);
      // 连续淡出：沿弧线转到外侧时一路衰减到 0（abs≈2.8），
      // 不再用 1 / 0.5 / 0 三档硬切，左右两侧对称，像同一只圆环转进暗处。
      const t = Math.min(1, Math.max(0, (abs - 1) / 1.8));
      const fade = abs <= 1 ? 1 : 1 - t * t * (3 - 2 * t);
      const prev = cardState.current[i];

      if (fade <= 0.008) {
        if (!prev || !prev.offstage) {
          el.style.opacity = 0;
          el.style.visibility = 'hidden';
          el.style.pointerEvents = 'none';
          el.style.zIndex = 60;
          el.setAttribute('aria-hidden', 'true');
          el.tabIndex = -1;
          cardState.current[i] = { z: 60, vis: 'hidden', pe: 'none', hidden: true, offstage: true };
        }
        continue;
      }

      const capped = Math.min(abs, VISIBLE + 0.6);
      const th = (off * ARC_STEP * Math.PI) / 180;

      const x = ARC_R * Math.sin(th);
      const y = ARC_R * (1 - Math.cos(th));
      const tilt = off * ARC_STEP * 0.42;
      const z = 100 - Math.round(abs * 10);
      const vis = 'visible';
      const pe = fade < 0.2 ? 'none' : 'auto';

      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${tilt.toFixed(2)}deg)`;
      if (!prev || prev.opacity !== fade) { el.style.opacity = fade; }
      if (!prev || prev.z !== z) { el.style.zIndex = z; }
      if (!prev || prev.vis !== vis) { el.style.visibility = vis; }
      if (!prev || prev.pe !== pe) { el.style.pointerEvents = pe; }
      if (!prev || prev.hidden !== (fade < 0.05)) {
        const hidden = fade < 0.05;
        el.setAttribute('aria-hidden', String(hidden));
        el.tabIndex = hidden ? -1 : 0;
      }
      cardState.current[i] = { z, vis, pe, hidden: fade < 0.05, opacity: fade };
    }

    const idx = ((Math.round(progress) % total) + total) % total;
    if (idx !== activeRef.current) {
      activeRef.current = idx;
      setActive(idx);
    }
  }, [step, total]);

  useLayoutEffect(() => {
    cardState.current = [];
    apply(rotRef.current);
  }, [apply, items]);

  // 图录在首屏之下时不必空转：离开视口就停住，回来再继续（视觉上无差别）
  const inView = useRef(true);
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(([entry]) => { inView.current = entry.isIntersecting; }, { rootMargin: '120px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    let last = performance.now();
    let acc = 0;
    let id = 0;
    const tick = (now) => {
      const dt = Math.min(50, now - last);
      last = now;
      if (!inView.current || document.hidden) { id = requestAnimationFrame(tick); return; }
      if (!drag.current && !paused.current) {
        rotRef.current -= (AUTO_SPEED * dt) / 1000;
        // 逐帧写样式在实测里是 7ms/次（整棵卡片子树重算），会把帧率压到 1/2。
        // 改为 ~32ms 下发一次目标，配合已经修好的 0.52s transform 过渡，
        // 中间帧由合成器插值——观感连续，样式重算降到 1/4。
        acc += dt;
        if (acc >= 32) { acc = 0; apply(rotRef.current); }
      }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [apply]);

  useEffect(() => () => {
    if (inertiaRaf.current) cancelAnimationFrame(inertiaRaf.current);
  }, []);

  const onDown = (e) => {
    if (inertiaRaf.current) { cancelAnimationFrame(inertiaRaf.current); inertiaRaf.current = 0; }
    drag.current = { x: e.clientX, rot: rotRef.current, id: e.pointerId, captured: false };
    moved.current = 0;
    velocity.current = 0;
    sample.current = { rot: rotRef.current, t: performance.now() };
    paused.current = true;
    setDragging(true);
    // 不在 pointerdown 立刻捕获：一旦捕获，click 的目标会变成 stage，
    // 卡片上的 onClick 永远收不到（"点击正面卡片查看"失效）。等真正拖动再捕获。
  };

  const onMove = (e) => {
    const el = stageRef.current;
    if (el) {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--gx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(2)}%`);
      el.style.setProperty('--gy', `${(((e.clientY - r.top) / r.height) * 100).toFixed(2)}%`);
    }
    if (!drag.current) return;
    const dx = e.clientX - drag.current.x;
    moved.current = Math.abs(dx);
    if (!drag.current.captured && moved.current > 4) {
      drag.current.captured = true;
      stageRef.current?.setPointerCapture?.(drag.current.id);
    }
    // 阻尼：每像素只走很小的角度
    pending.current = drag.current.rot + dx * 0.115;

    const now = performance.now();
    const dt = now - sample.current.t;
    if (dt > 0) {
      const inst = (pending.current - sample.current.rot) / dt;
      velocity.current = velocity.current * 0.68 + inst * 0.32;
      sample.current = { rot: pending.current, t: now };
    }

    if (!rafMove.current) {
      rafMove.current = requestAnimationFrame(() => {
        rafMove.current = 0;
        rotRef.current = pending.current;
        apply(pending.current);
      });
    }
  };

  const onUp = () => {
    if (!drag.current) return;
    if (drag.current.captured) {
      stageRef.current?.releasePointerCapture?.(drag.current.id);
    }
    drag.current = null;
    setDragging(false);
    if (rafMove.current) { cancelAnimationFrame(rafMove.current); rafMove.current = 0; }

    // 甩动的初速度（上限 0.9 deg/ms，避免一甩飞半圈）
    let v = Math.max(-1.25, Math.min(1.25, velocity.current));
    velocity.current = 0;
    if (Math.abs(v) < 0.02) {
      rotRef.current = settle(rotRef.current);
      apply(rotRef.current);
      return;
    }

    const t0 = performance.now();
    let last = t0;

    const glide = (now) => {
      const dt = Math.min(34, now - last);
      last = now;
      // 摩擦：每 16.7ms 衰减 3.8%，滑得更远
      v *= Math.pow(0.962, dt / 16.67);
      rotRef.current += v * dt;
      apply(rotRef.current);

      if (Math.abs(v) > 0.008 && now - t0 < 2800) {
        inertiaRaf.current = requestAnimationFrame(glide);
      } else {
        inertiaRaf.current = 0;
        paused.current = hoverRef.current;
        rotRef.current = settle(rotRef.current);
        apply(rotRef.current);
      }
    };
    inertiaRaf.current = requestAnimationFrame(glide);
  };

  const onEnter = () => {
    // 只停住、不吸附：吸附会让整排卡片同时跑 0.52s 过渡，
    // 玻璃变化要等这段时间才落定，快速滚动后还会留下拖影。
    paused.current = true;
    hoverRef.current = true;
    setHovering(true);
  };

  const onLeave = () => {
    if (drag.current) return;
    hoverRef.current = false;
    setHovering(false);
    // 惯性还在滑：等它滑完再决定是否恢复自动流转，避免两套动画抢同一个 rot
    if (inertiaRaf.current) return;
    paused.current = false;
  };

  const stepBy = (dir) => {
    rotRef.current = settle(rotRef.current + dir * step);
    apply(rotRef.current);
  };

  return (
    <div className="ring-wrap">

      <div
        ref={stageRef}
        className={`ring-stage${dragging ? ' dragging' : ''}${hovering ? ' hovering' : ''}`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onPointerEnter={onEnter}
        onPointerLeave={onLeave}
        role="group"
        aria-label="珍品画廊，左右拖动浏览"
      >
        <span className="ring-glow" aria-hidden="true" />
        <div className="ring">
          {items.map((item, i) => {
            const photo = photosFor(item.name);
            return (
            <button
              key={item.name}
              ref={(el) => { cardRefs.current[i] = el; }}
              className={`ring-card${active === i ? ' on' : ''}${photo ? ' has-photo' : ''}`}
              onClick={() => {
                if (moved.current > 6) return;
                onOpen?.(item, i);
              }}
              aria-label={`查看 ${item.name}`}
            >
              <span className="ring-card-tint" style={{ background: item.grad }} aria-hidden="true" />
              <span className="ring-card-visual">
                {photo ? (
                  <img
                    className="ring-card-photo"
                    src={photo.cover}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                  />
                ) : (
                  <span className="ring-card-motif" dangerouslySetInnerHTML={{ __html: svgs[i] }} />
                )}
                <span className="ring-card-tag">{item.tag}</span>
              </span>
              <span className="ring-card-body">
                <span className="ring-card-no">{String(i + 1).padStart(2, '0')}</span>
                <span className="ring-card-name">{item.name}</span>
                <span className="ring-card-meta">{item.era} · {item.place}</span>
              </span>
            </button>
            );
          })}
        </div>
      </div>

      <div className="ring-foot">
        <button className="ring-nav" onClick={() => stepBy(-1)} aria-label="上一件">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <span className="ring-hint">
          <b>{String(((active % total) + 1)).padStart(2, '0')}</b>
          <i>/</i>
          {String(total).padStart(2, '0')}
          <em>左右拖动 · 点击正面卡片查看</em>
        </span>
        <button className="ring-nav" onClick={() => stepBy(1)} aria-label="下一件">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>
    </div>
  );
}

export { CARD_W, CARD_H };
