import { useEffect, useMemo, useState } from 'react';

/**
 * 液态玻璃的折射层
 * ------------------------------------------------------------------
 * 和 12-02 那版被删掉的做法相比，差别只有一条，但决定成败：
 *   位移图中心必须为「零位移」，弯折只发生在边缘环带。
 * 旧版用一张整块都在位移的图（feDisplacementMap scale=26），
 * 卡内文字与背景一起被掰弯，于是出现重影、发灰。
 *
 * 做法（按上游通行实现）：
 *   1. 逐像素算到圆角矩形边界的距离 d（内部为正）；
 *   2. t = 1 - smoothstep(0, band, d)：只在外圈 band 宽度内 t>0，中心 t=0；
 *   3. 采样坐标向中心收缩 (1 - t * strength)：边缘取样更靠内 → 放大 + 弯折；
 *   4. 把位移量归一化到 0–255 写进 R/G，scale 取真实最大位移的两倍。
 *
 * 兼容性：backdrop-filter 引用 SVG 滤镜只有 Chromium 认。
 * Safari / Firefox 会「接受属性但静默丢掉」，玻璃直接变成裸半透明——
 * 比不启用更差。所以默认全关，只有检出 Blink 才给 html 打 data-lg="on"。
 */

const BLINK =
  typeof navigator !== 'undefined' &&
  /Chrome\/|Chromium\/|Edg\//.test(navigator.userAgent) &&
  !/OPR\//.test(navigator.userAgent);

function smoothstep(e0, e1, x) {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

/** 生成一张和元素等大的位移图；band = 折射环带宽度，strength = 边缘收缩比例 */
function buildMap(w, h, radius, band, strength) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(w, h);
  const cx = w / 2;
  const cy = h / 2;

  const dxs = new Float32Array(w * h);
  const dys = new Float32Array(w * h);
  let maxAbs = 0.0001;

  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const px = x - cx;
      const py = y - cy;

      // 圆角矩形有符号距离：负值在内部
      const qx = Math.abs(px) - (w / 2 - radius);
      const qy = Math.abs(py) - (h / 2 - radius);
      const ax = Math.max(qx, 0);
      const ay = Math.max(qy, 0);
      const sdf = Math.hypot(ax, ay) + Math.min(Math.max(qx, qy), 0) - radius;

      const t = 1 - smoothstep(0, band, -sdf);
      const k = 1 - t * strength;

      const dx = px * k - px;
      const dy = py * k - py;
      const i = y * w + x;
      dxs[i] = dx;
      dys[i] = dy;
      if (Math.abs(dx) > maxAbs) maxAbs = Math.abs(dx);
      if (Math.abs(dy) > maxAbs) maxAbs = Math.abs(dy);
    }
  }

  const scale = maxAbs * 2;
  for (let i = 0; i < w * h; i += 1) {
    img.data[i * 4] = Math.round((dxs[i] / scale) * 255 + 127.5);
    img.data[i * 4 + 1] = Math.round((dys[i] / scale) * 255 + 127.5);
    img.data[i * 4 + 2] = 128;
    img.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return { url: canvas.toDataURL('image/png'), scale };
}

/**
 * @param {{ specs: Array<{id:string,w:number,h:number,radius?:number,band?:number,strength?:number}> }} props
 * 同一张图只对应一种尺寸；尺寸不同必须各给一条 spec，否则折射会与边缘错位。
 */
export default function LiquidGlassFilters({ specs }) {
  const [maps, setMaps] = useState(null);

  const key = useMemo(() => JSON.stringify(specs), [specs]);

  useEffect(() => {
    if (!BLINK) return;
    let cancelled = false;
    // 让首屏先完成绘制，避免与首帧抢主线程
    const id = window.setTimeout(() => {
      try {
        const next = {};
        specs.forEach((s) => {
          const { url, scale } = buildMap(s.w, s.h, s.radius ?? 26, s.band ?? 22, s.strength ?? 0.16);
          next[s.id] = { url, scale, w: s.w, h: s.h, bbox: s.units === 'bbox' };
        });
        if (!cancelled) {
          setMaps(next);
          document.documentElement.dataset.lg = 'on';
        }
      } catch (e) {
        // 生成失败就保持关闭，退回纯 CSS 光效（比露出一块裸半透明好）
        document.documentElement.dataset.lg = 'off';
      }
    }, 120);
    return () => {
      cancelled = true;
      window.clearTimeout(id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  if (!maps) return null;

  return (
    // 内联零尺寸兜底：该 SVG 只承载 <filter> 定义，不能参与任何布局。
    // 样式表缺失或加载顺序变化时，它退回默认 300×150，会把吸顶导航撑高（地图/路线/工艺页曾撑到 237px）。
    <svg
      className="lg-defs"
      aria-hidden="true"
      focusable="false"
      style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden', pointerEvents: 'none' }}
    >
      <defs>
        {Object.entries(maps).map(([id, m]) => (
          <filter
            key={id}
            id={`lg-${id}`}
            /* bbox 模式：滤镜区域与图源都用包围盒分数，元素多宽图就拉多宽，
               位移量按宽度等比换算。响应式卡片用它，一张图通吃所有宽度。 */
            x={m.bbox ? -0.06 : 0}
            y={m.bbox ? -0.06 : 0}
            width={m.bbox ? 1.12 : m.w}
            height={m.bbox ? 1.12 : m.h}
            filterUnits={m.bbox ? 'objectBoundingBox' : 'userSpaceOnUse'}
            primitiveUnits={m.bbox ? 'objectBoundingBox' : 'userSpaceOnUse'}
            colorInterpolationFilters="sRGB"
          >
            <feImage
              href={m.url}
              x="0"
              y="0"
              width={m.bbox ? 1 : m.w}
              height={m.bbox ? 1 : m.h}
              preserveAspectRatio="none"
              result="map"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="map"
              scale={m.bbox ? m.scale / m.w : m.scale}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        ))}
      </defs>
    </svg>
  );
}
