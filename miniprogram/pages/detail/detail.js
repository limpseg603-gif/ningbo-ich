const { treasures } = require('../../utils/data');

const CRAFT_NAME = {
    yueyao: '越窑青瓷',
    zhujin: '朱金漆木雕',
    nijin: '泥金彩漆',
    jinyin: '金银彩绣',
    guumu: '骨木镶嵌'
};

Page({
    data: {
        loading: true,
        errorMsg: '',
        i: 1,
        total: 0,
        item: null,
        craftName: '',
        siblings: [],
        videoTip: '技艺纪录短片筹备中 · 素材到位后此处可直接播放',
        audioTip: '声音档案待补 · 音乐类非遗到此可直接播放'
    },

    onLoad(options) {
        const i = Number(options.i) || 1;
        this.setData({ i });
        this.load(i);
    },

    async load(i) {
        this.setData({ loading: true, errorMsg: '' });
        const { data, error } = await treasures.list();
        if (error) {
            this.setData({ loading: false, errorMsg: '云端内容暂时无法读取，请稍后重试' });
            return;
        }
        const list = data || [];
        const idx = Math.min(Math.max(i, 1), list.length) - 1;
        const item = list[idx] || null;
        const siblings = list
            .map((t, index) => ({ ...t, idx: index + 1 }))
            .filter((t) => t.craft === (item && item.craft) && t.name !== (item && item.name))
            .slice(0, 3)
            .map((t) => ({ ...t, mark: (t.tag || t.name || '甬').slice(0, 1) }));

        this.setData({
            loading: false,
            total: list.length,
            i: idx + 1,
            item: item ? { ...item, mark: (item.tag || item.name || '甬').slice(0, 1) } : null,
            craftName: (item && CRAFT_NAME[item.craft]) || '非遗技艺',
            siblings
        });

        if (item) {
            wx.setNavigationBarTitle({ title: item.name });
        }
    },

    onRetry() {
        this.load(this.data.i);
    },

    onAudio() {
        wx.showToast({ title: '声音档案筹备中', icon: 'none' });
    }
});
