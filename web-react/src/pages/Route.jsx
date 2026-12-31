import { useRef } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import { routes, timeline } from '../data/site.js';
import { PageHero, SectionHead, Related, ICONS, EASE } from './_shared.jsx';

export default function Route() {
  const tlRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: tlRef, offset: ['start 0.85', 'end 0.45'] });
  const lineScale = useSpring(scrollYProgress, { stiffness: 90, damping: 24, restDelta: 0.001 });

  return (
    <>
      <PageHero
        crumb="路线推荐"
        title="路线推荐"
        seal="游"
        lead="青瓷溯源、匠作体验、古城文脉、滨海传说——四条宁波非遗主题游线，把散落在浙东大地的非遗坐标串成一段可以行走的旅程。"
        icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth=".8" aria-hidden="true">{ICONS.route}</svg>}
      />

      <section className="sec">
        <div className="wrap">
          <SectionHead eyebrow="四 条 主 题 游 线" title="四条主题游线" en="Four Routes" note="每条线路含停靠点位与体验建议 · 后续接入一键导航" />
          <div className="routes">
            {routes.map((r, i) => (
              <motion.article
                key={r.no}
                className="route-card"
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.68, ease: EASE, delay: (i % 2) * 0.08 }}
                whileHover={{ y: -6 }}
              >
                <motion.div
                  className="band"
                  style={{ background: r.band }}
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.9, ease: EASE, delay: 0.1 }}
                />
                <div className="inner">
                  <div className="r-top"><h4>{r.title}</h4><span className="r-no">{r.no}</span></div>
                  <p>{r.desc}</p>
                  <ul className="r-stops">
                    {r.stops.map((s, k) => (
                      <li key={s.name}>
                        <span className="dot" style={{ animationDelay: `${k * 0.3}s` }} />
                        <span className="st"><b>{s.name}</b><small>{s.sub}</small></span>
                      </li>
                    ))}
                  </ul>
                  <div className="meta">
                    {r.meta.map((m, k) => <span key={m} className={k === 2 ? 'gold' : ''}>{m}</span>)}
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <section className="sec alt">
        <div className="wrap">
          <SectionHead eyebrow="行 程 示 意" title="行程示意" en="Itinerary" note="以「古城文脉线」为例 · 一日行程参考" />
          <div className="timeline" ref={tlRef}>
            <motion.div className="timeline-line" aria-hidden="true" style={{ scaleY: lineScale }} />
            {timeline.map((t, i) => (
              <motion.div
                key={t.time}
                className="tl-item"
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.6, ease: EASE, delay: i * 0.06 }}
              >
                <div className="tl-time">{t.time}</div>
                <h5>{t.title}</h5>
                <p>{t.desc}</p>
                <div className="tl-tags">{t.tags.map((g) => <span key={g}>{g}</span>)}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <Related
        items={[
          { title: '珍品鉴赏', sub: '高清珍品图录与匠作细节', href: 'treasure.html', icon: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{ICONS.vase}</svg> },
          { title: '非遗地图', sub: '按区县定位项目与传承地', href: 'map.html', icon: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{ICONS.map}</svg> }
        ]}
      />
    </>
  );
}
