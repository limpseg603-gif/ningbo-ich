import { motion } from 'motion/react';

const EASE = [0.16, 1, 0.3, 1];

const cardV = {
  rest: { y: 0 },
  hover: { y: -6, transition: { duration: 0.36, ease: EASE } },
  tap: { y: -2, scale: 0.995, transition: { duration: 0.14 } }
};

const lineV = {
  rest: { opacity: 0, scaleX: 0.2 },
  hover: { opacity: 1, scaleX: 1, transition: { duration: 0.44, ease: EASE } }
};

const fillV = {
  rest: { clipPath: 'circle(0% at 50% 50%)' },
  hover: { clipPath: 'circle(75% at 50% 50%)', transition: { duration: 0.42, ease: EASE } }
};

const arrowV = {
  rest: { x: 0 },
  hover: { x: 5, transition: { duration: 0.24, ease: EASE } }
};

const ENTRIES = [
  {
    no: '01 — 图录',
    title: '珍品鉴赏',
    desc: '越窑青瓷、朱金漆木雕、泥金彩漆、金银彩绣、骨木镶嵌——高清图录与匠作细节，指尖细赏国宝纹样。',
    go: '进入鉴赏',
    href: 'treasure.html',
    icon: (
      <>
        <path d="M9 3h6M10 3c0 2-.8 3-2 4.2C6.6 8.6 6 10 6 12c0 2 .8 3.4 2 4.4M14 3c0 2 .8 3 2 4.2 1.4 1.4 2 2.8 2 4.8 0 2-.8 3.4-2 4.4M8 16.5c1.2 1 2.5 1.5 4 1.5s2.8-.5 4-1.5M9 20h6" />
      </>
    )
  },
  {
    no: '02 — 地图',
    title: '非遗地图',
    desc: '按区县定位非遗项目与传承地：海曙、慈城、鄞州、奉化、宁海、象山……一键找到身边的非遗坐标。',
    go: '打开地图',
    href: 'map.html',
    icon: (
      <>
        <path d="M12 21s-6.5-5.4-6.5-10a6.5 6.5 0 0 1 13 0C18.5 15.6 12 21 12 21Z" />
        <circle cx="12" cy="10.6" r="2.3" />
      </>
    )
  },
  {
    no: '03 — 游线',
    title: '路线推荐',
    desc: '青瓷溯源线、匠作体验线、古城文脉线、滨海传说线——一日 / 两日非遗主题游线，跟着路线云游浙东。',
    go: '查看路线',
    href: 'route.html',
    icon: (
      <>
        <circle cx="6" cy="19" r="2.2" />
        <circle cx="18" cy="5" r="2.2" />
        <path d="M8.2 19H14a4 4 0 0 0 0-8H9.5a3.5 3.5 0 0 1 0-6h6.3" />
      </>
    )
  }
];

export default function Entries() {
  return (
    <section className="entries-sec" id="entries" aria-label="快速服务入口">
      <div className="wrap">
        <motion.div
          className="sec-head center"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.68, ease: EASE }}
        >
          <div className="eyebrow">快 速 服 务 入 口</div>
          <h2>三大功能<span className="en">Three Ways to Explore</span></h2>
          <p>珍品鉴赏 · 非遗地图 · 路线推荐</p>
        </motion.div>

        <div className="entry-grid">
          {ENTRIES.map((e, i) => (
            <motion.a
              key={e.title}
              className="entry-card"
              href={e.href}
              variants={cardV}
              initial="rest"
              animate="rest"
              whileHover="hover"
              whileTap="tap"
              style={{ position: 'relative' }}
            >
              <motion.span className="top-line" variants={lineV} aria-hidden="true" />
              <div className="no">{e.no}</div>
              <div className="icon">
                <motion.span className="icon-fill" variants={fillV} aria-hidden="true" />
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  {e.icon}
                </svg>
              </div>
              <h3>{e.title}</h3>
              <p>{e.desc}</p>
              <span className="go">
                {e.go}
                <motion.svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" variants={arrowV} aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </motion.svg>
              </span>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}
