/**
 * 局部特写（画中画）
 *
 * 长卷是「事」，这五幅是「手」。每一幅只讲一个动作的关键处：
 * 手怎么用力、刀口落在哪、金堆多高、针脚多大、缝有多细。
 * 坐标空间统一 0 0 320 200，由长卷里的「细部」窗格缩放了摆进去。
 */

const INKBLK = '#26221B';
const BONE = '#DECFB2';
const WASH = '#7E9A94';
const GOLD = '#C9A961';

/* 越窑 · 拉坯：两只手把住泥柱 */
function Throwing() {
  return (
    <g>
      {/* 轮面：转起来的样子 */}
      <ellipse cx="160" cy="178" rx="106" ry="17" fill="#8E7E60" opacity=".22" />
      <path d="M54 178 A106 17 0 0 0 266 178" fill="none" stroke={INKBLK} strokeWidth="1.6" strokeOpacity=".45" />
      <g stroke={WASH} strokeWidth="1" strokeOpacity=".35" fill="none">
        <path d="M74 182 q22 -6 44 0" />
        <path d="M206 184 q22 -6 44 0" />
      </g>

      {/* 泥柱 */}
      <path d="M134 176 C128 150 130 122 138 102 C144 86 151 78 160 78 C169 78 176 86 182 102 C190 122 192 150 186 176 Z" fill="#9C8867" />
      <path d="M134 176 C128 150 130 122 138 102 C144 86 151 78 160 78 C169 78 176 86 182 102 C190 122 192 150 186 176" fill="none" stroke="#5E5140" strokeWidth="1.4" strokeOpacity=".7" />
      <ellipse cx="160" cy="80" rx="21" ry="6" fill="#7E6D52" />
      <ellipse cx="160" cy="80" rx="13" ry="3.4" fill="#4A3A2A" opacity=".6" />
      <g stroke="#C9B692" strokeWidth="1.3" opacity=".55" fill="none">
        <path d="M137 100 C147 96 173 96 183 100" />
        <path d="M134 124 C146 119 174 119 187 124" />
        <path d="M133 150 C147 144 173 144 188 150" />
      </g>

      {/* 两只手：左手扶外壁，右手捏口沿 */}
      <g fill={INKBLK}>
        <path d="M150 104 C136 98 120 100 112 110 C106 118 110 128 120 130 C132 132 144 126 149 118 Z" />
        <path d="M170 88 C184 80 200 82 208 92 C214 100 210 110 200 112 C188 114 176 108 171 100 Z" />
      </g>
      {/* 指缝：让手不至于是一团黑 */}
      <g stroke="#5A5040" strokeWidth="1.2" opacity=".55" fill="none">
        <path d="M126 104 L120 122" />
        <path d="M136 102 L132 122" />
        <path d="M196 86 L202 104" />
        <path d="M186 86 L190 104" />
      </g>
      {/* 手上沾的泥浆 */}
      <g fill="#C4B18C" opacity=".5">
        <ellipse cx="146" cy="112" rx="7" ry="3" />
        <ellipse cx="178" cy="96" rx="6" ry="2.6" />
      </g>

      {/* 甩出来的泥点 */}
      <g fill="#8A7355" opacity=".55">
        <circle cx="236" cy="120" r="2.6" />
        <circle cx="248" cy="138" r="1.8" />
        <circle cx="86" cy="128" r="2.2" />
        <circle cx="74" cy="148" r="1.6" />
      </g>

      {/* 壁厚：一道尺寸线，说明「自下而上收薄」 */}
      <g stroke={GOLD} strokeWidth="1" opacity=".8" fill="none">
        <path d="M196 122 h34" />
        <path d="M196 116 v12 M230 116 v12" />
      </g>
      <text x="233" y="114" fontSize="9" fill={GOLD} opacity=".9" letterSpacing=".5">
        薄
      </text>
      <g stroke={GOLD} strokeWidth="1" opacity=".6" fill="none">
        <path d="M196 160 h34" />
        <path d="M196 154 v12 M230 154 v12" />
      </g>
      <text x="233" y="152" fontSize="9" fill={GOLD} opacity=".7" letterSpacing=".5">
        厚
      </text>
    </g>
  );
}

