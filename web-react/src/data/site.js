export const crafts = [
  { key: 'yueyao', name: '越窑青瓷', sub: '千年秘色 · 海上瓷源', icon: 'vase' },
  { key: 'zhujin', name: '朱金漆木雕', sub: '朱金雕饰 · 浙东匠心', icon: 'carve' },
  { key: 'nijin', name: '泥金彩漆', sub: '传统漆艺 · 髹饰流光', icon: 'lacquer' },
  { key: 'jinyin', name: '金银彩绣', sub: '金丝银线 · 甬上锦绣', icon: 'needle' },
  { key: 'guumu', name: '骨木镶嵌', sub: '精嵌细琢 · 巧夺天工', icon: 'inlay' }
];

export const treasures = [
  {
    craft: 'yueyao', name: '秘色瓷莲花碗', tag: '秘色瓷', era: '唐代', place: '上林湖', note: '国宝印证',
    desc: '“九秋风露越窑开，夺得千峰翠色来”。法门寺地宫出土的秘色瓷，印证了越窑为皇家烧造顶级青瓷的史实，是海上陶瓷之路的源头珍品。',
    grad: 'linear-gradient(165deg,#507065,#21352E 60%,#0E1713)', motif: 'crackle'
  },
  {
    craft: 'yueyao', name: '刻花莲瓣纹碗', tag: '刻花莲瓣', era: '北宋', place: '刻花', note: '外销瓷',
    desc: '北宋越窑鼎盛期的典型器：釉色莹润，莲瓣纹以细线刻划，疏密有致，兼具日用与礼佛之功，远销东亚与南洋诸港。',
    grad: 'linear-gradient(165deg,#587568,#263C35 60%,#101A16)', motif: 'floral'
  },
  {
    craft: 'zhujin', name: '朱金漆木雕 · 万工轿', tag: '万工轿', era: '清末民初', place: '朱金', note: '镇馆之宝',
    desc: '朱红为底、泥金勾勒，雕饰繁复如微观剧场：戏曲人物、花鸟瑞兽层层叠金，是宁波朱金漆木雕的集大成之作，被誉为“世界上最豪华的花轿”。',
    grad: 'linear-gradient(165deg,#743020,#4E1A11 60%,#2A0E09)', motif: 'cloud'
  },
  {
    craft: 'zhujin', name: '朱金漆木雕 · 船鼓', tag: '船鼓', era: '民国', place: '巡游', note: '民俗',
    desc: '旧时庙会巡游的仪仗重器，鼓身遍体朱金雕饰，龙凤与戏曲场景交相辉映，一器之上可见浙东民间信仰与匠心的合流。',
    grad: 'linear-gradient(165deg,#652617,#42160D 60%,#210906)', motif: 'geometric'
  },
  {
    craft: 'nijin', name: '泥金彩漆 · 缠枝莲纹果盒', tag: '缠枝莲', era: '髹漆', place: '泥金', note: '缠枝莲',
    desc: '以生漆髹涂为底，贴金箔、罩泥金、绘彩漆，缠枝莲纹流转生姿；器用与陈设兼备，是甬上人家婚寿喜庆的体面之器。',
    grad: 'linear-gradient(165deg,#6F251A,#3F130D 60%,#210906)', motif: 'floral'
  },
  {
    craft: 'nijin', name: '泥金彩漆 · 朱漆木雕家具', tag: '漆木家具', era: '工序繁复', place: '贴金', note: '绘彩',
    desc: '在木雕骨架上层层髹朱、贴金绘彩，历经数十道工序方成一件；金彩与木雕相辅相成，成就“三分雕、七分漆”的浙东气派。',
    grad: 'linear-gradient(165deg,#591D11,#381009 60%,#1A0C07)', motif: 'seal'
  },
  {
    craft: 'jinyin', name: '金银彩绣 · 绣片', tag: '盘金盘银', era: '盘金', place: '盘银', note: '彩绣',
    desc: '以金银线盘绣定骨、彩丝走针填韵，纹样华美端庄；昔为甬上婚俗与礼仪服饰的专属工艺，今入非遗名录再放光华。',
    grad: 'linear-gradient(165deg,#7F673B,#564522 60%,#32280E)', motif: 'floral'
  },
  {
    craft: 'jinyin', name: '金银彩绣 · 嫁衣纹样', tag: '甬上锦绣', era: '婚俗', place: '龙凤纹', note: '仪式服饰',
    desc: '龙凤、鸳鸯、并蒂莲——纹样即祝福。金银彩绣以针线为笔，把浙东人家对美满生活的寄愿绣进一袭红衣。',
    grad: 'linear-gradient(165deg,#8C7949,#6D562D 60%,#493B16)', motif: 'cloud'
  },
  {
    craft: 'guumu', name: '骨木镶嵌 · 文房清供', tag: '精嵌细琢', era: '牛骨', place: '螺钿', note: '黄杨木',
    desc: '牛骨、螺钿与黄杨木相嵌，纹样细入毫芒；案头小器见大匠，一盒一屏皆显“巧夺天工”的甬作之风。',
    grad: 'linear-gradient(165deg,#584E42,#322A23 60%,#1A140F)', motif: 'geometric'
  }
];

