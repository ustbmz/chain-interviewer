const { categories, questions } = require('../../data/questions.js');
const store = require('../../utils/store.js');
const feedback = require('../../utils/feedback.js');

// 分类色原本为浅底设计，深色主题下把颜色向白色提亮，保证色点清晰可辨
function brighten(hex, ratio) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
  if (!m) return '#6fa8ff';
  const n = parseInt(m[1], 16);
  const mix = v => Math.round(v + (255 - v) * ratio);
  const r = mix((n >> 16) & 255);
  const g = mix((n >> 8) & 255);
  const b = mix(n & 255);
  return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
}

Page({
  data: {
    stats: { total: 0, known: 0, review: 0, todo: 0, pct: 0 },
    cats: [],
    wrapMinH: 0,
    rowH: '88rpx', // 分类行高，JS 按屏高精确计算后覆盖；rpx 为兜底值
  },

  onShow() {
    this.refresh();
    this.measureWrap();
  },

  onReady() {
    this.measureWrap();
  },

  // 让 13 行分类进度撑满整屏。
  // Skyline 下 scroll-view 内 flex:1 / 百分比高度都不可靠，createSelectorQuery 也取不到尺寸，
  // 因此直接用窗口信息算出每行高度，内联注入到每个 .cat-row，绕过所有 flex 兼容问题。
  measureWrap() {
    let info = {};
    try {
      info = (wx.getWindowInfo && wx.getWindowInfo()) || wx.getSystemInfoSync();
    } catch (e) {
      info = wx.getSystemInfoSync();
    }
    const status = info.statusBarHeight || (info.safeArea && info.safeArea.top) || 20;
    // navigation-bar 自定义组件在 iPhone 上约 44px
    const nav = 44;
    // scroll-view 的可见高度
    const availH = Math.round((info.windowHeight || 812) - status - nav);
    // 固定占用：卡片上下 padding 32rpx×2≈32px、wrap 上下 padding 30+36rpx≈33px、
    // 清空按钮+间距≈60px、卡片描边等，另预留约 40px 底部留白（避免按钮贴屏幕底），
    // 合计约 170px
    const fixed = 170;
    const count = this.data.cats.length || 13;
    const rowH = Math.max(34, Math.round((availH - fixed) / count));
    this.setData({
      rowH: rowH + 'px',
      wrapMinH: availH,
    });
  },

  onBack() {
    feedback.tap();
    const pages = getCurrentPages();
    if (pages.length > 1) {
      wx.navigateBack();
      return;
    }
    // 进度页单独打开时回到模拟面试首页
    wx.redirectTo({
      url: '/pages/quiz/quiz',
      fail: () => wx.reLaunch({ url: '/pages/quiz/quiz' }),
    });
  },

  onGoQuiz() {
    feedback.tap();
    wx.reLaunch({ url: '/pages/quiz/quiz' });
  },

  refresh() {
    const map = store.getProgress();
    const cats = categories.map(c => {
      const s = store.statsOfCat(questions, map, c.id);
      return {
        id: c.id,
        name: c.name,
        color: brighten(store.CAT_COLORS[c.id] || '#57606a', 0.42),
        known: s.known,
        total: s.total,
        pct: s.pct,
        width: s.pct + '%',
      };
    });
    this.setData({ stats: store.statsOf(questions, map), cats });
  },

  onClear() {
    wx.showModal({
      title: '清空面试进度',
      content: '所有「答到了 / 漏了要点」标记都会被清除，无法恢复。确定要清空吗？',
      confirmText: '清空',
      confirmColor: '#cf222e',
      cancelText: '再想想',
      success: res => {
        if (!res.confirm) return;
        feedback.tap();
        try { wx.removeStorageSync(store.KEY); } catch (e) {}
        this.refresh();
        wx.showToast({ title: '已清空', icon: 'none' });
      },
    });
  },
})
