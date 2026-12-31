/**
 * 珍品实拍图
 * ------------------------------------------------------------------
 * 键为珍品名称（含关键词兜底）；images 的顺序即详情页「实物实拍」与灯箱的浏览顺序，
 * cover 用于卡片缩略图（环形图录 / 聚光轮播 / 首页珍品卡 / 关联卡）。
 *
 * 本地数据与云端 heritage_treasures 行共用：云端没有图片字段，按名称在这里命中。
 * 新增实拍只需两步：图片放进 public/media/treasures/，在下面补一条。
 */
const WANGONGJIAO = {
  cover: '/media/treasures/wanggongjiao-closeup.jpg',
  images: [
    {
      src: '/media/treasures/wanggongjiao-hall.jpg',
      alt: '朱金漆木雕万工轿展厅全景实拍',
      caption: '展厅全景 · 万工轿与抬杠'
    },
    {
      src: '/media/treasures/wanggongjiao-closeup.jpg',
      alt: '朱金漆木雕万工轿轿身细部实拍',
      caption: '轿身细部 · 朱金木雕与流苏'
    }
  ]
};

export const TREASURE_PHOTOS = {
  '朱金漆木雕 · 万工轿': WANGONGJIAO
};

export function photosFor(name = '') {
  if (!name) return null;
  if (TREASURE_PHOTOS[name]) return TREASURE_PHOTOS[name];
  // 云端文案可能增减空格或前后缀，用关键词兜底
  if (/万工轿/.test(name)) return WANGONGJIAO;
  return null;
}
