const { treasures } = require('../../utils/data');

const CRAFTS = [
    { key: 'all', name: '全部' },
    { key: 'yueyao', name: '越窑青瓷' },
    { key: 'zhujin', name: '朱金漆木雕' },
    { key: 'nijin', name: '泥金彩漆' },
    { key: 'jinyin', name: '金银彩绣' },
    { key: 'guumu', name: '骨木镶嵌' }
];

Page({
    data: {
        loading: true,
        errorMsg: '',
        list: [],
        shown: [],
        crafts: [],
        filter: 'all'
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
        const crafts = CRAFTS.map((c) => ({
            key: c.key,
            name: c.name,
            count: c.key === 'all' ? list.length : list.filter((t) => t.craft === c.key).length
        }));
        this.setData({ list, shown: list, crafts, loading: false });
    },

    onFilter(event) {
        const key = event.currentTarget.dataset.key;
        const shown = key === 'all' ? this.data.list : this.data.list.filter((t) => t.craft === key);
        this.setData({ filter: key, shown });
    },

    onRetry() {
        this.load();
    }
});
