export const motifs = {
  crackle: "<svg viewBox='0 0 200 200' fill='none' stroke='#F2F6F3' stroke-opacity='.9' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><ellipse cx='100' cy='74' rx='52' ry='13'/><path d='M48 74 C48 124 78 154 100 154 C122 154 152 124 152 74'/><path d='M70 92 L92 112 L86 138 M92 112 L120 100 M86 138 L110 146 M120 100 L146 90 M110 146 L128 150' stroke-opacity='.55' stroke-width='1.3'/><path d='M64 84 L60 110 M136 84 L140 110' stroke-opacity='.4' stroke-width='1'/></svg>",
  cloud: "<svg viewBox='0 0 200 200' fill='none' stroke='#F2F6F3' stroke-opacity='.9' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M44 128 a22 22 0 0 1 34 -12 a24 24 0 0 1 44 2 a19 19 0 0 1 30 10'/><path d='M58 96 a10 10 0 1 1 -8 16' stroke-opacity='.7'/><path d='M118 92 a10 10 0 1 1 -8 16' stroke-opacity='.7'/><path d='M84 140 q16 -10 32 0' stroke-opacity='.5'/></svg>",
  floral: "<svg viewBox='0 0 200 200' fill='none' stroke='#F2F6F3' stroke-opacity='.9' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M62 156 C86 134 96 96 116 60'/><g stroke-opacity='.8'><circle cx='118' cy='56' r='13'/><circle cx='118' cy='56' r='6' stroke-opacity='.5'/><path d='M86 100 q-14 -6 -16 -20 M96 78 q4 -16 20 -20'/></g><path d='M70 138 q-12 -2 -16 -14 M104 86 q12 0 18 -10' stroke-opacity='.55'/></svg>",
  geometric: "<svg viewBox='0 0 200 200' fill='none' stroke='#F2F6F3' stroke-opacity='.85' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'><g><path d='M50 60 L100 30 L150 60 L150 120 L100 150 L50 120 Z'/><path d='M50 60 L100 90 L150 60 M100 90 L100 150 M50 120 L100 90 L150 120'/></g><g stroke-opacity='.45'><path d='M75 45 L125 45 M75 135 L125 135'/><circle cx='100' cy='90' r='4'/></g></svg>",
  wave: "<svg viewBox='0 0 200 200' fill='none' stroke='#F2F6F3' stroke-opacity='.9' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><circle cx='128' cy='66' r='20' stroke-opacity='.7'/><path d='M30 120 q20 -18 40 0 t40 0 t40 0 t40 0'/><path d='M30 140 q20 -18 40 0 t40 0 t40 0 t40 0' stroke-opacity='.6'/><path d='M30 160 q20 -18 40 0 t40 0 t40 0 t40 0' stroke-opacity='.35'/></svg>",
  grid: "<svg viewBox='0 0 200 200' fill='none' stroke='#F2F6F3' stroke-opacity='.9' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M56 56 C56 44 144 44 144 56 L144 144 C144 156 56 156 56 144 Z'/><path d='M100 48 L100 152' stroke-opacity='.6'/><g stroke-opacity='.5' stroke-width='1.3'><path d='M68 78 H92 M68 98 H92 M68 118 H92 M108 78 H132 M108 98 H132 M108 118 H132'/></g></svg>",
  seal: "<svg viewBox='0 0 200 200' fill='none' stroke='#F2F6F3' stroke-opacity='.9' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><rect x='52' y='52' width='96' height='96' rx='8'/><rect x='64' y='64' width='72' height='72' rx='4' stroke-opacity='.5'/><path d='M86 86 h28 M100 86 v28 M86 114 h28' stroke-opacity='.7'/></svg>"
};

export const items = [
  { name: '越窑青瓷', tag: '千年秘色 海上瓷源', cat: '传统技艺', grad: 'linear-gradient(165deg,#6F9B8C,#2E4A40 60%,#13201B)', motif: 'crackle', photo: '' },
  { name: '朱金漆木雕', tag: '朱金雕饰 浙东匠心', cat: '传统美术', grad: 'linear-gradient(165deg,#A1432C,#6D2417 60%,#3A130C)', motif: 'cloud', photo: '' },
  { name: '泥金彩漆', tag: '传统漆艺 髹饰流光', cat: '传统技艺', grad: 'linear-gradient(165deg,#9A3324,#571A12 60%,#2E0C08)', motif: 'floral', photo: '' },
  { name: '金银彩绣', tag: '金丝银线 甬上锦绣', cat: '传统美术', grad: 'linear-gradient(165deg,#B08F52,#77602F 60%,#463713)', motif: 'floral', photo: '' },
  { name: '骨木镶嵌', tag: '精嵌细琢 巧夺天工', cat: '传统美术', grad: 'linear-gradient(165deg,#7A6C5B,#463B30 60%,#241C15)', motif: 'geometric', photo: '' },
  { name: '天一阁古籍修复技艺', tag: '妙手补书 文脉永续', cat: '传统技艺', grad: 'linear-gradient(165deg,#6A7A66,#3A4639 60%,#1E2620)', motif: 'grid', photo: '' },
  { name: '梁祝传说', tag: '千古情爱 东方传说', cat: '民间文学', grad: 'linear-gradient(165deg,#9A6A8A,#5D3A53 60%,#311C2D)', motif: 'cloud', photo: '' },
  { name: '布袋和尚传说', tag: '弥勒故里 禅意民俗', cat: '民间文学', grad: 'linear-gradient(165deg,#A47B3E,#5F461F 60%,#2E200C)', motif: 'seal', photo: '' },
  { name: '徐福东渡传说', tag: '携童渡海 沧海寻仙', cat: '民间文学', grad: 'linear-gradient(165deg,#5A8093,#2E4A59 60%,#16282F)', motif: 'wave', photo: '' },
  { name: '红帮裁缝', tag: '百年红帮 西装鼻祖', cat: '传统技艺', grad: 'linear-gradient(165deg,#566485,#2B3448 60%,#141A26)', motif: 'geometric', photo: '' }
];
