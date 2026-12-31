const { treasures } = require('../../utils/data');

// 演示资讯（对应任务 13）。上线前替换为经核实的真实发布。
const NEWS = [
    {
        id: 'n1',
        date: '2026.11.18',
        category: '展讯',
        title: '「秘色重光」越窑青瓷专题展启幕',
        summary: '汇集上林湖越窑遗址出土器物与当代复烧作品，呈现秘色瓷从唐代贡瓷到海上丝路源头的脉络。'
    },
    {
        id: 'n2',
        date: '2026.11.02',
        category: '活动',
        title: '朱金漆木雕开放日：万工轿拆解工坊接受预约',
        summary: '传承人现场演示「三分雕、七分漆」的工序，观众可近距离观察万工轿的层叠结构。'
    },
    {
        id: 'n3',
        date: '2026.10.21',
        category: '研学',
        title: '「云游浙东」非遗研学线路走进慈城古县城',
        summary: '由高校团队设计的亲子研学线路首站落地，把古籍修复与骨木镶嵌串成一日行程。'
    }
];

Page({
    data: {
        loading: true,
        errorMsg: '',
        featured: [],
        news: NEWS,
        // 名录口径：国家级 28 / 省级 105 / 市级 446（宁波市人民政府 2025 年统计公报）
        metrics: [
            { num: '28', label: '国家级', en: 'NATIONAL' },
            { num: '105', label: '省级', en: 'PROVINCIAL' },
            { num: '446', label: '市级', en: 'MUNICIPAL' }
        ],
        crafts: [
            { key: 'yueyao', name: '越窑青瓷', mark: '瓷' },
            { key: 'zhujin', name: '朱金漆木雕', mark: '雕' },
            { key: 'nijin', name: '泥金彩漆', mark: '漆' },
            { key: 'jinyin', name: '金银彩绣', mark: '绣' },
            { key: 'guumu', name: '骨木镶嵌', mark: '嵌' }
        ],
        entries: [
            { no: '壹', title: '珍品鉴赏', sub: '九件重器，上图下文可放大', url: '/pages/treasure/treasure' },
            { no: '贰', title: '非遗地图', sub: '十邑风物，按区县定位点位', url: '/pages/map/map' },
            { no: '叁', title: '路线推荐', sub: '四条游线，串成一日行程', url: '/pages/route/route' }
        ]
    },

    onLoad() {
        this.load();
    },

    async load() {
        this.setData({ loading: true, errorMsg: '' });
        const { data, error } = await treasures.list();
        if (error) {
            this.setData({ loading: false, errorMsg: '云端内容暂时无法读取，请稍后重试' });
            return;
        }
        const list = (data || []).map((t) => ({ ...t, mark: (t.tag || t.name || '甬').slice(0, 1) }));
        this.setData({ featured: list.slice(0, 3), loading: false });
    },

    onRetry() {
        this.load();
    },

    // 小程序端的 AI 助手入口：先给出可用路径，接大模型后改为跳转对话页
    onAi() {
        wx.showModal({
            title: '小青 · 非遗讲解',
            content: '助手对话页正在接入大模型（对应主站的问答复核流程）。当前可先用顶部检索与珍品详情浏览内容。',
            showCancel: false,
            confirmText: '知道了',
            confirmColor: '#C9A961'
        });
    }
});
