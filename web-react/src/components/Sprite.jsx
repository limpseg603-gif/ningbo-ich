import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MeshAvatar } from 'mesh-avatar-react';
import { answer as askKnowledge } from '../data/knowledge.js';
import { useQingLife } from '../lib/qing-life.js';

const AVATAR_SRC = '/media/sprite/qingxiaoxiao.mavatar';
const RATIO = 0.785; // 立绘宽高比
const PANEL_W = 336;
const PANEL_GAP = 30;

const EASE = [0.16, 1, 0.3, 1];

const GREETING = '我是小青。想先看哪一件，或者想走哪条线？';
const CHIPS = ['万工轿是什么', '慈溪有什么', '推荐一条路线'];

const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

/** 各形态尺寸：问答态明显放大，边角态收小 */
function computeSize(mode, compact = false) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  if (mode === 'dock') {
    // 手机上再收一档，避免压住正文与按钮
    const h = compact
      ? clamp(vh * 0.115, 78, 96)
      : (vw < 600 ? clamp(vh * 0.12, 80, 100) : clamp(vh * 0.16, 96, 132));
    return { w: Math.round(h * RATIO), h };
  }
  if (mode === 'follow') {
    const h = compact ? clamp(vh * 0.17, 126, 152) : clamp(vh * 0.27, 178, 246);
    return { w: Math.round(h * RATIO), h };
  }
  const wide = vw >= 1000;
  const h = wide ? clamp(vh * 0.62, 330, 560) : clamp(vh * 0.46, 240, 460);
  return { w: Math.round(h * RATIO), h, wide };
}

