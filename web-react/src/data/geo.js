/**
 * 宁波 10 个区县的政府驻地坐标（GCJ-02，高德坐标系）。
 * 用于高德地图点位；与 site.js 的 districts.key 一一对应。
 * 数值为区县行政中心近似值，落点在行政区范围内即可。
 */
export const districtGeo = {
  yuyao: { lng: 121.154, lat: 30.038, label: '余姚' },
  cixi: { lng: 121.266, lat: 30.170, label: '慈溪' },
  zhenhai: { lng: 121.716, lat: 29.950, label: '镇海' },
  jiangbei: { lng: 121.556, lat: 29.888, label: '江北' },
  haishu: { lng: 121.551, lat: 29.860, label: '海曙' },
  yinzhou: { lng: 121.548, lat: 29.817, label: '鄞州' },
  beilun: { lng: 121.845, lat: 29.901, label: '北仑' },
  fenghua: { lng: 121.407, lat: 29.655, label: '奉化' },
  ninghai: { lng: 121.430, lat: 29.288, label: '宁海' },
  xiangshan: { lng: 121.869, lat: 29.477, label: '象山' }
};

/** 宁波全域视图：中心与缩放级别 */
export const NINGBO_VIEW = {
  center: [121.55, 29.87],
  zoom: 9.4,
  bounds: [
    [121.02, 29.15],
    [122.05, 30.36]
  ]
};
