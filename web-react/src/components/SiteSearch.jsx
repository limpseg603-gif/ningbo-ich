import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { treasures, districts, routes, crafts } from '../data/site.js';
import { NEWS, WORKS } from '../data/content.js';
import '../styles/search.css';

/**
 * 全站检索
 * ------------------------------------------------------------
 * 索引来源全部是站内既有数据（珍品 / 技艺 / 区县 / 游线 / 资讯 / 创作），
 * 不引入站外内容，也不做生成式补全——检索结果永远可回溯到具体页面。
 *
 * 用法：
 *   <SearchTrigger onOpen={() => setOpen(true)} />   触发按钮
 *   <SiteSearch open={open} onClose={...} />         检索面板
 */

const KIND_ORDER = { 珍品: 0, 技艺: 1, 区县: 2, 游线: 3, 资讯: 4, 创作: 5 };

const HOT = ['越窑青瓷', '万工轿', '天一阁', '十里红妆', '青瓷溯源线', '骨木镶嵌'];

const QUICK = [
  { title: '珍品鉴赏', sub: '九件重器图录', href: 'treasure.html' },
  { title: '非遗地图', sub: '十邑点位分布', href: 'map.html' },
  { title: '路线推荐', sub: '四条主题游线', href: 'route.html' },
  { title: '资讯与创作', sub: '馆事 · 新作', href: 'index.html#news' }
];

function buildIndex() {
  const craftName = (k) => (crafts.find((c) => c.key === k) || {}).name || '';
  const list = [];

  treasures.forEach((t, i) => {
    list.push({
      id: `t${i}`,
      kind: '珍品',
      title: t.name,
      sub: `${craftName(t.craft)} · ${t.era} · ${t.place}`,
      text: `${t.name} ${craftName(t.craft)} ${t.era} ${t.place} ${t.tag} ${t.note} ${t.desc}`,
      href: `detail.html?i=${i + 1}`
    });
  });

  crafts.forEach((c) => {
    list.push({
      id: `c${c.key}`,
      kind: '技艺',
      title: c.name,
      sub: c.sub.replace(/·/g, ' · '),
      text: `${c.name} ${c.sub} 传统技艺 国家级非遗`,
      href: `treasure.html?craft=${c.key}`
    });
  });

  districts.forEach((d) => {
    list.push({
      id: `d${d.key}`,
      kind: '区县',
      title: d.name,
      sub: d.items.slice(0, 2).join(' · '),
      text: `${d.name} ${d.desc} ${d.items.join(' ')}`,
      href: 'map.html'
    });
  });

  routes.forEach((r, i) => {
    list.push({
      id: `r${i}`,
      kind: '游线',
      title: r.title,
      sub: r.stops.map((s) => s.name).join(' · '),
      text: `${r.title} ${r.desc} ${r.stops.map((s) => `${s.name}${s.sub}`).join(' ')} ${r.meta.join(' ')}`,
      href: 'route.html'
    });
  });

  NEWS.forEach((n) => {
    list.push({
      id: n.id,
      kind: '资讯',
      title: n.title,
      sub: `${n.date} · ${n.category}`,
      text: `${n.title} ${n.summary} ${n.category} ${n.tag}`,
      href: 'index.html#news'
    });
  });

  WORKS.forEach((w) => {
    list.push({
      id: w.id,
      kind: '创作',
      title: w.title,
      sub: `${w.type} · ${w.author}`,
      text: `${w.title} ${w.type} ${w.desc} ${w.author}`,
      href: 'index.html#news'
    });
  });

  return list;
}

const norm = (s) => String(s || '').toLowerCase().replace(/\s+/g, '');

