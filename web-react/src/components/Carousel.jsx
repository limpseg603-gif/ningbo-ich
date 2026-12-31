import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { gsap, useGSAP } from '../lib/gsap.js';
import { items, motifs } from '../data/ip.js';

const EASE = [0.16, 1, 0.3, 1];
const SPEED = 0.9;

export default function Carousel() {
  const trackRef = useRef(null);
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [manual, setManual] = useState(false);
  const reduce = useReducedMotion();
  const idxRef = useRef(0);
  const drag = useRef({ down: false, x: 0, left: 0, moved: false });
  const resumeTimer = useRef(0);

  const paused = hovered || manual || reduce;

  const sectionRef = useRef(null);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.from('.ip-card', {
        opacity: 0,
        y: 26,
        stagger: 0.06,
        duration: 0.72,
        ease: 'power3.out',
        scrollTrigger: { trigger: trackRef.current, start: 'top 85%', once: true }
      });
    },
    { scope: sectionRef }
  );

  const step = useCallback(() => {
    const el = trackRef.current;
    if (!el) return 0;
    const a = el.children[0];
    const b = el.children[1];
    return b ? b.offsetLeft - a.offsetLeft : (a ? a.offsetWidth + 24 : 0);
  }, []);

  useEffect(() => {
    if (paused) return;
    const el = trackRef.current;
    if (!el) return;
    let raf;
    let last = 0;
    let dir = 1;
    let pos = el.scrollLeft;
    const loop = (ts) => {
      const dt = last ? Math.min(ts - last, 40) : 16.67;
      last = ts;
      const max = el.scrollWidth - el.clientWidth;
      if (max > 8) {
        pos += dir * SPEED * (dt / 16.67);
        if (pos >= max) {
          pos = max;
          dir = -1;
        } else if (pos <= 0) {
          pos = 0;
          dir = 1;
        }
        el.scrollLeft = pos;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [paused]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    let raf;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (drag.current.down) return;
        const s = step();
        if (!s) return;
        const i = Math.round(el.scrollLeft / s);
        if (i !== idxRef.current && i >= 0 && i < items.length) {
          idxRef.current = i;
          setIndex(i);
        }
      });
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      el.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [step]);

  useEffect(() => {
    const move = (e) => {
      if (!drag.current.down) return;
      const el = trackRef.current;
      if (!el) return;
      const dx = e.clientX - drag.current.x;
      if (Math.abs(dx) > 6) drag.current.moved = true;
      el.scrollLeft = drag.current.left - dx;
    };
    const up = () => {
      if (!drag.current.down) return;
      const el = trackRef.current;
      drag.current.down = false;
      if (!el) return;
      el.classList.remove('dragging');
      if (drag.current.moved) {
        const s = step();
        if (s) {
          const i = Math.max(0, Math.min(items.length - 1, Math.round(el.scrollLeft / s)));
          idxRef.current = i;
          setIndex(i);
          el.scrollTo({ left: i * s, behavior: reduce ? 'auto' : 'smooth' });
        }
      }
      setManual(false);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
  }, [reduce, step]);

  const onPointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const el = trackRef.current;
    if (!el) return;
    drag.current = { down: true, x: e.clientX, left: el.scrollLeft, moved: false };
    el.classList.add('dragging');
    setManual(true);
  };

  const jumpTo = useCallback(
    (i) => {
      const el = trackRef.current;
      if (!el) return;
      const s = step();
      if (!s) return;
      const next = (i + items.length) % items.length;
      idxRef.current = next;
      setIndex(next);
      setManual(true);
      el.scrollTo({ left: next * s, behavior: reduce ? 'auto' : 'smooth' });
      clearTimeout(resumeTimer.current);
      resumeTimer.current = setTimeout(() => setManual(false), 900);
    },
    [reduce, step]
  );

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      jumpTo(index + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      jumpTo(index - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      jumpTo(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      jumpTo(items.length - 1);
    }
  };

  return (
    <section className="carousel-sec" id="carousel" aria-label="必看非遗专题轮播" ref={sectionRef}>
      <div className="wrap">
        <motion.div
          className="car-top"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.68, ease: EASE }}
        >
          <div className="sec-head">
            <div className="eyebrow">必 看 非 遗 专 题</div>
            <h2>十大核心非遗 IP<span className="en">Ten Cultural Icons</span></h2>
            <p>连续滚动播放 · 悬停暂停 · 支持拖拽 / 方向键 / 圆点跳转</p>
          </div>
          <div className="car-ctrl">
            <motion.button
              className="car-btn"
              onClick={() => jumpTo(index - 1)}
              aria-label="上一张"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.92 }}
              transition={{ duration: 0.2, ease: EASE }}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <path d="M15 5l-7 7 7 7" />
              </svg>
            </motion.button>
            <motion.button
              className="car-btn"
              onClick={() => jumpTo(index + 1)}
              aria-label="下一张"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.92 }}
              transition={{ duration: 0.2, ease: EASE }}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <path d="M9 5l7 7-7 7" />
              </svg>
            </motion.button>
          </div>
        </motion.div>

        <div
          className="swiper"
          id="swiper"
          ref={trackRef}
          role="list"
          tabIndex={0}
          aria-label="必看非遗专题，使用左右方向键浏览"
          onPointerDown={onPointerDown}
          onKeyDown={onKeyDown}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          {items.map((it, i) => (
            <motion.a
              key={it.name}
              className="ip-card"
              href="#carousel"
              role="listitem"
              aria-label={`${it.name}，${it.tag}`}
              whileHover={{ y: -8 }}
            >
              <div className="ip-visual" style={{ background: it.grad }}>
                <div className="veil" />
                <span className="ip-cat">{it.cat}</span>
                <span className="ip-order">{String(i + 1).padStart(2, '0')}</span>
                {it.photo ? (
                  <img src={it.photo} alt={it.name} loading="lazy" />
                ) : (
                  <div className="ip-window" dangerouslySetInnerHTML={{ __html: motifs[it.motif] || motifs.seal }} />
                )}
                <div className="ip-name song">{it.name}</div>
              </div>
              <div className="info">
                <div className="tag"><i />{it.tag}</div>
                <div className="num">{String(i + 1).padStart(2, '0')} / 10</div>
              </div>
            </motion.a>
          ))}
        </div>

        <div className="dots" role="tablist" aria-label="专题圆点导航">
          {items.map((it, i) => (
            <button
              key={it.name}
              className={`dot${i === index ? ' on' : ''}`}
              role="tab"
              aria-selected={i === index}
              aria-label={`跳到第 ${i + 1} 个专题`}
              onClick={() => jumpTo(i)}
            />
          ))}
        </div>

        <p className="car-note">悬停暂停 · 拖拽切换 · 方向键 / Home / End 可键盘浏览</p>
      </div>
    </section>
  );
}
