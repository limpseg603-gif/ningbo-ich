import { treasures, districts, routes, crafts } from './site.js';

const craftName = (key) => (crafts.find((c) => c.key === key) || {}).name || '非遗技艺';

// 站点知识库：全部回答只能引用这里的字段，不自由生成。
// 后续接入长文资料时，追加条目即可，检索逻辑不变。
export const KNOWLEDGE = [
  ...treasures.map((t, i) => ({
    id: 't' + (i + 1),
    kind: '珍品',
    title: t.name,
    text: `${t.name}，${t.era}，${t.place}。${t.desc}`,
    tags: [craftName(t.craft), t.tag, t.era, t.place, t.note],
    href: `detail.html?i=${i + 1}`
  })),
  ...districts.map((d) => ({
    id: 'd' + d.key,
    kind: '区县',
    title: d.name,
    text: `${d.name}：${d.desc} 相关点位有${d.items.join('、')}。`,
    tags: d.items,
    href: 'map.html'
  })),
  ...routes.map((r, i) => ({
    id: 'r' + i,
    kind: '游线',
    title: r.title,
    text: `${r.title}：${r.desc} 途经${r.stops.map((s) => s.name).join('、')}。`,
    tags: r.meta,
    href: 'route.html'
  }))
];

const norm = (s) => String(s || '').replace(/[^\u4e00-\u9fa5a-zA-Z0-9]/g, '').toLowerCase();

function grams(s) {
  const t = norm(s);
  const set = new Set();
  for (let i = 0; i < t.length - 1; i += 1) set.add(t.slice(i, i + 2));
  return set;
}

export function searchKnowledge(query) {
  const q = norm(query);
  if (!q) return [];
  const qg = grams(query);

  return KNOWLEDGE.map((item) => {
    let score = 0;
    const title = norm(item.title);
    if (title && q.includes(title)) score += 6;
    else if (title && title.includes(q) && q.length >= 2) score += 4;

    for (const tag of item.tags) {
      const nt = norm(tag);
      if (!nt) continue;
      if (q.includes(nt)) score += 2.2;
      else if (nt.includes(q) && q.length >= 2) score += 1.6;
    }

    const tg = grams(item.text);
    let hit = 0;
    qg.forEach((g) => { if (tg.has(g)) hit += 1; });
    if (qg.size) score += (hit / qg.size) * 3;

    return { item, score };
  })
    .filter((x) => x.score >= 2.2)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}

export function answer(query) {
  const hits = searchKnowledge(query);
  if (!hits.length) {
    return {
      text: '这句我还答不上来。等馆里的资料整理进来，我再告诉你。',
      items: []
    };
  }
  const top = hits[0].item;
  const rest = hits.slice(1).map((h) => h.item.title);
  const tail = rest.length ? `另外还有${rest.join('、')}，也可以一起看。` : '';
  return { text: top.text + tail, items: hits.map((h) => h.item) };
}
