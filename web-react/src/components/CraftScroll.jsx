import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { INK, Mountains, GroundWash } from '../data/inkScenes.jsx';
import '../styles/craft-page.css';

/**
 * 五大技艺 · 水墨长卷播放器
 *
 * 一张横卷按工序展开：远山留白固定，只做轻微视差；人物与器物随工序向左卷动。
 * 每景内部另有一层「活」的动效（火苗、烟气、水波、轮盘、人呼吸、镜头缓推），
 * 否则整段只有横移，看起来像一张静止的画。
 */

const W = 1200;
// 只取地平线以上的一段天：640 的画幅里，上方 190 是纯空纸，
// 裁掉之后卷面变成长条，人和器物才占得住画面。
const TOP = 190;
const H = 450;
const DWELL = 5200; // 每道工序停留
const SWIPE = { duration: 1.05, ease: [0.3, 0.72, 0.12, 1] };

const CN = ['一', '二', '三', '四', '五', '六', '七', '八'];

// 细部窗格：与特写画稿的 320×200 同比例
const GX = 288;
const GY = 180;

export default function CraftScroll({ craftKey = 'yueyao' }) {
  const data = INK[craftKey] || INK.yueyao;
  const steps = data.steps;
  const total = steps.length;
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(true);
  const [paused, setPaused] = useState(false); // 鼠标停在卷面上时暂缓
  const timer = useRef(0);

  useEffect(() => {
    setStep(0);
    setAuto(true);
  }, [craftKey]);

  useEffect(() => {
    if (!auto || paused || total < 2) return undefined;
    timer.current = window.setTimeout(() => {
      setStep((s) => (s + 1) % total);
    }, DWELL);
    return () => window.clearTimeout(timer.current);
  }, [auto, paused, step, total]);

  const pick = useCallback((i) => {
    window.clearTimeout(timer.current);
    setAuto(false);
    setStep(i);
  }, []);

  const go = useCallback(
    (d) => {
      window.clearTimeout(timer.current);
      setAuto(false);
      setStep((s) => (s + d + total) % total);
    },
    [total]
  );

  useEffect(() => {
    const onKey = (e) => {
      if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === ' ') {
        e.preventDefault();
        setAuto((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go]);

  const active = steps[step];
  const chars = `寧波非遺 · ${data.name}`.split('');
  const order = INK[craftKey] ? Object.keys(INK).indexOf(craftKey) : 0;

  return (
    <div className="ink">
      <div
        className="ink-paper"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <svg
          viewBox={`0 ${TOP} ${W} ${H}`}
          className="ink-svg"
          role="img"
          aria-label={`${data.name}工艺长卷：${active.name}`}
        >
          <defs>
            <linearGradient id="ink-paper-fill" x1="0" y1="0" x2="0.25" y2="1">
              <stop offset="0" stopColor="#F0E7D2" />
              <stop offset="0.55" stopColor="#E9DEC6" />
              <stop offset="1" stopColor="#DCCFB2" />
            </linearGradient>
            <radialGradient id="ink-vignette" cx="48%" cy="44%" r="74%">
              <stop offset="0.52" stopColor="#000000" stopOpacity="0" />
              <stop offset="1" stopColor="#6A5232" stopOpacity="0.2" />
            </radialGradient>
            <linearGradient id="ink-fade-x" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#000000" />
              <stop offset="0.05" stopColor="#FFFFFF" />
              <stop offset="0.95" stopColor="#FFFFFF" />
              <stop offset="1" stopColor="#000000" />
            </linearGradient>
            <mask id="ink-window">
              <rect x="0" y={TOP} width={W} height={H} fill="url(#ink-fade-x)" />
            </mask>
            {/* 一景一格：每景都裁在自己的 1200×450 里，
                否则镜头的缩放会把邻景边缘（挑担的人之类）带进画面 */}
            <clipPath id="ink-scene-clip">
              <rect x="0" y={TOP} width={W} height={H} />
            </clipPath>
            <clipPath id="ink-inset-clip">
              <rect x={46} y={TOP + H - 182} width={GX} height={GY} />
            </clipPath>
            <pattern id="ink-fiber" width="6" height="6" patternUnits="userSpaceOnUse">
              <path d="M0 6 L6 0" stroke="#B4A281" strokeOpacity="0.13" strokeWidth="0.6" />
            </pattern>
          </defs>

          <rect x="0" y={TOP} width={W} height={H} fill="url(#ink-paper-fill)" />

          <g mask="url(#ink-window)">
            {/* 远景：随工序轻微移动，制造「卷轴在走」的层次 */}
            <motion.g
              animate={{ x: -step * 56 }}
              transition={{ duration: 1.35, ease: SWIPE.ease }}
            >
              <Mountains />
              <GroundWash />
            </motion.g>

            {/* 前景：一景一段，整段向左卷过去 */}
            <motion.g
              animate={{ x: -step * W }}
              transition={SWIPE}
            >
              {steps.map((s, i) => {
                const shot = s.shot || {};
                /* 取景原点必须写成 px（用户单位），不能用 %：
                   viewBox 是 `0 190 1200 450`，Chrome 解析 transform-origin 的百分比时
                   只按 height 算、不加 viewBox 的 min-y，写 62% 会落到 y=279 而不是 y=469，
                   整卷的取景就会整体上移 190，画面上方空一大片留白。 */
                const ox = ((shot.ox == null ? 50 : shot.ox) * W) / 100;
                const oy = TOP + ((shot.oy == null ? 62 : shot.oy) * H) / 100;
                return (
                  <g
                    key={s.name}
                    transform={`translate(${i * W} 0)`}
                    aria-hidden={i !== step}
                    clipPath="url(#ink-scene-clip)"
                    className={`ink-scene${i === step ? ' on' : ''}`}
                  >
                    {/* 一景一个景别：全景 / 中景 / 近景 / 特写，靠 z 与取景原点切换 */}
                    <g
                      className="ink-cam"
                      style={{
                        '--cz': shot.z || 1,
                        '--ox': `${ox}px`,
                        '--oy': `${oy}px`
                      }}
                    >
                      {s.art}
                    </g>
                  </g>
                );
              })}
            </motion.g>
          </g>

          <rect x="0" y={TOP} width={W} height={H} fill="url(#ink-fiber)" opacity="0.5" />
          <rect x="0" y={TOP} width={W} height={H} fill="url(#ink-vignette)" />

          {/* 卷首题记与朱印 */}
          <g className="ink-inscription">
            {chars.map((ch, i) => (
              <text
                key={i}
                x={1146}
                y={TOP + 26 + i * 25}
                fontSize="17"
                fill="#3B342A"
                opacity=".62"
                textAnchor="middle"
              >
                {ch}
              </text>
            ))}
            <g transform={`translate(1146 ${TOP + 308})`}>
              <rect x="-15" y="-15" width="30" height="30" fill="#A2402D" opacity=".9" />
              <text x="0" y="7" fontSize="16" fill="#F3E7CE" textAnchor="middle">
                甬
              </text>
            </g>
            <path d={`M1146 ${TOP + 338} v38`} stroke="#3B342A" strokeOpacity=".28" strokeWidth="1" />
            <text x={1146} y={TOP + 398} fontSize="10" fill="#3B342A" opacity=".45" textAnchor="middle" letterSpacing="2">
              {`其${CN[order] || '一'}`}
            </text>
          </g>

          {/* 演示状态角标：让人一眼知道它在播 */}
          <g transform={`translate(64 ${TOP + 30})`} className="ink-live">
            <circle cx="0" cy="-4" r="3.4" fill="#A2402D" opacity={auto && !paused ? 1 : 0.32} className={auto && !paused ? 'ink-live-dot' : undefined} />
            <text x="12" y="0" fontSize="10" fill="#3B342A" opacity=".5" letterSpacing="1.6">
              {auto ? (paused ? '悬停暂停' : '演示中') : '手动翻阅'}
            </text>
            <text x="12" y="18" fontSize="9" fill="#3B342A" opacity=".32" letterSpacing="1.2">
              {`${String(step + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`}
            </text>
          </g>

          <path d={`M26 ${TOP + 22} H${W - 26} V${TOP + H - 22} H26 Z`} fill="none" stroke="#8C7A56" strokeOpacity="0.28" strokeWidth="1" />

          {/* 细部：把这一步最关键的一处放大摆在角上 */}
          <AnimatePresence>
            {active.detail && (
              <motion.g
                key={active.detail.title}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1], delay: 0.35 }}
              >
                <text x={46} y={TOP + H - 194} fontSize="9.5" fill="#3B342A" opacity=".5" letterSpacing="2.4">
                  细 部
                </text>
                <text x={92} y={TOP + H - 194} fontSize="10" fill="#8A3A2E" opacity=".8" letterSpacing="1.6">
                  {active.detail.title}
                </text>
                <path
                  d={`M46 ${TOP + H - 186} h46`}
                  stroke="#A2402D"
                  strokeOpacity=".45"
                  strokeWidth="1"
                />
                <rect x={52} y={TOP + H - 176} width={GX} height={GY} fill="#2A2118" opacity=".22" />
                <g clipPath="url(#ink-inset-clip)">
                  {/* 先铺一层纸：不然底下的山与地会透上来，特写就淡了 */}
                  <rect x={46} y={TOP + H - 182} width={GX} height={GY} fill="#EFE6D0" />
                  <svg x={46} y={TOP + H - 182} width={GX} height={GY} viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice">
                    {active.detail.art}
                  </svg>
                </g>
                <rect
                  x={46}
                  y={TOP + H - 182}
                  width={GX}
                  height={GY}
                  fill="none"
                  stroke="#8C7A56"
                  strokeOpacity=".55"
                  strokeWidth="1"
                />
                <text
                  x={46 + GX - 8}
                  y={TOP + H - 182 + GY - 8}
                  fontSize="9"
                  textAnchor="end"
                  fill="#F0E7D2"
                  opacity=".55"
                  letterSpacing="1.4"
                >
                  MACRO
                </text>
              </motion.g>
            )}
          </AnimatePresence>
        </svg>

        <div className="ink-progress" aria-hidden="true">
          <span style={{ width: `${((step + 1) / total) * 100}%` }} />
        </div>
      </div>

      <div className="ink-hud">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${craftKey}-${step}`}
            className="ink-cap"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="ink-cap-head">
              <span className="ink-cap-no">{String(step + 1).padStart(2, '0')}</span>
              <h3>{active.name}</h3>
              <span className="ink-cap-en">{active.en}</span>
            </div>
            <p>{active.caption}</p>
            {active.detail && (
              <p className="ink-detail-note">
                <span>细部 · {active.detail.title}</span>
                {active.detail.note}
              </p>
            )}
            {active.points && (
              <ul className="ink-points">
                {active.points.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="ink-ctrl">
          <button className="ink-btn" onClick={() => go(-1)} aria-label="上一道工序">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 5 8 12l7 7" />
            </svg>
          </button>
          <button className="ink-btn wide" onClick={() => setAuto((v) => !v)} aria-pressed={auto}>
            {auto ? '暂停' : '继续'}
            <span className={`ink-dot${auto ? ' on' : ''}`} aria-hidden="true" />
          </button>
          <button className="ink-btn" onClick={() => go(1)} aria-label="下一道工序">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      <ol className="ink-rail" aria-label="工序列表">
        {steps.map((s, i) => (
          <li key={s.name}>
            <button
              className={`ink-step${i === step ? ' on' : ''}`}
              onClick={() => pick(i)}
              aria-current={i === step ? 'step' : undefined}
            >
              <span className="ink-step-no">{String(i + 1).padStart(2, '0')}</span>
              <span className="ink-step-name">{s.name}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
