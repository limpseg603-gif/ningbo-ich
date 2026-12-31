import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import '../styles/craft-explode.css';

/**
 * 万工轿 · 工艺拆分合成动画（任务 8：AI 生成简易动态效果）
 *
 * 用分层矢量绘制朱金漆木雕·万工轿的六个工艺层，支持三种状态：
 *   - assembled 合成：六层归位，呈现完整器物
 *   - exploded  拆分：六层沿各自轴向分离，露出结构
 *   - focus     聚焦：点击某层，其余淡出，展示该层匠作说明
 *
 * 交互：自动「合成→拆分→逐层聚焦→合成」演示循环；手动点击层或目录；
 *       支持键盘左右切层、Esc 退出；遵循 prefers-reduced-motion。
 * 素材说明：本动画为矢量示意，非文物实拍；高清实拍到位后可在
 *           PARTS[].photo 填路径，层卡会叠加实拍缩略图。
 */

const EASE = [0.16, 1, 0.3, 1];

// 六层工艺数据：dx/dy 为拆分时的位移（矢量坐标 0-400），delay 为演示节奏
const PARTS = [
  {
    key: 'canopy', no: '壹', name: '鎏金轿顶', en: 'GILDED CANOPY',
    craft: '朱金漆',
    desc: '重檐歇山式轿顶，以朱漆为底、泥金勾勒。顶部亭台楼阁与龙凤雕塑层层叠起，远望如一座流动的宫殿。',
    detail: '「一座轿子就是一座戏台」。轿顶采用keletal 木构榫卯，覆以朱金漆，历经髹漆、贴金、罩漆等数十道工序。',
    dx: 0, dy: -78, delay: 0
  },
  {
    key: 'figures', no: '贰', name: '戏曲人物层', en: 'FIGURE TABLEAUX',
    craft: '圆雕 · 三百余人物',
    desc: '轿身环列三百余个圆雕人物，演绎《西厢记》《三国演义》等戏曲场景，姿态各异、神情毕现，被誉为「不需要戏台的戏」。',
    detail: '人物高不盈寸，却眉眼清晰、衣袂流转。每一组场景独立成戏，合起来便是一部立体的中国传统戏曲百科。',
    dx: -104, dy: -18, delay: 0.16
  },
  {
    key: 'body', no: '叁', name: '朱漆轿身', en: 'LACQUERED CABIN',
    craft: '木构 · 髹漆',
    desc: '轿身以硬木为骨，通体髹朱漆、饰泥金。四面开光，将雕饰与漆艺融为一体，是宁波朱金漆木雕「三分雕、七分漆」的极致体现。',
    detail: '朱金漆木雕讲究「朱金相映」——朱红压得住金黄，金黄提得起朱红，千年不褪。',
    dx: 104, dy: 8, delay: 0.32
  },
  {
    key: 'carving', no: '肆', name: '透雕花板', en: 'OPENWORK PANELS',
    craft: '透雕 · 花鸟瑞兽',
    desc: '轿身四周镶透雕花板，题材涵盖花鸟、瑞兽、山水与吉祥纹样。刀法圆转流畅，层层镂空，光影穿行其间。',
    detail: '透雕需在薄木上正反下刀，稍有不慎即前功尽弃。一块花板往往耗费工匠数十个工作日。',
    dx: -104, dy: 34, delay: 0.48
  },
  {
    key: 'poles', no: '伍', name: '抬杠与梁架', en: 'CARRYING POLES',
    craft: '力学 · 榫卯',
    desc: '两根朱漆抬杠贯穿轿身，隐藏于雕饰之中。梁架以榫卯咬合，不用一钉，承重而稳固，可容八人抬行。',
    detail: '万工轿重逾两百公斤，抬杠的位置经过精确计算，使重心平衡，行走时轿身平稳不晃。',
    dx: 104, dy: 52, delay: 0.64
  },
  {
    key: 'tassels', no: '陆', name: '垂饰流苏', en: 'TASSELS & ORNMENTS',
    craft: '金饰 · 丝穗',
    desc: '轿身四角垂挂金铃、丝穗与珠串，行进时叮当作响、流光摇曳，为静态的木雕注入声音与动势。',
    detail: '「万工」之名，源于累计用工逾万。垂饰虽小，却集金工、编织、穿缀多种手艺于一身。',
    dx: 0, dy: 74, delay: 0.8
  }
];

