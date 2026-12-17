// utils/store.js —— 掌握进度本地存储与统计
const KEY = 'ci_progress_v7';

const LEVELS = ['', '基础', '进阶', '深水'];

// 分类配色（与复习站面试中心一致）
const CAT_COLORS = {
  order: '#0969da',
  match: '#8250df',
  perp: '#cf222e',
  funding: '#bf8700',
  account: '#1a7f37',
  idem: '#953800',
  consistency: '#6e7781',
  ops: '#1b7c83',
  chain: '#0550ae',
  'chain-eng': '#0a7ea4',
  go: '#0b7285',
  dist: '#9a6700',
  behavior: '#bf3989',
};

function getProgress() {
  try {
    return wx.getStorageSync(KEY) || {};
  } catch (e) {
    return {};
  }
}

function save(map) {
  try {
    wx.setStorageSync(KEY, map);
  } catch (e) {
    // 存储异常时静默，进度丢了也不影响本场面试
  }
}

// state: 'known' | 'review' | ''(清除)
function setState(id, state) {
  const map = getProgress();
  if (state) {
    map[id] = state;
  } else {
    delete map[id];
  }
  save(map);
  return map;
}

function stateOf(map, id) {
  return (map && map[id]) || 'todo';
}

// 整卷统计
function statsOf(questions, map) {
  let known = 0;
  let review = 0;
  questions.forEach(q => {
    const st = stateOf(map, q.id);
    if (st === 'known') known++;
    else if (st === 'review') review++;
  });
  const total = questions.length;
  return { total, known, review, todo: total - known - review, pct: total ? Math.round((known / total) * 100) : 0 };
}

// 单分类统计
function statsOfCat(questions, map, catId) {
  return statsOf(questions.filter(q => q.cat === catId), map);
}

module.exports = {
  KEY,
  LEVELS,
  CAT_COLORS,
  getProgress,
  setState,
  stateOf,
  statsOf,
  statsOfCat,
};
