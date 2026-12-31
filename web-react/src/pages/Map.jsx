import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { districts as fallbackDistricts, pins } from '../data/site.js';
import { fetchDistricts } from '../lib/cloud.js';
import { PageHero, SectionHead, Related, ICONS, EASE } from './_shared.jsx';
import AmapMap from '../components/AmapMap.jsx';

export default function HeritageMap() {
  const [active, setActive] = useState('yuyao');
  const [list, setList] = useState(fallbackDistricts);
  const [source, setSource] = useState('local');

  useEffect(() => {
    let alive = true;
    fetchDistricts()
      .then((rows) => {
        if (alive && rows.length) {
          setList(rows);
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

  const d = list.find((x) => x.key === active) || list[0];

  const sketchMap = (
    <>

              <svg viewBox="0 0 640 480" role="img" aria-label="宁波非遗文脉分布示意图：十个区县非遗点位">
                <defs>
                  <linearGradient id="mWater" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#1C3D35" />
                    <stop offset="1" stopColor="#142C26" />
                  </linearGradient>
                  <linearGradient id="mMount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#22362C" />
                    <stop offset="1" stopColor="#1A2B22" />
                  </linearGradient>
                </defs>

                <rect x="0" y="0" width="640" height="480" fill="rgba(10,16,14,0.62)" />

                <path d="M0 26 C120 58 210 34 330 58 C430 78 530 50 640 66 L640 0 L0 0 Z" fill="url(#mWater)" />
                <g stroke="#6FA8A4" strokeOpacity=".5" fill="none" strokeWidth="1.2" strokeLinecap="round">
                  <path d="M40 34 q16 -10 32 0 t32 0 t32 0" />
                  <path d="M240 46 q16 -10 32 0 t32 0 t32 0" />
                  <path d="M450 38 q16 -10 32 0 t32 0" />
                </g>

                <path d="M432 198 C468 224 492 248 512 292 C532 336 548 372 558 420 C564 452 580 468 640 480 L640 66 C560 84 500 120 470 150 C452 168 440 182 432 198 Z" fill="url(#mWater)" />
                <g stroke="#6FA8A4" strokeOpacity=".45" fill="none" strokeWidth="1.2" strokeLinecap="round">
                  <path d="M480 250 q16 -10 32 0 t32 0 t32 0" />
                  <path d="M500 320 q16 -10 32 0 t32 0 t32 0" />
                  <path d="M520 390 q16 -10 32 0 t32 0 t32 0" />
                </g>

                <path d="M236 340 C260 300 300 292 330 300 C352 306 366 296 384 282 C398 270 414 268 430 276 C448 285 458 300 470 316 C482 332 486 344 478 356 C468 370 440 374 410 372 C380 370 350 374 322 366 C292 357 258 356 236 340 Z" fill="url(#mMount)" />
                <g stroke="#7BA689" strokeOpacity=".55" fill="none" strokeWidth="1.3" strokeLinecap="round">
                  <path d="M262 336 L292 296 L318 330" />
                  <path d="M330 300 L362 268 L392 300" />
                  <path d="M404 284 L432 254 L458 292" />
                </g>

                <g fill="none" stroke="#6FA8A4" strokeWidth="4" strokeLinecap="round">
                  <motion.path d="M268 84 C300 120 344 150 394 190" initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 0.85 }} transition={{ duration: 1.6, ease: 'easeInOut', delay: 0.45 }} />
                  <motion.path d="M378 372 C368 330 382 282 394 216" initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 0.85 }} transition={{ duration: 1.6, ease: 'easeInOut', delay: 0.6 }} />
                  <motion.path d="M398 198 C416 190 432 182 452 172" initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 0.85 }} transition={{ duration: 1.1, ease: 'easeInOut', delay: 0.85 }} />
                </g>
                <g fill="none" stroke="#0A100E" strokeWidth="1.4" strokeLinecap="round" strokeOpacity=".85">
                  <path d="M268 84 C300 120 344 150 394 190" />
                  <path d="M378 372 C368 330 382 282 394 216" />
                  <path d="M398 198 C416 190 432 182 452 172" />
                </g>

                {/* 水系与山体注记：一律横排正放，带描边底衬，压在任何底色上都能读清 */}
                <g className="map-labels">
                  <text className="map-label" x="20" y="118" fontSize="11.5" fill="#8FB8BE" letterSpacing="5">杭 州 湾</text>
                  <text className="map-label" x="520" y="152" fontSize="11.5" fill="#8FB8BE" letterSpacing="6">东 海</text>
                  <text className="map-label" x="292" y="132" fontSize="10.5" fill="#8FB8BE" letterSpacing="3">姚 江</text>
                  <text className="map-label" x="426" y="150" fontSize="10.5" fill="#8FB8BE" letterSpacing="3">甬 江</text>
                  <text className="map-label" x="392" y="240" fontSize="10.5" fill="#AEBAB0" letterSpacing="2">三江口</text>
                  <text className="map-label" x="252" y="320" fontSize="11.5" fill="#9BB79D" letterSpacing="4">四 明 山</text>
                </g>

                {pins.map((p) => {
                  const on = active === p.key;
                  return (
                    <g
                      key={p.key}
                      className={`map-pin${on ? ' on' : ''}`}
                      tabIndex={0}
                      role="button"
                      aria-label={`${p.label}点位`}
                      aria-pressed={on}
                      onClick={() => setActive(p.key)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setActive(p.key);
                        }
                      }}
                    >
                      <motion.circle
                        cx={p.x} cy={p.y} fill="#C9A961"
                        animate={{ r: on ? 17 : 11, opacity: on ? 0.26 : 0.15 }}
                        transition={{ duration: 0.32, ease: EASE }}
                      />
                      {on && (
                        <motion.circle
                          cx={p.x} cy={p.y} fill="none" stroke="#C9A961" strokeWidth="1"
                          initial={{ r: 10, opacity: 0.4 }}
                          animate={{ r: 30, opacity: 0 }}
                          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
                        />
                      )}
                      <motion.circle
                        cx={p.x} cy={p.y} fill="#C9A961" stroke="#0A100E"
                        animate={{ r: on ? 7.5 : 6.5, strokeWidth: on ? 2.6 : 2 }}
                        transition={{ duration: 0.26, ease: EASE }}
                      />
                      <text className="pin-label" x={p.x + p.dx} y={p.y + p.dy}>{p.label}</text>
                    </g>
                  );
                })}
              </svg>
              <div className="map-compass" aria-hidden="true">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 5l3.2 9.5L12 12.4 8.8 14.5Z" fill="currentColor" stroke="none" />
                </svg>
              </div>
              <div className="map-scale" aria-hidden="true"><i />10 km</div>
    </>
  );

  return (
    <>
      <PageHero
        crumb="非遗地图"
        title="非遗地图"
        seal="图"
        lead="海曙 · 江北 · 鄞州 · 镇海 · 北仑 · 奉化 · 慈溪 · 余姚 · 宁海 · 象山——点击区县点位，查看当地国家级非遗项目与体验场馆。"
        icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth=".8" aria-hidden="true">{ICONS.map}</svg>}
      />

      <section className="sec">
        <div className="wrap">
          <SectionHead eyebrow="文 脉 分 布 图" title="文脉分布图" en="Cultural Map" note="十区县非遗点位 · 点击点位查看当地项目与体验场馆" />

          <div className="map-layout" data-source={source}>
            <div className="map-canvas">
              <AmapMap
                districts={list}
                selected={active}
                onSelect={setActive}
                fallback={sketchMap}
              />
            </div>

            <div className="district-panel">
              <div className="dp-card" aria-live="polite">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={d.key}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.3, ease: EASE }}
                  >
                    <div className="dp-head">
                      <div className="dp-seal" aria-hidden="true">{d.seal}</div>
                      <h3>{d.name}</h3>
                    </div>
                    <p>{d.desc}</p>
                    <ul className="dp-list">
                      {d.items.map((it, i) => (
                        <motion.li
                          key={it}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.3, ease: EASE, delay: 0.06 * i }}
                        >
                          {it}
                        </motion.li>
                      ))}
                    </ul>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="dp-chips" role="group" aria-label="选择区县">
                {list.map((x) => (
                  <button
                    key={x.key}
                    className={x.key === active ? 'on' : ''}
                    onClick={() => setActive(x.key)}
                    aria-pressed={x.key === active}
                  >
                    {x.name.replace(/[市区县]$/, '')}
                  </button>
                ))}
              </div>

              <div className="map-legend">
                <span><i style={{ background: '#C9A961' }} />区县非遗点位</span>
                <span><i style={{ background: '#8FB0B8' }} />三江汇流水系</span>
                <span><i style={{ background: '#5E8468' }} />四明山山脉</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Related
        items={[
          { title: '珍品鉴赏', sub: '高清珍品图录与匠作细节', href: 'treasure.html', icon: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{ICONS.vase}</svg> },
          { title: '路线推荐', sub: '跟着主题游线云游浙东', href: 'route.html', icon: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{ICONS.route}</svg> }
        ]}
      />
    </>
  );
}