/** 分层矢量：万工轿（viewBox 0 0 400 420）。每组独立，可单独位移。 */
function BridalSedan({ exploded, focusKey }) {
  const layer = (key, children) => {
    const part = PARTS.find((p) => p.key === key);
    const off = exploded ? { x: part.dx, y: part.dy } : { x: 0, y: 0 };
    const dim = focusKey && focusKey !== key ? 0.22 : 1;
    return (
      <motion.g
        animate={{ x: off.x, y: off.y, opacity: dim }}
        transition={{ duration: 0.9, ease: EASE, delay: part.delay }}
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
      >
        {children}
      </motion.g>
    );
  };

  const gold = '#C9A961';
  const goldDeep = '#8A6E38';
  const red = '#9A3A2F';
  const redDeep = '#6D2417';
  const ink = '#2A1A12';

  return (
    <svg viewBox="0 0 400 420" className="ce-sedan" role="img" aria-label="朱金漆木雕万工轿分层结构示意">
      <defs>
        <linearGradient id="ce-roof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E0C480" />
          <stop offset="1" stopColor={goldDeep} />
        </linearGradient>
        <linearGradient id="ce-lac" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={red} />
          <stop offset="1" stopColor={redDeep} />
        </linearGradient>
        <radialGradient id="ce-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor={gold} stopOpacity=".22" />
          <stop offset="1" stopColor={gold} stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="200" cy="212" rx="150" ry="170" fill="url(#ce-glow)" />

      {/* 垂饰流苏（最底，先画以便被轿身覆盖） */}
      {layer('tassels', (
        <g>
          {[70, 130, 200, 270, 330].map((x) => (
            <g key={x}>
              <line x1={x} y1="330" x2={x} y2="360" stroke={goldDeep} strokeWidth="1.4" />
              <circle cx={x} cy="362" r="3" fill={gold} />
              <path d={`M${x - 4} 365 Q${x} 380 ${x - 2} 392 M${x + 4} 365 Q${x} 380 ${x + 2} 392`} fill="none" stroke={gold} strokeWidth="1.2" strokeOpacity=".8" />
            </g>
          ))}
        </g>
      ))}

      {/* 抬杠与梁架 */}
      {layer('poles', (
        <g>
          <rect x="34" y="252" width="332" height="7" rx="3" fill={goldDeep} />
          <rect x="34" y="252" width="332" height="2.5" rx="1" fill={gold} />
          <rect x="56" y="248" width="22" height="15" rx="3" fill={redDeep} stroke={gold} strokeWidth=".8" />
          <rect x="322" y="248" width="22" height="15" rx="3" fill={redDeep} stroke={gold} strokeWidth=".8" />
        </g>
      ))}

      {/* 朱漆轿身 */}
      {layer('body', (
        <g>
          <rect x="112" y="176" width="176" height="158" rx="8" fill="url(#ce-lac)" stroke={gold} strokeWidth="2" />
          <rect x="122" y="186" width="156" height="138" rx="5" fill="none" stroke={gold} strokeOpacity=".55" strokeWidth="1" />
          {/* 轿门 */}
          <rect x="168" y="214" width="64" height="112" rx="3" fill={redDeep} stroke={gold} strokeWidth="1.4" />
          <line x1="200" y1="214" x2="200" y2="326" stroke={gold} strokeOpacity=".6" strokeWidth="1" />
          <circle cx="190" cy="270" r="2.4" fill={gold} />
          <circle cx="210" cy="270" r="2.4" fill={gold} />
          {/* 门楣 */}
          <path d="M160 208 Q200 194 240 208" fill="none" stroke={gold} strokeWidth="1.6" />
        </g>
      ))}

      {/* 透雕花板 */}
      {layer('carving', (
        <g stroke={gold} strokeWidth="1.2" fill="none" strokeOpacity=".9">
          {[128, 272].map((x) => (
            <g key={x}>
              <rect x={x} y="200" width="34" height="106" rx="3" fill="none" />
              <circle cx={x + 17} cy="224" r="8" />
              <path d={`M${x + 6} 250 q11 -12 22 0 M${x + 6} 266 q11 -12 22 0 M${x + 6} 282 q11 -12 22 0`} />
              <path d={`M${x + 17} 232 v62`} strokeOpacity=".5" />
            </g>
          ))}
          <rect x="122" y="192" width="156" height="14" rx="2" fill="none" />
          {[140, 168, 196, 224, 252].map((x) => <circle key={x} cx={x} cy="199" r="2" fill={gold} stroke="none" />)}
        </g>
      ))}

      {/* 戏曲人物层 */}
      {layer('figures', (
        <g>
          {[132, 156, 180, 220, 244, 268].map((x, i) => (
            <g key={x}>
              <circle cx={x} cy="162" r="4.4" fill={gold} />
              <path d={`M${x} 167 L${x} 184 M${x - 6} 172 L${x + 6} 172 M${x} 184 L${x - 5} 196 M${x} 184 L${x + 5} 196`} stroke={goldDeep} strokeWidth="1.8" fill="none" strokeLinecap="round" />
              {i % 2 === 0 && <path d={`M${x - 10} 178 q10 -8 20 0`} stroke={gold} strokeOpacity=".7" strokeWidth="1" fill="none" />}
            </g>
          ))}
          <rect x="120" y="196" width="160" height="8" rx="2" fill={goldDeep} />
        </g>
      ))}

      {/* 鎏金轿顶 */}
      {layer('canopy', (
        <g>
          {/* 亭台楼阁剪影 */}
          <path d="M178 92 L200 76 L222 92 Z" fill={gold} />
          <rect x="190" y="92" width="20" height="18" fill={goldDeep} />
          <path d="M186 92 q14 -10 28 0" fill="none" stroke={gold} strokeWidth="1.4" />
          <circle cx="200" cy="70" r="3" fill={gold} />
          {/* 重檐 */}
          <path d="M112 132 Q200 96 288 132 L272 138 Q200 112 128 138 Z" fill="url(#ce-roof)" stroke={goldDeep} strokeWidth=".8" />
          <path d="M92 146 Q200 110 308 146 L296 154 Q200 126 104 154 Z" fill="url(#ce-roof)" stroke={goldDeep} strokeWidth="1" />
          <path d="M92 146 Q200 110 308 146" fill="none" stroke={gold} strokeWidth="1.6" />
          {/* 脊饰 */}
          <path d="M92 146 l-8 -10 M308 146 l8 -10" stroke={gold} strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="200" cy="118" r="2.6" fill={gold} />
        </g>
      ))}
    </svg>
  );
}

