const { categories, questions } = require('../../data/questions.js');
const store = require('../../utils/store.js');
const { mdLite } = require('../../utils/md.js');
const feedback = require('../../utils/feedback.js');

const ROUND_SIZE = 10;

// 可选题库专题（结果页的次要入口：按专题开始一轮）
const TOPICS = categories.map(c => ({
  id: c.id,
  name: c.name,
  count: questions.filter(q => q.cat === c.id).length,
}));

// 选择页的专题与网站一致：13 个分类，不再额外造「交易系统 / 通用基础」大类
const SELECT_TOPICS = TOPICS.map(t => ({ id: t.id, name: t.name, count: t.count }));

// 选择项 id → 题目范围（null 表示全库）；id → 名称
function scopeOf(choiceId) {
  if (!choiceId) return null;
  return [choiceId];
}
function choiceName(choiceId) {
  if (!choiceId) return '';
  const t = TOPICS.find(x => x.id === choiceId);
  return t ? t.name : '';
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// 抽一轮题（固定 10 题）：
// - 默认（topicId 为空）：从全部题库随机抽 10 题
// - 指定专题且该专题 >= 10 题：10 题全部从该专题抽
// - 指定专题但不足 10 题：先用上该专题全部题目，再从其他专题随机补足到 10 题，补题不与已选题重复
// choiceId：'' 全库随机；其他为网站里的 13 个专题 id
// 范围内 >= 10 题：10 题全部从范围内抽；不足 10 题：用上范围内全部，再从范围外随机补足到 10 题，不重复
function pickRound(choiceId) {
  let picked;
  const scope = scopeOf(choiceId);
  if (!scope) {
    picked = shuffle(questions).slice(0, ROUND_SIZE);
  } else {
    const inTopic = shuffle(questions.filter(q => scope.indexOf(q.cat) >= 0));
    if (inTopic.length >= ROUND_SIZE) {
      picked = inTopic.slice(0, ROUND_SIZE);
    } else {
      const used = {};
      inTopic.forEach(q => { used[q.id] = true; });
      const others = shuffle(questions.filter(q => !used[q.id]));
      picked = shuffle(inTopic.concat(others.slice(0, ROUND_SIZE - inTopic.length)));
    }
  }
  const map = store.getProgress();
  return picked.map(q => ({
    id: q.id,
    q: q.q,
    points: splitPoints(q.a),
    answer: answerBody(q.a),
    catName: q.catName,
    state: store.stateOf(map, q.id),
    showA: false,
    written: '',
  }));
}

// 参考答案拆成要点：
// - 带「考察点」的答案：考察点按分号拆分
// - 其他答案：先按段落，再按句号 / 问号 / 叹号 / 分号拆成句子
function splitPoints(raw) {
  const text = String(raw || '');
  const kp = text.match(/\*\*考察点：\*\*\s*([^\n]+)/);
  if (kp) {
    const pts = kp[1].split(/[；;]/).map(s => cleanPoint(s)).filter(Boolean);
    if (pts.length) return pts;
  }
  const body = answerBody(text);
  const pts = [];
  body.split(/\n+/).forEach(para => {
    const p = para.replace(/^>\s?/, '').trim();
    if (!p) return;
    p.split(/(?<=[。！？])/).map(s => s.trim()).filter(Boolean).forEach(s => pts.push(s));
  });
  return pts.length ? pts : [body].filter(Boolean);
}

function cleanPoint(s) {
  return mdLite(String(s || '')).replace(/\*([^*\n]+)\*/g, '$1').trim().replace(/[。．]$/, '');
}

// 参考回答全文（去掉「面试官问」「考察点」标题行），放在要点下面作补充
function answerBody(raw) {
  const text = String(raw || '');
  const i = text.indexOf('**参考回答：**');
  const body = i >= 0 ? text.slice(i + '**参考回答：**'.length) : text;
  return mdLite(body)
    .replace(/\*([^*\n]+)\*/g, '$1')
    .split(/\n+/)
    .map(s => s.replace(/^>\s?/, '').trim())
    .filter(Boolean)
    .join('\n');
}

function splitTts(text) {
  const chars = Array.from(String(text || '').trim());
  const out = [];
  for (let i = 0; i < chars.length; i += 50) out.push(chars.slice(i, i + 50).join(''));
  return out;
}

// ---------- 选择页：漂浮气泡场 ----------
// 圆的直径随标签字数变化（不含空格）：字数越多，圆越大
// 「随机十题」最大并带外圈细环，大类次之，专题最小
// 本版：字号更大、圆内留白更多、圆与圆之间更松
function labelLen(name) {
  return Array.from(String(name || '').replace(/\s+/g, '')).length;
}
function topicDiameterRpx(len) {
  // 拉开直径梯度：短名明显小、长名明显大（3字≈110rpx，10字≈264rpx）
  return Math.min(270, 110 + Math.max(0, len - 3) * 22);
}
// 长专题名的语义词块：按词组断行，绝不从词中间切断。
// 例：订单系统与交易流程 → 订单系统 / 与交易流程（而非 订单系/统与交/易流程）
const TOPIC_WORDS = {
  '订单系统与交易流程': ['订单系统', '与交易流程'],
  '资金费率与结算系统': ['资金费率', '与结算系统'],
  '性能优化与生产环境': ['性能优化', '与生产环境'],
  '账户系统与保证金': ['账户系统', '与保证金'],
  '分布式与系统设计': ['分布式', '与系统设计'],
  '幂等与分布式事务': ['幂等', '与分布式事务'],
  '异常处理与数据一致性': ['异常处理', '与数据一致性'],
  '链上链下后端工程': ['链上链下', '后端工程'],
};
// 分行：命中语义词块就按词断；否则按字符均分（余数前摊，杜绝孤字）。
function wrapLabel(name, maxPerLine) {
  const chars = Array.from(String(name || ''));
  const len = chars.length;
  if (!len) return { label: '', lines: 1, per: 0 };

  const words = TOPIC_WORDS[name];
  if (words && words.length > 1) {
    const per = Math.max.apply(null, words.map(s => Array.from(s).length));
    return { label: words.join('\n'), lines: words.length, per };
  }

  const lines = Math.max(1, Math.ceil(len / maxPerLine));
  // 余数往前摊：前 extra 行多一个字，各行长度差不超过 1（如 10字→4/3/3）
  const base = Math.floor(len / lines);
  const extra = len % lines;
  const per = base + (extra ? 1 : 0);
  const rows = [];
  let i = 0;
  for (let r = 0; r < lines; r++) {
    const take = base + (r < extra ? 1 : 0);
    rows.push(chars.slice(i, i + take).join(''));
    i += take;
  }
  return { label: rows.join('\n'), lines: lines, per };
}
// 字号随圆直径走，不按字数封顶：长名圆更大、字号也更大，大小层次更分明。
// 文字块对角线作为不能溢出的硬下限，边距收紧以让短名圆更小。
function labelLayout(name, kind, baseDpx) {
  const len = labelLen(name);
  const ls = kind === 'hero' ? 3 : 1; // 字间距 px
  const maxPerLine = len <= 6 ? len : 4;
  const wrap = wrapLabel(name, maxPerLine);

  let fs = Math.max(12, Math.min(24, Math.round(baseDpx * 0.21)));
  if (kind === 'hero') fs = Math.min(fs, 26);
  const sfs = Math.max(10, Math.round(fs * 0.7));

  // 文字块宽高：最长一行字数 + 行数 + 题数行
  const textW = wrap.per * (fs + ls);
  const textH = wrap.lines * fs * 1.3 + 4 + sfs * 1.3;
  const minD = Math.ceil(Math.sqrt(textW * textW + textH * textH)) + 18; // 对角线 + 边距
  const d = Math.max(baseDpx, minD);

  return {
    d,
    fs,
    sfs,
    label: wrap.label,
    tw: Math.ceil(textW + 8),
    per: wrap.per,
    lines: wrap.lines,
  };
}

const BUBBLE_GAP = 14; // 圆之间、圆与边缘之间留的空隙 px（调大让整页更透气）
const BUBBLE_SPEED_MIN = 7; // px/s
const BUBBLE_SPEED_MAX = 16; // px/s
const BUBBLE_TICK = 40; // ms，约 25 帧/秒

function buildBubbleDefs() {
  const defs = [{
    key: 'all', id: '', kind: 'hero', name: '随机十题', sub: '全库 ' + questions.length + ' 题',
    dRpx: 280,
  }];
  SELECT_TOPICS.forEach(t => defs.push({
    key: t.id, id: t.id, kind: 'topic', name: t.name, sub: t.count + '题',
    dRpx: topicDiameterRpx(labelLen(t.name)),
  }));
  return defs;
}

// 自然散布：主入口「随机十题」固定在场地中心，其余专题随机散落；
// 互不重叠、全部留在 W×H 框内，视觉上不再逐行对齐。
// 放得下返回 true（x/y 已写入），放不下返回 false，调用方据此二分缩放。
function packBubbles(circles, W, H) {
  const hero = circles.find(c => c.kind === 'hero');
  const cx = W / 2, cy = H / 2;
  for (let attempt = 0; attempt < 60; attempt++) {
    const others = circles.filter(c => c !== hero).sort((a, b) => b.r - a.r);
    const placed = [];
    if (hero) { hero.x = cx; hero.y = cy; placed.push(hero); }
    let ok = true;
    for (const c of others) {
      let done = false;
      for (let k = 0; k < 300; k++) {
        const x = c.r + Math.random() * Math.max(0, W - 2 * c.r);
        const y = c.r + Math.random() * Math.max(0, H - 2 * c.r);
        const hit = placed.some(p => Math.hypot(p.x - x, p.y - y) < p.r + c.r + BUBBLE_GAP);
        if (!hit) { c.x = x; c.y = y; placed.push(c); done = true; break; }
      }
      if (!done) { ok = false; break; }
    }
    if (ok) return true;
  }
  return false;
}

let ttsPlugin = null;
function getTtsPlugin() {
  if (ttsPlugin !== null) return ttsPlugin;
  try {
    ttsPlugin = requirePlugin('WechatSI');
  } catch (e) {
    console.warn('WechatSI unavailable', e);
    ttsPlugin = false;
  }
  return ttsPlugin || null;
}

Page({
  data: {
    phase: 'select', // select | playing | done
    topicCount: SELECT_TOPICS.length,
    totalCount: questions.length,
    queue: [],
    idx: 0,
    counts: { known: 0, review: 0 },
    covered: [],
    missed: [],
    score: 0,
    roundTopic: '',
    roundTopicName: '',
    topics: TOPICS,
    showTopics: false,
    written: '',
    canCompare: false,
    inputFocused: false,
    skipped: [],
  },


  onLoad() {
    this._pageVisible = true;
  },

  onReady() {
    if (this.data.phase === 'select') this._initBubbles();
  },

  onShow() {
    this._pageVisible = true;
    if (this.data.phase === 'select') {
      if (this._bubbles && this._bubbles.length) this._startBubbles();
      else this._initBubbles();
    }
  },

  // 按屏幕宽度建立气泡：尺寸按标签字数，位置随机且不重叠
  _initBubbles() {
    let win;
    try { win = wx.getWindowInfo(); } catch (e) { win = { windowWidth: 375, windowHeight: 700, safeArea: { top: 44 } }; }
    const W = win.windowWidth || 375;
    const Hwin = win.windowHeight || 700;
    const rpx = W / 750;
    const navH = ((win.safeArea && win.safeArea.top) || 20) + 44;
    const fieldW = W - 64 * rpx; // .wrap 左右各 32rpx
    // 预留给顶部留白、底部链接和上下内边距
    const availH = Hwin - navH - (40 + 28 + 24 + 56 + 60) * rpx;

    const baseCircles = buildBubbleDefs().map(d => {
      const baseDpx = Math.round(d.dRpx * rpx);
      const layout = labelLayout(d.name, d.kind, baseDpx);
      const dpx = layout.d;
      const ring = d.kind === 'hero' ? Math.round(dpx * 0.1) : 0;
      return Object.assign({}, d, {
        d: dpx,
        ring,
        r: dpx / 2 + ring, // 碰撞半径含外圈
        fs: layout.fs,
        sfs: layout.sfs,
        tw: layout.tw,
        label: layout.label,
        ls: d.kind === 'hero' ? 3 : 1,
        per: layout.per,
      });
    });

    // 二分找最大缩放比：在装进一屏的前提下，字号和圆尽量大。
    // 缩放后按每行字数重算宽度，标签的 \n 换行由 wrapLabel 固定，不受宽度变化影响。
    const scaled = k => baseCircles.map(c => {
      const fs = Math.max(11, Math.round(c.fs * k));
      const d = Math.round(c.d * k);
      const ring = Math.round(c.ring * k);
      return Object.assign({}, c, {
        d,
        ring,
        r: d / 2 + ring,
        fs,
        sfs: Math.max(10, Math.round(c.sfs * k)),
        tw: Math.ceil(c.per * (fs + c.ls) + 8),
      });
    });
    // hi 收到 0.92：即使一屏装得下，也留出余量，避免圆贴边、彼此太挤
    let lo = 0.5, hi = 0.92, circles = null;
    for (let i = 0; i < 32; i++) {
      const k = (lo + hi) / 2;
      const trial = scaled(k);
      if (packBubbles(trial, fieldW, availH)) { circles = trial; lo = k; }
      else hi = k;
    }
    if (!circles) { circles = scaled(lo); packBubbles(circles, fieldW, availH); }
    const fieldH = Math.round(availH);

    circles.forEach(c => {
      const ang = Math.random() * Math.PI * 2;
      const sp = BUBBLE_SPEED_MIN + 2 + Math.random() * 4;
      // 主入口固定在场地中心：速度 0、质量无穷大（碰撞时被撞也不移动）
      c.vx = c.kind === 'hero' ? 0 : Math.cos(ang) * sp;
      c.vy = c.kind === 'hero' ? 0 : Math.sin(ang) * sp;
      c.mass = c.kind === 'hero' ? Infinity : c.r * c.r;
      c.phase = Math.random() * Math.PI * 2;
    });
    this._bubbles = circles;
    this._fieldW = fieldW;
    this._fieldH = fieldH;
    this._bubbleT = 0;
    this.setData({
      fieldH,
      bubbles: circles.map(c => ({
        key: c.key, id: c.id, kind: c.kind, name: c.name, label: c.label, sub: c.sub,
        d: c.d, ring: c.ring, fs: c.fs, sfs: c.sfs, tw: c.tw,
        x: Math.round((c.x - c.d / 2) * 10) / 10,
        y: Math.round((c.y - c.d / 2) * 10) / 10,
      })),
    }, () => {
      if (this._pageVisible && this.data.phase === 'select') this._startBubbles();
    });
  },

  _startBubbles() {
    if (this._bubbleTimer) return;
    this._bubbleLast = Date.now();
    this._bubbleTimer = setInterval(() => this._stepBubbles(), BUBBLE_TICK);
  },

  _stopBubbles() {
    if (this._bubbleTimer) {
      clearInterval(this._bubbleTimer);
      this._bubbleTimer = null;
    }
  },

  _stepBubbles() {
    const cs = this._bubbles;
    if (!cs || !cs.length || this.data.phase !== 'select' || !this._pageVisible) {
      this._stopBubbles();
      return;
    }
    const now = Date.now();
    const dt = Math.min(0.1, (now - this._bubbleLast) / 1000);
    this._bubbleLast = now;
    this._bubbleT += dt;
    const W = this._fieldW, H = this._fieldH;

    // 轻微漂流：每个圆受到很弱的、缓慢转向的推力，保持一直在动
    // 主入口除外：始终钉在场地中心
    cs.forEach(c => {
      if (c.kind === 'hero') return;
      c.vx += Math.cos(this._bubbleT * 0.35 + c.phase) * 2.2 * dt;
      c.vy += Math.sin(this._bubbleT * 0.27 + c.phase * 1.7) * 2.2 * dt;
    });

    // 圆与圆碰撞：按质量（半径平方）做弹性碰撞，并分开重叠
    for (let i = 0; i < cs.length; i++) {
      for (let j = i + 1; j < cs.length; j++) {
        const a = cs[i], b = cs[j];
        let dx = b.x - a.x, dy = b.y - a.y;
        let dist = Math.hypot(dx, dy);
        const minD = a.r + b.r + BUBBLE_GAP;
        if (dist >= minD) continue;
        if (dist < 0.001) { dx = 1; dy = 0; dist = 1; }
        const nx = dx / dist, ny = dy / dist;
        const overlap = minD - dist;
        const invA = 1 / a.mass, invB = 1 / b.mass;
        const invSum = invA + invB;
        a.x -= nx * overlap * (invA / invSum);
        a.y -= ny * overlap * (invA / invSum);
        b.x += nx * overlap * (invB / invSum);
        b.y += ny * overlap * (invB / invSum);
        const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (vn < 0) {
          const e = 0.9;
          const imp = -(1 + e) * vn / invSum;
          a.vx -= imp * invA * nx; a.vy -= imp * invA * ny;
          b.vx += imp * invB * nx; b.vy += imp * invB * ny;
        }
      }
    }

    const patch = {};
    cs.forEach((c, i) => {
      // 速度限制在缓慢区间
      let sp = Math.hypot(c.vx, c.vy);
      if (sp > BUBBLE_SPEED_MAX) { c.vx *= BUBBLE_SPEED_MAX / sp; c.vy *= BUBBLE_SPEED_MAX / sp; }
      else if (sp < BUBBLE_SPEED_MIN && sp > 0.001) { c.vx *= BUBBLE_SPEED_MIN / sp; c.vy *= BUBBLE_SPEED_MIN / sp; }

      if (c.kind === 'hero') {
        // 主入口恒定中心，不受漂流与边界影响
        c.x = W / 2; c.y = H / 2; c.vx = 0; c.vy = 0;
      } else {
        c.x += c.vx * dt;
        c.y += c.vy * dt;
      }
      if (c.x < c.r) { c.x = c.r; c.vx = Math.abs(c.vx); }
      if (c.x > W - c.r) { c.x = W - c.r; c.vx = -Math.abs(c.vx); }
      if (c.y < c.r) { c.y = c.r; c.vy = Math.abs(c.vy); }
      if (c.y > H - c.r) { c.y = H - c.r; c.vy = -Math.abs(c.vy); }

      patch['bubbles[' + i + '].x'] = Math.round((c.x - c.d / 2) * 10) / 10;
      patch['bubbles[' + i + '].y'] = Math.round((c.y - c.d / 2) * 10) / 10;
    });
    this.setData(patch);
  },

  onUnload() {
    this._stopBubbles();
    this._teardownMedia(true);
  },

  onHide() {
    this._pageVisible = false;
    this._stopBubbles();
    this._stopTts();
  },

  _teardownMedia(destroyAudio) {
    this._stopTts();
    if (destroyAudio && this._ttsAudio) {
      try { this._ttsAudio.destroy(); } catch (e) {}
      this._ttsAudio = null;
    }
  },

  // 开始一轮；topicId 为空表示全库随机
  startRound(topicId) {
    this._stopBubbles();
    this._teardownMedia(false);
    const queue = pickRound(topicId);
    if (!queue.length) {
      wx.showToast({ title: '题库是空的', icon: 'none' });
      return;
    }
    this.setData({
      phase: 'playing',
      queue,
      idx: 0,
      counts: { known: 0, review: 0 },
      covered: [],
      missed: [],
      score: 0,
      roundTopic: topicId && choiceName(topicId) ? topicId : '',
      roundTopicName: choiceName(topicId),
      showTopics: false,
      written: '',
      canCompare: false,
      inputFocused: false,
      skipped: [],
    });
    this._speakQuestion();
  },

  // 面试中途换一轮前确认
  _confirmRestart(content, fn) {
    const started = this.data.idx > 0 || this.data.counts.known + this.data.counts.review > 0
      || !!this.data.written;
    if (this.data.phase !== 'playing' || !started) {
      fn();
      return;
    }
    wx.showModal({
      title: '重新开始一轮',
      content,
      confirmText: '重新开始',
      cancelText: '继续本轮',
      success: res => { if (res.confirm) fn(); },
    });
  },

  onToggleTopics() {
    feedback.tap();
    this.setData({ showTopics: !this.data.showTopics });
  },

  // 选择页：点圆开始一轮
  onSelectChoice(e) {
    feedback.tap();
    const id = (e.currentTarget.dataset.id || '');
    this.startRound(id);
  },

  // 回到选择页
  onBackToSelect() {
    feedback.tap();
    this._teardownMedia(false);
    this.setData({ phase: 'select' }, () => {
      if (this._bubbles && this._bubbles.length) this._startBubbles();
      else this._initBubbles();
    });
  },

  onPickTopic(e) {
    feedback.tap();
    const id = e.currentTarget.dataset.id;
    const topic = TOPICS.find(t => t.id === id);
    if (!topic) return;
    const note = topic.count < ROUND_SIZE
      ? '该专题只有 ' + topic.count + ' 题，会先用上全部，再从其他专题补足到 10 题。'
      : '10 题都从该专题抽。';
    this._confirmRestart('将按「' + topic.name + '」重新抽 10 题。' + note, () => this.startRound(id));
  },

  onPickAll() {
    feedback.tap();
    this._confirmRestart('将从全部题库重新随机抽 10 题。', () => this.startRound(''));
  },

  onTextInput(e) {
    const value = e.detail.value || '';
    this.setData({
      written: value,
      ['queue[' + this.data.idx + '].written']: value,
      canCompare: !!value.trim(),
    });
  },

  onInputFocus() {
    this.setData({ inputFocused: true });
  },

  onInputBlur() {
    this.setData({ inputFocused: false });
  },

  onReveal() {
    feedback.tap();
    const cur = this.data.queue[this.data.idx];
    if (!cur) return;
    const hasText = !!(this.data.written || '').trim();
    if (!hasText) {
      wx.showToast({ title: '请先写下回答', icon: 'none' });
      return;
    }
    this._stopTts();
    this.setData({ ['queue[' + this.data.idx + '].showA']: true });
  },

  onMark(e) {
    const st = e.currentTarget.dataset.st; // known | review
    const cur = this.data.queue[this.data.idx];
    if (!cur) return;
    if (st === 'known' && cur.state !== 'known') feedback.cheer();
    feedback.tap();
    store.setState(cur.id, st);

    const counts = {
      known: this.data.counts.known + (st === 'known' ? 1 : 0),
      review: this.data.counts.review + (st === 'review' ? 1 : 0),
    };
    const item = { id: cur.id, q: cur.q, catName: cur.catName };
    const covered = this.data.covered.slice();
    const missed = this.data.missed.slice();
    if (st === 'known') covered.push(item);
    else missed.push(item);

    const idx = this.data.idx;
    if (idx + 1 >= this.data.queue.length) {
      this._stopTts();
      this._teardownMedia(false);
      const total = this.data.queue.length;
      this.setData({
        phase: 'done',
        counts,
        covered,
        missed,
        score: total ? Math.round((counts.known / total) * 100) : 0,
        showTopics: false,
      });
    } else {
      this._stopTts();
      this.setData({
        idx: idx + 1,
        counts,
        covered,
        missed,
        written: '',
        canCompare: false,
        inputFocused: false,
      });
      this._speakQuestion();
    }
  },

  // 下一轮：默认回到全库随机 10 题
  onRestart() {
    feedback.tap();
    this.startRound('');
  },

  onRestartTopic() {
    feedback.tap();
    this.startRound(this.data.roundTopic);
  },

  onReplayQuestion() {
    feedback.tap();
    this._speakQuestion();
  },

  _stopTts() {
    this._ttsSeq = (this._ttsSeq || 0) + 1;
    this._ttsQueue = [];
    if (this._ttsAudio) {
      try { this._ttsAudio.stop(); } catch (e) {}
    }
  },

  _speakQuestion() {
    if (this.data.phase !== 'playing') return;
    const cur = this.data.queue[this.data.idx];
    if (!cur || !cur.q) return;
    this._stopTts();
    const seq = this._ttsSeq;
    if (!this._ttsCache) this._ttsCache = {};
    const cached = this._ttsCache[cur.id];
    if (cached && cached.expire > Date.now() && cached.urls && cached.urls.length) {
      this._playTtsUrls(cached.urls, seq);
      return;
    }
    const plugin = getTtsPlugin();
    if (!plugin || typeof plugin.textToSpeech !== 'function') return;
    const chunks = splitTts(cur.q);
    if (!chunks.length) return;
    this._synthChunks(plugin, chunks, 0, [], seq, cur.id);
  },

  _synthChunks(plugin, chunks, i, urls, seq, id) {
    if (seq !== this._ttsSeq) return;
    if (i >= chunks.length) {
      if (!urls.length) return;
      this._ttsCache[id] = { urls: urls.slice(), expire: Date.now() + 2.5 * 3600 * 1000 };
      this._playTtsUrls(urls, seq);
      return;
    }
    plugin.textToSpeech({
      lang: 'zh_CN',
      content: chunks[i],
      success: res => {
        if (seq !== this._ttsSeq) return;
        if (!res || !res.filename || (res.retcode != null && res.retcode !== 0)) return;
        urls.push(res.filename);
        this._synthChunks(plugin, chunks, i + 1, urls, seq, id);
      },
      fail: err => {
        console.warn('tts fail', err);
      },
    });
  },

  _playTtsUrls(urls, seq) {
    if (seq !== this._ttsSeq || !urls.length) return;
    this._ttsQueue = urls.slice(1);
    this._playTtsUrl(urls[0], seq);
  },

  _playTtsUrl(url, seq) {
    if (seq !== this._ttsSeq || !url) return;
    if (!this._ttsAudio) {
      this._ttsAudio = wx.createInnerAudioContext();
      this._ttsAudio.onEnded(() => {
        const next = this._ttsQueue && this._ttsQueue.shift();
        if (next) this._playTtsUrl(next, this._ttsSeq);
      });
      this._ttsAudio.onError(err => {
        console.warn('tts play error', err);
      });
    }
    this._ttsAudio.src = url;
    this._ttsAudio.play();
  },

  onGoBank() {
    feedback.tap();
    this._teardownMedia(false);
    wx.navigateTo({ url: '/pages/bank/bank' });
  },

  onGoMe() {
    feedback.tap();
    this._teardownMedia(false);
    wx.navigateTo({ url: '/pages/me/me' });
  },
});
