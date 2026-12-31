const routes = [
    {
        no: 'Route 01', title: '青瓷溯源线',
        desc: '一日看尽千年秘色，亲手拉坯上釉，把“夺得千峰翠色来”从诗句变成指间的泥与火。',
        band: 'linear-gradient(90deg,#6F9B8C,#2E4A40)',
        meta: ['一日游', '手作体验', '越窑青瓷'],
        stops: [
            { name: '上林湖越窑遗址', sub: '慈溪 · 唐宋窑场遗存' },
            { name: '越窑博物馆', sub: '慈溪 · 秘色瓷专题' },
            { name: '青瓷工坊', sub: '慈溪 · 手作体验' }
        ]
    },
    {
        no: 'Route 02', title: '匠作体验线',
        desc: '从雕到漆、从绣到嵌，跟着传承人动手完成一件小作，读懂“三分雕、七分漆”的浙东匠心。',
        band: 'linear-gradient(90deg,#A1432C,#6D2417)',
        meta: ['一日游', '非遗手作', '三项传统技艺'],
        stops: [
            { name: '朱金漆木雕工坊', sub: '海曙 · 观摩雕与漆' },
            { name: '泥金彩漆体验馆', sub: '鄞州 · 髹饰入门' },
            { name: '金银彩绣传习所', sub: '鄞州 · 盘金盘银' }
        ]
    },
    {
        no: 'Route 03', title: '古城文脉线',
        desc: '从藏书楼到古县城，古籍修复与朱金漆木雕的古城对话，最适合亲子同行的研学之旅。',
        band: 'linear-gradient(90deg,#6A7A66,#3A4639)',
        meta: ['一日游', '亲子研学', '古籍修复'],
        stops: [
            { name: '天一阁博物院', sub: '海曙 · 古籍修复技艺' },
            { name: '城隍庙 · 鼓楼沿', sub: '海曙 · 市井与小吃' },
            { name: '慈城古县城', sub: '江北 · 骨木镶嵌街区' }
        ]
    },
    {
        no: 'Route 04', title: '滨海传说线',
        desc: '聆听沧海与禅意的民间叙事：徐福东渡的传说、渔港古城的烟火、弥勒故里的笑意。',
        band: 'linear-gradient(90deg,#5A8093,#2E4A59)',
        meta: ['一日游', '民间文学', '海洋传说'],
        stops: [
            { name: '徐福东渡传说地', sub: '象山 · 蓬莱山一带' },
            { name: '石浦渔港古城', sub: '象山 · 渔俗体验' },
            { name: '雪窦山弥勒道场', sub: '奉化 · 布袋和尚传说' }
        ]
    }
];

const timeline = [
    { time: '09:00 · 上午', title: '天一阁博物院', desc: '先登东明草堂与藏书楼，再进修复室看补书；预留 2 小时，可与孩子共读一页雕版。' },
    { time: '11:30 · 午间', title: '城隍庙 · 鼓楼沿', desc: '宁波汤圆、锅贴、苔菜年糕——一碗热食之后，顺势逛鼓楼沿的传统手艺铺。' },
    { time: '14:00 · 下午', title: '慈城古县城', desc: '沿县前街看古县城格局，进手作街区体验骨木镶嵌小件，傍晚在孔庙前广场收束行程。' },
    { time: '18:00 · 晚间', title: '老外滩 · 三江夜话', desc: '回程绕三江口，看鼓楼沿与老外滩的灯火，为一天的文脉之行收尾。' }
];

Page({
    data: {
        routes,
        timeline,
        openIndex: -1
    },

    onToggle(event) {
        const index = Number(event.currentTarget.dataset.index);
        this.setData({ openIndex: this.data.openIndex === index ? -1 : index });
    },
});
