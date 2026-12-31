/**
 * 演示内容数据（任务 12 / 13：资讯公告 + 优秀创作展示）
 *
 * ⚠️ 内容性质：以下条目均为【演示样例】，用于填充板块版式与交互，
 *    不代表已发生的真实新闻或已征集的真实作品。
 *    上线前须由团队核实并替换为经确认的真实内容（详见 docs/素材与外联准备清单.md）。
 *    数据层与展示层解耦，替换只需改本文件，不动组件。
 *
 * 字段说明：
 *   news:    date 展示日期 / category 分类 / title 标题 / summary 摘要 / tag 标签
 *   works:   author 作者 / type 类型 / title 名称 / desc 说明 / grad 占位配色 / motif 纹样键
 */

export const NEWS = [
  {
    id: 'n1',
    date: '2026.11.18',
    category: '展讯',
    title: '「秘色重光」越窑青瓷专题展在宁波市博物馆启幕',
    summary: '展览汇集上林湖越窑遗址出土器物与当代复烧作品，系统呈现秘色瓷从唐代贡瓷到海上丝路源头的千年脉络。',
    tag: '越窑青瓷'
  },
  {
    id: 'n2',
    date: '2026.11.02',
    category: '活动',
    title: '朱金漆木雕开放日：万工轿拆解工坊接受预约',
    summary: '传承人现场演示「三分雕、七分漆」的工序，观众可近距离观察万工轿六层结构与三百余人物圆雕。',
    tag: '朱金漆木雕'
  },
  {
    id: 'n3',
    date: '2026.10.21',
    category: '研学',
    title: '「云游浙东」非遗研学线路走进慈城古县城',
    summary: '由高校团队设计的亲子研学线路首站落地，将古籍修复与骨木镶嵌串成可执行的一日行程。',
    tag: '研学线路'
  },
  {
    id: 'n4',
    date: '2026.09.30',
    category: '征集',
    title: '宁波国家级非遗主题创作征集启动',
    summary: '面向在校学生征集影像、插画与交互作品，优秀作品将在本平台「优秀创作」板块长期展示。',
    tag: '创作征集'
  },
  {
    id: 'n5',
    date: '2026.09.12',
    category: '保护',
    title: '天一阁古籍修复技艺传习班秋季班开班',
    summary: '本期传习班聚焦雕版与线装修复，配套数字化档案记录，为非遗垂直知识库补充权威图文素材。',
    tag: '古籍修复'
  }
];

export const WORKS = [
  {
    id: 'w1', author: '演示作者 A', type: '数字插画', title: '《秘色·千峰翠》',
    desc: '以越窑青瓷开片纹为灵感，用数字笔触重绘秘色釉色的层叠渐变。',
    grad: 'linear-gradient(165deg,#6F9B8C,#2E4A40 60%,#13201B)', motif: 'crackle'
  },
  {
    id: 'w2', author: '演示作者 B', type: 'AI 动画', title: '《万工轿·一瞬》',
    desc: '用生成式工具制作的 15 秒短片，让朱金人物在光影中缓缓“活”起来。',
    grad: 'linear-gradient(165deg,#A1432C,#6D2417 60%,#3A130C)', motif: 'cloud'
  },
  {
    id: 'w3', author: '演示作者 C', type: '摄影', title: '《髹饰流光》',
    desc: '记录泥金彩漆从髹涂到贴金的工序瞬间，捕捉金箔与朱漆的交辉。',
    grad: 'linear-gradient(165deg,#9A3324,#571A12 60%,#2E0C08)', motif: 'floral'
  },
  {
    id: 'w4', author: '演示作者 D', type: '交互设计', title: '《甬上锦绣》',
    desc: '以金银彩绣盘金纹样为元素设计的互动屏保，指尖掠过即显金线流转。',
    grad: 'linear-gradient(165deg,#B08F52,#77602F 60%,#463713)', motif: 'floral'
  },
  {
    id: 'w5', author: '演示作者 E', type: '短视频', title: '《一根骨的旅程》',
    desc: '从牛骨到螺钿镶嵌，用微距镜头讲述骨木镶嵌“精嵌细琢”的全过程。',
    grad: 'linear-gradient(165deg,#7A6C5B,#463B30 60%,#241C15)', motif: 'geometric'
  },
  {
    id: 'w6', author: '演示作者 F', type: '平面设计', title: '《梁祝·蝶》',
    desc: '以民间文学梁祝传说为母题的系列海报，融合越剧元素与现代构成。',
    grad: 'linear-gradient(165deg,#9A6A8A,#5D3A53 60%,#311C2D)', motif: 'cloud'
  }
];

// 相关视频位：内容团队补素材后填 src / poster 即可，组件自动呈现播放器占位
export const RELATED_VIDEOS = {
  demo: true,
  tip: '技艺纪录短片筹备中 · 素材到位后此处可直接播放'
};