export const districts = [
  { key: 'yuyao', name: '余姚市', seal: '姚', desc: '姚江流域的文献名邦，井头山遗址诉说着河姆渡文化的深海余波。', items: ['姚剧 · 姚江流域', '余姚土布 · 传统纺织', '王阳明故里 · 文脉游线'] },
  { key: 'cixi', name: '慈溪市', seal: '慈', desc: '海上陶瓷之路的源头，秘色瓷的故乡。', items: ['越窑青瓷 · 上林湖越窑遗址', '越窑博物馆 · 青瓷专题', '青瓷工坊 · 手作体验'] },
  { key: 'zhenhai', name: '镇海区', seal: '镇', desc: '甬江入海口的海防重镇，海上丝路与商帮文化的交汇。', items: ['招宝山 · 海丝遗存', '宁波帮博物馆 · 商帮叙事', '镇海非遗展示馆'] },
  { key: 'jiangbei', name: '江北区', seal: '江', desc: '三江之北的慈城古县城，保存着完整的古县城格局。', items: ['骨木镶嵌 · 慈城古县城', '朱金漆木雕 · 手作街区', '慈城年糕 · 食俗体验'] },
  { key: 'haishu', name: '海曙区', seal: '甬', desc: '宁波国家历史文化名城核心区，藏书楼与鼓楼沿的历史叠影。', items: ['天一阁古籍修复技艺 · 天一阁博物院', '朱金漆木雕 · 鼓楼沿街区', '甬剧 · 地方戏台'] },
  { key: 'yinzhou', name: '鄞州区', seal: '鄞', desc: '东南形胜、文脉绵长，非遗馆与传习中心集聚的新城客厅。', items: ['金银彩绣 · 传习中心', '泥金彩漆 · 鄞州非遗馆', '宁波博物馆 · 专题展陈'] },
  { key: 'beilun', name: '北仑区', seal: '仑', desc: '东海之滨的港口新城，山海人文在此交汇。', items: ['北仑非遗馆 · 综合展陈', '山海人文 · 港口游线', '民间音乐 · 渔歌号子'] },
  { key: 'fenghua', name: '奉化区', seal: '奉', desc: '弥勒道场与红帮故里，山地、水乡与滨海三种地貌并存。', items: ['布袋和尚传说 · 雪窦山', '红帮裁缝 · 奉化故里', '十里红妆 · 婚俗展演'] },
  { key: 'ninghai', name: '宁海县', seal: '宁', desc: '山海之间的平调之乡，古戏台与十里红妆交相辉映。', items: ['宁海平调 · 耍牙绝技', '十里红妆 · 婚俗文化', '宁海非遗馆'] },
  { key: 'xiangshan', name: '象山县', seal: '象', desc: '东海之滨的半岛渔县，渔港古城与海洋传说的舞台。', items: ['徐福东渡传说 · 蓬莱山', '石浦渔港古城 · 渔俗体验', '中国开渔节 · 海洋仪典'] }
];

