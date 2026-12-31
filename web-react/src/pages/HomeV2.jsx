import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useInView } from 'motion/react';
import { treasures as fallbackTreasures } from '../data/site.js';
import { vesselSvg, sceneSvg } from '../data/vessels.js';
import { motifs } from '../data/ip.js';
import { NEWS, WORKS } from '../data/content.js';
import { photosFor } from '../data/photos.js';
import { fetchTreasures } from '../lib/cloud.js';
import Sprite from '../components/Sprite.jsx';
import SiteSearch, { SearchTrigger } from '../components/SiteSearch.jsx';
import LiquidGlassFilters from '../components/LiquidGlassFilters.jsx';

const EASE = [0.16, 1, 0.3, 1];

// 首屏入场：与开屏退场同时启动，逐行浮现
const HERO_STAGGER = {
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.04 } }
};
const HERO_ITEM = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } }
};
const HERO_TITLE = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 1.05, ease: EASE } }
};

// 素材位：后续替换只改这里。
// heroVideo 填 mp4/webm 路径（如 '/media/hero.mp4'）；留空则使用动态线描占位。
// entries.* 填入口大图路径；留空则使用渐变 + 线描占位。
// museumLink 填宁波博物馆/非遗馆官网地址。
const MEDIA = {
  heroVideo: '',
  heroPoster: '',
  entries: {
    treasure: '',
    map: '',
    route: ''
  },
  museumLink: ''
};

const ENTRIES = [
  {
    key: 'treasure',
    no: '壹',
    title: '珍品鉴赏',
    en: 'TREASURES',
    desc: '九件重器，从秘色瓷到万工轿，上图下文，可放大看细节。',
    href: 'treasure.html',
    vessel: '秘色瓷莲花碗'
  },
  {
    key: 'map',
    no: '贰',
    title: '非遗地图',
    en: 'HERITAGE MAP',
    desc: '十邑风物，按区县定位项目、场馆与体验点位。',
    href: 'map.html',
    scene: 'mapScene'
  },
  {
    key: 'route',
    no: '叁',
    title: '路线推荐',
    en: 'ROUTES',
    desc: '四条游线，把散落的非遗串成可执行的一日行程。',
    href: 'route.html',
    scene: 'routeScene'
  }
];

// 导航按「卷」组织，与正文三个章节标题对齐：三卷展开 / 器以载道 / 由看到访。
// 三个章节各自指向上文入口卡与下方分区，页面级入口（珍品、地图、路线）不再占用首屏导航。
const NAV_LEFT = [
  { label: '三卷展开', href: '#entries' },
  { label: '器以载道', href: '#featured' }
];

// 首屏与章节的篆意字水印：与开屏那枚「甬」同源，作为装帧记号重复出现。
// 只做视觉层，不进可读内容（aria-hidden），也不参与点击。
const GLYPH = { entries: '卷', featured: '器', visit: '访', news: '事', data: '录' };
const NAV_RIGHT = [
  { label: '由看到访', href: '#visit' },
  { label: '资讯公告', href: '#news' }
];

// 名录口径：国家级 28 / 省级 105 / 市级 446（宁波市人民政府 2025 年统计公报）
const METRICS = [
  { value: 28, label: '国家级非遗', en: 'NATIONAL', note: '平台内容边界' },
  { value: 105, label: '省级非遗', en: 'PROVINCIAL', note: '后续扩展层' },
  { value: 446, label: '市级非遗', en: 'MUNICIPAL', note: '全域名录' },
  { value: 10, label: '首期数字 IP', en: 'FIRST BATCH', note: '本期深度呈现' }
];

function Metric({ value, label, en, note, active }) {
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!active) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setN(value);
      return undefined;
    }
    let raf = 0;
    const start = performance.now();
    const dur = 1200;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - (1 - p) ** 3;
      setN(Math.round(value * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, value]);

  return (
    <div className="hv-metric">
      <span className="hv-metric-en">{en}</span>
      <b className="hv-metric-num">{n}</b>
      <span className="hv-metric-label">{label}</span>
      <small>{note}</small>
    </div>
  );
}