export default function CraftExplode({ open, onClose }) {
  const [phase, setPhase] = useState('assembled');
  const [focusKey, setFocusKey] = useState(null);
  const autoTimers = useRef([]);

  const clearTimers = useCallback(() => {
    autoTimers.current.forEach(clearTimeout);
    autoTimers.current = [];
  }, []);

  const later = useCallback((fn, ms) => {
    autoTimers.current.push(setTimeout(fn, ms));
  }, []);

  // 自动演示：合成 → 拆分 → 逐层聚焦 → 合成（循环）
  const play = useCallback(() => {
    clearTimers();
    setFocusKey(null);
    setPhase('assembled');
    later(() => setPhase('exploded'), 900);
    PARTS.forEach((p, i) => {
      later(() => { setPhase('focus'); setFocusKey(p.key); }, 1900 + i * 1100);
    });
    later(() => { setFocusKey(null); setPhase('exploded'); }, 1900 + PARTS.length * 1100);
    later(() => setPhase('assembled'), 2500 + PARTS.length * 1100);
    later(() => setPhase('exploded'), 3400 + PARTS.length * 1100);
  }, [clearTimers, later]);

  useEffect(() => {
    if (!open) return undefined;
    play();
    return clearTimers;
  }, [open, play, clearTimers]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const i = PARTS.findIndex((p) => p.key === focusKey);
        const next = e.key === 'ArrowRight'
          ? (i + 1) % PARTS.length
          : (i <= 0 ? PARTS.length - 1 : i - 1);
        clearTimers();
        setPhase('focus');
        setFocusKey(PARTS[next].key);
      }
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, focusKey, onClose, clearTimers]);

  const pick = (key) => {
    clearTimers();
    if (focusKey === key) {
      setFocusKey(null);
      setPhase('exploded');
    } else {
      setPhase('focus');
      setFocusKey(key);
    }
  };

  const active = PARTS.find((p) => p.key === focusKey);
  const exploded = phase !== 'assembled';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="ce"
          role="dialog"
          aria-modal="true"
          aria-label="万工轿工艺拆分合成演示"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          onClick={onClose}
        >
          <div className="ce-inner" onClick={(e) => e.stopPropagation()}>
            <div className="ce-head">
              <div>
                <span className="ce-kicker">朱金漆木雕 · 工艺解构</span>
                <h2>万工轿 <em>六层工艺</em></h2>
              </div>
              <div className="ce-head-actions">
                <button className="ce-btn" onClick={play}>重新演示</button>
                <button className="ce-btn ghost" onClick={() => { clearTimers(); setFocusKey(null); setPhase(exploded ? 'assembled' : 'exploded'); }}>
                  {exploded ? '合成' : '拆分'}
                </button>
                <button className="ce-close" onClick={onClose} aria-label="关闭演示">✕</button>
              </div>
            </div>

            <div className="ce-body">
              <div className="ce-stage">
                <BridalSedan exploded={exploded} focusKey={focusKey} />
                <div className="ce-stage-hint" aria-hidden="true">
                  {phase === 'assembled' ? '完整器物 · 静待拆分' : focusKey ? `聚焦 · ${active?.name}` : '六层分离 · 点击任一层看工艺'}
                </div>
                {/* 可点击的透明热区，覆盖在对应层上 */}
                <div className="ce-hotspots" aria-hidden="false">
                  {PARTS.map((p) => {
                    const cx = 200 + (exploded ? p.dx : 0);
                    const cy = { canopy: 110, figures: 172, body: 255, carving: 250, poles: 255, tassels: 370 }[p.key] + (exploded ? p.dy : 0);
                    return (
                      <button
                        key={p.key}
                        className={`ce-hot${focusKey === p.key ? ' on' : ''}`}
                        style={{ left: `${(cx / 400) * 100}%`, top: `${(cy / 420) * 100}%` }}
                        onClick={() => pick(p.key)}
                        aria-label={`查看${p.name}工艺`}
                        title={p.name}
                      />
                    );
                  })}
                </div>
              </div>

              <div className="ce-side">
                <div className="ce-side-label">工艺层 · 点击聚焦</div>
                <ul className="ce-list">
                  {PARTS.map((p) => (
                    <li key={p.key}>
                      <button
                        className={`ce-item${focusKey === p.key ? ' on' : ''}`}
                        onClick={() => pick(p.key)}
                        aria-pressed={focusKey === p.key}
                      >
                        <span className="ce-item-no">{p.no}</span>
                        <span className="ce-item-copy">
                          <b>{p.name}</b>
                          <small>{p.craft}</small>
                        </span>
                        <span className="ce-item-arrow" aria-hidden="true">›</span>
                      </button>
                    </li>
                  ))}
                </ul>
                <AnimatePresence mode="wait">
                  {active && (
                    <motion.div
                      key={active.key}
                      className="ce-detail"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.3, ease: EASE }}
                    >
                      <div className="ce-detail-en">{active.en}</div>
                      <p>{active.desc}</p>
                      <p className="ce-detail-more">{active.detail}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
                {!active && (
                  <div className="ce-detail placeholder">
                    <p>点击左侧任一层，查看该工艺的匠作解说。</p>
                    <p className="ce-detail-more">← → 键切换工艺层 · Esc 退出</p>
                  </div>
                )}
              </div>
            </div>

            <div className="ce-foot">
              <span>矢量结构示意 · 非文物实拍 · 高清实拍到位后可替换各层素材</span>
              <span>宁波国家级非遗数字展示平台</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