export default function Sprite({ defaultMode = 'follow', defaultSide = 'right', compact = false }) {
  const params = new URLSearchParams(window.location.search);
  // 小屏默认收成停靠态：首屏内容优先，不让人物压住标题与按钮
  const autoMode = window.innerWidth < 720 && defaultMode === 'follow' ? 'dock' : defaultMode;
  const initialMode = ['follow', 'dock', 'open'].includes(params.get('sp')) ? params.get('sp') : autoMode;
  const initialQ = params.get('q') || '';

  const [mode, setMode] = useState(initialMode);
  const [side, setSide] = useState(defaultSide);
  const [pos, setPos] = useState(null);
  const [talking, setTalking] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [popping, setPopping] = useState(false);
  const [popFrom, setPopFrom] = useState(0.45);
  const lastMode = useRef(initialMode);
  const [hint, setHint] = useState(false);
  const [input, setInput] = useState('');
  const [vp, setVp] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }));
  const [msgs, setMsgs] = useState(() => {
    if (initialQ && initialMode === 'open') {
      const res = askKnowledge(initialQ);
      return [
        { role: 'sprite', text: GREETING, items: [] },
        { role: 'user', text: initialQ },
        { role: 'sprite', text: res.text, items: res.items }
      ];
    }
    return [{ role: 'sprite', text: initialMode === 'dock' ? '我在。点我聊聊。' : GREETING, items: [] }];
  });

  const drag = useRef(null);
  const moved = useRef(false);
  const talkTimer = useRef(null);
  const logRef = useRef(null);
  const avatarRef = useRef(null);
  const rootRef = useRef(null);
  // 供"活气"循环取人物的屏幕位置，避免每帧读 DOM 引发布局抖动
  const anchorRef = useRef(null);
  const [avatarReady, setAvatarReady] = useState(false);
  const [landed, setLanded] = useState(false);
  // 页面进后台时停掉 WebGL 渲染循环，回来再继续（不可见，无观感影响）
  const [tabHidden, setTabHidden] = useState(() => document.hidden);
  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const size = useMemo(() => computeSize(mode, compact), [mode, vp, compact]);

  const place = useCallback((nextMode, nextSide, prevY) => {
    const s = computeSize(nextMode, compact);
    const { innerWidth: vw, innerHeight: vh } = window;

    if (nextMode === 'open') {
      if (vw >= 1000) {
        const y = Math.round(Math.max(28, (vh - s.h) / 2));
        const centeredX = (vw - s.w) / 2;
        // 面板放左侧后仍有余量 → 人物真正居中
        if (centeredX - PANEL_GAP - 24 >= PANEL_W) {
          return { x: Math.round(centeredX), y, wide: true, panelOnLeft: true };
        }
        // 否则人物在面板之外的空间里居中
        const avail = vw - PANEL_W - PANEL_GAP - 48;
        const x = Math.round(24 + PANEL_W + PANEL_GAP + Math.max(0, (avail - s.w) / 2));
        return { x, y, wide: true, panelOnLeft: true };
      }
      return { x: Math.round((vw - s.w) / 2), y: Math.round(Math.max(18, vh * 0.06)), wide: false };
    }

    const edge = nextMode === 'dock' ? 14 : 22;
    const x = nextSide === 'right' ? vw - s.w - edge : edge;
    // 小屏首页底部有统计条，停靠态要抬高一档，避免压住数字
    const dockGuard = vw < 600 ? clamp(vh * 0.185, 108, 168) : 92;
    const guard = nextMode === 'dock' ? dockGuard : 96;
    const y = prevY === undefined ? vh - s.h - guard : clamp(prevY, 72, vh - s.h - guard);
    return { x: Math.round(x), y: Math.round(y) };
  }, [compact]);

  useEffect(() => {
    setPos(place(initialMode, side));
    const onResize = () => {
      setVp({ w: window.innerWidth, h: window.innerHeight });
      setPos((p) => place(mode, side, p ? p.y : undefined));
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place, side, mode]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setMode((m) => {
        if (m === 'open') return m; // 问答中不因滚动打断
        return y > 80 ? 'dock' : 'follow';
      });
      setHint(false);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setPos((p) => place(mode, side, p ? p.y : undefined));
  }, [mode, side, place]);

  // 形态切换时播放"跳出"动画：起点取上一形态的等比尺寸，避免突然变小
  useEffect(() => {
    const fromH = computeSize(lastMode.current, compact).h;
    const toH = computeSize(mode, compact).h;
    setPopFrom(clamp(fromH / toH, 0.22, 1));
    lastMode.current = mode;
    setPopping(true);
    const t = setTimeout(() => setPopping(false), 760);
    return () => clearTimeout(t);
  }, [mode, compact]);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [msgs, mode]);

  useEffect(() => () => clearTimeout(talkTimer.current), []);

  const speak = (text, items = []) => {
    setTalking(true);
    clearTimeout(talkTimer.current);
    talkTimer.current = setTimeout(() => setTalking(false), Math.min(5200, 900 + text.length * 80));
    setMsgs((m) => [...m, { role: 'sprite', text, items }]);
  };

  const submit = (raw) => {
    const q = String(raw || '').trim();
    if (!q) return;
    const res = askKnowledge(q);
    setMsgs((m) => [...m, { role: 'user', text: q }]);
    setInput('');
    // 检索站内知识时歪一下头，别像在查表
    think();
    setTalking(true);
    clearTimeout(talkTimer.current);
    talkTimer.current = setTimeout(() => {
      setTalking(false);
      speak(res.text, res.items);
    }, 260);
  };

  const onPointerDown = (e) => {
    // 对话中戳一下：给个情绪回应，不改变形态
    if (mode === 'open') { poke(); return; }
    if (mode === 'follow') { setMode('open'); return; }
    e.currentTarget.setPointerCapture?.(e.pointerId);
    drag.current = { sx: e.clientX, sy: e.clientY, ox: pos.x, oy: pos.y };
    moved.current = false;
    setDragging(true);
  };

  const onPointerMove = (e) => {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.sx;
    const dy = e.clientY - drag.current.sy;
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) moved.current = true;
    setPos({
      x: clamp(drag.current.ox + dx, 6, window.innerWidth - size.w - 6),
      y: clamp(drag.current.oy + dy, 72, window.innerHeight - size.h - 20)
    });
    // 被拎着走的时候身子会往后甩一点，像有重量
    if (rootRef.current) {
      rootRef.current.style.setProperty('--life-tilt', `${clamp(dx * 0.07, -6, 6).toFixed(2)}deg`);
    }
  };

  const endDrag = () => {
    if (!drag.current) return;
    drag.current = null;
    setDragging(false);
    if (rootRef.current) rootRef.current.style.setProperty('--life-tilt', '0deg');
    if (!moved.current) {
      setMode((m) => (m === 'dock' ? 'open' : m === 'open' ? 'dock' : m));
      return;
    }
    // 落地时轻轻压一下再弹回来
    setLanded(true);
    setTimeout(() => setLanded(false), 560);
    const nextSide = pos.x + size.w / 2 < window.innerWidth / 2 ? 'left' : 'right';
    setSide(nextSide);
    setPos(place(mode, nextSide, pos.y));
  };

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && mode === 'open') setMode('dock'); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [mode]);

  // 说话时驱动虚拟形象的口型
  useEffect(() => {
    const el = avatarRef.current;
    if (!el || !avatarReady) return;
    try {
      el.avatar?.setSpeaking(talking);
    } catch {
      /* 形象尚未就绪时忽略 */
    }
  }, [talking, avatarReady]);

  anchorRef.current = pos ? { x: pos.x, y: pos.y, w: size.w, h: size.h } : null;

  const { poke, greet, think } = useQingLife({
    avatarRef,
    ready: avatarReady,
    paused: tabHidden,
    mode,
    anchorRef,
    talking
  });

  // 展开对话时先打个招呼
  useEffect(() => {
    if (mode === 'open' && avatarReady) greet();
  }, [mode, avatarReady, greet]);

  if (!pos) return null;
  const isOpen = mode === 'open';

  const panelStyle = isOpen
    ? pos.wide
      ? pos.panelOnLeft
        ? {
            position: 'fixed',
            left: pos.x - PANEL_W - PANEL_GAP,
            top: Math.min(pos.y + 18, vp.h - 320),
            width: PANEL_W,
            maxHeight: Math.min(size.h - 24, vp.h - pos.y - 40)
          }
        : {
            position: 'fixed',
            left: pos.x + size.w + PANEL_GAP,
            top: Math.min(pos.y + 18, vp.h - 320),
            width: PANEL_W,
            maxHeight: Math.min(size.h - 24, vp.h - pos.y - 40)
          }
      : (() => {
          const w = Math.min(vp.w - 24, 620);
          return {
            position: 'fixed',
            left: Math.round((vp.w - w) / 2),
            width: w,
            bottom: 12,
            maxHeight: Math.max(180, vp.h - (pos.y + size.h) - 16)
          };
        })()
    : undefined;

  return (
    <>
      <div
        className={`sp-anchor${dragging ? ' dragging' : ''}`}
        style={{ transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`, width: size.w, height: size.h }}
      >
        <div
          ref={rootRef}
          className={`sp-root ${mode} side-${side}${dragging ? ' dragging' : ''}${talking ? ' talking' : ''}${popping ? ' popping' : ''}${landed ? ' landed' : ''}`}
          style={{ '--pop-from': popFrom }}
        >
          <div className="sp-life">
            <button
              className="sp-body"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onMouseEnter={() => mode === 'dock' && setHint(true)}
              onMouseLeave={() => setHint(false)}
              aria-label={isOpen ? '收起小青' : mode === 'dock' ? '打开小青' : '小青'}
              aria-expanded={isOpen}
            >
              <span className="sp-aura" aria-hidden="true" />
              <span className="sp-frame">
                <MeshAvatar
                  ref={avatarRef}
                  className="sp-avatar"
                  src={AVATAR_SRC}
                  label="小青"
                  fit="contain"
                  paused={tabHidden}
                  onLoad={() => setAvatarReady(true)}
                  onError={() => setAvatarReady(false)}
                />
              </span>
              {mode === 'dock' && hint && <span className="sp-tip">聊聊</span>}
            </button>

            {mode === 'follow' && !compact && (
              <button className="sp-bubble" onClick={() => setMode('open')}>
                {GREETING}
              </button>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.button
              className="sp-veil"
              aria-label="收起对话"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, delay: 0.08 }}
              onClick={() => setMode('dock')}
            />
            <motion.div
              className="sp-panel"
              style={panelStyle}
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.97 }}
              transition={{ duration: 0.4, ease: EASE, delay: 0.26 }}
              role="dialog"
              aria-label="小青对话"
            >
              <div className="sp-panel-head">
                <span className="sp-panel-name">小青</span>
                <span className="sp-panel-sub">非遗讲解 · 站内知识库</span>
                <button className="sp-panel-close" onClick={() => setMode('dock')} aria-label="收起对话">✕</button>
              </div>

              <div className="sp-log" ref={logRef}>
                {msgs.map((m, i) => (
                  <div key={i} className={`sp-msg ${m.role}`}>
                    <p>{m.text}</p>
                    {m.items && m.items.length > 0 && (
                      <div className="sp-links">
                        {m.items.slice(0, 2).map((it) => (
                          <a key={it.id} href={it.href}>{it.kind} · {it.title}</a>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="sp-chips">
                {CHIPS.map((c) => (
                  <button key={c} onClick={() => submit(c)}>{c}</button>
                ))}
              </div>

              <form className="sp-input" onSubmit={(e) => { e.preventDefault(); submit(input); }}>
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="问一件器物、一个区县或一条线"
                  aria-label="向小青提问"
                />
                <button type="submit" disabled={!input.trim()}>问</button>
              </form>

              <p className="sp-note">回答仅取自站内知识库，未收录的会说不知道。</p>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