function DirectoryMetrics() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  return (
    <section className="hv-data" id="data">
      <div className="hv-sec-head" data-glyph="录">
        <span className="hv-sec-kicker">名录总览</span>
        <h2>三级名录</h2>
        <p>宁波现有国家级非遗代表性项目 28 项、省级 105 项、市级 446 项。平台以国家级为内容边界，首期深度数字化 10 项代表性 IP。</p>
      </div>
      <div className="hv-data-grid" ref={ref}>
        {METRICS.map((m) => <Metric key={m.label} {...m} active={inView} />)}
      </div>
      <p className="hv-data-source">
        数据来源：宁波市人民政府《2025 年宁波市国民经济和社会发展统计公报》
      </p>
    </section>
  );
}

// 开屏：结束时像帷幕一样整体上移让出首页，首页内容在同时入场，
// 两段动画交叠进行，避免「一闪就换了页」的断点。
const CURTAIN = [0.76, 0, 0.24, 1];

function Splash({ onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 1550);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <motion.div
      className="hv-splash"
      initial={{ y: 0 }}
      exit={{ y: '-100%', transition: { duration: 0.95, ease: CURTAIN } }}
    >
      {/* 内层反向补偿：帷幕上移时内容走得更快、先一步淡出，形成层次 */}
      <motion.div
        className="hv-splash-inner"
        initial={{ opacity: 1 }}
        exit={{ opacity: 0, y: -70, transition: { duration: 0.55, ease: CURTAIN } }}
      >
        <motion.div
          className="hv-splash-line"
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 0.8, ease: EASE }}
        />
        <motion.div
          className="hv-splash-mark"
          initial={{ opacity: 0, scale: 1.3, rotate: -6 }}
          animate={{ opacity: 1, scale: 1, rotate: -3 }}
          transition={{ type: 'spring', stiffness: 220, damping: 16, delay: 0.12 }}
        >
          甬
        </motion.div>
        <motion.div
          className="hv-splash-title"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.34 }}
        >
          宁波国家级非遗
        </motion.div>
        <motion.div
          className="hv-splash-sub"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.6 }}
        >
          云游浙东文脉
        </motion.div>
      </motion.div>
      <motion.div
        className="hv-splash-bar"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 1.5, ease: 'easeInOut' }}
      />
    </motion.div>
  );
}

