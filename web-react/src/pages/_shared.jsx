import { motion } from 'motion/react';

export const EASE = [0.16, 1, 0.3, 1];

export function PageHero({ crumb, title, lead, icon, seal = '甬' }) {
  return (
    <section className="page-hero">
      <div className="page-seal" aria-hidden="true">{seal}</div>
      <div className="wrap page-hero-inner">
        <motion.span
          className="page-rule"
          aria-hidden="true"
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.1 }}
        />
        <div className="page-copy">
          <motion.div className="crumb" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }}>
            <a href="./">首页</a>
            <span className="sep">/</span>
            <span>{crumb}</span>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 16, clipPath: 'inset(0 0 100% 0)' }}
            animate={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.14 }}
          >
            {title}
          </motion.h1>
          <motion.p className="lead" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE, delay: 0.26 }}>
            {lead}
          </motion.p>
        </div>
        <motion.div
          className="page-icon"
          initial={{ opacity: 0, scale: 0.9, rotate: -8 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 1.1, ease: EASE, delay: 0.3 }}
        >
          <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}>
            {icon}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

export function SectionHead({ eyebrow, title, en, note }) {
  return (
    <motion.div
      className="sec-head"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.68, ease: EASE }}
    >
      {eyebrow && <div className="eyebrow">{eyebrow}</div>}
      <h2>{title}{en && <span className="en">{en}</span>}</h2>
      {note && <p>{note}</p>}
    </motion.div>
  );
}

export function Related({ items }) {
  return (
    <section className="related-sec">
      <div className="wrap">
        <h3>继续云游</h3>
        <div className="rel-grid">
          {items.map((it) => (
            <motion.a key={it.title} className="rel-card" href={it.href} whileHover={{ y: -4 }} transition={{ duration: 0.3, ease: EASE }}>
              <div className="ico" aria-hidden="true">{it.icon}</div>
              <div><b>{it.title}</b><small>{it.sub}</small></div>
              <svg className="arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </motion.a>
          ))}
        </div>
        <a className="back-link" href="./">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
          返回首页
        </a>
      </div>
    </section>
  );
}

export const ICONS = {
  vase: <path d="M9 3h6M10 3c0 2-.8 3-2 4.2C6.6 8.6 6 10 6 12c0 2 .8 3.4 2 4.4M14 3c0 2 .8 3 2 4.2 1.4 1.4 2 2.8 2 4.8 0 2-.8 3.4-2 4.4M8 16.5c1.2 1 2.5 1.5 4 1.5s2.8-.5 4-1.5M9 20h6" />,
  carve: <><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M8 4v16M16 4v16M4 8h16M4 16h16" /></>,
  lacquer: <><circle cx="12" cy="12" r="7" /><path d="M12 5c2.5 2 2.5 12 0 14M5 12c7 0 12 0 14 0" /></>,
  needle: <path d="M12 3l2.5 5.5L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-.5Z" />,
  inlay: <><rect x="3" y="7" width="18" height="12" rx="2" /><path d="M3 12h18M9 7v12M15 7v12" /></>,
  map: <><path d="M12 21s-6.5-5.4-6.5-10a6.5 6.5 0 0 1 13 0C18.5 15.6 12 21 12 21Z" /><circle cx="12" cy="10.6" r="2.3" /></>,
  route: <><circle cx="6" cy="19" r="2.2" /><circle cx="18" cy="5" r="2.2" /><path d="M8.2 19H14a4 4 0 0 0 0-8H9.5a3.5 3.5 0 0 1 0-6h6.3" /></>
};
