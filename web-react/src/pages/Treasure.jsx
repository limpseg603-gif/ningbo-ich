import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { crafts, treasures as fallbackTreasures } from '../data/site.js';
import { motifs } from '../data/ip.js';
import { fetchTreasures } from '../lib/cloud.js';
import { photosFor } from '../data/photos.js';
import { PageHero, SectionHead, Related, ICONS, EASE } from './_shared.jsx';
import RingGallery from '../components/RingGallery.jsx';
import SpotlightCarousel from '../components/SpotlightCarousel.jsx';
import LiquidGlassFilters from '../components/LiquidGlassFilters.jsx';

export default function Treasure() {
  const [filter, setFilter] = useState(() => {
    const key = new URLSearchParams(window.location.search).get('craft');
    return crafts.some((c) => c.key === key) ? key : 'all';
  });
  const [items, setItems] = useState(fallbackTreasures);
  const [source, setSource] = useState('local');

  useEffect(() => {
    let alive = true;
    fetchTreasures()
      .then((rows) => {
        if (alive && rows.length) {
          setItems(rows);
          setSource('cloud');
        }
      })
      .catch(() => {
        /* 云端不可用时保留本地数据 */
      });
    return () => {
      alive = false;
    };
  }, []);

  // 把筛选写回地址栏，详情页返回时能带回同一视图
  useEffect(() => {
    const url = new URL(window.location.href);
    if (filter === 'all') url.searchParams.delete('craft');
    else url.searchParams.set('craft', filter);
    window.history.replaceState({}, '', url);
  }, [filter]);

  const list = filter === 'all' ? items : items.filter((t) => t.craft === filter);

  const openDetail = (item) => {
    const i = items.indexOf(item) + 1;
    window.location.href = `detail.html?i=${i}`;
  };

  return (
    <>
      {/* 折射滤镜：与卡片尺寸一一对应，尺寸改了要同步改这里 */}
      <LiquidGlassFilters
        specs={[
          { id: 'ring', w: 164, h: 232, radius: 26, band: 15, strength: 0.3 },
          { id: 'spot', w: 300, h: 424, radius: 26, band: 24, strength: 0.28 }
        ]}
      />
      <PageHero
        crumb="珍品鉴赏"
        title="珍品鉴赏"
        seal="鉴"
        lead="越窑青瓷的千年秘色、朱金漆木雕的朱金流光、金银彩绣的金丝银线——宁波五大传统技艺的代表性器物高清图录与匠作细节。"
        icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth=".8" aria-hidden="true">{ICONS.vase}</svg>}
      />

      <section className="sec">
        <div className="wrap">
          <SectionHead eyebrow="五 大 技 艺" title="五大技艺" en="Five Crafts" note="点击技艺卡进入该技的工艺长卷 · 筛选请在下方图录分类条" />
          <div className="crafts">
            {crafts.map((c, i) => {
              const count = items.filter((t) => t.craft === c.key).length;
              return (
                <motion.a
                  key={c.key}
                  className="craft-card"
                  href={`craft.html?c=${c.key}`}
                  aria-label={`进入${c.name}的工艺长卷`}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.6, ease: EASE, delay: i * 0.06 }}
                  whileHover={{ y: -4 }}
                >
                  <span className="c-ico"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">{ICONS[c.icon]}</svg></span>
                  <b>{c.name}</b>
                  <small>{c.sub}</small>
                  <span className="c-count">{count} 件</span>
                  <span className="c-go" aria-hidden="true">
                    工艺长卷
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                  </span>
                </motion.a>
              );
            })}
          </div>

          <p className="crafts-foot">
            <span>五技各成一卷 · 每卷五道工序</span>
            <a href="#gallery">
              按类看珍品图录
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" /></svg>
            </a>
          </p>
        </div>
      </section>

      <section className="sec alt" id="gallery">
        <div className="wrap">
          <SectionHead eyebrow="珍 品 图 录" title="珍品图录" en="Catalogue" note="按技艺类别筛选 · 万工轿为展厅实拍，其余器物以线描示意" />
          <div className="filter-bar" role="group" aria-label="珍品分类筛选">
            <button className={`filter-chip${filter === 'all' ? ' on' : ''}`} onClick={() => setFilter('all')} aria-pressed={filter === 'all'}>
              全部 <span className="cnt">{items.length}</span>
            </button>
            {crafts.map((c) => (
              <button
                key={c.key}
                className={`filter-chip${filter === c.key ? ' on' : ''}`}
                onClick={() => setFilter(c.key)}
                aria-pressed={filter === c.key}
              >
                {c.name} <span className="cnt">{items.filter((t) => t.craft === c.key).length}</span>
              </button>
            ))}
          </div>

          <div className="gallery-stage" data-source={source}>
            {/* 全部 ↔ 分类是两套完全不同的布局，直接替换会「跳」一下。
                这里让旧视图先整体淡出、新视图再淡入，中间用容器 min-height 撑住高度。 */}
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={filter}
                className="gallery-fade"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.42, ease: EASE, delay: 0.04 } }}
                exit={{ opacity: 0, y: -6, transition: { duration: 0.22, ease: 'easeIn' } }}
              >
                {filter === 'all' ? (
                  <RingGallery items={list} onOpen={openDetail} />
                ) : (
                  <SpotlightCarousel items={list} onOpen={openDetail} />
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <motion.div layout className="gallery gallery-legacy" data-source={source}>
            <AnimatePresence mode="popLayout">
              {list.map((t) => {
                const photo = photosFor(t.name);
                return (
                  <motion.a
                    key={t.name}
                    layout
                    className={`g-item${photo ? ' has-photo' : ''}`}
                    href={`detail.html?i=${items.indexOf(t) + 1}`}
                    aria-label={`查看 ${t.name} 详情`}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.4, ease: EASE }}
                    whileHover={{ y: -6 }}
                  >
                    <div className={`g-visual${photo ? ' has-photo' : ''}`} style={{ background: t.grad }}>
                      {photo ? (
                        <img className="g-photo" src={photo.cover} alt="" loading="lazy" decoding="async" />
                      ) : (
                        <div className="g-window" dangerouslySetInnerHTML={{ __html: motifs[t.motif] || motifs.seal }} />
                      )}
                      <span className="g-tag">{t.tag}</span>
                      {t.note && <span className="g-dyn">{t.note}</span>}
                    </div>
                    <div className="g-body">
                      <div className="g-no">{String(items.indexOf(t) + 1).padStart(2, '0')}</div>
                      <h4>{t.name}</h4>
                      <p>{t.desc}</p>
                      <div className="g-meta"><span>{t.era}</span><span>{t.place}</span><span className="gold">{t.note}</span></div>
                    </div>
                  </motion.a>
                );
              })}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      <Related
        items={[
          { title: '非遗地图', sub: '按区县定位项目与传承地', href: 'map.html', icon: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{ICONS.map}</svg> },
          { title: '路线推荐', sub: '跟着主题游线云游浙东', href: 'route.html', icon: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{ICONS.route}</svg> }
        ]}
      />

    </>
  );
}