/* 朱金 · 打坯：凿口与锤子 */
function Chiselling() {
  return (
    <g>
      {/* 木料 */}
      <path d="M18 120 H302 V182 H18 Z" fill="#8A6B44" />
      <path d="M18 120 H302" stroke="#4E3518" strokeWidth="1.6" />
      <g stroke="#6E5232" strokeWidth="1.1" opacity=".55" fill="none">
        <path d="M22 140 C80 132 150 150 298 138" />
        <path d="M22 156 C90 148 170 166 298 154" />
        <path d="M22 172 C96 164 180 180 298 168" />
      </g>
      {/* 已经凿掉的凹处 */}
      <path d="M96 120 H176 L170 136 H102 Z" fill="#6B4E2C" opacity=".85" />

      {/* 凿子：刃口正抵在木上 */}
      <g>
        <path d="M196 96 L222 96 L214 128 L200 124 Z" fill="#B9C6C8" />
        <path d="M196 96 L222 96 L219 104 L197 104 Z" fill="#E4EEEF" opacity=".8" />
        <path d="M200 124 L214 128 L212 132 L201 128 Z" fill="#8FA0A3" />
        <path d="M222 96 L266 86 L268 96 L224 106 Z" fill="#6E5A42" />
      </g>

      {/* 锤子：头正落在凿尾上 */}
      <g>
        <path d="M262 84 L300 74" stroke="#6E5A42" strokeWidth="7" strokeLinecap="round" />
        <rect x="248" y="62" width="26" height="18" rx="2" transform="rotate(-12 261 71)" fill="#4A3A2A" />
        <path d="M250 64 L272 60" stroke="#2E2418" strokeWidth="1.6" />
      </g>

      {/* 木屑：从刃口卷起来 */}
      <g fill="none" stroke="#C4A87C" strokeWidth="2.4" strokeLinecap="round">
        <path d="M198 122 C206 132 220 134 230 128" />
        <path d="M206 132 C214 142 226 144 236 138" opacity=".8" />
        <path d="M188 126 C180 136 168 138 158 132" opacity=".7" />
      </g>
      <g fill="#B79A72" opacity=".8">
        <path d="M232 146 l9 -6 l4 5 l-9 6 z" />
        <path d="M250 154 l7 -5 l3 4 l-7 5 z" />
      </g>

      {/* 刃口处的浅线：凿进去多深 */}
      <path d="M200 128 L214 132" stroke="#2E2418" strokeWidth="1.6" opacity=".8" />
    </g>
  );
}

/* 泥金 · 堆金：竹签把金膏堆起来 */
function Beading() {
  return (
    <g>
      {/* 黑漆面 */}
      <rect x="8" y="52" width="304" height="140" fill="#241C16" />
      <rect x="8" y="52" width="304" height="140" fill="none" stroke="#0E0B08" strokeWidth="1.6" opacity=".8" />
      {/* 漆面的反光 */}
      <path d="M28 176 C82 148 190 140 292 108" stroke="#6E5B44" strokeWidth="14" opacity=".16" fill="none" />

      {/* 已经堆好的一段金线：立体，有高光与影 */}
      <path d="M34 150 C72 120 108 160 146 132" fill="none" stroke="#8A6E38" strokeWidth="12" strokeOpacity=".55" />
      <path d="M34 146 C72 116 108 156 146 128" fill="none" stroke="#E8CE8E" strokeWidth="9" strokeLinecap="round" />
      <path d="M36 143 C72 114 108 153 144 126" fill="none" stroke="#FAEDC4" strokeWidth="3" strokeLinecap="round" opacity=".9" />

      {/* 正在堆的一小点：金膏从竹签上落下来 */}
      <ellipse cx="156" cy="128" rx="9" ry="6" fill="#E8CE8E" />
      <ellipse cx="154" cy="126" rx="4" ry="2.6" fill="#FAEDC4" opacity=".9" />

      {/* 竹签 */}
      <path d="M168 124 L262 62" stroke="#B79A72" strokeWidth="6" strokeLinecap="round" />
      <path d="M168 124 L186 112" stroke="#8A6E38" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M170 122 L258 64" stroke="#D8C29A" strokeWidth="1.4" strokeLinecap="round" opacity=".7" />

      {/* 剖面示意：凸起的那一点高度 */}
      <g stroke={GOLD} strokeWidth=".9" opacity=".75" fill="none">
        <path d="M60 166 v-14" />
        <path d="M56 166 h8 M56 152 h8" />
      </g>
      <path d="M60 152 H120" stroke={GOLD} strokeWidth=".7" strokeDasharray="2 4" opacity=".5" />
    </g>
  );
}

