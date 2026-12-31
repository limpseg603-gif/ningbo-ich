import { useRef } from 'react';
import { motion } from 'motion/react';
import { gsap, useGSAP } from '../lib/gsap.js';

const EASE = [0.16, 1, 0.3, 1];

const copyV = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.24 } }
};

const lineV = {
  hidden: { opacity: 0, y: 12, clipPath: 'inset(0 0 100% 0)' },
  show: {
    opacity: 1,
    y: 0,
    clipPath: 'inset(0 0 0% 0)',
    transition: { duration: 0.68, ease: EASE }
  }
};

export default function Hero() {
  const sectionRef = useRef(null);

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      gsap.utils.toArray('.meta b').forEach((el) => {
        const target = Number(el.textContent) || 0;
        const counter = { v: 0 };
        gsap.to(counter, {
          v: target,
          duration: 1.4,
          ease: 'power2.out',
          delay: 1.0,
          onUpdate: () => {
            el.textContent = String(Math.round(counter.v));
          }
        });
      });

      gsap.to('.bg-seal', {
        y: -140,
        ease: 'none',
        scrollTrigger: { trigger: sectionRef.current, start: 'top top', end: 'bottom top', scrub: true }
      });

      gsap.to('.vessel', {
        y: 46,
        rotation: 4,
        ease: 'none',
        scrollTrigger: { trigger: sectionRef.current, start: 'top top', end: 'bottom top', scrub: true }
      });
    },
    { scope: sectionRef }
  );

  return (
    <section className="hero" id="home" aria-label="首屏视觉区" ref={sectionRef}>
      <div className="bg-seal" aria-hidden="true">瓷</div>
      <div className="wrap hero-grid">
        <div className="hero-left">
          <motion.div
            className="hero-rule"
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ duration: 0.68, ease: EASE, delay: 0.09 }}
            aria-hidden="true"
          />

          <motion.div variants={copyV} initial="hidden" animate="show">
            <motion.span className="eyebrow" variants={lineV}>浙东文脉 · 非遗长卷</motion.span>
            <motion.h1 variants={lineV}>
              宁波<span className="em">国家级</span>非遗
            </motion.h1>
            <motion.div className="subtitle shiny" variants={lineV}>云游浙东文脉</motion.div>
            <motion.div className="rule" variants={lineV} aria-hidden="true" />
            <motion.p className="desc" variants={lineV}>
              从越窑青瓷的千年秘色，到朱金漆木雕的浙东匠心；从天一阁的妙手补书，到梁祝传说的千古吟唱——于此，徐徐展开宁波非物质文化遗产的长卷。
            </motion.p>
            <motion.div className="meta" variants={lineV}>
              <div><b>10</b><span>核心非遗 IP</span></div>
              <div><b>10</b><span>区县分布</span></div>
              <div><b>4</b><span>主题游线</span></div>
            </motion.div>
            <motion.div className="btns" variants={lineV}>
              <motion.a
                className="btn primary"
                href="#carousel"
                whileHover={{ y: -2 }}
                whileTap={{ y: 0, scale: 0.97 }}
                transition={{ duration: 0.24, ease: EASE }}
              >
                必看非遗专题
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </motion.a>
              <motion.a
                className="btn ghost"
                href="map.html"
                whileHover={{ y: -2 }}
                whileTap={{ y: 0, scale: 0.97 }}
                transition={{ duration: 0.24, ease: EASE }}
              >
                打开非遗地图
              </motion.a>
            </motion.div>
          </motion.div>
        </div>

        <div className="hero-art" role="img" aria-label="越窑秘色瓷碗插画">
          <motion.div
            className="pool"
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.4, ease: EASE }}
          />
          <motion.div
            className="hero-column"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.64 }}
          >
            浙东文脉 · 千年秘色
          </motion.div>

          <motion.svg
            className="vessel"
            viewBox="0 0 300 280"
            aria-hidden="true"
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 55, damping: 18, delay: 0.3 }}
          >
            <defs>
              <linearGradient id="glazeV" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#CFDFD3" />
                <stop offset=".32" stopColor="#8AA99B" />
                <stop offset=".66" stopColor="#456A5C" />
                <stop offset="1" stopColor="#16261F" />
              </linearGradient>
              <radialGradient id="rimG" cx="50%" cy="42%" r="65%">
                <stop offset="0" stopColor="#1C2E26" />
                <stop offset=".7" stopColor="#335049" />
                <stop offset="1" stopColor="#517B6C" />
              </radialGradient>
              <linearGradient id="spec" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#ffffff" stopOpacity=".5" />
                <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
              </linearGradient>
              <filter id="soft" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="6" />
              </filter>
            </defs>

            <ellipse cx="150" cy="234" rx="118" ry="17" fill="#142019" opacity=".22" filter="url(#soft)" />
            <path d="M50 96 C50 152 95 204 150 204 C205 204 250 152 250 96 C250 96 205 112 150 112 C95 112 50 96 50 96 Z" fill="url(#glazeV)" />
            <path d="M120 200 C124 214 176 214 180 200 C176 208 124 208 120 200 Z" fill="#16261F" opacity=".85" />
            <ellipse cx="150" cy="98" rx="100" ry="22" fill="url(#rimG)" />
            <ellipse cx="150" cy="98" rx="100" ry="22" fill="none" stroke="#D7E6DD" strokeOpacity=".55" strokeWidth="1.4" />
            <ellipse cx="150" cy="100" rx="84" ry="16" fill="#13201B" opacity=".55" />
            <g stroke="#13201B" strokeOpacity=".18" strokeWidth="1.1" fill="none">
              <path d="M92 120 C96 150 100 178 104 196" />
              <path d="M124 116 C126 150 128 180 130 200" />
              <path d="M152 116 C152 150 152 180 152 202" />
              <path d="M180 120 C178 150 176 178 172 196" />
              <path d="M212 128 C206 152 198 176 192 194" />
            </g>
            <g stroke="#13201B" strokeOpacity=".14" strokeWidth=".8" fill="none" strokeLinecap="round">
              <path d="M70 118 L98 140 L92 174 M98 140 L132 126" />
              <path d="M176 122 L204 146 L196 176 M204 146 L236 132" />
              <path d="M150 150 L150 188 M126 172 L150 184 L176 168" />
            </g>
            <path d="M76 116 C84 158 108 184 138 190" stroke="url(#spec)" strokeWidth="9" fill="none" strokeLinecap="round" />
            <ellipse cx="186" cy="128" rx="20" ry="34" fill="#ffffff" opacity=".10" filter="url(#soft)" />
          </motion.svg>
        </div>
      </div>
      <div className="scroll-hint" aria-hidden="true">
        <div className="mouse" />
        向下探索
      </div>
    </section>
  );
}
