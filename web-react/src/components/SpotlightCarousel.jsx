import { useEffect, useRef, useState } from 'react';
import { vesselSvg } from '../data/vessels.js';
import { motifs } from '../data/ip.js';
import { photosFor } from '../data/photos.js';

/**
 * 聚光轮播：选中卡居中放大提亮，两侧依次缩小压缩；
 * 非选中卡只留器形与名称，选中卡浮出介绍。
 */
export default function SpotlightCarousel({ items, onOpen }) {
  const [active, setActive] = useState(0);
  const total = items.length;
  const wheel = useRef(null);

  useEffect(() => {
    setActive(0);
  }, [items]);

  useEffect(() => {
    const el = wheel.current;
    if (!el) return undefined;
    const onWheel = (e) => {
      if (Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      e.preventDefault();
      setActive((a) => Math.min(Math.max(a + (e.deltaY > 0 ? 1 : -1), 0), total - 1));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [total]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight') setActive((a) => Math.min(a + 1, total - 1));
      if (e.key === 'ArrowLeft') setActive((a) => Math.max(a - 1, 0));
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [total]);

  return (
    <div className="spot-wrap">
      <div className="spot-stage" ref={wheel}>
        {items.map((item, i) => {
          const off = i - active;
          const abs = Math.abs(off);
          const isOn = off === 0;
          const photo = photosFor(item.name);
          const x = off * 236;
          const scale = isOn ? 1 : Math.max(0.58, 0.84 - (abs - 1) * 0.08);
          const op = isOn ? 1 : Math.max(0.18, 0.6 - (abs - 1) * 0.16);
          return (
            <button
              key={item.name}
              className={`spot-card${isOn ? ' on' : ''}${photo ? ' has-photo' : ''}`}
              style={{
                transform: `translateX(calc(-50% + ${x}px)) scale(${scale})`,
                opacity: op,
                zIndex: 100 - abs
              }}
              onClick={() => (isOn ? onOpen?.(item, i) : setActive(i))}
              aria-label={isOn ? `查看 ${item.name} 详情` : `切换到 ${item.name}`}
              aria-current={isOn}
            >
              <span className="spot-tint" style={{ background: item.grad }} aria-hidden="true" />
              <span className="spot-visual">
                {photo ? (
                  <img
                    className="spot-photo"
                    src={photo.cover}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                  />
                ) : (
                  <span
                    className="spot-motif"
                    dangerouslySetInnerHTML={{ __html: vesselSvg(item.name) || motifs[item.motif] || motifs.seal }}
                  />
                )}
                <span className="spot-tag">{item.tag}</span>
              </span>
              <span className="spot-body">
                <span className="spot-no">{String(i + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}</span>
                <span className="spot-name">{item.name}</span>
                <span className="spot-desc">{item.desc}</span>
                <span className="spot-open">进入详情 →</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="spot-foot">
        <div className="spot-dots" role="tablist" aria-label="珍品切换">
          {items.map((it, i) => (
            <button
              key={it.name}
              className={`spot-dot${i === active ? ' on' : ''}`}
              onClick={() => setActive(i)}
              role="tab"
              aria-selected={i === active}
              aria-label={it.name}
            />
          ))}
        </div>
        <span className="spot-hint">点击两侧卡片切换 · 滚轮或方向键浏览</span>
      </div>
    </div>
  );
}
