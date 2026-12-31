const { districts } = require('../../utils/data');

Page({
    data: {
        loading: true,
        errorMsg: '',
        list: [],
        active: 'yuyao',
        detail: null
    },

    onLoad() {
        this.load();
    },

    async load() {
        this.setData({ loading: true, errorMsg: '' });
        const { data, error } = await districts.list();
        if (error) {
            this.setData({ loading: false, errorMsg: '云端内容暂时无法读取，请稍后重试' });
            return;
        }
        const list = data || [];
        const active = list.length > 0 ? list[0].district_key : '';
        this.setData({ list, active, detail: this.findDetail(list, active), loading: false });
    },

    findDetail(list, key) {
        return list.find((d) => d.district_key === key) || null;
    },

    onPick(event) {
        const key = event.currentTarget.dataset.key;
        this.setData({ active: key, detail: this.findDetail(this.data.list, key) });
    },

    onRetry() {
        this.load();
    },
});
