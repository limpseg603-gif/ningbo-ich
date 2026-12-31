# 宁波非遗数字展馆 · WebGIS 非遗数字展示平台

> 以越窑青瓷 × 宣纸墨韵为视觉体系的非遗数字展示平台：React 主站 + 微信小程序 + 地图可视化。

## 组成

| 模块 | 说明 |
|---|---|
| `web-react/` | React 19 + Vite 主站：首屏、珍品鉴赏、非遗地图、路线推荐、工艺拆解、细节页 |
| `miniprogram/` | 微信小程序版本（页面与数据同构） |
| `vision/` | 轻量 Web 展示页（`index.html`，本地双击可开） |

## 内容与特性

- 10 个宁波核心非遗 IP 专题：越窑青瓷、朱金漆木雕、泥金彩漆、金银彩绣、骨木镶嵌、天一阁古籍修复技艺、梁祝传说、布袋和尚传说、徐福东渡传说、红帮裁缝。
- 非遗地图：10 区县联动面板、4 条主题游线与行程时间轴。
- 响应式移动优先、WCAG 2.2 AA 无障碍、完整微交互；视觉 token 统一管理。
- 资源本地化，不依赖外部 CDN。

![主站视觉](web-react/public/og-cover.png)

## 快速开始

```bash
cd web-react
npm install
npm run dev        # 默认 http://localhost:5173
npm run build
```

小程序：用微信开发者工具打开 `miniprogram/` 目录。

## 目录

```
web-react/
  src/            页面、组件、数据与样式
  public/media/   非遗图片与音视频素材
miniprogram/      微信小程序源码
vision/           轻量展示页
```

## License

[MIT](LICENSE) © 2026 沈屹涵