export const pins = [
  { key: 'yuyao', x: 268, y: 84, label: '余姚', dx: 16, dy: 4 },
  { key: 'cixi', x: 470, y: 98, label: '慈溪', dx: 16, dy: 4 },
  { key: 'zhenhai', x: 428, y: 186, label: '镇海', dx: 16, dy: 4 },
  { key: 'jiangbei', x: 386, y: 176, label: '江北', dx: 16, dy: -4 },
  { key: 'haishu', x: 352, y: 216, label: '海曙', dx: 16, dy: 4 },
  { key: 'yinzhou', x: 404, y: 262, label: '鄞州', dx: 16, dy: 4 },
  { key: 'beilun', x: 498, y: 252, label: '北仑', dx: 16, dy: 4 },
  { key: 'fenghua', x: 378, y: 344, label: '奉化', dx: 16, dy: 4 },
  { key: 'ninghai', x: 238, y: 396, label: '宁海', dx: 16, dy: 4 },
  { key: 'xiangshan', x: 546, y: 404, label: '象山', dx: 16, dy: 4 }
];

export const routes = [
  {
    no: 'Route 01', title: '青瓷溯源线',
    desc: '一日看尽千年秘色，亲手拉坯上釉，把“夺得千峰翠色来”从诗句变成指间的泥与火。',
    band: 'linear-gradient(90deg,#6F9B8C,#2E4A40)',
    stops: [
      { name: '上林湖越窑遗址', sub: '慈溪 · 唐宋窑场遗存' },
      { name: '越窑博物馆', sub: '慈溪 · 秘色瓷专题' },
      { name: '青瓷工坊', sub: '慈溪 · 手作体验' }
    ],
    meta: ['一日游', '手作体验', '国家级非遗 · 越窑青瓷']
  },
  {
    no: 'Route 02', title: '匠作体验线',
    desc: '从雕到漆、从绣到嵌，跟着传承人动手完成一件小作，读懂“三分雕、七分漆”的浙东匠心。',
    band: 'linear-gradient(90deg,#A1432C,#6D2417)',
    stops: [
      { name: '朱金漆木雕工坊', sub: '海曙 · 观摩雕与漆' },
      { name: '泥金彩漆体验馆', sub: '鄞州 · 髹饰入门' },
      { name: '金银彩绣传习所', sub: '鄞州 · 盘金盘银' }
    ],
    meta: ['一日游', '非遗手作', '三项传统技艺']
  },
  {
    no: 'Route 03', title: '古城文脉线',
    desc: '从藏书楼到古县城，古籍修复与朱金漆木雕的古城对话，最适合亲子同行的研学之旅。',
    band: 'linear-gradient(90deg,#6A7A66,#3A4639)',
    stops: [
      { name: '天一阁博物院', sub: '海曙 · 古籍修复技艺' },
      { name: '城隍庙 · 鼓楼沿', sub: '海曙 · 市井与小吃' },
      { name: '慈城古县城', sub: '江北 · 骨木镶嵌街区' }
    ],
    meta: ['一日游', '亲子研学', '国家级非遗 · 古籍修复']
  },
  {
    no: 'Route 04', title: '滨海传说线',
    desc: '聆听沧海与禅意的民间叙事：徐福东渡的传说、渔港古城的烟火、弥勒故里的笑意。',
    band: 'linear-gradient(90deg,#5A8093,#2E4A59)',
    stops: [
      { name: '徐福东渡传说地', sub: '象山 · 蓬莱山一带' },
      { name: '石浦渔港古城', sub: '象山 · 渔俗体验' },
      { name: '布袋和尚故里', sub: '奉化 · 雪窦山' }
    ],
    meta: ['两日游', '滨海风情', '两项民间文学']
  }
];