export default function HomeV2() {
  const [splash, setSplash] = useState(true);

  const [scrolled, setScrolled] = useState(false);
  const [videoOff, setVideoOff] = useState(false);
  const [items, setItems] = useState(fallbackTreasures);
  const [activeWork, setActiveWork] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const videoRef = useRef(null);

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
    let alive = true;
    fetchTreasures()
      .then((rows) => { if (alive && rows.length) setItems(rows); })
      .catch(() => { /* 保留本地数据 */ });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (y > 70) setVideoOff(true);
      else setVideoOff(false);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (videoOff) v.pause();
    else v.play().catch(() => { /* 自动播放被拦截时静默 */ });
  }, [videoOff]);

  const featured = items.slice(0, 3);
  // 首页首屏内容在开屏退场时才入场，交接无缝；「跳过」也走同一条时间线
  const heroOn = !splash;

  return (
    <div className={`hv${heroOn ? ' ready' : ''}`}>
      {/* 首页珍品卡是响应式网格，用 bbox 位移图：一张图随卡片宽度等比拉伸 */}
      <LiquidGlassFilters
        specs={[
          { id: 'feat', w: 380, h: 470, radius: 20, band: 26, strength: 0.22, units: 'bbox' },
          { id: 'seal', w: 44, h: 44, radius: 8, band: 13, strength: 0.52, units: 'bbox' },
          { id: 'nav', w: 1180, h: 62, radius: 31, band: 13, strength: 0.28, units: 'bbox' }
        ]}
      />
      <AnimatePresence>
        {splash && <Splash key="splash" onDone={() => setSplash(false)} />}
      </AnimatePresence>

      <header className={`hv-nav${scrolled ? ' on' : ''}`}>
        <nav className="hv-nav-side left" aria-label="次级导航">
          <a className="hv-home-btn" href="#home" aria-label="回到首页顶部">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" />
            </svg>
            首页
          </a>
          {NAV_LEFT.map((n) => <a key={n.label} href={n.href}>{n.label}</a>)}
        </nav>
        <a className="hv-logo" href="./" aria-label="返回首页">
          <span className="hv-logo-seal">甬</span>
          <span className="hv-logo-text">
            <b>宁波国家级非遗</b>
            <small>NINGBO INTANGIBLE HERITAGE</small>
          </span>
        </a>
        <nav className="hv-nav-side right" aria-label="主导航">
          {NAV_RIGHT.map((n) => <a key={n.label} href={n.href}>{n.label}</a>)}
          <SearchTrigger compact className="hv-search" onOpen={() => setSearchOpen(true)} />
        </nav>
      </header>

      <section className="hv-hero" id="home" data-tint="jade">
        {/* 装帧记号：一枚放大的「甬」压在影像之上、正文之下，缓慢呼吸 */}
        <div className="hv-seal-layer" aria-hidden="true">
          <span className="hv-seal-big">甬</span>
          <span className="hv-seal-couplet">甬上匠心 · 雲遊浙東</span>
        </div>
        <div className={`hv-media${videoOff ? ' off' : ''}`}>
          {MEDIA.heroVideo ? (
            <video
              ref={videoRef}
              className="hv-video"
              src={MEDIA.heroVideo}
              poster={MEDIA.heroPoster || undefined}
              muted
              loop
              playsInline
              autoPlay
              aria-hidden="true"
            />
          ) : (
            <div className="hv-fallback" aria-hidden="true">
              <div className="hv-wave hv-wave-1" />
              <div className="hv-wave hv-wave-2" />
              <div className="hv-wave hv-wave-3" />
              <div
                className="hv-fallback-vessel"
                dangerouslySetInnerHTML={{ __html: vesselSvg('秘色瓷莲花碗') }}
              />
              <div className="hv-fallback-glow" />
            </div>
          )}
          <div className="hv-media-mask" aria-hidden="true" />
        </div>

        <motion.div
          className="hv-hero-inner"
          initial="hidden"
          animate={heroOn ? 'show' : 'hidden'}
          variants={HERO_STAGGER}
        >
          <motion.div className="hv-hero-mark" variants={HERO_ITEM}>
            <span className="hv-hero-seal">甬</span>
            <span className="hv-hero-en">NINGBO · ZHE DONG</span>
          </motion.div>

          <motion.h1 variants={HERO_TITLE}>
            云游浙东
            <br />
            <em>文脉千年</em>
          </motion.h1>

          <motion.p className="hv-hero-sub" variants={HERO_ITEM}>
            从越窑秘色到朱金漆木雕，十项国家级非遗在数字长卷中依次展开。
          </motion.p>
        </motion.div>

        <div className="hv-hero-side" aria-hidden="true">下滑 · 关闭影像</div>

        <div className="hv-stats">
          <div><b>28</b><span>国家级非遗</span></div>
          <div><b>09</b><span>代表珍品</span></div>
          <div><b>10</b><span>区县点位</span></div>
          <div><b>04</b><span>主题游线</span></div>
        </div>
      </section>

      <section className="hv-entries" id="entries" data-tint="kiln">
        <div className="hv-sec-head" data-glyph="卷">
          <span className="hv-sec-kicker">分层导览</span>
          <h2>三卷展开</h2>
          <p>自图像入、由地图行、沿游线走。三卷各自成篇，亦可互为索引。</p>
        </div>

        <div className="hv-entry-list">
          {ENTRIES.map((e, i) => (
            <motion.a
              key={e.key}
              className="hv-entry"
              href={e.href}
              initial={{ opacity: 0, y: 34 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.24 }}
              transition={{ duration: 0.8, ease: EASE, delay: i * 0.08 }}
            >
              <div className="hv-entry-copy">
                <span className="hv-entry-no">{e.no}</span>
                <h3>{e.title}</h3>
                <span className="hv-entry-en">{e.en}</span>
                <p>{e.desc}</p>
                <span className="hv-entry-go">
                  展开
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </div>
              <div
                className={`hv-entry-visual${MEDIA.entries[e.key] ? ' has-img' : ''}`}
                style={MEDIA.entries[e.key] ? { backgroundImage: `url(${MEDIA.entries[e.key]})` } : undefined}
                aria-hidden="true"
              >
                {!MEDIA.entries[e.key] && (
                  <div className="hv-entry-vessel" dangerouslySetInnerHTML={{ __html: e.scene ? sceneSvg[e.scene] : vesselSvg(e.vessel) }} />
                )}
              </div>
            </motion.a>
          ))}
        </div>
      </section>

      <DirectoryMetrics />

      <section className="hv-featured" id="featured" data-tint="cinnabar">
        <div className="hv-sec-head" data-glyph="器">
          <span className="hv-sec-kicker">珍品选览</span>
          <h2>器以载道</h2>
          <p>点击任一珍品，进入详情页看实物实拍、年代与匠作解说。</p>
        </div>

        <div className="hv-feature-grid">
          {featured.map((t, i) => {
            const idx = items.findIndex((x) => x.name === t.name) + 1;
            const photo = photosFor(t.name);
            return (
              <motion.a
                key={t.name}
                className={`hv-feature${photo ? ' has-photo' : ''}`}
                href={`detail.html?i=${idx}`}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.75, ease: EASE, delay: i * 0.07 }}
              >
                <div className="hv-feature-visual">
                  <span className="hv-feature-tint" style={{ background: t.grad }} aria-hidden="true" />
                  {photo ? (
                    <img
                      className="hv-feature-photo"
                      src={photo.cover}
                      alt={`${t.name} 实拍`}
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <div className="hv-feature-vessel" dangerouslySetInnerHTML={{ __html: vesselSvg(t.name) || '' }} />
                  )}
                </div>
                <div className="hv-feature-body">
                  <span className="hv-feature-no">{String(idx).padStart(2, '0')}</span>
                  <h3>{t.name}</h3>
                  <p>{t.era} · {t.place}</p>
                </div>
              </motion.a>
            );
          })}
        </div>

        <a className="hv-more" href="treasure.html">查看全部九件 →</a>
      </section>

      <section className="hv-visit" id="visit" data-tint="indigo">
        <div className="hv-sec-head" data-glyph="访">
          <span className="hv-sec-kicker">到访 · 研学</span>
          <h2>由看到访</h2>
          <p>面向游客的开放信息与到访指南，面向学校的研学课程与预约入口。当前为结构占位，内容随素材与场馆对接填入。</p>
        </div>
        <div className="hv-visit-grid">
          {[
            { no: '01', title: '开放信息', desc: '各馆开放时间、预约方式与交通指引' },
            { no: '02', title: '研学课程', desc: '按学段设计的非遗主题课程与讲解预约' },
            { no: '03', title: '到访指南', desc: '推荐动线、停留时长与周边非遗点位' }
          ].map((v) => (
            <div className="hv-visit-card" key={v.no}>
              <span className="hv-visit-no">{v.no}</span>
              <h3>{v.title}</h3>
              <p>{v.desc}</p>
              <span className="hv-visit-state">待填充</span>
            </div>
          ))}
        </div>
      </section>

      <section className="hv-news" id="news" data-tint="ink">
        <div className="hv-sec-head" data-glyph="事">
          <span className="hv-sec-kicker">资讯与创作</span>
          <h2>馆事 · 新作</h2>
          <p>展讯动态与公众创作在此交汇；以下为演示内容，上线前将替换为经核实的真实信息。</p>
        </div>
        <div className="hv-news-grid">
          <div className="hv-news-col">
            <div className="hv-news-label">
              <span>资讯公告</span>
              <small>NEWS &amp; NOTICES</small>
            </div>
            <ul className="hv-news-list">
              {NEWS.map((n) => (
                <li key={n.id} className="hv-news-item">
                  <div className="hv-news-meta">
                    <time>{n.date}</time>
                    <span className="hv-news-cat">{n.category}</span>
                  </div>
                  <h3>{n.title}</h3>
                  <p>{n.summary}</p>
                  <span className="hv-news-tag">#{n.tag}</span>
                </li>
              ))}
            </ul>
            <div className="hv-news-demo-note">演示样例 · 内容以实际发布为准</div>
          </div>
          <div className="hv-news-col">
            <div className="hv-news-label">
              <span>优秀创作</span>
              <small>SELECTED WORKS</small>
            </div>
            <div className="hv-works-grid">
              {WORKS.map((w) => (
                <button
                  key={w.id}
                  className="hv-work"
                  onClick={() => setActiveWork(w)}
                  aria-label={`查看创作作品《${w.title}》`}
                >
                  <span className="hv-work-visual" style={{ background: w.grad }}>
                    <span className="hv-work-motif" dangerouslySetInnerHTML={{ __html: motifs[w.motif] || motifs.seal }} />
                    <span className="hv-work-type">{w.type}</span>
                  </span>
                  <span className="hv-work-body">
                    <b>{w.title}</b>
                    <small>{w.author}</small>
                  </span>
                </button>
              ))}
            </div>
            <div className="hv-news-demo-note">演示作品 · 征集上线后替换</div>
          </div>
        </div>
      </section>

      <footer className="hv-foot">
        <div className="hv-foot-top">
          <div className="hv-foot-brand">
            <span className="hv-logo-seal">甬</span>
            <div>
              <b>宁波国家级非遗</b>
              <small>云游浙东文脉</small>
            </div>
          </div>
          <nav className="hv-foot-links" aria-label="页脚导航">
            <a href="#entries">三卷展开</a>
            <a href="#featured">器以载道</a>
            <a href="#visit">由看到访</a>
            <a href="#news">资讯公告</a>
            {MEDIA.museumLink ? (
              <a href={MEDIA.museumLink} target="_blank" rel="noopener noreferrer" data-slot="museum-link">博物馆官网</a>
            ) : (
              <span className="hv-foot-soon" data-slot="museum-link" aria-disabled="true">博物馆官网 · 待接入</span>
            )}
          </nav>
        </div>
        <div className="hv-foot-bottom">
          <span>宁波国家级非物质文化遗产数字展示 · 演示版</span>
          <span>素材征集与授权中</span>
        </div>
      </footer>

      <AnimatePresence>
        {activeWork && (
          <motion.div
            className="hv-work-modal"
            role="dialog"
            aria-modal="true"
            aria-label={`创作作品《${activeWork.title}》`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setActiveWork(null)}
          >
            <div className="hv-work-modal-card" onClick={(e) => e.stopPropagation()}>
              <button className="hv-work-modal-close" onClick={() => setActiveWork(null)} aria-label="关闭">✕</button>
              <div className="hv-work-modal-visual" style={{ background: activeWork.grad }}>
                <div className="hv-work-modal-motif" dangerouslySetInnerHTML={{ __html: motifs[activeWork.motif] || motifs.seal }} />
              </div>
              <div className="hv-work-modal-info">
                <span className="hv-work-modal-type">{activeWork.type}</span>
                <h3>{activeWork.title}</h3>
                <p>{activeWork.desc}</p>
                <small>{activeWork.author} · 演示作品</small>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <SiteSearch open={searchOpen} onClose={() => setSearchOpen(false)} />

      <Sprite compact />
    </div>
  );
}
