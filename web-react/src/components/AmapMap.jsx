import { useEffect, useRef, useState } from 'react';
import AMapLoader from '@amap/amap-jsapi-loader';
import { districtGeo, NINGBO_VIEW } from '../data/geo.js';

/**
 * 高德底图 + 自制金线点位。
 * 缺少 Key、加载失败或超时，都把 fallback（原有写意 SVG）原样交出，保证页面不空。
 */
const KEY = import.meta.env.VITE_AMAP_KEY || '';
const SECURITY = import.meta.env.VITE_AMAP_SECURITY || '';
const LOAD_TIMEOUT = 9000;

export default function AmapMap({ districts, selected, onSelect, fallback }) {
  const boxRef = useRef(null);
  const mapRef = useRef(null);
  const pinsRef = useRef(new Map());
  const selectRef = useRef(onSelect);
  const [status, setStatus] = useState(KEY ? 'loading' : 'nokey');

  selectRef.current = onSelect;

  useEffect(() => {
    if (!KEY) return undefined;
    let cancelled = false;
    let map = null;
    let timer = 0;

    (async () => {
      try {
        if (SECURITY) window._AMapSecurityConfig = { securityJsCode: SECURITY };

        const loaded = AMapLoader.load({ key: KEY, version: '2.0' });
        const timeout = new Promise((_, reject) => {
          timer = window.setTimeout(() => reject(new Error('amap timeout')), LOAD_TIMEOUT);
        });
        const AMap = await Promise.race([loaded, timeout]);
        if (cancelled || !boxRef.current) return;

        map = new AMap.Map(boxRef.current, {
          zoom: NINGBO_VIEW.zoom,
          center: NINGBO_VIEW.center,
          mapStyle: 'amap://styles/dark',
          viewMode: '2D',
          zooms: [8, 13],
          features: ['bg', 'road', 'water', 'building'],
          showLabel: true,
          resizeEnable: true,
          dragEnable: true,
          scrollWheel: false,
          doubleClickZoom: true,
          jogEnable: false
        });

        map.setLimitBounds?.(new AMap.Bounds(NINGBO_VIEW.bounds[0], NINGBO_VIEW.bounds[1]));

        districts.forEach((d) => {
          const g = districtGeo[d.key];
          if (!g) return;
          const el = document.createElement('button');
          el.type = 'button';
          el.className = `am-pin${selected === d.key ? ' on' : ''}`;
          el.setAttribute('aria-label', `${d.name}的非遗点位`);
          el.innerHTML = `<span class="am-pin-seal">${d.seal}</span><span class="am-pin-label">${g.label}</span>`;
          el.addEventListener('click', (e) => {
            e.stopPropagation();
            selectRef.current?.(d.key);
          });

          const marker = new AMap.Marker({
            position: [g.lng, g.lat],
            content: el,
            anchor: 'center',
            zIndex: 120
          });
          map.add(marker);
          pinsRef.current.set(d.key, el);
        });

        map.on('complete', () => {
          if (!cancelled) setStatus('ready');
        });
        // 兜底：某些环境下 complete 不触发
        window.setTimeout(() => {
          if (!cancelled) setStatus((s) => (s === 'loading' ? 'ready' : s));
        }, 1500);
      } catch (err) {
        if (!cancelled) {
          console.warn('[amap] 加载失败，回退到写意地图', err?.message || err);
          setStatus('error');
        }
      } finally {
        if (timer) window.clearTimeout(timer);
      }
    })();

    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
      pinsRef.current.clear();
      try {
        map?.destroy?.();
      } catch {
        /* 忽略销毁异常 */
      }
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 选中态直接改点位 class，不重建地图
  useEffect(() => {
    pinsRef.current.forEach((el, key) => {
      el.classList.toggle('on', key === selected);
    });
  }, [selected]);

  if (status === 'nokey' || status === 'error') {
    return (
      <>
        {fallback}
        <p className="amap-fallback-note">
          {status === 'nokey'
            ? '示意底图 · 十区县点位据宁波市行政区划简绘'
            : '底图暂时不可用 · 当前为写意示意'}
        </p>
      </>
    );
  }

  return (
    <div className={`amap-shell${status === 'ready' ? ' ready' : ''}`}>
      <div ref={boxRef} className="amap-box" />
      <div className="amap-frame" aria-hidden="true">
        <span className="amap-corner tl" />
        <span className="amap-corner tr" />
        <span className="amap-corner bl" />
        <span className="amap-corner br" />
      </div>
      {status === 'loading' && (
        <div className="amap-veil" role="status">
          <span className="amap-spinner" aria-hidden="true" />
          正在载入实景地图…
        </div>
      )}
    </div>
  );
}