export const timeline = [
  { time: '09:00 · 上午', title: '天一阁博物院', desc: '入园宜早，先登东明草堂与藏书楼，再进修复室看补书；预留 2 小时，可与孩子共读一页雕版。', tags: ['古籍修复', '园林', '研学'] },
  { time: '11:30 · 午间', title: '城隍庙 · 鼓楼沿', desc: '宁波汤圆、锅贴、苔菜年糕——一碗热食之后，顺势逛鼓楼沿的传统手艺铺与小吃街。', tags: ['美食', '市井'] },
  { time: '14:00 · 下午', title: '慈城古县城', desc: '沿县前街看古县城格局，进手作街区体验骨木镶嵌小件；傍晚在孔庙前广场收束行程。', tags: ['骨木镶嵌', '古县城', '手作'] },
  { time: '18:00 · 晚间（可选）', title: '老外滩 · 三江夜话', desc: '回程绕三江口，看鼓楼沿与老外滩的灯火，为一天的文脉之行收尾。', tags: ['夜景', '三江口'] }
];

export const craftSteps = {
  yueyao: [
    { name: '采泥', desc: '取上林湖一带瓷土，淘洗去杂，取其细腻。' },
    { name: '练泥', desc: '反复捶练、陈腐，排出气孔，使胎质致密均匀。' },
    { name: '拉坯', desc: '轮盘上手工拉出器形，控制壁厚与重心。' },
    { name: '修坯施釉', desc: '半干时修坯定型，多次施釉以得莹润釉层。' },
    { name: '装窑烧成', desc: '匣钵装烧，靠火候与还原气氛烧出秘色。' }
  ],
  zhujin: [
    { name: '选材', desc: '择樟木、杉木等不易变形之材，阴干定形。' },
    { name: '打坯', desc: '依图稿凿出粗坯，定人物、花鸟的层次体量。' },
    { name: '修光', desc: '细刀修整衣纹、须发与开脸，使轮廓利落。' },
    { name: '髹漆', desc: '朱漆反复髹涂打磨，形成温润朱红底。' },
    { name: '贴金描金', desc: '贴金箔、描金线，朱金交辉，遂成其名。' }
  ],
  nijin: [
    { name: '制胎', desc: '木胎或泥胎成型，裱布刮灰找平。' },
    { name: '髹漆', desc: '层层髹涂生漆，逐层打磨至平整。' },
    { name: '描金', desc: '以金胶描出纹样轮廓，定下画面骨架。' },
    { name: '泥金', desc: '金粉调漆成泥金，堆填纹样，高出漆面。' },
    { name: '罩漆', desc: '罩透明漆固色，抛光后金彩内蕴。' }
  ],
  jinyin: [
    { name: '描稿', desc: '依纹样在底料上落墨定稿，分配金彩位置。' },
    { name: '盘金', desc: '金线沿轮廓盘绕固定，立骨定形。' },
    { name: '盘银', desc: '银线填辅纹，与金线相间而生辉。' },
    { name: '彩绣', desc: '彩丝走针填色，控制浓淡与过渡。' },
    { name: '装裱', desc: '熨烫整形，装裱成屏或缝制成衣。' }
  ],
  guumu: [
    { name: '选料', desc: '取牛骨、螺钿、黄杨木，按纹样配色。' },
    { name: '开槽', desc: '木胎上依图开槽，槽深与嵌片相合。' },
    { name: '镶嵌', desc: '嵌片入槽，严丝合缝，不留缝隙。' },
    { name: '打磨', desc: '逐道打磨，使嵌面与木胎齐平如一体。' },
    { name: '髹漆', desc: '髹漆罩面，纹样与木色相映成趣。' }
  ]
};
