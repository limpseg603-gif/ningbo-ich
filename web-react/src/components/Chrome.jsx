import { useEffect, useState } from 'react';
import { motion, useScroll, useSpring, useMotionValueEvent, AnimatePresence } from 'motion/react';
import SiteSearch, { SearchTrigger } from './SiteSearch.jsx';
import LiquidGlassFilters from './LiquidGlassFilters.jsx';

const EASE = [0.16, 1, 0.3, 1];

// 任务 9：页脚预留博物馆官网位。填地址即变成可点链接，留空显示占位。
const MUSEUM_LINK = '';

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 26, restDelta: 0.001 });
  return <motion.div className="scroll-progress" style={{ scaleX }} aria-hidden="true" />;
}

const LINKS = [
  { key: 'home', label: '首页', href: './' },
  { key: 'treasure', label: '珍品鉴赏', href: 'treasure.html' },
  { key: 'map', label: '非遗地图', href: 'map.html' },
  { key: 'route', label: '路线推荐', href: 'route.html' }
];

export function Header({ active = 'home' }) {
  const isHome = active === 'home';
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, 'change', (v) => setScrolled(v > 10));

  // 全站检索快捷键：/ 或 Ctrl(⌘)+K
  useEffect(() => {
    const onKey = (e) => {
      const el = document.activeElement;
      const typing = el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setSearchOpen(true);
        return;
      }
      if (e.key === '/' && !typing) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onDocClick = (e) => {
      if (!e.target.closest?.('#header')) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <header id="header" className={[scrolled ? 'scrolled' : '', open ? 'open' : ''].join(' ').trim()}>
      <div className="wrap nav">
        <a className="logo" href={isHome ? '#home' : './'} aria-label="返回首页">
          <motion.div
            className="seal"
            aria-hidden="true"
            initial={{ opacity: 0, scale: 1.35, rotate: -8 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 14, delay: 0.15 }}
          >
            甬
          </motion.div>
          <div>
            <div className="t1">宁波国家级非遗</div>
            <div className="t2">云游浙东文脉</div>
          </div>
        </a>
        <nav className="links" id="navLinks" aria-label="主导航">
          {LINKS.map((l) => (
            <a
              key={l.key}
              href={isHome && l.key === 'home' ? '#home' : l.href}
              className={[l.key === active ? 'on' : '', l.key === 'home' ? 'nav-home' : ''].filter(Boolean).join(' ')}
              aria-current={l.key === active ? 'page' : undefined}
              onClick={() => setOpen(false)}
            >
              {l.key === 'home' && (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" />
                </svg>
              )}
              {l.label}
            </a>
          ))}
        </nav>
        <SearchTrigger compact className="nav-search" onOpen={() => setSearchOpen(true)} />
        <a className="cta" href={isHome ? '#entries' : 'treasure.html'}>浏览非遗专题</a>
        <button
          className="burger"
          aria-label="打开菜单"
          aria-expanded={open}
          aria-controls="navLinks"
          onClick={() => setOpen((v) => !v)}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h10" />
          </svg>
        </button>
      </div>
      <SiteSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
      {/* 印章的折射滤镜：尺寸固定，bbox 模式一张图通吃 */}
      <LiquidGlassFilters
        specs={[
          { id: 'seal', w: 44, h: 44, radius: 8, band: 13, strength: 0.52, units: 'bbox' },
          { id: 'nav', w: 1180, h: 62, radius: 31, band: 13, strength: 0.28, units: 'bbox' }
        ]}
      />
    </header>
  );
}

export function Footer() {
  return (
    <footer>
      <div className="wrap foot">
        <div className="flogo">
          <div className="seal" aria-hidden="true">甬</div>
          <div>
            <b>宁波国家级非遗</b>
            <small>云游浙东文脉 · 数字展示</small>
          </div>
        </div>
        <nav className="fnav" aria-label="页脚导航">
          <a href="./">首页</a>
          <a href="treasure.html">珍品鉴赏</a>
          <a href="map.html">非遗地图</a>
          <a href="route.html">路线推荐</a>
          {MUSEUM_LINK ? (
            <a href={MUSEUM_LINK} target="_blank" rel="noopener noreferrer" data-slot="museum-link">博物馆官网 ↗</a>
          ) : (
            <span className="foot-soon" data-slot="museum-link" aria-disabled="true">博物馆官网 · 待接入</span>
          )}
        </nav>
        <div className="note">
          WebGIS + AI 数字展示平台<br />大学生创新创业训练计划项目
        </div>
      </div>
      <div className="foot-bar">宁波非物质文化遗产 · 云游浙东文脉 · {new Date().getFullYear()}</div>
    </footer>
  );
}

export function ToTop() {
  const [show, setShow] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, 'change', (v) => setShow(v > 560));

  return (
    <AnimatePresence>
      {show && (
        <motion.button
          className="to-top"
          aria-label="回到顶部"
          initial={{ opacity: 0, y: 10, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.94 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.92 }}
          transition={{ duration: 0.36, ease: EASE }}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d="M12 19V5M6 11l6-6 6 6" />
          </svg>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
