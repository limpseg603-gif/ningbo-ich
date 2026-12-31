import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { crafts, craftSteps, treasures as fallbackTreasures } from '../data/site.js';
import { motifs } from '../data/ip.js';
import { vesselSvg } from '../data/vessels.js';
import { photosFor } from '../data/photos.js';
import { RELATED_VIDEOS } from '../data/content.js';
import { fetchTreasures } from '../lib/cloud.js';
import Sprite from '../components/Sprite.jsx';
import AudioBar from '../components/AudioBar.jsx';
import CraftExplode from '../components/CraftExplode.jsx';
import CraftProcess from '../components/CraftProcess.jsx';

const EASE = [0.16, 1, 0.3, 1];

function useItemIndex(total) {
  const initial = useMemo(() => {
    const raw = Number(new URLSearchParams(window.location.search).get('i'));
    return Number.isFinite(raw) && raw > 0 ? Math.min(raw, total) : 1;
  }, [total]);
  const [idx, setIdx] = useState(initial);

  const go = useCallback((next, list) => {
    const n = Math.min(Math.max(next, 1), Math.max(list.length, 1));
    setIdx(n);
    const url = new URL(window.location.href);
    url.searchParams.set('i', String(n));
    window.history.replaceState({}, '', url);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return [idx, go];
}

function Lightbox({ open, onClose, grad, svg, name, photos = [], initial = 0 }) {
  const [scale, setScale] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [idx, setIdx] = useState(initial);
  const drag = useRef(null);
  const total = photos.length;
  const hasPhotos = total > 0;

  const switchTo = useCallback((n) => {
    if (!total) return;
    setIdx(Math.min(Math.max(n, 0), total - 1));
    setScale(1);
    setPos({ x: 0, y: 0 });
  }, [total]);

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === '+' || e.key === '=') setScale((s) => Math.min(4, s + 0.25));
      if (e.key === '-') setScale((s) => Math.max(1, s - 0.25));
      if (total > 1 && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        e.preventDefault();
        setIdx((v) => Math.min(Math.max(v + (e.key === 'ArrowRight' ? 1 : -1), 0), total - 1));
        setScale(1);
        setPos({ x: 0, y: 0 });
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose, total]);

  useEffect(() => {
    if (open) {
      setIdx(initial);
      setScale(1);
      setPos({ x: 0, y: 0 });
    }
  }, [open, initial, name]);

  if (!open) return null;

  const clamp = (v) => Math.min(4, Math.max(1, v));
  const photo = hasPhotos ? photos[Math.min(idx, total - 1)] : null;

  return (
    <div
      className={`lb${hasPhotos ? ' has-photo' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={`${name} ${hasPhotos ? '实拍图' : '图片'}放大`}
      onClick={onClose}
    >
      <div className="lb-bar" onClick={(e) => e.stopPropagation()}>
        <span className="lb-name">
          {name}
          {photo?.caption && <em className="lb-cap">{photo.caption}</em>}
        </span>
        <div className="lb-tools">
          {total > 1 && (
            <>
              <button onClick={() => switchTo(idx - 1)} disabled={idx <= 0} aria-label="上一张">‹</button>
              <span className="lb-count">{idx + 1} / {total}</span>
              <button onClick={() => switchTo(idx + 1)} disabled={idx >= total - 1} aria-label="下一张">›</button>
            </>
          )}
          <button onClick={() => setScale((s) => clamp(s - 0.25))} aria-label="缩小">−</button>
          <span className="lb-scale">{Math.round(scale * 100)}%</span>
          <button onClick={() => setScale((s) => clamp(s + 0.25))} aria-label="放大">＋</button>
          <button onClick={() => { setScale(1); setPos({ x: 0, y: 0 }); }}>复位</button>
          <button onClick={onClose} aria-label="关闭">关闭</button>
        </div>
      </div>
      <div
        className="lb-stage"
        onClick={(e) => e.stopPropagation()}
        onWheel={(e) => {
          e.preventDefault();
          setScale((s) => clamp(s + (e.deltaY < 0 ? 0.15 : -0.15)));
        }}
        onPointerDown={(e) => {
          if (scale === 1) return;
          drag.current = { x: e.clientX - pos.x, y: e.clientY - pos.y };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          setPos({ x: e.clientX - drag.current.x, y: e.clientY - drag.current.y });
        }}
        onPointerUp={() => { drag.current = null; }}
        onDoubleClick={() => { setScale(scale > 1 ? 1 : 2); setPos({ x: 0, y: 0 }); }}
      >
        <div
          className={`lb-art${hasPhotos ? ' photo' : ''}`}
          style={{
            background: hasPhotos ? undefined : grad,
            transform: `translate(${pos.x}px, ${pos.y}px) scale(${scale})`,
            cursor: scale > 1 ? 'grab' : 'zoom-in'
          }}
        >
          {hasPhotos ? (
            <img
              className="lb-photo"
              src={photo.src}
              alt={photo.alt || `${name} 实拍`}
              draggable={false}
            />
          ) : (
            <div className="lb-motif" dangerouslySetInnerHTML={{ __html: svg }} />
          )}
        </div>
      </div>
      {total > 1 && (
        <div className="lb-thumbs" onClick={(e) => e.stopPropagation()}>
          {photos.map((p, i) => (
            <button
              key={p.src}
              type="button"
              className={i === idx ? 'on' : ''}
              onClick={() => switchTo(i)}
              aria-label={p.caption || `第 ${i + 1} 张`}
              aria-current={i === idx}
            >
              <img src={p.src} alt="" />
            </button>
          ))}
        </div>
      )}
      <div className="lb-hint">
        {total > 1
          ? '滚轮缩放 · 拖拽平移 · 双击放大 · ← → 切换 · Esc 关闭'
          : '滚轮缩放 · 拖拽平移 · 双击放大 · Esc 关闭'}
      </div>
    </div>
  );
}

export default function Detail() {
  const [items, setItems] = useState(fallbackTreasures);
  const [source, setSource] = useState('local');
  const [idx, go] = useItemIndex(items.length);
  const [zoom, setZoom] = useState(() => new URLSearchParams(window.location.search).get('zoom') === '1');
  const [zoomIdx, setZoomIdx] = useState(0);
  const openZoom = useCallback((i = 0) => {
    setZoomIdx(i);
    setZoom(true);
  }, []);
  // ?explode=1 可直接用链接打开工艺拆解演示（便于分享给评委或现场演示）
  const [explode, setExplode] = useState(() => new URLSearchParams(window.location.search).get('explode') === '1');
  // ?process=1 直接打开所属技艺的工艺流程演示
  const [processOpen, setProcessOpen] = useState(() => new URLSearchParams(window.location.search).get('process') === '1');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    let alive = true;
    fetchTreasures()
      .then((rows) => {
        if (alive && rows.length) {
          setItems(rows);
          setSource('cloud');
        }
      })
      .catch(() => { /* 云端不可用时保留本地数据 */ });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (window.location.hash) {
      const el = document.querySelector(window.location.hash);
      if (el) requestAnimationFrame(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    }
  }, []);

  const t = items[Math.min(idx, items.length) - 1] || items[0];
  // 支持矢量工艺解构演示的器物：万工轿（任务 8）
  // 名称正则 + 序号兜底（默认数据里 i=3 为万工轿），避免云端改文案后入口消失
  const hasCraftExplode = /万工轿|万工/.test(t?.name || '') || idx === 3;
  const photoSet = photosFor(t?.name);
  const photos = photoSet ? photoSet.images : [];
  const hasPhotos = photos.length > 0;
  const craft = crafts.find((c) => c.key === t.craft) || { name: '非遗技艺', sub: '' };
  const steps = craftSteps[t.craft] || null;
  const siblings = items.filter((x) => x.craft === t.craft && x.name !== t.name);
  const others = items.filter((x) => x.name !== t.name && !siblings.some((s) => s.name === x.name));
  const related = [...siblings, ...others].slice(0, 3);

  // 从哪来回哪去：带上来源页的筛选参数，避免返回后视图丢失
  const back = useMemo(() => {
    const fallback = { href: 'treasure.html', label: '珍品鉴赏' };
    const ref = document.referrer;
    if (!ref) return fallback;
    try {
      const u = new URL(ref);
      if (u.origin !== window.location.origin) return fallback;
      const file = u.pathname.split('/').pop() || '';
      if (file.startsWith('home-v2') || file === '' || file === 'index.html') return { href: './', label: '首页' };
      if (file.startsWith('treasure')) return { href: `treasure.html${u.search}`, label: '珍品鉴赏' };
      if (file.startsWith('map')) return { href: 'map.html', label: '非遗地图' };
      if (file.startsWith('route')) return { href: 'route.html', label: '路线推荐' };
      return fallback;
    } catch {
      return fallback;
    }
  }, []);

  return (
    <div className="dt" data-source={source}>
      <header className={`dt-top${scrolled ? ' on' : ''}`}>
        <a className="dt-back" href={back.href} aria-label={`返回${back.label}`}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
          {back.label}
        </a>
        <div className="dt-brand">
          <span className="dt-seal">甬</span>
          <span>宁波国家级非遗</span>
        </div>
        <div className="dt-count">
          <span>{String(idx).padStart(2, '0')}</span> / {String(items.length).padStart(2, '0')}
        </div>
      </header>

      <section className="dt-hero">
        <motion.div
          key={t.name}
          className={`dt-art${hasPhotos ? ' has-photo' : ''}`}
          style={{ background: t.grad }}
          initial={{ scale: 1.08, opacity: 0.6 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.2, ease: EASE }}
        >
          <div className="dt-art-scrim" aria-hidden="true" />
          <div className="dt-art-glow" aria-hidden="true" />
          {hasPhotos ? (
            <img
              className="dt-art-photo"
              src={photos[0].src}
              alt={`${t.name} 实拍`}
              fetchPriority="high"
              decoding="async"
            />
          ) : (
            <div className="dt-motif" dangerouslySetInnerHTML={{ __html: vesselSvg(t.name) || motifs[t.motif] || motifs.seal }} />
          )}
        </motion.div>
        <div className="dt-hero-fade" aria-hidden="true" />

        <div className="dt-hero-copy">
          <motion.div
            className="dt-kicker"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.1 }}
          >
            <span className="dt-craft">{craft.name}</span>
            <span className="dt-dot" />
            <span>{t.tag}</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24, clipPath: 'inset(0 0 100% 0)' }}
            animate={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.16 }}
          >
            {t.name}
          </motion.h1>

          <motion.div
            className="dt-meta"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.42 }}
          >
            <span>{t.era}</span>
            <span>{t.place}</span>
            <span className="gold">{t.note}</span>
          </motion.div>
        </div>

        <div className="dt-hero-actions">
          <button className="dt-zoom" onClick={() => openZoom(0)} aria-label={hasPhotos ? '放大查看实拍细节' : '放大查看细节'}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.6-3.6M11 8v6M8 11h6" />
            </svg>
            {hasPhotos ? '查看实拍大图' : '放大查看细节'}
          </button>
          {hasCraftExplode ? (
            <button className="dt-zoom craft" onClick={() => setExplode(true)} aria-label="万工轿工艺拆解演示">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3" /><circle cx="12" cy="12" r="3" />
              </svg>
              工艺拆解
            </button>
          ) : (
            <button className="dt-zoom craft" onClick={() => setProcessOpen(true)} aria-label={`${craft.name}工艺流程演示`}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="5" cy="6" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="19" cy="18" r="2" />
                <path d="M7 7l3.4 3.4M13.6 13.6L17 17" />
              </svg>
              工艺流程
            </button>
          )}
        </div>

        <div className="dt-nav">
          <button onClick={() => go(idx - 1, items)} disabled={idx <= 1} aria-label="上一件">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
          <button onClick={() => go(idx + 1, items)} disabled={idx >= items.length} aria-label="下一件">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>
      </section>

      <main className="dt-main" id="body">
        <div className="dt-grid">
          <aside className="dt-side">
            <div className="dt-side-label">图录编号</div>
            <div className="dt-side-no">{String(idx).padStart(2, '0')}</div>
            <div className="dt-side-label">所属技艺</div>
            <div className="dt-side-craft">{craft.name}</div>
            <p className="dt-side-sub">{craft.sub}</p>
            <button className="dt-side-zoom" onClick={() => openZoom(0)}>{hasPhotos ? '查看实拍大图' : '放大查看细节'}</button>
            {hasCraftExplode ? (
              <button className="dt-side-explode" onClick={() => setExplode(true)}>
                <span className="dt-side-craft-ico" aria-hidden="true">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3" /><circle cx="12" cy="12" r="3" />
                  </svg>
                </span>
                <span className="dt-side-craft-copy">
                  <b>工艺拆解演示</b>
                  <small>六层结构 · 交互解构</small>
                </span>
                <span aria-hidden="true">›</span>
              </button>
            ) : (
              <button className="dt-side-explode" onClick={() => setProcessOpen(true)}>
                <span className="dt-side-craft-ico" aria-hidden="true">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="5" cy="6" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="19" cy="18" r="2" /><path d="M7 7l3.4 3.4M13.6 13.6L17 17" />
                  </svg>
                </span>
                <span className="dt-side-craft-copy">
                  <b>工艺流程演示</b>
                  <small>五道工序 · 逐层演示</small>
                </span>
                <span aria-hidden="true">›</span>
              </button>
            )}
          </aside>

          <div className="dt-body">
            <p className="dt-lead">{t.desc}</p>

            <div className="dt-facts">
              <div className="dt-fact"><span>年代</span><b>{t.era}</b></div>
              <div className="dt-fact"><span>地域</span><b>{t.place}</b></div>
              <div className="dt-fact"><span>核心标签</span><b>{t.tag}</b></div>
              <div className="dt-fact"><span>图录说明</span><b>{t.note}</b></div>
            </div>

            {hasPhotos && (
              <section className="dt-gallery" aria-label="实物实拍">
                <div className="dt-sec-head"><span>实物实拍</span><i /></div>
                <div className={`dt-gallery-grid${photos.length === 1 ? ' single' : ''}`}>
                  {photos.map((p, i) => (
                    <figure key={p.src} className="dt-shot">
                      <button
                        type="button"
                        className="dt-shot-btn"
                        onClick={() => openZoom(i)}
                        aria-label={`放大查看实拍：${p.caption || t.name}`}
                      >
                        <img src={p.src} alt={p.alt || `${t.name} 实拍`} loading="lazy" decoding="async" />
                        <span className="dt-shot-zoom" aria-hidden="true">点击放大</span>
                      </button>
                      <figcaption>
                        <span>{String(i + 1).padStart(2, '0')}</span>
                        {p.caption}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </section>
            )}

            <div className="dt-note">
              <span className="dt-note-mark">说明</span>
              {hasPhotos ? (
                <p>
                  主图与「实物实拍」均为展厅实拍，可点击放大细看；矢量线描仅保留用于工艺结构拆解，替换不改变本页结构。
                </p>
              ) : (
                <p>当前器形图为线描示意，用于结构与纹样辨识；高清实拍与三维模型由艺术组完成采集与授权后替换，替换不改变本页结构。</p>
              )}
            </div>

            {steps && (
              <section className="dt-steps" aria-label="工艺工序概览">
                <div className="dt-sec-head"><span>工艺工序</span><i /></div>
                <ol className="dt-step-list">
                  {steps.map((s, i) => (
                    <motion.li
                      key={s.name}
                      className="dt-step"
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.4 }}
                      transition={{ duration: 0.5, ease: EASE, delay: i * 0.06 }}
                    >
                      <span className="dt-step-no">{String(i + 1).padStart(2, '0')}</span>
                      <b>{s.name}</b>
                      <p>{s.desc}</p>
                    </motion.li>
                  ))}
                </ol>
                <p className="dt-step-tip">工序为技艺通例概述，具体步骤与叫法因器物形制、传承人做法而略有差异。</p>
              </section>
            )}

            <section className="dt-audio-sec" aria-label="声音档案">
              <div className="dt-sec-head"><span>声音档案</span><i /></div>
              <AudioBar src={t.audio} title={t.name} />
            </section>

            <section className="dt-video" aria-label="相关视频">
              <div className="dt-sec-head"><span>相关视频</span><i /></div>
              <div className="dt-video-empty">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                  <rect x="3" y="6" width="18" height="12" rx="2" /><path d="M10 10l5 2-5 2z" />
                </svg>
                <p>{RELATED_VIDEOS.tip}</p>
              </div>
            </section>
          </div>
        </div>

        <section className="dt-related">
          <div className="dt-sec-head"><span>同类珍品</span><i /></div>
          <div className="dt-rel-grid">
            {related.map((r) => {
              const ri = items.findIndex((x) => x.name === r.name) + 1;
              const rp = photosFor(r.name);
              return (
                <a key={r.name} className="dt-rel-card" href={`detail.html?i=${ri}`}>
                  <div className={`dt-rel-visual${rp ? ' has-photo' : ''}`} style={{ background: r.grad }}>
                    {rp ? (
                      <img className="dt-rel-photo" src={rp.cover} alt="" loading="lazy" decoding="async" />
                    ) : (
                      <div className="dt-rel-motif" dangerouslySetInnerHTML={{ __html: vesselSvg(r.name) || motifs[r.motif] || motifs.seal }} />
                    )}
                  </div>
                  <div className="dt-rel-body">
                    <b>{r.name}</b>
                    <small>{r.era} · {r.place}</small>
                  </div>
                </a>
              );
            })}
          </div>
        </section>

        <div className="dt-foot">
          <a href="treasure.html">返回珍品图录</a>
          <a href="./">回到首页</a>
        </div>
      </main>

      <AnimatePresence>
        {zoom && (
          <Lightbox
            open={zoom}
            onClose={() => setZoom(false)}
            grad={t.grad}
            svg={vesselSvg(t.name) || motifs[t.motif] || motifs.seal}
            name={t.name}
            photos={photos}
            initial={zoomIdx}
          />
        )}
      </AnimatePresence>

      <CraftExplode open={explode} onClose={() => setExplode(false)} />
      <CraftProcess open={processOpen} onClose={() => setProcessOpen(false)} craftKey={t.craft} />

      <Sprite defaultMode="dock" />
    </div>
  );
}
