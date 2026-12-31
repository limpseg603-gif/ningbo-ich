import { useEffect } from 'react';
import { motion } from 'motion/react';
import { PageHero, SectionHead, EASE } from './_shared.jsx';
import CraftScroll from '../components/CraftScroll.jsx';
import CraftAnatomy from '../components/CraftAnatomy.jsx';
import { INK, INK_KEYS } from '../data/inkScenes.jsx';

const ICON = (
  <svg width="120" height="120" viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 34c14-8 28-4 40 2s26 10 40 2v50c-14 8-28 4-40-2s-26-10-40-2z" opacity=".7" />
    <path d="M20 34v50M100 38v50" opacity=".4" />
    <path d="M44 52c8-6 16-2 22 2" opacity=".5" />
    <circle cx="88" cy="82" r="14" opacity=".5" />
    <path d="M88 74v16M80 82h16" opacity=".35" />
  </svg>
);

export default function Craft() {
  const key = new URLSearchParams(window.location.search).get('c') || 'yueyao';
  const k = INK[key] ? key : 'yueyao';
  const data = INK[k];

  useEffect(() => {
    document.title = `${data.name} · 工艺长卷 | 宁波国家级非遗`;
  }, [data]);

  return (
    <>
      <PageHero
        crumb={`五大技艺 / ${data.name}`}
        title={data.name}
        lead={`${data.lead}　—— ${data.em}。`}
        icon={ICON}
      />

      <section className="sec cf-scroll">
        <div className="wrap">
          {/* 一个紧凑的条，不再重复一个大标题——把首屏让给长卷本身 */}
          <div className="cf-bar">
            <span className="cf-bar-eyebrow">工 艺 长 卷</span>
            <span className="cf-bar-title">一道工序 一景水墨</span>
            <span className="cf-bar-en">Process Scroll</span>
            <span className="cf-bar-note">矢量水墨示意 · 非文物实拍 · ← → 键或点击工序切换</span>
          </div>
          <CraftScroll craftKey={k} />
          <p className="cf-note">{data.note}</p>
        </div>
      </section>

      {/* 工序讲「怎么做」，构成讲「由什么叠起来」——两条线都给 */}
      <section className="sec cf-anatomy">
        <div className="wrap">
          <CraftAnatomy craftKey={k} />
        </div>
      </section>

      <section className="sec alt cf-others">
        <div className="wrap">
          <SectionHead eyebrow="五 大 技 艺" title="其余四卷" en="Other Crafts" note="同一套画法，各讲一门手上功夫" />
          <div className="cf-grid">
            {INK_KEYS.filter((x) => x !== k).map((x, i) => (
              <motion.a
                key={x}
                className="cf-card"
                href={`craft.html?c=${x}`}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.6, ease: EASE, delay: i * 0.06 }}
              >
                <span className="cf-card-no">{String(INK_KEYS.indexOf(x) + 1).padStart(2, '0')}</span>
                <b>{INK[x].name}</b>
                <small>{INK[x].em}</small>
                <span className="cf-card-en">{INK[x].en}</span>
                <span className="cf-card-go" aria-hidden="true">
                  展开
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </motion.a>
            ))}
          </div>
          <a className="cf-back" href="treasure.html">← 回到珍品鉴赏</a>
        </div>
      </section>
    </>
  );
}