function search(index, query) {
  const q = norm(query);
  if (!q) return [];
  const tokens = String(query).trim().split(/\s+/).map(norm).filter(Boolean);

  return index
    .map((item) => {
      const title = norm(item.title);
      const sub = norm(item.sub);
      const text = norm(item.text);
      let score = 0;

      if (title === q) score += 30;
      else if (title.includes(q)) score += 16;
      if (sub.includes(q)) score += 6;
      if (text.includes(q)) score += 3;

      // 多词检索：任一次词命中累加，避免长句检索无结果
      if (tokens.length > 1) {
        tokens.forEach((tk) => {
          if (title.includes(tk)) score += 8;
          else if (sub.includes(tk)) score += 3;
          else if (text.includes(tk)) score += 1.4;
        });
      }

      return { item, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || KIND_ORDER[a.item.kind] - KIND_ORDER[b.item.kind])
    .slice(0, 8)
    .map((x) => x.item);
}

export function SearchTrigger({ onOpen, className = '', label = '检索', compact = false }) {
  return (
    <button
      type="button"
      className={`ss-trigger${compact ? ' compact' : ''}${className ? ` ${className}` : ''}`}
      onClick={onOpen}
      aria-label="打开全站检索"
      aria-keyshortcuts="/ Control+K"
    >
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-3.6-3.6" />
      </svg>
      {!compact && <span>{label}</span>}
      {!compact && <kbd>/</kbd>}
    </button>
  );
}

export default function SiteSearch({ open, onClose }) {
  const index = useMemo(buildIndex, []);
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const restoreRef = useRef(null);

  const results = useMemo(() => search(index, q), [index, q]);

  useEffect(() => {
    if (open) {
      restoreRef.current = document.activeElement;
      setQ('');
      setActive(0);
      const t = setTimeout(() => inputRef.current?.focus(), 60);
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        clearTimeout(t);
        document.body.style.overflow = prev;
      };
    }
    if (restoreRef.current?.focus) restoreRef.current.focus();
    return undefined;
  }, [open]);

  const go = useCallback((href) => {
    onClose();
    // 让面板退场动画先走，再跳转，避免闪白
    setTimeout(() => { window.location.href = href; }, 90);
  }, [onClose]);

  const onKeyDown = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); onClose(); return; }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => (results.length ? (i + 1) % results.length : 0));
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (results.length ? (i - 1 + results.length) % results.length : 0));
      return;
    }
    if (e.key === 'Enter' && results[active]) {
      e.preventDefault();
      go(results[active].href);
    }
  };

  // 挂到 body：面板原本渲染在 header 内，会被 header 的 z-index 层叠上下文困住，
  // 导致小青（z-index 152）压在面板之上；挂到 body 后 620 才真正高于页面其余图层。
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="ss-mask"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
        >
          <motion.div
            className="ss-panel"
            role="dialog"
            aria-modal="true"
            aria-label="全站检索"
            initial={{ opacity: 0, y: -14, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.99 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={onKeyDown}
          >
            <div className="ss-head">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.6-3.6" />
              </svg>
              <input
                ref={inputRef}
                className="ss-input"
                value={q}
                onChange={(e) => { setQ(e.target.value); setActive(0); }}
                placeholder="搜索珍品、技艺、区县、游线、资讯…"
                aria-label="检索关键词"
                autoComplete="off"
                spellCheck={false}
              />
              {q && (
                <button className="ss-clear" onClick={() => setQ('')} aria-label="清空关键词">✕</button>
              )}
              <button className="ss-esc" onClick={onClose} aria-label="关闭检索">ESC</button>
            </div>

            <div className="ss-body">
              {!q && (
                <>
                  <div className="ss-label">热门检索</div>
                  <div className="ss-chips">
                    {HOT.map((h) => (
                      <button key={h} className="ss-chip" onClick={() => { setQ(h); setActive(0); }}>{h}</button>
                    ))}
                  </div>
                  <div className="ss-label">快速进入</div>
                  <ul className="ss-quick">
                    {QUICK.map((k) => (
                      <li key={k.title}>
                        <button onClick={() => go(k.href)}>
                          <b>{k.title}</b>
                          <small>{k.sub}</small>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                            <path d="M5 12h14M13 6l6 6-6 6" />
                          </svg>
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              {q && results.length === 0 && (
                <div className="ss-empty">
                  <p>站内暂未收录与「{q}」直接相关的内容。</p>
                  <small>可尝试：越窑青瓷 · 朱金漆木雕 · 慈溪 · 游线 · 研学</small>
                </div>
              )}

              {q && results.length > 0 && (
                <ul className="ss-results" role="listbox" aria-label="检索结果">
                  {results.map((r, i) => (
                    <li key={r.id}>
                      <button
                        className={`ss-item${i === active ? ' on' : ''}`}
                        onMouseEnter={() => setActive(i)}
                        onClick={() => go(r.href)}
                        role="option"
                        aria-selected={i === active}
                      >
                        <span className="ss-kind">{r.kind}</span>
                        <span className="ss-item-copy">
                          <b>{r.title}</b>
                          <small>{r.sub}</small>
                        </span>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                          <path d="M5 12h14M13 6l6 6-6 6" />
                        </svg>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="ss-foot">
              <span><kbd>↑</kbd><kbd>↓</kbd> 选择</span>
              <span><kbd>Enter</kbd> 打开</span>
              <span><kbd>Esc</kbd> 关闭</span>
              <span className="ss-count">站内索引 {index.length} 条</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