/* 金银绣 · 盘金：一根线被钉在布上 */
function Couching() {
  return (
    <g>
      {/* 红绸面 */}
      <rect x="6" y="30" width="308" height="164" fill="#9E4A3C" />
      <rect x="6" y="30" width="308" height="164" fill="none" stroke="#6E1E18" strokeWidth="1.4" opacity=".6" />
      <g stroke="#8A3A2E" strokeWidth="1" opacity=".5">
        {Array.from({ length: 12 }).map((_, i) => (
          <path key={i} d={`M6 ${40 + i * 13} H314`} />
        ))}
      </g>

      {/* 盘着的金线：三圈 */}
      <g fill="none" strokeLinecap="round">
        <path d="M46 168 C46 96 108 54 168 54 C220 54 250 92 250 130" stroke="#8A6E38" strokeWidth="7" />
        <path d="M46 164 C46 92 106 50 166 50 C218 50 248 88 248 126" stroke="#E8CE8E" strokeWidth="5" />
        <path d="M48 160 C48 90 106 48 164 48 C216 48 246 86 246 124" stroke="#FAEDC4" strokeWidth="1.6" opacity=".9" />
      </g>
      <g fill="none" strokeLinecap="round">
        <path d="M70 172 C70 110 120 74 170 74 C214 74 238 104 238 134" stroke="#8A6E38" strokeWidth="7" />
        <path d="M70 168 C70 106 118 70 168 70 C212 70 236 100 236 130" stroke="#E8CE8E" strokeWidth="5" />
      </g>

      {/* 钉线：细丝横跨金线，一针一针 */}
      <g stroke="#F0E2C4" strokeWidth="1.6" opacity=".95">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M${58 + i * 30} ${168 - i * 12} l4 10`} />
        ))}
      </g>

      {/* 针：穿在上面，正要落下一针 */}
      <path d="M232 40 L196 96" stroke="#C9CFD2" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M196 96 L192 104" stroke="#8FA0A3" strokeWidth="2" strokeLinecap="round" />
      <circle cx="228" cy="46" r="2.6" fill="none" stroke="#C9CFD2" strokeWidth="1.4" />
      <path d="M232 40 C250 30 272 34 282 48" stroke="#F0E2C4" strokeWidth="1.2" fill="none" opacity=".8" />
    </g>
  );
}

/* 骨木 · 嵌片：骨片压进槽里，缝要合严 */
function Inlaying() {
  return (
    <g>
      {/* 木面 */}
      <rect x="6" y="60" width="308" height="134" fill="#A8865C" />
      <g stroke="#8A6B44" strokeWidth="1.2" opacity=".6" fill="none">
        <path d="M8 96 C70 88 160 108 312 92" />
        <path d="M8 132 C80 124 180 142 312 128" />
        <path d="M8 168 C90 160 190 178 312 164" />
      </g>

      {/* 槽：一个方的凹坑，深色 */}
      <rect x="96" y="86" width="128" height="62" fill="#6B4E2C" />
      <rect x="96" y="86" width="128" height="62" fill="none" stroke="#3E2C18" strokeWidth="2" />
      {/* 槽底 */}
      <path d="M96 148 H224" stroke="#4A3418" strokeWidth="3" opacity=".8" />
      {/* 槽壁的一点受光 */}
      <path d="M98 88 V146" stroke="#C4A87C" strokeWidth="2" opacity=".45" />

      {/* 骨片：正压下去，左边已落底，右边还翘着 */}
      <g>
        <path d="M100 82 L196 70 L204 118 L108 128 Z" fill="#F2ECDC" />
        <path d="M100 82 L196 70 L204 118 L108 128 Z" fill="none" stroke="#B9AC8C" strokeWidth="1.4" />
        <path d="M100 82 L196 70 L198 76 L102 88 Z" fill="#FFFDF2" opacity=".9" />
        <path d="M108 122 C130 130 160 132 190 122" fill="none" stroke="#D6C9A8" strokeWidth="1.2" />
      </g>

      {/* 合缝：一道极细的暗线，压到底就没有了 */}
      <path d="M100 86 L196 74" stroke="#3E2C18" strokeWidth="1.6" opacity=".85" />
      <path d="M196 74 L200 108" stroke="#3E2C18" strokeWidth="1.6" opacity=".5" strokeDasharray="3 4" />

      {/* 手：拇指按在骨片上 */}
      <path d="M214 44 C244 40 266 54 268 78 C270 98 256 112 236 110 C216 108 204 94 206 76 C207 62 208 50 214 44 Z" fill={INKBLK} opacity=".9" />
      <path d="M232 56 C244 54 254 62 254 74" fill="none" stroke="#5A5040" strokeWidth="1.2" opacity=".6" />
      <ellipse cx="222" cy="92" rx="12" ry="7" fill="#D2BB94" opacity=".55" />

      {/* 严丝合缝的注记 */}
      <path d="M228 152 H268" stroke={GOLD} strokeWidth=".9" opacity=".7" />
      <path d="M228 148 v8 M268 148 v8" stroke={GOLD} strokeWidth=".9" opacity=".7" />
    </g>
  );
}

export const DETAILS = {
  yueyao: {
    title: '手与泥',
    en: 'HANDS ON THE CLAY',
    note: '掌根压住泥柱定中，拇指与食指捏着口沿往上提。壁厚就靠这两指之间的那一寸感觉。',
    art: <Throwing />
  },
  zhujin: {
    name: '刀与木',
    title: '刀与木',
    en: 'CHISEL & GRAIN',
    note: '凿刃斜着吃进木里，锤只敲凿尾、不敲刃口。木屑卷起来的方向，就是刀口走的方向。',
    art: <Chiselling />
  },
  nijin: {
    title: '堆金一线',
    en: 'BEAD OF GOLD',
    note: '金粉调漆成膏，竹签一提一落，堆出半毫米高的棱。侧光过去，棱上有一条亮线，棱下有一道影。',
    art: <Beading />
  },
  jinyin: {
    title: '一针钉金',
    en: 'COUCHING STITCH',
    note: '金线不穿布，是躺在面上被细丝钉住的。钉距要匀：密了压死线，稀了线会松。',
    art: <Couching />
  },
  guumu: {
    title: '严丝合缝',
    en: 'FLUSH SEAM',
    note: '槽深与片厚相等，骨片压到底，缝就只剩一道暗线。压不到底，日后磨一磨就露边。',
    art: <Inlaying />
  }
};
