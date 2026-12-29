'use strict';
/* gogoga-outline — a Codex-style heading rail on the edge of the editor.
 * At rest the rail is a column of identical short dashes. Moving the
 * mouse along it raises a dock-like wave: each dash grows by a gaussian
 * falloff of its distance to the cursor, and a preview card (heading +
 * first lines of the section) slides along with the crest.
 *
 * Resting the pointer on the rail unfolds the whole outline beside it,
 * indented by heading level. The rail itself does not move — the panel
 * is a plain flyout — so nothing shifts out from under the cursor and
 * a 50-heading document behaves the same as a 5-heading one.
 * Companion to the gogoga theme. */

const { Plugin, MarkdownView, Menu, Keymap, PluginSettingTab, Setting, Notice, Platform, getLanguage, loadMathJax, renderMath, finishRenderMath, setIcon } = require('obsidian');

/* UI strings. Keep the en and zh key sets identical. */
const STRINGS = {
  en: {
    commandToggleOutline: 'Toggle global outline',
    commandSearch: 'Search headings',
    searchPlaceholder: 'Search headings',
    searchCount: '{n}',
    searchNone: 'No matching headings',
    searchButton: 'Search headings',
    levelTagsName: 'Show heading levels',
    levelTagsDesc: 'Put H1, H2, H3… in front of each row of the full outline.',
    previewEmpty: 'No content in this section yet',
    sideName: 'Position',
    sideDesc: 'Which side of the editor the outline rail sits on.',
    tickWidthName: 'Dash length',
    tickWidthDesc: 'How long the rail\'s dashes are at rest, in pixels (default 12). Shorter is less in the way.',
    autoHideName: 'Hide the rail until the pointer is near',
    autoHideDesc: 'The rail stays invisible and fades in when the pointer comes near that edge of the note. Not on phones and tablets (no hover there).',
    sideRight: 'Right',
    sideLeft: 'Left',
    minHeadingsName: 'Minimum headings',
    minHeadingsDesc: 'Hide the rail when a note has fewer headings than this.',
    showPreviewName: 'Show section preview on hover',
    showPreviewDesc: 'Show the heading and opening lines of the section under the crest.',
    globalOutlineHeading: 'Global outline',
    expandModeName: 'Open mode',
    expandModeDesc: 'Rest the pointer on the rail to open the outline; or hide the rail and rest the pointer anywhere along that edge of the note; or open it only with the hotkey. Phones and tablets have no hover and keep the rail.',
    expandModeDwell: 'Open on rest',
    expandModeEdge: 'Rest on the edge, no rail',
    expandModeHotkey: 'Hotkey only',
    dwellDelayName: 'Rest delay',
    dwellDelayDesc: 'How long the pointer must stay still before the outline opens, in milliseconds.',
    panelWidthName: 'Panel width',
    panelWidthDesc: 'With "Fit width to headings" on, this is the widest the panel gets. With the outline kept open you can also drag its inner edge: that sets the width of that pane only; double-click the edge to go back to this width.',
    autoWidthName: 'Fit width to headings',
    autoWidthDesc: 'Each note\'s panel is as wide as its longest heading needs, up to the panel width below. Panes side by side each get their own width.',
    fontSizeName: 'Font size',
    fontSizeDesc: 'Text size of the full outline, in pixels (default 12.5). "Show headings in their heading style" still scales each level from this.',
    guidesName: 'Indent guides',
    guidesDesc: 'Vertical lines under each heading\'s subheadings, like the ones in the file explorer, so it is easier to see what belongs where.',
    resizeTip: 'Drag to resize · double-click to reset',
    panelMaxLevelName: 'Panel depth',
    panelMaxLevelDesc: 'Headings deeper than this are left out of the panel but keep their dash on the rail.',
    dockedName: 'Keep the full outline open',
    dockedDesc: 'Show the full outline at the edge of the note all the time instead of the rail, like a docked outline panel. The note makes room for it. Not on phones.',
    stayOpenName: 'Keep the outline open after clicking',
    stayOpenDesc: 'Clicking a heading scrolls to it and leaves the outline open. Close it with Esc, the command, or by clicking outside it.',
    focusBranchName: 'Expand only the current heading',
    focusBranchDesc: 'The heading you are reading (or just clicked) is expanded all the way, with the headings above it opened; everything else folds down to the level set below. Arrows in front of headings expand one level on click, everything on double-click.',
    otherDepthName: 'Levels shown for other headings',
    otherDepthDesc: 'With "Expand only the current heading" on, how many levels the rest of the outline shows. In a note under one single top heading, levels count from the headings below it.',
    otherDepthAll: 'All',
    foldArrowsName: 'Fold arrows',
    foldArrowsDesc: 'Headings with subheadings get an arrow in the full outline: click it to fold or unfold that section, double-click to unfold everything under it. Everything starts unfolded, and folds last while the note stays open.',
    wrapName: 'Show full titles',
    wrapDesc: 'Long headings wrap onto more lines instead of being cut off.',
    headingStyleName: 'Show headings in their heading style',
    headingStyleDesc: 'Rows in the full outline take the color, weight and (slightly) the size of their heading level, as set by your theme, so levels are easier to tell apart.',
    expandRow: 'Expand (double-click: expand all)',
    collapseRow: 'Collapse',
    foldAll: 'Collapse all headings',
    unfoldAll: 'Expand all headings',
    commandPin: 'Pin or unpin the outline',
    commandDocked: 'Toggle keeping the full outline open',
    panelMode: 'How the outline shows',
    modeNormal: 'Normal',
    modeNormalDesc: 'closes when you move away',
    modePinned: 'Pinned',
    modePinnedDesc: 'floats over the note, stays open while you edit',
    modeDocked: 'Always open',
    modeDockedDesc: 'beside the note, which makes room for it',
    writingHeading: 'Writing (gogoga theme)',
    writingDesc: 'These switch on effects built into the gogoga theme and do nothing under other themes. Each also has a command you can bind to a hotkey.',
    commandToggleFocus: 'Toggle focus mode',
    commandToggleHover: 'Toggle hover line highlight',
    focusName: 'Focus mode',
    focusDesc: 'While typing, only the paragraph with the cursor stays bright; in reading view, the block under the mouse.',
    hoverName: 'Highlight the line under the mouse',
    hoverDesc: 'A light accent tint on the line or paragraph under the mouse.',
    focusOn: 'Focus mode on',
    focusOff: 'Focus mode off',
    hoverOn: 'Hover highlight on',
    hoverOff: 'Hover highlight off',
  },
  zh: {
    commandToggleOutline: '展开/收起全局大纲',
    commandSearch: '搜索标题',
    searchPlaceholder: '搜索标题',
    searchCount: '{n} 个',
    searchNone: '没有匹配的标题',
    searchButton: '搜索标题',
    levelTagsName: '显示标题级别',
    levelTagsDesc: '完整大纲里每行前面标上 H1、H2、H3……',
    previewEmpty: '（本节暂无正文）',
    sideName: '显示位置',
    sideDesc: '大纲导轨贴在编辑区的哪一侧',
    tickWidthName: '短横长度',
    tickWidthDesc: '导轨上短横平时的长度（像素，默认 12），短一些不那么碍眼',
    autoHideName: '平时隐藏导轨',
    autoHideDesc: '导轨平时看不见，鼠标移到笔记那一侧的边缘时才浮出来。手机、平板上不生效（没有鼠标悬停）',
    sideRight: '右侧',
    sideLeft: '左侧',
    minHeadingsName: '最少标题数',
    minHeadingsDesc: '标题少于这个数量时不显示导轨',
    showPreviewName: '悬停显示章节预览',
    showPreviewDesc: '波峰所在的章节显示标题和开头内容',
    globalOutlineHeading: '全局大纲',
    expandModeName: '展开方式',
    expandModeDesc: '鼠标在导轨上停住即可展开；也可以不要导轨，鼠标在笔记那一侧的边缘任意位置停住就展开；或者只用快捷键。手机、平板没有鼠标悬停，仍显示导轨',
    expandModeDwell: '停留展开',
    expandModeEdge: '停在边缘展开（不显示导轨）',
    expandModeHotkey: '仅快捷键',
    dwellDelayName: '停留延迟',
    dwellDelayDesc: '鼠标静止多久后展开（毫秒）',
    panelWidthName: '面板宽度',
    panelWidthDesc: '打开「宽度随标题长度」时，这是面板最宽能到多少。常驻展开时也可以直接拖面板朝正文那边的边，只改这一个窗格的宽度（分屏时各管各的），双击那条边回到这里的宽度。',
    autoWidthName: '宽度随标题长度',
    autoWidthDesc: '每篇笔记的面板按它最长的标题定宽，最宽到下面的「面板宽度」。分屏时每个窗格各自一个宽度',
    fontSizeName: '字号',
    fontSizeDesc: '完整大纲的文字大小（像素，默认 12.5）。打开「按标题样式显示」时各级标题在这个字号上按级别放大',
    guidesName: '缩进竖线',
    guidesDesc: '每个标题下面的子标题前画一条竖线，和文件列表里的竖线一样，层级关系更清楚',
    resizeTip: '拖动调整宽度 · 双击恢复默认',
    panelMaxLevelName: '面板展开层级',
    panelMaxLevelDesc: '比这更深的标题不进入面板，但导轨上仍然有它的刻度',
    dockedName: '完整大纲常驻展开',
    dockedDesc: '不用悬停，完整大纲一直显示在笔记边上（代替导轨），正文给它让出位置。手机上不生效。',
    stayOpenName: '点击标题后保持大纲打开',
    stayOpenDesc: '点一个标题跳过去，大纲不收起，按 Esc、再用一次命令或点大纲外面关掉',
    focusBranchName: '只展开当前标题',
    focusBranchDesc: '正在看的（或刚点的）标题全部展开，它的上级一路打开，其余标题折叠到下面设的层级；标题前的小箭头单击展开一层、双击全部展开',
    otherDepthName: '其他标题显示到第几级',
    otherDepthDesc: '打开「只展开当前标题」后，其余部分显示几级标题；整篇只有一个一级标题时，从它下面一级算起',
    otherDepthAll: '全部',
    foldArrowsName: '标题折叠箭头',
    foldArrowsDesc: '完整大纲里有子标题的行前面显示小箭头：单击折叠或展开这一节，双击展开它下面的全部标题。默认全部展开，折叠状态在这篇笔记打开期间一直保留',
    wrapName: '显示完整标题',
    wrapDesc: '太长的标题换行显示全文，不再省略成一行',
    headingStyleName: '按标题样式显示',
    headingStyleDesc: '完整大纲里每行用对应标题级别的颜色、粗细，字号也略按级别变化（跟着主题），层级更好分辨',
    expandRow: '展开（双击全部展开）',
    collapseRow: '收起',
    foldAll: '折叠全部标题',
    unfoldAll: '展开全部标题',
    commandPin: '固定 / 取消固定大纲',
    commandDocked: '切换完整大纲常驻展开',
    panelMode: '大纲显示方式',
    modeNormal: '普通',
    modeNormalDesc: '鼠标移开就收起',
    modePinned: '固定',
    modePinnedDesc: '浮在正文上，编辑时也不收起',
    modeDocked: '常驻',
    modeDockedDesc: '贴在笔记边上，正文让出位置',
    writingHeading: '写作辅助（gogoga 主题）',
    writingDesc: '这两项打开的是 gogoga 主题自带的效果，换成别的主题不起作用。每项都有对应的命令，可以在「快捷键」里绑定。',
    commandToggleFocus: '切换聚焦模式',
    commandToggleHover: '切换悬停行强调',
    focusName: '聚焦模式',
    focusDesc: '写作时只有光标所在的段落保持清晰，其余内容变淡；阅读视图里跟随鼠标所在的段落',
    hoverName: '悬停行强调',
    hoverDesc: '鼠标所在的行（段落）带一层淡淡的强调色底',
    focusOn: '聚焦模式：开',
    focusOff: '聚焦模式：关',
    hoverOn: '悬停行强调：开',
    hoverOff: '悬停行强调：关',
  },
};

let locale = 'en';

function resolveLocale() {
  let lang = '';
  try {
    lang = typeof getLanguage === 'function' ? getLanguage() || '' : '';
  } catch {
    lang = '';
  }
  locale = lang.toLowerCase().startsWith('zh') ? 'zh' : 'en';
}

// t('key') or t('key', { name: value }) — replaces {name} placeholders.
function t(key, vars) {
  const table = STRINGS[locale] || STRINGS.en;
  let str = key in table ? table[key] : STRINGS.en[key];
  if (str === undefined) return key;
  if (vars) {
    str = str.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
  }
  return str;
}

// Obsidian exposes the CodeMirror 6 packages to plugins. We only need
// EditorView.scrollIntoView; fall back to the instance's constructor if
// a build ever stops re-exporting the module.
let EditorView = null;
try {
  EditorView = require('@codemirror/view').EditorView;
} catch (e) {
  EditorView = null;
}

const DEFAULTS = {
  side: 'right',
  railTickWidth: 12,
  railAutoHide: false,
  minHeadings: 2,
  showPreview: true,
  previewChars: 140,
  expandMode: 'dwell', // 'dwell' | 'edge' | 'hotkey'
  dwellDelay: 800,
  panelWidth: 240,
  panelAutoWidth: false, // #3：宽度随标题长度，panelWidth 当上限
  paneWidths: {}, // #3：拖过边的窗格各自的宽度（按 leaf id，重启后还在）
  panelFontSize: 12.5, // #4
  panelGuides: false, // #4：缩进竖线
  panelMaxLevel: 12, // 12 = 全部（Extended Headings 的 H7～H12 也算）
  panelStayOpen: false,
  panelDocked: false,
  panelFocusBranch: false,
  panelFoldArrows: false, // 标题折叠箭头：默认全部展开，手动折叠（像 Dynamic Outline）
  panelOtherDepth: 1,
  panelWrap: false,
  panelHeadingStyle: false,
  panelLevelTags: false,
  focusMode: false,
  hoverHighlight: false,
};

/* Writing effects live in the gogoga theme behind these body classes (the
   same ones its Style Settings toggles use); this plugin only flips them. */
const WRITING = {
  focusMode: { cls: 'gogoga-focus-mode', on: 'focusOn', off: 'focusOff' },
  hoverHighlight: { cls: 'gogoga-hover-highlight', on: 'hoverOn', off: 'hoverOff' },
};

/* Wave geometry */
const BASE_W = 12;   // dash width at rest
const MAX_EXTRA = 34; // extra width at the crest
const BASE_H = 2;
const MAX_EXTRA_H = 2;
const SIGMA = 22;    // falloff radius in px
const RAIL_PITCH = 12; // 每条短横在导轨上占的高度：8px 按钮 + 4px 间距
const RAIL_GAP = 4;

/* Expansion */
const DWELL_TOL = 6;     // px of drift that still counts as holding still
const CLOSE_GRACE = 180; // ms of slack for crossing the rail/panel gap
const EDGE_ZONE = 16;    // 「停在边缘展开」：离笔记边缘多少 px 以内算停在边缘（#10）
const DOCKED_BOTTOM = 12;     // 常驻面板默认底边距（和 styles.css 一致）
const DOCKED_STATUS_GAP = 8;  // 避让状态栏时留出的间距
const LONG_PRESS = 300;  // 触屏：按住导轨这么久进入拖动
const PRESS_SLOP = 10;   // 按住期间手指挪出这么远就算在滑正文，不进拖动
const TOUCH_MOUSE = 800; // 手指抬起后浏览器补发的 mouse 事件、click 在这段时间里不理
const INDENT_STEP = 12;  // px of indent per heading level
const STAGGER = 6;       // ms between row fade-ins
const STAGGER_CAP = 14;  // rows past this all share the last delay

const MATH_RE = /\$\$?(?!\s)([^$\n]+?)(?<!\s)\$\$?(?!\d)/g;

/** A heading's text, with $formulas$ rendered the way the note shows them. */
/** 搜索词拆成几个词（空格隔开），全部出现在标题里才算匹配；不分大小写 */
function searchTerms(query) {
  return query.toLowerCase().split(/\s+/).filter(Boolean);
}

/** 标题里每个词出现的位置（给匹配的字加高亮）；有一个词没出现就返回 null */
function matchRanges(text, terms) {
  const low = text.toLowerCase();
  const ranges = [];
  for (const term of terms) {
    let at = low.indexOf(term);
    if (at < 0) return null;
    while (at >= 0) {
      ranges.push([at, at + term.length]);
      at = low.indexOf(term, at + term.length);
    }
  }
  ranges.sort((a, b) => a[0] - b[0]);
  const merged = [];
  for (const r of ranges) {
    const last = merged[merged.length - 1];
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
    else merged.push([r[0], r[1]]);
  }
  return merged;
}

/** 按 ranges 把文字放进 el，匹配的那几段包上 <mark> */
/*
 * 标题里的链接（#11）：[[笔记]]、[[笔记|别名]]、[[笔记#小节]]、[文字](地址) 在大纲里显示成链接文字（不带方括号），
 * 点链接文字打开链接，点这一行别处照旧跳到标题。标题的匹配、宽度、导轨提示都按显示出来的文字算
 */
const LINK_RE = /!?\[\[([^\]|]*?)(?:\|([^\]]*))?\]\]|!?\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
const partsCache = new Map();
const HOVER_SOURCE = 'gogoga-outline';

function wikiDisplay(target) {
  return target
    .split('#')
    .map((s) => s.trim())
    .filter(Boolean)
    .join(' > ');
}

/** 标题拆成几段：普通文字、链接（link.href 是打开用的地址，external：网址） */
function headingParts(raw) {
  const hit = partsCache.get(raw);
  if (hit) return hit;
  const parts = [];
  let last = 0;
  if (raw.includes('[')) {
    for (const m of raw.matchAll(LINK_RE)) {
      let text;
      let href;
      let external = false;
      if (m[3] === undefined) {
        href = m[1].trim();
        text = m[2] !== undefined && m[2].trim() ? m[2] : wikiDisplay(href);
      } else {
        href = m[4];
        external = /^[a-z][a-z0-9+.-]*:/i.test(href);
        if (!external) {
          try {
            href = decodeURI(href);
          } catch (e) {
            /* 地址里有不成对的 %：原样用 */
          }
        }
        text = m[3] || href;
      }
      if (!href) continue;
      if (m.index > last) parts.push({ text: raw.slice(last, m.index) });
      parts.push({ text: text || href, link: { href, external } });
      last = m.index + m[0].length;
    }
  }
  if (last < raw.length) parts.push({ text: raw.slice(last) });
  if (partsCache.size > 2000) partsCache.clear();
  partsCache.set(raw, parts);
  return parts;
}

/** 大纲里显示的标题文字（链接只留文字） */
function headingText(raw) {
  const parts = headingParts(raw);
  return parts.length === 1 && !parts[0].link ? parts[0].text : parts.map((p) => p.text).join('');
}

/** text 在整段标题里从 offset 开始：把落在里面的搜索匹配包成 <mark> */
function appendMarked(el, text, offset, ranges) {
  let last = 0;
  for (const [a0, b0] of ranges) {
    const a = Math.max(a0 - offset, last);
    const b = Math.min(b0 - offset, text.length);
    if (b <= a) continue;
    if (a > last) el.appendText(text.slice(last, a));
    el.createEl('mark', { cls: 'gg-outline-hit', text: text.slice(a, b) });
    last = b;
  }
  if (last < text.length) el.appendText(text.slice(last));
}

function appendMath(el, text) {
  if (!text.includes('$') || typeof renderMath !== 'function') {
    el.appendText(text);
    return false;
  }
  let last = 0;
  let math = false;
  for (const m of text.matchAll(MATH_RE)) {
    if (m.index > last) el.appendText(text.slice(last, m.index));
    try {
      el.append(renderMath(m[1], false));
      math = true;
    } catch (e) {
      el.appendText(m[0]);
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) el.appendText(text.slice(last));
  return math;
}

/** 填标题：链接成 <a class="gg-outline-link">；ranges：搜索匹配（这时不渲染公式，和以前一样）。返回有没有公式 */
function fillHeading(el, raw, ranges) {
  el.empty();
  let math = false;
  let pos = 0;
  for (const p of headingParts(raw)) {
    let host = el;
    if (p.link) {
      host = el.createEl('a', { cls: 'gg-outline-link', attr: { 'data-href': p.link.href } });
      if (p.link.external) host.addClass('is-external');
    }
    if (ranges) appendMarked(host, p.text, pos, ranges);
    else if (appendMath(host, p.text)) math = true;
    pos += p.text.length;
  }
  return math;
}

/**
 * Auto Headings（auto-headings）1.3.3 起的公开只读接口 v1（#14）：「只显示」模式下的标题编号不写进文件，
 * 按标题所在源行号查前缀。只认作者公开、带版本号的 .api，不碰它的内部方法；没装、没启用、版本不对都当没有
 */
function autoHeadingsApi(app) {
  try {
    const plugins = app.plugins;
    const inst = plugins && typeof plugins.getPlugin === 'function' ? plugins.getPlugin('auto-headings') : null;
    const api = inst && inst.api;
    return api && api.version === 1 && typeof api.getHeadingNumbers === 'function' ? api : null;
  } catch (e) {
    return null;
  }
}

/** 标题文字前面放编号（Auto Headings 只显示模式）：放在文字 span 里面最前，空格原样保留；没有编号就去掉 */
function setNumber(label, num) {
  let el = label.firstElementChild;
  if (!el || !el.hasClass('gg-outline-num')) el = null;
  if (!num) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = createSpan({ cls: 'gg-outline-num' });
    label.prepend(el);
  }
  if (el.textContent !== num) el.textContent = num;
}

/** Strip the markdown that would be noise in a short preview. */
function plainText(md) {
  return md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[\[([^\]|]*\|)?([^\]]*)\]\]/g, '$2')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^\s{0,3}>\s?/gm, '')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    .replace(/[*_~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * 是不是手机：看设备屏幕的短边，不看窗口。平板分屏后窗口变窄，Obsidian 会把界面切成手机样式（Platform.isPhone 变成 true），
 * 可它还是平板：常驻大纲照样要开着（群友反馈：分屏后点了标题，大纲就收起来了，正文让出的位置却还空着）
 */
function parseColor(str) {
  const m = /rgba?\(([^)]+)\)/.exec(str || '');
  if (!m) return null;
  const v = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
  return v.length >= 3 ? [v[0], v[1], v[2], v.length > 3 ? v[3] : 1] : null;
}

function blend(top, under) {
  const a = top[3];
  return [0, 1, 2].map((i) => top[i] * a + under[i] * (1 - a)).concat(1);
}

function contrast(a, b) {
  const lum = (c) => {
    const [r, g, bl] = c.slice(0, 3).map((x) => {
      x /= 255;
      return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const l1 = lum(a);
  const l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function phoneDevice() {
  if (!Platform.isPhone) return false;
  const s = window.screen;
  return !s || Math.min(s.width, s.height) < 600;
}

/**
 * 常驻大纲面板的底边距（#17）：只在可见 .status-bar 与未抬高时的常驻大纲区域
 * 在水平和垂直方向都实际重叠时抬高到状态栏上方，不重叠返回 ''（沿用默认 12px）。
 * 按未抬高的默认底边（hostRect.bottom - DOCKED_BOTTOM）判重叠，避免抬高后误判不重叠导致抖动
 */
function statusBarDockedBottom(host, el, side, width) {
  const hostRect = host.getBoundingClientRect();
  if (hostRect.width <= 0 || hostRect.height <= 0) return null;
  const doc = host.ownerDocument;
  const win = doc.defaultView || window;
  const bars = doc.querySelectorAll('.status-bar');
  if (!bars.length) return '';
  const defaultBottom = hostRect.bottom - DOCKED_BOTTOM;
  const elRect = el.getBoundingClientRect();
  let oLeft;
  let oRight;
  let oTop;
  if (elRect.width > 0) {
    oLeft = elRect.left;
    oRight = elRect.right;
    oTop = elRect.top;
  } else if (side === 'left') {
    oLeft = hostRect.left + 8;
    oRight = oLeft + width;
    oTop = hostRect.top;
  } else {
    oRight = hostRect.right - 8;
    oLeft = oRight - width;
    oTop = hostRect.top;
  }
  let bottom = 0;
  for (const bar of bars) {
    const sr = bar.getBoundingClientRect();
    if (sr.width <= 0 || sr.height <= 0) continue;
    const cs = win.getComputedStyle(bar);
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.visibility === 'collapse') continue;
    if (parseFloat(cs.opacity) === 0 && cs.pointerEvents === 'none') continue;
    if (sr.left < oRight && sr.right > oLeft && sr.top < defaultBottom && sr.bottom > oTop) {
      bottom = Math.max(bottom, Math.ceil(hostRect.bottom - sr.top) + DOCKED_STATUS_GAP);
    }
  }
  if (!bottom) return '';
  const maxBottom = Math.max(DOCKED_BOTTOM, Math.floor(hostRect.bottom - oTop));
  return Math.max(DOCKED_BOTTOM, Math.min(maxBottom, bottom)) + 'px';
}

/** 拖动大纲标题移动整节（#6）。heads：每个标题的 { level, line, text }（行号从 0 起），
    把第 from 个标题连同它的子标题和正文挪到第 to 个标题前面（to === heads.length：挪到文末）。
    标题级别不变。原位置不留多余空行：一节和下一节之间的空行跟着它走，插进去时下面补上同样的空行；
    文件末尾的换行原样保留。挪不了（原地、挪进自己里面、标题行对不上）返回 null */
function moveSectionText(text, heads, from, to) {
  const n = heads.length;
  if (from < 0 || from >= n || to < 0 || to > n) return null;
  let end = from + 1;
  while (end < n && heads[end].level > heads[from].level) end++;
  if (to >= from && to <= end) return null;
  const lines = text.split('\n');
  const blank = (l) => l.trim() === '';
  // 文件末尾的空行、换行单独拿出来，最后原样接回去
  const tail = [];
  while (lines.length && blank(lines[lines.length - 1])) tail.unshift(lines.pop());
  // 缓存里的行号和正文对不上（刚打完字还没更新）：不动
  for (const h of heads) {
    const l = lines[h.line];
    if (l === undefined) return null;
    // 标题文字也要在这一行里（编辑器里刚撤销、刚打字，缓存还是旧的时，行号会错位）
    if (h.text && !l.includes(h.text)) return null;
    // 级别也要对上（Extended Headings 的 H7～H12 是 7～12 个 #）
    const atx = l.match(/^ {0,3}(#{1,12})(\s|$)/);
    if (atx) {
      if (atx[1].length !== h.level) return null;
      continue;
    }
    const setext = h.line + 1 < lines.length ? lines[h.line + 1].match(/^ {0,3}(=+|-+)\s*$/) : null;
    if (!setext || (setext[1][0] === '=' ? 1 : 2) !== h.level) return null;
  }
  const s = heads[from].line;
  const e = end < n ? heads[end].line : lines.length;
  const block = lines.slice(s, e);
  // 这一节末尾的空行是它和下一节之间的分隔
  const sep = [];
  while (block.length && blank(block[block.length - 1])) sep.unshift(block.pop());
  // 最后一节没有下一节：用它上面那段空行当分隔（和笔记原来的写法一样）
  if (end >= n) {
    let k = s;
    while (k > 0 && blank(lines[k - 1])) k--;
    sep.push(...lines.slice(k, s));
  }
  const rest = lines.slice(0, s).concat(lines.slice(e));
  // 挪走的是最后一节：它上面的分隔空行已经算进 sep，别留在文末
  if (end >= n) while (rest.length && blank(rest[rest.length - 1])) rest.pop();
  let out;
  if (to === n) {
    out = rest.concat(sep, block);
  } else {
    let p = heads[to].line;
    if (p >= e) p -= e - s;
    out = rest.slice(0, p).concat(block, sep, rest.slice(p));
  }
  return out.concat(tail).join('\n');
}

class Rail {
  constructor(plugin, view) {
    this.plugin = plugin;
    this.view = view;
    this.headings = [];
    this.rows = new Map(); // heading index -> panel row (insertion = doc order)
    // Auto Headings「只显示」编号（#14）：源行号 -> 前缀，numGen 防慢的旧查询盖掉新结果
    this.numbers = new Map();
    this.numGen = 0;
    this.destroyed = false;
    this.drag = null;        // 正在拖的标题（#6）
    this.dragCleanup = null;
    this.dragEndAt = 0;
    this.moveLockUntil = 0;  // 挪完到标题缓存更新之前不让再拖
    this.activeIndex = -1;
    this.hoverIndex = -1;
    this.focusIndex = -1;
    this.expanded = false;
    this.pinned = false;
    // Branch folding in the panel: parent row of each heading, and the
    // arrows the user clicked open or shut (they beat the automatic
    // "current section" expansion). Reset when the note changes.
    this.parentOf = new Map();
    this.manualOpen = new Set();
    this.manualClosed = new Set();
    this.foldFile = null;
    this.raf = 0;
    this.dwellTimer = 0;
    this.closeTimer = 0;
    this.dwellAnchor = null;
    this.onScroll = () => this.syncActive();
    // #4：编辑模式下光标点到哪，当前标题就是光标所在的那一节（光标还在屏幕上时）；点了大纲跳转后先不认光标，等它再动
    this.cursorLine = null;
    this.cursorRaf = 0;
    this.onDocKey = (e) => this.handleDocKey(e);
    // 点面板外面收起：手机、平板上触屏没有鼠标移开、没有 Esc，面板开着就算；
    // 桌面上只管固定住的面板（点了搜索框、用命令打开），没固定的鼠标移开就收了（用户反馈：点了搜索再点正文不收，只能按 Esc）。
    // 键盘弹出时面板跟着可见区域缩
    this.mobile = Platform.isMobile;
    this.layoutRaf = 0;
    this.searchRaf = 0;
    this.onOutside = (e) => {
      if (!this.expanded || this.docked() || this.fixed || this.menuOpen) return;
      if (this.el.contains(e.target)) return;
      if (!this.mobile && !this.pinned) return;
      this.collapse();
    };
    this.onViewport = () => this.queueLayout();

    this.el = view.contentEl.createDiv({ cls: 'gg-outline' });
    // 插件刚启用（或 Obsidian 刚启动）时样式表比这段代码晚到：没样式的面板会整个铺在笔记上闪一下，
    // 把视图撑高、连标题栏一起滚走（#2 桌面端反馈）。先藏着，样式到了再显示，也就不会播收起动画
    this.el.style.display = 'none';
    this.waitForStyles();
    this.listEl = this.el.createDiv({ cls: 'gg-outline-list' });
    this.previewEl = this.el.createDiv({ cls: 'gg-outline-preview' });
    this.panelEl = this.el.createDiv({
      cls: 'gg-outline-panel',
      attr: { tabindex: '-1' },
    });
    // 搜索标题（#2）：面板顶上的搜索框；有搜索词时下面换成结果列表（匹配的标题 + 浅色的上级标题）
    this.query = '';
    this.matchList = [];
    this.searchEl = this.panelEl.createDiv({ cls: 'gg-outline-search' });
    this.searchInput = this.searchEl.createEl('input', {
      cls: 'gg-outline-search-input',
      attr: { type: 'search', placeholder: t('searchPlaceholder'), spellcheck: 'false' },
    });
    this.searchCount = this.searchEl.createSpan({ cls: 'gg-outline-search-count' });
    // 一键折叠 / 展开全部标题（#8）：开了折叠才有；还有没展开的就显示「全部展开」，全展开了显示「全部折叠」
    this.foldBtn = this.searchEl.createEl('button', { cls: 'gg-outline-fold-all', attr: { type: 'button' } });
    this.foldBtn.addEventListener('mousedown', (e) => e.preventDefault());
    this.foldBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (this.foldBtn.dataset.action === 'unfold') this.unfoldAll();
      else this.foldAll();
    });
    // 固定按钮（#10）：固定后点正文、打字、鼠标移开都不收，面板照样浮在正文上（不像常驻那样让正文让位）
    this.fixed = false;
    this.hoverPopover = null;
    this.pinBtn = this.searchEl.createEl('button', { cls: 'gg-outline-pin', attr: { type: 'button' } });
    this.pinBtn.addEventListener('mousedown', (e) => e.preventDefault());
    this.pinBtn.addEventListener('click', (e) => {
      e.preventDefault();
      this.openModeMenu();
    });
    this.updatePinBtn();
    this.panelListEl = this.panelEl.createDiv({ cls: 'gg-outline-panel-list' });
    // 常驻时面板朝正文那边的竖边能拖，像 Obsidian 分屏中间的分隔条（群友建议）；松手记进设置的「面板宽度」，双击恢复默认
    this.resizeEl = this.el.createDiv({ cls: 'gg-outline-resizer', attr: { 'aria-label': t('resizeTip') } });
    this.resizeEl.addEventListener('pointerdown', (e) => this.startResize(e));
    // 「平时隐藏导轨」：鼠标离笔记那一侧的边缘 56px 以内时浮出来
    this.onEdgeNear = (e) => {
      const r = this.view.contentEl.getBoundingClientRect();
      const left = this.plugin.settings.side === 'left';
      const d = left ? e.clientX - r.left : r.right - e.clientX;
      if (this.edgeMode()) {
        // 展开后边缘一直算到面板边上：从边缘挪进面板，中间那点空隙不算离开
        let zone = EDGE_ZONE;
        if (this.expanded) {
          const b = this.panelEl.getBoundingClientRect();
          zone = Math.max(zone, (left ? b.left - r.left : r.right - b.right) + 2);
        }
        this.onEdgeMove(e, d >= 0 && d <= zone);
      }
      if (!this.el.hasClass('gg-outline-autohide')) return;
      this.el.toggleClass('gg-outline-near', d >= 0 && d <= 56);
    };
    this.onEdgeLeave = () => {
      this.el.removeClass('gg-outline-near');
      if (this.edgeMode()) this.onEdgeMove(null, false);
    };
    view.contentEl.addEventListener('mousemove', this.onEdgeNear);
    view.contentEl.addEventListener('mouseleave', this.onEdgeLeave);
    this.resizeEl.addEventListener('dblclick', (e) => {
      e.preventDefault();
      this.savePaneWidth(null);
    });
    this.resultsEl = this.panelEl.createDiv({ cls: 'gg-outline-results' });
    this.searchInput.addEventListener('input', () => this.setQuery(this.searchInput.value));
    // 点进搜索框：面板固定住，鼠标移开也不收
    this.searchInput.addEventListener('focus', () => {
      if (!this.expanded) return;
      this.pinned = true;
      this.cancelClose();
    });
    this.searchInput.addEventListener('keydown', (e) => this.handleSearchKey(e));
    // 导轨顶上的放大镜：鼠标移到导轨上才出来，点了打开面板、光标进搜索框
    this.searchBtn = this.el.createEl('button', {
      cls: 'gg-outline-search-btn',
      attr: { type: 'button', tabindex: '-1', 'aria-label': t('searchButton') },
    });
    setIcon(this.searchBtn, 'search');
    this.searchBtn.addEventListener('mousedown', (e) => e.preventDefault());
    this.searchBtn.addEventListener('click', (e) => {
      e.preventDefault();
      this.openSearch();
    });
    this.searchBtn.addEventListener('mouseenter', () => this.cancelClose());

    this.listEl.addEventListener('mousemove', (e) => {
      if (Date.now() - this.touchAt < TOUCH_MOUSE) return;
      this.queueWave(e);
    });
    // 触屏（手机用户反馈）：点导轨不再直接跳——滑正文时手指擦到导轨就误跳了。改成长按导轨进入拖动：
    // 短横跟着手指起波浪、旁边浮出标题，正文实时滚到那一节，松手就停在那里；相当于带目录的滚动条
    this.touch = null;
    this.touchAt = 0;
    this.pressTimer = 0;
    this.scrubRaf = 0;
    this.listEl.addEventListener('touchstart', (e) => this.onTouchStart(e), { passive: true });
    this.listEl.addEventListener('touchmove', (e) => this.onTouchMove(e), { passive: false });
    this.listEl.addEventListener('touchend', (e) => this.onTouchEnd(e));
    this.listEl.addEventListener('touchcancel', () => this.endScrub());
    // 安卓长按会弹上下文菜单
    this.listEl.addEventListener('contextmenu', (e) => e.preventDefault());
    // Buttons grab focus on mousedown; letting them would pull the
    // caret out of the editor and make CodeMirror scroll it back into
    // view, landing us somewhere other than the heading.
    this.listEl.addEventListener('mousedown', (e) => e.preventDefault());
    // 点导轨上任意位置都跳到离鼠标最近的那条（以前要正好点中 2px 高的短横，点在空隙里没反应）
    this.listEl.addEventListener('click', (e) => {
      e.preventDefault();
      // 手指点的（浏览器补发的 click）：触屏只认长按拖动
      if (Date.now() - this.touchAt < TOUCH_MOUSE) return;
      const k = this.nearestItem(e.clientY);
      // With the panel open the dashes scrub it; a click commits.
      if (k >= 0) this.jumpTo(this.railIdx[k]);
    });
    // 笔记窗格高度变了：导轨能放下的标题数跟着变。键盘弹出、收起的动画里高度一帧一变，合并到下一帧只做一次
    this.resizeObs = new ResizeObserver(() => this.queueLayout());
    this.resizeObs.observe(view.contentEl);
    this.listEl.addEventListener('mouseenter', () => this.cancelClose());
    this.listEl.addEventListener('mouseleave', () => this.onLeave(true));
    this.panelEl.addEventListener('mouseenter', () => this.cancelClose());
    this.panelEl.addEventListener('mouseleave', () => this.onLeave(false));
    this.panelEl.addEventListener('keydown', (e) => this.handlePanelKey(e));
    // 固定着（#10）：键盘焦点离开面板（点回正文）后，键盘光标那行的底色没用了，清掉
    this.panelEl.addEventListener('focusout', (e) => {
      if (!this.fixed || this.panelEl.contains(e.relatedTarget) || this.panelEl.matches(':hover')) return;
      this.clearFocusRow();
    });

    this.dockedBottom = '';
    this.apply();
    this.refresh();
  }

  /** styles.css 在 .gg-outline 上定了 --gg-outline-styled：读得到说明样式已生效，可以显示了 */
  waitForStyles() {
    const started = Date.now();
    const check = () => {
      this.styleRaf = 0;
      if (!this.el.isConnected) return;
      const ready = getComputedStyle(this.el).getPropertyValue('--gg-outline-styled').trim() === '1';
      if (ready || Date.now() - started > 10000) {
        this.el.style.removeProperty('display');
        this.checkActiveContrast();
        // 样式到之前量的字号不对：再量一次宽度
        if (this.plugin.settings.panelAutoWidth) {
          this.measureWidth();
          this.applyWidth();
          if (this.docked()) this.dock();
        }
        this.railKey = '';
        this.queueLayout();
        return;
      }
      this.styleRaf = window.requestAnimationFrame(check);
    };
    check();
  }

  /** 短横平时的长度 */
  tickWidth() {
    const w = Number(this.plugin.settings.railTickWidth);
    return Number.isFinite(w) ? Math.max(3, Math.min(24, w)) : BASE_W;
  }

  /** 拖面板边：随手指、鼠标改宽度（只改这一页的样式，不重建），松手才存 */
  startResize(e) {
    if (!this.docked() || e.button > 0) return;
    e.preventDefault();
    e.stopPropagation();
    const start = this.width();
    const right = this.plugin.settings.side !== 'left';
    const x0 = e.clientX;
    const handle = this.resizeEl;
    handle.setPointerCapture(e.pointerId);
    this.el.addClass('gg-outline-resizing');
    let w = start;
    const move = (ev) => {
      w = this.clampWidth(start + (right ? x0 - ev.clientX : ev.clientX - x0));
      this.setWidth(w, false);
    };
    const end = () => {
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', end);
      handle.removeEventListener('pointercancel', end);
      this.el.removeClass('gg-outline-resizing');
      if (w !== start) this.savePaneWidth(w);
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
  }

  /** 面板宽度的范围：至少 140，最多给正文留 120（分屏窄的时候也拖得回来） */
  clampWidth(w) {
    const room = this.view.contentEl.getBoundingClientRect().width - 120;
    return Math.round(Math.max(140, Math.min(Math.max(140, room), 800, w)));
  }

  setWidth(w) {
    this.el.style.setProperty('--gg-panel-width', w + 'px');
    this.view.contentEl.style.setProperty('--gg-panel-width', w + 'px');
    if (this.docked()) this.queueLayout();
  }

  leafId() {
    return (this.view.leaf && this.view.leaf.id) || '';
  }

  /** 这个窗格现在的宽度（#3）：拖过边的用拖的；「宽度随标题长度」按最长标题算（最宽到设置的宽度）；否则用设置的宽度 */
  width() {
    const s = this.plugin.settings;
    const own = s.paneWidths && s.paneWidths[this.leafId()];
    if (own) return own;
    // 不按窗格宽度夹：后台标签页量出来是 0，会被夹成最窄，切过去也不会重算
    if (s.panelAutoWidth && this.autoWidth) return Math.max(140, Math.min(this.autoWidth, s.panelWidth));
    return s.panelWidth;
  }

  applyWidth() {
    this.setWidth(this.width());
  }

  /** 拖完边：只记在这个窗格上（分屏时互不影响），w 为空就是双击恢复 */
  savePaneWidth(w) {
    const s = this.plugin.settings;
    const id = this.leafId();
    if (!id) {
      this.setWidth(w || this.width());
      return;
    }
    s.paneWidths = Object.assign({}, s.paneWidths);
    if (w) s.paneWidths[id] = w;
    else delete s.paneWidths[id];
    this.plugin.prunePaneWidths();
    this.applyWidth();
    void this.plugin.saveData(s);
  }

  /** 按最长的标题量面板该多宽（#3）：用画布量字，不用排版，几百个标题也快；字体按每一级标题行实际的样式取 */
  measureWidth() {
    this.autoWidth = 0;
    if (!this.plugin.settings.panelAutoWidth || !this.rows.size) return;
    if (!Rail.canvas) Rail.canvas = document.createElement('canvas');
    const ctx = Rail.canvas.getContext('2d');
    if (!ctx) return;
    const fonts = new Map();
    const folding = this.folds();
    const tags = !!this.plugin.settings.panelLevelTags;
    let widest = 0;
    for (const [i, row] of this.rows) {
      const h = this.headings[i];
      let font = fonts.get(h.level);
      if (!font) {
        const cs = getComputedStyle(row.querySelector('.gg-outline-row-text') || row);
        font = { css: `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`, size: parseFloat(cs.fontSize) || 12.5 };
        fonts.set(h.level, font);
      }
      ctx.font = font.css;
      const text = ctx.measureText(this.numFor(i) + headingText(h.heading)).width;
      const pad = 8 + Number(row.dataset.level || 0) * INDENT_STEP;
      const extra = (folding ? 14 : 0) + (tags ? font.size * 0.84 * 2 + 6 : 0);
      widest = Math.max(widest, pad + extra + text + 8);
    }
    // 面板左右内边距 6、边框 1，再留一点给滚动条和取整
    this.autoWidth = Math.ceil(widest + 12 + 2 + 10);
  }

  /** 「完整大纲常驻展开」（#1）：面板一直开着、贴在笔记边上，正文让出位置；手机上屏幕太窄，不生效 */
  docked() {
    return !!this.plugin.settings.panelDocked && !phoneDevice();
  }

  /** 常驻模式避让底部重叠的 .status-bar（#17），仅值变化时写 CSS 变量避免抖动 */
  updateDockedBottom() {
    const show = this.docked() && !this.el.hasClass('gg-outline-empty');
    if (!show) {
      this.clearDockedBottom();
      return;
    }
    const next = statusBarDockedBottom(
      this.view.contentEl,
      this.el,
      this.plugin.settings.side,
      this.width()
    );
    if (next === null || next === this.dockedBottom) return;
    this.dockedBottom = next;
    if (next) this.el.style.setProperty('--gg-docked-bottom', next);
    else this.el.style.removeProperty('--gg-docked-bottom');
  }

  clearDockedBottom() {
    if (!this.dockedBottom && !this.el.style.getPropertyValue('--gg-docked-bottom')) return;
    this.dockedBottom = '';
    this.el.style.removeProperty('--gg-docked-bottom');
  }

  /** 常驻时把面板打开（标题够数才开），正文按面板宽度让位 */
  dock() {
    const show = this.docked() && this.headings.length >= this.plugin.settings.minHeadings;
    const host = this.view.contentEl;
    host.toggleClass('gg-outline-docked-host', show);
    host.dataset.ggOutlineSide = this.plugin.settings.side;
    host.style.setProperty('--gg-panel-width', this.width() + 'px');
    if (!show) {
      this.clearDockedBottom();
      this.plugin.syncStatusWatch();
      return;
    }
    if (!this.expanded) this.expand(false);
    this.pinned = true;
    this.updateDockedBottom();
    this.plugin.syncStatusWatch();
    const shown = this.rows.get(this.rowIndexFor(this.activeIndex));
    if (shown) this.revealRow(shown, true);
  }

  /**
   * 当前标题的字色（群友反馈，Maple 主题）：默认用强调色写字，叠在主题给当前项的底色上。
   * 有的主题当前项底色就是实心强调色（Maple），强调色的字叠上去看不见：对比度不够时改用主题给当前项配的字色
   */
  checkActiveContrast() {
    // 样式早到时 waitForStyles 会在面板建好之前调进来，那时先跳过，apply() 会再算
    if (!this.panelListEl) return;
    // 量的是强调色本身：标记先摘掉，不然量到的是换过的字色，下一次又判成够了
    this.el.removeClass('gg-outline-active-plain');
    const probe = this.panelListEl.createDiv({ cls: 'gg-outline-row is-active' });
    probe.style.position = 'absolute';
    probe.style.visibility = 'hidden';
    const cs = getComputedStyle(probe);
    const fg = parseColor(cs.color);
    let bg = parseColor(cs.backgroundColor);
    probe.remove();
    if (!fg || !bg) return;
    // 半透明底色：叠在面板底色（再不行就是笔记底色）上算
    const under = [getComputedStyle(this.panelEl).backgroundColor, getComputedStyle(this.view.contentEl).backgroundColor, getComputedStyle(document.body).backgroundColor]
      .map(parseColor)
      .find((c) => c && c[3] > 0.95);
    if (under) bg = blend(bg, under);
    this.el.toggleClass('gg-outline-active-plain', contrast(fg, bg) < 3);
  }

  apply() {
    const wasDocked = this.el.hasClass('gg-outline-docked');
    this.el.toggleClass('gg-outline-docked', this.docked());
    if (wasDocked && !this.docked()) this.collapse();
    this.el.dataset.side = this.plugin.settings.side;
    this.el.toggleClass('gg-outline-mobile', this.mobile && !this.docked());
    // 短横长度、平时隐藏导轨（群友：导轨有点碍眼）；手机、平板没有悬停，不隐藏
    this.el.style.setProperty('--gg-tick-w', this.tickWidth() + 'px');
    this.el.toggleClass('gg-outline-autohide', !!this.plugin.settings.railAutoHide && !this.mobile);
    // #10「停在边缘展开」：不显示导轨
    this.el.toggleClass('gg-outline-edge', this.edgeMode());
    // 常驻时本来就不收，用不着固定
    if (this.docked()) this.fixed = false;
    this.updatePinBtn();
    this.el.toggleClass('gg-outline-wrap', !!this.plugin.settings.panelWrap);
    // #2：按标题样式显示（默认关）
    this.el.toggleClass('gg-outline-hstyle', !!this.plugin.settings.panelHeadingStyle);
    this.el.toggleClass('gg-outline-ltags', !!this.plugin.settings.panelLevelTags);
    this.el.toggleClass('gg-outline-folding', this.folds());
    // #4：字号、缩进竖线
    const fs = Number(this.plugin.settings.panelFontSize);
    this.el.style.setProperty('--gg-outline-font-size', (Number.isFinite(fs) ? Math.max(10, Math.min(20, fs)) : 12.5) + 'px');
    this.el.toggleClass('gg-outline-guides', !!this.plugin.settings.panelGuides);
    this.el.style.setProperty('--gg-panel-width', this.width() + 'px');
    this.checkActiveContrast();
    this.updateDockedBottom();
    this.plugin.syncStatusWatch();
  }

  /** The scrollable element differs between editing and reading mode. */
  scroller() {
    return this.view.getMode() === 'preview'
      ? this.view.contentEl.querySelector('.markdown-preview-view')
      : this.view.contentEl.querySelector('.cm-scroller');
  }

  /* ---------------- Auto Headings 编号（#14） ---------------- */

  /** 第 i 个标题前面显示的编号（带 Auto Headings 设置的间隔），没有就是空字符串 */
  numFor(i) {
    const h = this.headings[i];
    return (h && h.position && this.numbers.get(h.position.start.line)) || '';
  }

  /** 问 Auto Headings 要这篇笔记的编号；没装或「写入文件」模式拿到空表，旧编号跟着清掉 */
  async loadNumbers() {
    const api = this.plugin.bindAutoHeadings();
    const file = this.view.file;
    const gen = ++this.numGen;
    let map = null;
    if (api && file) {
      try {
        map = await api.getHeadingNumbers(file);
      } catch (e) {
        map = null;
      }
    }
    if (this.destroyed || gen !== this.numGen || file !== this.view.file) return;
    const next = new Map();
    if (map && typeof map.forEach === 'function') {
      map.forEach((v, k) => {
        if (typeof k === 'number' && typeof v === 'string' && v) next.set(k, v);
      });
    }
    const same = next.size === this.numbers.size && [...next].every(([k, v]) => this.numbers.get(k) === v);
    if (same) return;
    this.numbers = next;
    this.paintNumbers();
    this.measureWidth();
    this.applyWidth();
  }

  /** 已经建好的导轨、面板、搜索结果行换上当前编号（只改有变化的） */
  paintNumbers() {
    this.railIdx.forEach((i, k) => {
      const item = this.listEl.children[k];
      const label = item && item.querySelector('.gg-outline-label');
      const text = this.numFor(i) + headingText(this.headings[i].heading);
      if (label && label.textContent !== text) label.textContent = text;
    });
    for (const [i, row] of this.rows) {
      const label = row.querySelector('.gg-outline-row-text');
      if (label) setNumber(label, this.numFor(i));
    }
    if (this.resultCache) {
      this.resultCache.rows.forEach((c, i) => {
        if (c && c.label) setNumber(c.label, this.numFor(i));
      });
    }
  }

  /** 标题结构（文件、视图模式、每个标题的级别和文字）。没变就不用重建导轨和面板 */
  structureKey(file, headings) {
    return (file ? file.path : '') + '\n' + this.view.getMode() + '\n' + headings.map((h) => h.level + ' ' + h.heading).join('\n');
  }

  /** force：设置改了、公式渲染好了，要整个重画 */
  refresh(force) {
    const file = this.view.file;
    const cache = file ? this.plugin.app.metadataCache.getFileCache(file) : null;
    const headings = (cache && cache.headings) || [];
    // 同一篇笔记里重建（比如改标题文字，每打一个字结构都变）：面板滚动位置原样留着，
    // 不然清空列表时回到顶上、再平滑滚回当前标题，每打一个字动一次（#7）
    const sameFile = this.shownFile === file;
    // 换了一篇笔记：上一篇的搜索不带过来；没常驻时面板也收起
    if (this.shownFile !== undefined && this.shownFile !== file) {
      if (this.docked() || this.fixed) this.clearSearch();
      else this.collapse();
      this.cursorLine = null;
      this.jumpedIndex = null;
    }
    this.shownFile = file;
    const key = this.structureKey(file, headings);
    if (!force && key === this.structureSig) {
      // 只是正文改了（标题位置挪了）：换上新位置、对一下当前标题，不重建（手机上每打一个字都重建会卡）
      this.headings = headings;
      // 标题行号挪了：编号按新行号重新对，再去问一次 Auto Headings
      this.paintNumbers();
      this.loadNumbers();
      this.syncActive();
      return;
    }
    this.structureSig = key;
    // 标题结构变了：拖到一半的标题序号已经对不上；挪完等的就是这次更新
    this.cancelDrag();
    this.moveLockUntil = 0;
    // 序号对不上了
    this.jumpedIndex = null;
    this.headings = headings;
    this.resultCache = null;
    if (this.foldFile !== file) {
      this.foldFile = file;
      this.manualOpen.clear();
      this.manualClosed.clear();
    }

    const keepScroll = sameFile ? this.panelEl.scrollTop : null;
    this.detachScroll();
    this.listEl.empty();
    this.railIdx = [];
    this.railPos = new Map();
    this.boosted = new Set();
    this.centers = null;
    this.crest = -1;
    this.panelListEl.empty();
    this.rows.clear();
    this.hidePreview();
    this.hoverIndex = -1;
    this.focusIndex = -1;
    this.activeIndex = -1;

    // 换了笔记：上一篇的编号不能套到这篇的行号上
    if (!sameFile) this.numbers = new Map();
    this.loadNumbers();
    if (this.headings.length < this.plugin.settings.minHeadings) {
      this.autoWidth = 0;
      this.el.addClass('gg-outline-empty');
      this.collapse();
      this.dock();
      return;
    }
    this.el.removeClass('gg-outline-empty');

    this.railKey = '';
    this.buildRail();
    // 面板开着时在同一篇里重建（改标题文字每打一个字都会）：新行不播淡入、滑入的进场动画，
    // 不然整个大纲每打一个字晃一下（#7）。下一帧样式定下来以后再去掉
    const quiet = sameFile && this.expanded;
    if (quiet) {
      this.panelEl.addClass('gg-outline-quiet');
      window.cancelAnimationFrame(this.quietFrame || 0);
      this.quietFrame = window.requestAnimationFrame(() => {
        this.quietFrame = window.requestAnimationFrame(() => this.panelEl.removeClass('gg-outline-quiet'));
      });
    }
    this.buildPanel();
    if (keepScroll != null) this.panelEl.scrollTop = keepScroll;
    this.attachScroll();
    this.syncActive();
    this.dock();
    // 固定着：标题不够数时收了，换到够数的笔记再打开
    if (this.fixed && !this.expanded && !this.docked()) {
      this.expand(false);
      this.pinned = true;
    }
    // 笔记改了、标题重建了：有搜索词就按新标题再搜一遍
    if (this.query) this.runSearch();
  }

  /* ---------------- The rail ---------------- */

  /** 导轨上放哪些标题（#2）：全放下（每条 12px）就全放；放不下就只放高层级的标题，
      被省掉的标题算在它上面那条短横里；最高一级都放不下时把短横挤密，保证整条导轨都在屏幕里 */
  railPlan() {
    const avail = Math.max(40, this.view.contentEl.clientHeight * 0.76 - 16);
    const fit = Math.max(1, Math.floor((avail + RAIL_GAP) / RAIL_PITCH));
    const n = this.headings.length;
    if (n <= fit) return { cap: 12, pitch: 0 };
    const levels = [...new Set(this.headings.map((h) => h.level))].sort((a, b) => a - b);
    let cap = levels[0];
    for (const l of levels) {
      if (this.headings.filter((h) => h.level <= l).length <= fit) cap = l;
      else break;
    }
    const count = this.headings.filter((h) => h.level <= cap).length;
    return { cap, pitch: count > fit ? avail / count : 0 };
  }

  buildRail() {
    const plan = this.railPlan();
    const key = plan.cap + '|' + (plan.pitch ? plan.pitch.toFixed(2) : '');
    if (key === this.railKey) return;
    this.railKey = key;
    this.resetWave();
    this.listEl.empty();
    this.railIdx = [];
    this.railPos = new Map();
    this.centers = null;
    this.listEl.toggleClass('is-dense', !!plan.pitch);
    if (plan.pitch) this.listEl.style.setProperty('--gg-rail-pitch', plan.pitch + 'px');
    else this.listEl.style.removeProperty('--gg-rail-pitch');
    this.headings.forEach((h, i) => {
      if (h.level > plan.cap) return;
      this.railPos.set(i, this.railIdx.length);
      this.railIdx.push(i);
      const item = this.listEl.createEl('button', {
        cls: 'gg-outline-item',
        attr: { type: 'button', tabindex: '-1' },
      });
      item.createSpan({ cls: 'gg-outline-tick' });
      // Not aria-label: Obsidian's tooltip system triggers off that
      // attribute, and a tooltip on every dash fights the preview card.
      // A visually hidden child names the button just as well.
      item.createSpan({ cls: 'gg-outline-label', text: this.numFor(i) + headingText(h.heading) });
    });
    const prev = this.activeIndex;
    this.activeIndex = -2;
    if (prev !== -1) this.setActive(prev);
    // 导轨重建了（窗格高度变了）：搜索中的匹配标记补回去
    if (this.query) this.markRail();
  }

  /** 合并到下一帧：重建导轨（手机上面板开着时导轨藏着，收起再建）、手机面板对齐可见区域 */
  queueLayout() {
    if (this.layoutRaf) return;
    this.layoutRaf = window.requestAnimationFrame(() => {
      this.layoutRaf = 0;
      if (this.destroyed) return;
      if (!(this.mobile && this.expanded) && this.headings.length >= this.plugin.settings.minHeadings) this.buildRail();
      this.layoutMobile();
      this.updateDockedBottom();
    });
  }

  /**
   * 手机上面板顶在标题栏下面，底边让开底部导航栏、键盘（可见区域），高度用样式跟着缩。
   * 键盘弹出时有的系统缩窗口、有的只缩可见区域（visualViewport），两种都算
   */
  layoutMobile() {
    if (!this.mobile || !this.expanded || this.docked()) return;
    const host = this.view.contentEl.getBoundingClientRect();
    let top = 8;
    const head = this.view.headerEl && this.view.headerEl.getBoundingClientRect();
    if (head && head.height && head.bottom > host.top) top = Math.max(top, head.bottom - host.top + 8);
    let edge = host.bottom;
    const vv = window.visualViewport;
    if (vv) edge = Math.min(edge, vv.offsetTop + vv.height);
    for (const bar of document.querySelectorAll('.mobile-navbar, .mobile-toolbar')) {
      const r = bar.getBoundingClientRect();
      if (r.height && r.top < edge && r.bottom > host.top + top) edge = Math.min(edge, r.top);
    }
    this.el.style.setProperty('--gg-m-top', top + 'px');
    this.el.style.setProperty('--gg-m-bottom', Math.max(8, host.bottom - edge + 8) + 'px');
  }

  /** 标题在导轨上对应哪条短横：它自己，或者被省掉时它上面最近一条放上去的标题 */
  railItemFor(index) {
    for (let i = index; i >= 0; i--) {
      const k = this.railPos.get(i);
      if (k !== undefined) return k;
    }
    return -1;
  }

  /** 每条短横的中心（相对导轨顶部），一次读完缓存起来，滑动时不用每条都量 */
  railCenters() {
    if (!this.centers) {
      const items = this.listEl.children;
      this.centers = new Float64Array(items.length);
      for (let k = 0; k < items.length; k++) {
        this.centers[k] = items[k].offsetTop + items[k].offsetHeight / 2;
      }
    }
    return this.centers;
  }

  /** 离鼠标最近的短横（点在短横之间的空隙里也算点中它） */
  nearestItem(mouseY) {
    const c = this.railCenters();
    if (!c.length) return -1;
    const y = mouseY - this.listEl.getBoundingClientRect().top;
    let lo = 0;
    let hi = c.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (c[mid] < y) lo = mid + 1;
      else hi = mid;
    }
    if (lo > 0 && Math.abs(c[lo - 1] - y) <= Math.abs(c[lo] - y)) lo--;
    return lo;
  }

  /* ---------------- The expanded panel ---------------- */

  /** One row per heading, indented by level. Indentation is normalized
      to the shallowest heading present, so a note written entirely in
      H2 is not indented for nothing. Headings deeper than the level cap
      are left out of the panel — their dash still marks the spot. */
  buildPanel() {
    const base = this.headings.reduce((m, h) => Math.min(m, h.level), 12);
    const cap = base + this.plugin.settings.panelMaxLevel - 1;
    let shown = 0;
    let math = false;
    const stack = [];
    this.parentOf.clear();

    this.headings.forEach((h, i) => {
      if (h.level > cap) return;
      const depth = h.level - base;
      while (stack.length && this.headings[stack[stack.length - 1]].level >= h.level) stack.pop();
      this.parentOf.set(i, stack.length ? stack[stack.length - 1] : -1);
      stack.push(i);
      const row = this.panelListEl.createEl('button', {
        cls: 'gg-outline-row',
        attr: { type: 'button', 'data-depth': String(Math.min(depth, 3)) },
      });
      row.dataset.level = String(depth);
      row.dataset.h = String(h.level);
      const arrow = row.createSpan({ cls: 'gg-outline-arrow' });
      // 折叠箭头用图标（以前是 9px 的 ▸ 字符，太小不好点）；没有子标题的行也留着这个位置，标题文字对齐
      setIcon(arrow, 'chevron-right');
      // 「显示标题级别」开着才加，关着时行里的文字就是标题本身
      if (this.plugin.settings.panelLevelTags) row.createSpan({ cls: 'gg-outline-ltag', text: 'H' + h.level });
      const label = row.createSpan({ cls: 'gg-outline-row-text' });
      if (fillHeading(label, h.heading)) math = true;
      setNumber(label, this.numFor(i));
      row.style.paddingInlineStart = 8 + depth * INDENT_STEP + 'px';
      row.style.setProperty('--gg-depth', String(depth));
      row.style.setProperty(
        '--gg-row-delay',
        Math.min(shown, STAGGER_CAP) * STAGGER + 'ms'
      );
      shown++;
      row.addEventListener('mousedown', (e) => e.preventDefault());
      row.addEventListener('pointerdown', (e) => this.onRowDown(e, i));
      row.addEventListener('click', (e) => {
        e.preventDefault();
        // 刚拖完松手时浏览器补发的 click，不算点标题
        if (Date.now() - this.dragEndAt < 300) return;
        if (this.clickLink(e)) return;
        this.jumpTo(i);
      });
      this.wireLinks(row);
      row.addEventListener('mouseenter', () => {
        if (!this.drag) this.setFocusRow(i, false, false, true);
      });
      // A click toggles one level; a double click opens the whole branch.
      // The double click's own two clicks toggle twice, ending where they
      // started, so it only needs to add the rest.
      arrow.addEventListener('mousedown', (e) => e.preventDefault());
      arrow.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.toggleRow(i);
      });
      arrow.addEventListener('dblclick', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.openBranch(i);
      });
      this.rows.set(i, row);
    });
    for (const [i, p] of this.parentOf) {
      if (p >= 0) this.rows.get(p).addClass('has-children');
    }
    // A note under one single top heading treats it as the title: folding
    // levels count from the headings below it, or every level setting
    // would look the same (that heading is always open as everyone's parent)
    const tops = [...this.parentOf].filter(([, p]) => p < 0).map(([i]) => i);
    this.foldBase = tops.length === 1 && this.rows.get(tops[0]).hasClass('has-children') ? 1 : 0;
    if (math && typeof finishRenderMath === 'function') finishRenderMath();
    this.applyFolding();
    this.measureWidth();
    this.applyWidth();
  }

  /* ---------------- 拖动标题移动整节（#6） ---------------- */

  /** 第 i 个标题这一节到哪里为止：下一个同级或更高级标题的序号 */
  sectionEnd(i) {
    let j = i + 1;
    while (j < this.headings.length && this.headings[j].level > this.headings[i].level) j++;
    return j;
  }

  /** 只在电脑上用鼠标拖；搜索结果里不拖。按下后挪动超过几像素才算拖，不然还是点击跳转 */
  /** 点的是标题里的链接（#11）：打开链接，不跳标题。Ctrl/Cmd 点、中键点在新标签页打开 */
  clickLink(e, newTab) {
    const a = e.target instanceof Element ? e.target.closest('.gg-outline-link') : null;
    if (!a) return false;
    e.preventDefault();
    e.stopPropagation();
    const href = a.dataset.href;
    if (a.hasClass('is-external')) {
      window.open(href, '_blank');
      return true;
    }
    const src = this.view.file ? this.view.file.path : '';
    this.view.app.workspace.openLinkText(href, src, newTab ? 'tab' : Keymap.isModEvent(e));
    return true;
  }

  /** 行里链接的中键点击、按住 Ctrl/Cmd 悬停预览（和正文里的链接一样） */
  wireLinks(row) {
    row.addEventListener('auxclick', (e) => {
      if (e.button === 1) this.clickLink(e, true);
    });
    row.addEventListener('mouseover', (e) => {
      const a = e.target instanceof Element ? e.target.closest('.gg-outline-link') : null;
      if (!a || a.hasClass('is-external') || a.contains(e.relatedTarget)) return;
      this.view.app.workspace.trigger('hover-link', {
        event: e,
        source: HOVER_SOURCE,
        hoverParent: this,
        targetEl: a,
        linktext: a.dataset.href,
        sourcePath: this.view.file ? this.view.file.path : '',
      });
    });
  }

  onRowDown(e, i) {
    if (e.button !== 0 || e.pointerType !== 'mouse' || this.mobile || this.query || this.drag) return;
    // 上一次挪动还没反映到标题缓存里：行号是旧的，这时候再挪会挪错地方
    if (Date.now() < this.moveLockUntil) return;
    if (e.target.closest('.gg-outline-arrow')) return;
    const win = e.view || window;
    const doc = win.document;
    const d = { from: i, end: this.sectionEnd(i), x: e.clientX, y: e.clientY, active: false, to: -1, raf: 0, py: e.clientY };
    const move = (ev) => {
      d.py = ev.clientY;
      if (!d.active) {
        if (Math.abs(ev.clientY - d.y) < 5 && Math.abs(ev.clientX - d.x) < 5) return;
        if (!this.rows.has(i)) return cleanup();
        d.active = true;
        this.drag = d;
        this.cancelClose();
        this.panelEl.addClass('gg-outline-dragging');
        for (let k = d.from; k < d.end; k++) {
          const r = this.rows.get(k);
          if (r) r.addClass('is-dragging');
        }
        const src = this.rows.get(i);
        if (src) src.removeClass('is-focus');
        d.line = this.panelEl.createDiv({ cls: 'gg-outline-drop-line' });
        d.line.style.insetInlineStart = src ? src.style.paddingInlineStart : '8px';
        const tick = () => {
          d.raf = win.requestAnimationFrame(tick);
          this.dragAutoScroll(d);
        };
        d.raf = win.requestAnimationFrame(tick);
      }
      ev.preventDefault();
      this.dragTarget(d);
    };
    const up = (ev) => {
      const done = d.active;
      const to = d.to;
      cleanup();
      if (!done) return;
      ev.preventDefault();
      this.dragEndAt = Date.now();
      if (to >= 0) this.moveSection(d.from, to);
      if (!this.panelEl.matches(':hover')) this.onLeave(false);
    };
    const key = (ev) => {
      if (ev.key !== 'Escape' || !d.active) return;
      ev.preventDefault();
      ev.stopPropagation();
      cleanup();
    };
    const cleanup = () => {
      doc.removeEventListener('pointermove', move, true);
      doc.removeEventListener('pointerup', up, true);
      doc.removeEventListener('pointercancel', cleanup, true);
      doc.removeEventListener('keydown', key, true);
      win.cancelAnimationFrame(d.raf);
      if (d.line) d.line.remove();
      this.panelEl.removeClass('gg-outline-dragging');
      for (const r of this.rows.values()) r.removeClass('is-dragging');
      if (this.drag === d) this.drag = null;
      if (this.dragCleanup === cleanup) this.dragCleanup = null;
    };
    this.dragCleanup = cleanup;
    doc.addEventListener('pointermove', move, true);
    doc.addEventListener('pointerup', up, true);
    doc.addEventListener('pointercancel', cleanup, true);
    doc.addEventListener('keydown', key, true);
  }

  cancelDrag() {
    if (this.dragCleanup) this.dragCleanup();
  }

  /** 离鼠标最近的那条缝：某一行的上沿（放到那个标题前面），或最后一行的下沿（放到文末）。
      落在自己这一节上、或紧挨着它的上下两条缝，等于没动：不画线，松手什么也不改 */
  dragTarget(d) {
    const pr = this.panelEl.getBoundingClientRect();
    let best = null;
    let last = null;
    for (const [k, r] of this.rows) {
      if (r.hasClass('is-folded-away') || !r.offsetParent) continue;
      const rr = r.getBoundingClientRect();
      last = rr;
      const dist = Math.abs(rr.top - d.py);
      if (!best || dist < best.dist) best = { to: k, y: rr.top, dist };
    }
    if (last) {
      const dist = Math.abs(last.bottom - d.py);
      if (!best || dist < best.dist) best = { to: this.headings.length, y: last.bottom, dist };
    }
    if (best && best.to >= d.from && best.to <= d.end) best = null;
    d.to = best ? best.to : -1;
    if (!d.line) return;
    d.line.toggleClass('is-shown', !!best);
    if (best) d.line.style.top = best.y - pr.top + this.panelEl.scrollTop - 1 + 'px';
  }

  /** 拖到面板上下边缘：面板跟着滚 */
  dragAutoScroll(d) {
    const p = this.panelEl;
    const pr = p.getBoundingClientRect();
    const zone = 28;
    let v = 0;
    if (d.py < pr.top + zone) v = -Math.ceil((pr.top + zone - d.py) / 3);
    else if (d.py > pr.bottom - zone) v = Math.ceil((d.py - (pr.bottom - zone)) / 3);
    if (!v) return;
    const before = p.scrollTop;
    p.scrollTop += Math.max(-16, Math.min(16, v));
    if (p.scrollTop !== before) this.dragTarget(d);
  }

  /** 把第 from 个标题这一节挪到第 to 个标题前面（to 等于标题数：挪到文末）。
      编辑视图里走编辑器，只换改动的那一段，一次 ⌘Z 撤回；阅读视图直接改文件 */
  async moveSection(from, to) {
    const file = this.view.file;
    if (!file) return false;
    const heads = this.headings.map((h) => ({ level: h.level, line: h.position.start.line, text: h.heading.trim() }));
    const editor = this.view.getMode() === 'source' ? this.view.editor : null;
    if (editor) {
      const text = editor.getValue();
      const next = moveSectionText(text, heads, from, to);
      if (next == null) return false;
      let a = 0;
      while (a < text.length && a < next.length && text[a] === next[a]) a++;
      let b = 0;
      while (b < text.length - a && b < next.length - a && text[text.length - 1 - b] === next[next.length - 1 - b]) b++;
      editor.replaceRange(next.slice(a, next.length - b), editor.offsetToPos(a), editor.offsetToPos(text.length - b));
      // 标题缓存要等文件存盘才更新（平时编辑器停手 2 秒才存）：马上存，大纲立刻换成新顺序；
      // 更新前不让再拖（refresh 看到新结构就解锁，最多锁 3 秒）
      this.moveLockUntil = Date.now() + 3000;
      this.view.save();
      return true;
    }
    let ok = false;
    this.moveLockUntil = Date.now() + 3000;
    await this.plugin.app.vault.process(file, (text) => {
      const next = moveSectionText(text, heads, from, to);
      if (next == null) return text;
      ok = true;
      return next;
    });
    if (!ok) this.moveLockUntil = 0;
    return ok;
  }

  /** Clicking a heading on the rail or in the panel. */
  jumpTo(index) {
    // 跳过去以后看的是那个标题，不是原来光标那里（光标还在屏幕上也不认）
    this.cursorLine = null;
    this.jumpedIndex = index;
    if ((this.docked() || this.fixed) && this.expanded) {
      for (let i = index; i !== undefined && i >= 0; i = this.parentOf.get(i)) this.manualClosed.delete(i);
      this.anchorRow(index, 1500);
      this.scrollTo(index);
      return;
    }
    if (this.plugin.settings.panelStayOpen && this.expanded) {
      // Stays put until Esc or the command, like the command-opened panel
      this.pinned = true;
      this.cancelClose();
      // Going into a section opens it even if its arrow was clicked shut
      for (let i = index; i !== undefined && i >= 0; i = this.parentOf.get(i)) this.manualClosed.delete(i);
      // The section refolds once the scroll lands; keep the clicked row
      // under the pointer through that
      this.anchorRow(index, 1500);
      this.scrollTo(index);
      return;
    }
    // Collapse first — it can hand focus back to the editor, and that
    // focus change scrolls the caret into view, which would fight the
    // scroll we are about to start.
    this.collapse();
    this.scrollTo(index);
  }

  /* ---------------- Branch folding ---------------- */

  /** Whether a row's children show. Arrows the user clicked win; then, with
      "expand only the current heading", the heading on screen opens all the
      way along with the headings above it, and everything else folds down
      to the configured depth — so a note with a single top heading still
      folds. */
  /** 行前面有没有折叠箭头：「标题折叠箭头」或「只展开当前标题」开着任一个 */
  folds() {
    return !!(this.plugin.settings.panelFoldArrows || this.plugin.settings.panelFocusBranch);
  }

  isOpen(index) {
    if (this.manualClosed.has(index)) return false;
    if (this.manualOpen.has(index)) return true;
    if (!this.plugin.settings.panelFocusBranch) return true;
    const active = this.rowIndexFor(this.activeIndex, true);
    if (active >= 0 && (index === active || this.isDescendant(index, active) || this.isDescendant(active, index))) return true;
    const depth = Number(this.rows.get(index)?.dataset.level || 0) - (this.foldBase || 0);
    return depth < this.plugin.settings.panelOtherDepth - 1;
  }

  isVisible(index) {
    for (let p = this.parentOf.get(index); p !== undefined && p >= 0; p = this.parentOf.get(p)) {
      if (!this.isOpen(p)) return false;
    }
    return true;
  }

  /** Remember where a row is on screen so the next refold can put it back
      there: the panel is centered on the rail, so rows appearing or going
      away would otherwise slide everything under the pointer. */
  anchorRow(index, ms) {
    const row = this.rows.get(index);
    if (!row || !this.expanded) return;
    // 这一行还折着（点导轨跳到一个没露出来的标题，#9）：量出来的位置是 0，
    // 按它挪会把面板推到笔记顶上。不记，面板照常以导轨为中心
    if (!row.getClientRects().length) {
      this.anchor = null;
      return;
    }
    this.anchor = { index, top: row.getBoundingClientRect().top, until: Date.now() + ms };
  }

  /** Shift the panel so the anchored row is back where it was, without
      letting the panel leave the pane. */
  restoreAnchor() {
    const a = this.anchor;
    if (!a || Date.now() > a.until || !this.expanded) return;
    // 行按序号找（面板可能重建过）；一键折叠按钮直接存元素
    const row = a.el || this.rows.get(a.index);
    if (!row || !row.isConnected || row.hasClass('is-folded-away')) return;
    const delta = a.top - row.getBoundingClientRect().top;
    if (Math.abs(delta) < 0.5) return;
    const host = this.view.contentEl.getBoundingClientRect();
    const box = this.panelEl.getBoundingClientRect();
    const room = { up: box.top - host.top - 8, down: host.bottom - 8 - box.bottom };
    const move = Math.max(-room.up, Math.min(room.down, delta));
    this.panelShift = (this.panelShift || 0) + move;
    // Jump there at once: a gliding panel would still be moving when the
    // second click of a double click lands
    this.panelEl.addClass('is-anchored');
    this.panelEl.style.setProperty('--gg-panel-shift', this.panelShift + 'px');
  }

  applyFolding() {
    const folding = this.folds();
    for (const [i, row] of this.rows) {
      row.toggleClass('is-folded-away', folding && !this.isVisible(i));
      const open = this.isOpen(i);
      row.toggleClass('is-open', open);
      const arrow = row.firstElementChild;
      if (folding && row.hasClass('has-children')) arrow.setAttr('aria-label', t(open ? 'collapseRow' : 'expandRow'));
      else arrow.removeAttribute('aria-label');
    }
    this.markActiveProxy();
    this.updateFoldBtn();
    this.restoreAnchor();
  }

  /** 当前标题被折叠起来了：由最近的、还显示着的上级标题替它亮（#8） */
  markActiveProxy() {
    const proxy = this.activeIndex >= 0 ? this.rowIndexFor(this.activeIndex) : -1;
    for (const [i, row] of this.rows) row.toggleClass('is-active-proxy', i === proxy && i !== this.activeIndex);
  }

  updateFoldBtn() {
    const b = this.foldBtn;
    if (!b) return;
    let any = false;
    let closed = false;
    for (const [i, row] of this.rows) {
      if (!row.hasClass('has-children')) continue;
      any = true;
      if (!this.isOpen(i)) closed = true;
    }
    b.toggle(this.folds() && any && !this.query);
    const action = closed ? 'unfold' : 'fold';
    if (b.dataset.action === action) return;
    b.dataset.action = action;
    setIcon(b, closed ? 'chevrons-up-down' : 'chevrons-down-up');
    b.setAttr('aria-label', t(closed ? 'unfoldAll' : 'foldAll'));
  }

  /** 全部折叠：只留最上一层。整篇只有一个一级标题当总标题时，它保持展开，露出下面一层 */
  foldAll() {
    for (const [i, row] of this.rows) {
      if (!row.hasClass('has-children')) continue;
      this.manualOpen.delete(i);
      this.manualClosed.delete(i);
      if (this.foldBase === 1 && this.parentOf.get(i) < 0) this.manualOpen.add(i);
      else this.manualClosed.add(i);
    }
    this.afterFoldAll();
  }

  unfoldAll() {
    for (const [i, row] of this.rows) {
      if (!row.hasClass('has-children')) continue;
      this.manualClosed.delete(i);
      this.manualOpen.add(i);
    }
    this.afterFoldAll();
  }

  /** 折完、展开完：当前标题（或替它亮的上级）留在面板看得见的地方。
      悬停展开的面板以导轨为中心，变矮变高会重新居中，按钮就从鼠标底下跑开、鼠标出了面板面板就收起：
      和点折叠箭头一样，把面板挪回去，让按钮留在原处 */
  afterFoldAll() {
    if (this.expanded && this.foldBtn.isConnected) {
      this.anchor = { el: this.foldBtn, top: this.foldBtn.getBoundingClientRect().top, until: Date.now() + 400 };
    }
    this.applyFolding();
    if (!this.expanded || this.query) return;
    const shown = this.rows.get(this.rowIndexFor(this.activeIndex));
    if (shown) this.revealRow(shown, false);
  }

  toggleRow(index) {
    this.anchorRow(index, 400);
    const open = this.isOpen(index);
    this.manualOpen.delete(index);
    this.manualClosed.delete(index);
    // Only record it when it differs from what folding would do anyway
    if (open) this.manualClosed.add(index);
    else this.manualOpen.add(index);
    if (this.isOpen(index) === open) {
      this.manualOpen.delete(index);
      this.manualClosed.delete(index);
    }
    this.applyFolding();
  }

  openBranch(index) {
    this.anchorRow(index, 400);
    for (const [i] of this.rows) {
      if (i !== index && !this.isDescendant(i, index)) continue;
      this.manualClosed.delete(i);
      this.manualOpen.add(i);
    }
    this.applyFolding();
  }

  isDescendant(index, ancestor) {
    for (let p = this.parentOf.get(index); p !== undefined && p >= 0; p = this.parentOf.get(p)) {
      if (p === ancestor) return true;
    }
    return false;
  }

  expand(pinned) {
    this.cancelDwell();
    this.cancelClose();
    if (this.headings.length < this.plugin.settings.minHeadings) return;
    if (pinned) this.pinned = true;
    if (this.expanded) {
      if (pinned) this.panelEl.focus();
      return;
    }
    this.expanded = true;

    // The panel is centered on the rail, which is centered on the pane,
    // so capping it at 80% of the pane keeps both ends on screen.
    const host = this.view.contentEl.getBoundingClientRect();
    // 常驻时面板占满笔记的高度（样式里定），不按 80% 限高
    // 手机上高度由样式按可见区域定（键盘弹出会跟着缩），不写死像素
    if (this.docked() || this.mobile) this.panelEl.style.removeProperty('max-height');
    else this.panelEl.style.maxHeight = Math.round(host.height * 0.8) + 'px';

    this.hidePreview();
    this.panelShift = 0;
    this.anchor = null;
    this.panelEl.removeClass('is-anchored');
    this.panelEl.style.removeProperty('--gg-panel-shift');
    this.el.addClass('gg-outline-is-expanded');
    if (!this.docked()) document.addEventListener('pointerdown', this.onOutside, true);
    if (this.mobile && !this.docked()) {
      this.layoutMobile();
      if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', this.onViewport);
        window.visualViewport.addEventListener('scroll', this.onViewport);
      }
    }
    // Resting on a dash is what opened this, so that dash is what the
    // user is looking at — it takes the highlight. The command path has
    // no crest, so it falls back to the section currently on screen.
    // 常驻时不抢键盘高亮，也不拦 Esc（它一直开着，Esc 留给编辑器）
    if (this.docked()) return;
    const start = this.hoverIndex >= 0 ? this.hoverIndex : this.activeIndex;
    // 打开时当前标题放在面板中间（#4），长大纲里不用往下找
    // 面板刚从隐藏变可见，平滑滚动会被打断，直接跳到位
    this.setFocusRow(this.rowIndexFor(start), true, 'instant');
    document.addEventListener('keydown', this.onDocKey, true);
    if (pinned) {
      this.panelEl.focus();
      // 命令执行完 Obsidian 会把焦点还给编辑器：下一帧还不在面板里就再拿回来（方向键、打字才进得了面板）
      const refocus = () => {
        if (this.expanded && !this.panelEl.contains(document.activeElement)) this.panelEl.focus();
      };
      window.requestAnimationFrame(refocus);
      window.setTimeout(refocus, 60);
      window.setTimeout(refocus, 150);
    }
  }

  /** force：固定着也收（取消固定的命令） */
  collapse(force) {
    this.cancelDwell();
    this.cancelClose();
    if (!this.expanded) return;
    // 固定着（#10）：标题够数时不收；标题不够了照收，固定状态留着，换回够数的笔记再打开
    if (this.fixed && !force && this.headings.length >= this.plugin.settings.minHeadings) return;
    // 常驻展开：标题够数时不收（命令、Esc、点标题、移开鼠标都不收）
    if (this.docked() && this.headings.length >= this.plugin.settings.minHeadings) return;
    this.expanded = false;
    this.pinned = false;
    this.el.removeClass('gg-outline-is-expanded');
    this.clearSearch();
    this.setFocusRow(-1);
    document.removeEventListener('keydown', this.onDocKey, true);
    this.removeMobileListeners();
    if (this.panelEl.contains(document.activeElement)) {
      // Only when we took focus (pinned mode) — otherwise blurring here
      // would yank the caret out of an editor we never touched.
      // 手机上只让搜索框失焦（收起键盘），不把焦点给正文：那样会把键盘又弹出来
      if (this.mobile) document.activeElement.blur();
      else {
        this.panelEl.blur();
        if (this.view.editor) this.view.editor.focus();
      }
    }
    // 面板开着时没重建导轨（藏着），收起后按现在的高度补上
    if (this.mobile) this.queueLayout();
  }

  /** 收起、卸载时拆掉：点外面收起（桌面也挂）、手机的可见区域监听 */
  removeMobileListeners() {
    document.removeEventListener('pointerdown', this.onOutside, true);
    if (window.visualViewport) {
      window.visualViewport.removeEventListener('resize', this.onViewport);
      window.visualViewport.removeEventListener('scroll', this.onViewport);
    }
  }

  togglePinned() {
    // 常驻时命令改成把键盘焦点放进大纲，用方向键挑标题
    if (this.docked() && this.expanded) {
      this.setFocusRow(this.rowIndexFor(this.activeIndex), true);
      this.panelEl.focus();
      return;
    }
    if (this.fixed) {
      this.setFixed(false);
      return;
    }
    if (this.expanded && this.pinned) this.collapse();
    else this.expand(true);
  }

  edgeMode() {
    return this.plugin.settings.expandMode === 'edge' && !this.mobile && !this.docked();
  }

  /** 「停在边缘展开」（#10）：鼠标在边缘那一窄条里停住就展开；展开后离开这一窄条、又没进面板，和离开导轨一样收起 */
  onEdgeMove(e, inside) {
    const was = this.inEdge;
    this.inEdge = inside;
    if (inside) {
      if (!this.expanded) this.trackDwell(e);
      else this.cancelClose();
      return;
    }
    if (!was) return;
    this.cancelDwell();
    if (e && this.panelEl.contains(e.target)) return;
    if (this.expanded) this.onLeave(true);
  }

  /** 面板竖直方向以 y 为中心，不出笔记窗格（上下各留 8px） */
  alignPanelTo(y) {
    const host = this.view.contentEl.getBoundingClientRect();
    const box = this.el.getBoundingClientRect();
    const c0 = box.top + box.height / 2;
    const h = this.panelEl.offsetHeight;
    const lo = host.top + 8 + h / 2;
    const hi = host.bottom - 8 - h / 2;
    const c = lo > hi ? (host.top + host.bottom) / 2 : Math.max(lo, Math.min(hi, y));
    this.panelShift = Math.round(c - c0);
    this.panelEl.style.setProperty('--gg-panel-shift', this.panelShift + 'px');
  }

  /** 固定 / 取消固定（#10）。fromButton：点的是面板里的按钮，鼠标还在面板上，取消后不马上收，移开再收 */
  setFixed(on, fromButton) {
    if (this.docked()) return;
    if (on) {
      if (this.headings.length < this.plugin.settings.minHeadings) return;
      if (!this.expanded) this.expand(false);
      this.fixed = true;
      this.pinned = true;
      this.cancelClose();
    } else {
      this.fixed = false;
      if (fromButton) this.pinned = false;
      else this.collapse(true);
    }
    this.updatePinBtn();
  }

  /** 普通 / 固定 / 常驻（#12） */
  panelMode() {
    return this.docked() ? 'docked' : this.fixed ? 'pinned' : 'normal';
  }

  /** 面板顶上的按钮：图标是现在的显示方式，点开菜单挑三种之一 */
  updatePinBtn() {
    const b = this.pinBtn;
    if (!b) return;
    const mode = this.panelMode();
    b.toggleClass('is-active', mode !== 'normal');
    const icon = mode === 'docked' ? (this.plugin.settings.side === 'left' ? 'panel-left' : 'panel-right') : 'pin';
    const label = t('panelMode') + ': ' + t(mode === 'docked' ? 'modeDocked' : mode === 'pinned' ? 'modePinned' : 'modeNormal');
    if (b.dataset.icon !== icon) {
      b.dataset.icon = icon;
      setIcon(b, icon);
    }
    b.dataset.state = mode;
    b.setAttr('aria-label', label);
    b.setAttr('aria-haspopup', 'menu');
  }

  openModeMenu() {
    const mode = this.panelMode();
    const menu = new Menu();
    const items = [
      ['normal', 'modeNormal', 'modeNormalDesc', 'pin-off'],
      ['pinned', 'modePinned', 'modePinnedDesc', 'pin'],
    ];
    // 手机上没有常驻（屏幕太窄）
    if (!phoneDevice()) items.push(['docked', 'modeDocked', 'modeDockedDesc', this.plugin.settings.side === 'left' ? 'panel-left' : 'panel-right']);
    for (const [m, name, desc, icon] of items) {
      menu.addItem((item) => {
        item.setTitle(t(name) + ' — ' + t(desc)).setIcon(icon).setChecked(m === mode);
        if (item.dom) item.dom.addClass('gg-outline-mode-' + m);
        item.onClick(() => this.setPanelMode(m));
      });
    }
    // 菜单开着时鼠标在菜单上（面板外面），别当成离开把面板收了
    this.menuOpen = true;
    this.cancelClose();
    // 关菜单的那次 Esc 也会传到面板的按键处理：等这一轮事件过完再算菜单关了
    menu.onHide(() =>
      window.setTimeout(() => {
        this.menuOpen = false;
        if (this.expanded && !this.pinned && !this.panelEl.matches(':hover')) this.onLeave(false);
      }, 0)
    );
    const r = this.pinBtn.getBoundingClientRect();
    const left = this.plugin.settings.side === 'left';
    menu.showAtPosition({ x: left ? r.left : r.right, y: r.bottom + 4, left: !left }, this.pinBtn.doc || document);
    this.modeMenu = menu;
  }

  /** 切显示方式。常驻是全局设置（所有窗格一起变，设置页的开关也是它）；固定只管这个窗格 */
  async setPanelMode(mode) {
    const s = this.plugin.settings;
    if (mode === 'docked') {
      if (!s.panelDocked) {
        s.panelDocked = true;
        await this.plugin.saveSettings();
      }
      return;
    }
    if (s.panelDocked) {
      s.panelDocked = false;
      await this.plugin.saveSettings();
      // 退出常驻时面板收起了：鼠标刚在面板上点的菜单，重新打开，移开再收
      if (mode === 'normal' && !this.expanded) this.expand(false);
    }
    this.setFixed(mode === 'pinned', true);
    // 选了「普通」时鼠标在菜单上、不在面板上：照离开面板处理，过一会收起
    if (mode === 'normal' && this.expanded && !this.panelEl.matches(':hover') && !this.listEl.matches(':hover')) this.onLeave(false);
  }

  /** Re-arm on every real move, so scrubbing the wave never expands —
      only actually coming to rest does. */
  trackDwell(e) {
    if (this.expanded) return;
    const mode = this.plugin.settings.expandMode;
    if (mode !== 'dwell' && !(mode === 'edge' && this.edgeMode())) return;
    const a = this.dwellAnchor;
    if (
      a &&
      Math.abs(e.clientX - a.x) < DWELL_TOL &&
      Math.abs(e.clientY - a.y) < DWELL_TOL
    ) {
      return;
    }
    this.dwellAnchor = { x: e.clientX, y: e.clientY };
    window.clearTimeout(this.dwellTimer);
    const y = e.clientY;
    this.dwellTimer = window.setTimeout(() => {
      this.expand(false);
      // 停在边缘展开（#10）：鼠标可能停在边缘任意高度，面板对着鼠标打开，往里平移就能进面板
      if (this.edgeMode() && this.expanded) this.alignPanelTo(y);
    }, this.plugin.settings.dwellDelay);
  }

  cancelDwell() {
    window.clearTimeout(this.dwellTimer);
    this.dwellTimer = 0;
    this.dwellAnchor = null;
  }

  cancelClose() {
    window.clearTimeout(this.closeTimer);
    this.closeTimer = 0;
  }

  /** Leaving either half starts a short close timer; entering the other
      half cancels it, which is what lets you cross the gap between the
      dashes and the panel without it snapping shut. */
  onLeave(fromRail) {
    // 拖标题时鼠标出了面板也不收起；显示方式菜单开着（鼠标在菜单上）也不收
    if (this.drag || this.menuOpen) return;
    this.cancelDwell();
    if (fromRail) this.resetWave();
    // #5：常驻、命令打开、固定的面板不会收起，鼠标停过的那行底色会一直留着。
    // 鼠标停出来的，鼠标离开面板就清掉（键盘焦点在搜索框里也清：不然和当前标题的高亮成了两个底色）；
    // 方向键选的、打开时定的，键盘还在面板里时留着，那是键盘的光标
    if (!fromRail && (this.focusByMouse || !this.panelEl.contains(document.activeElement))) this.clearFocusRow();
    // 从导轨上划过（短横带着面板里的行走）：离开导轨、又没进面板就清掉
    if (fromRail && this.focusByMouse) {
      window.setTimeout(() => {
        if (this.focusByMouse && !this.panelEl.matches(':hover') && !this.listEl.matches(':hover')) this.clearFocusRow();
      }, CLOSE_GRACE);
    }
    if (!this.expanded || this.pinned) return;
    this.cancelClose();
    this.closeTimer = window.setTimeout(() => this.collapse(), CLOSE_GRACE);
  }

  /** The panel row standing in for a heading: itself, or the nearest
      shallower heading above it when the depth cap left it out. */
  rowIndexFor(index, ignoreFolding) {
    let i = index;
    while (i >= 0 && !this.rows.has(i)) i--;
    if (ignoreFolding) return i;
    // Folded away: the nearest ancestor that is showing stands in for it
    while (i >= 0 && this.rows.get(i).hasClass('is-folded-away')) i = this.parentOf.get(i);
    return i;
  }

  clearFocusRow() {
    const row = this.rows.get(this.focusIndex);
    if (row) row.removeClass('is-focus');
    this.focusIndex = -1;
  }

  /** byMouse：鼠标停出来的（离开就清）；不传是键盘、打开面板时定的 */
  setFocusRow(index, scrollIntoView, center, byMouse) {
    this.focusByMouse = !!byMouse;
    const prev = this.rows.get(this.focusIndex);
    if (prev && index !== this.focusIndex) prev.removeClass('is-focus');
    this.focusIndex = index;
    const row = this.rows.get(index);
    if (!row) return;
    row.addClass('is-focus');
    if (scrollIntoView) this.revealRow(row, center);
  }

  /** Keep a row inside the panel's own viewport. scrollIntoView would
      also scroll every scrollable ancestor, including the editor. */
  revealRow(row, center) {
    // center === 'instant'：不要平滑滚动（面板刚打开时）
    const p = this.panelEl;
    // 顶上的搜索框贴着面板顶端不动：行要露在它下面
    const head = this.searchEl ? this.searchEl.offsetHeight : 0;
    if (center) {
      const target = Math.max(0, Math.round(row.offsetTop + row.offsetHeight / 2 - head - (p.clientHeight - head) / 2));
      if (Math.abs(target - p.scrollTop) < 2) return;
      const still = center === 'instant' || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      p.scrollTo({ top: target, behavior: still ? 'auto' : 'smooth' });
      return;
    }
    const top = row.offsetTop - head;
    const bottom = row.offsetTop + row.offsetHeight;
    if (top < p.scrollTop) p.scrollTop = top;
    else if (bottom > p.scrollTop + p.clientHeight) {
      p.scrollTop = bottom - p.clientHeight;
    }
  }

  moveFocus(step) {
    const keys = Array.from(this.rows.keys()).filter((i) => !this.rows.get(i).hasClass('is-folded-away'));
    if (!keys.length) return;
    const at = keys.indexOf(this.focusIndex);
    const next =
      at < 0
        ? step > 0
          ? 0
          : keys.length - 1
        : Math.max(0, Math.min(keys.length - 1, at + step));
    this.setFocusRow(keys[next], true);
  }

  /* Escape is handled document-wide so it also closes a hover-expanded
     panel; the arrows stay on the panel so they only fire once it has
     focus, i.e. never while the user is typing in the editor. */
  handleDocKey(e) {
    if (e.key !== 'Escape' || !this.expanded || this.menuOpen) return;
    // 固定着（#10）：Esc 留给编辑器（Vim、自动补全）；键盘在面板里时清搜索、把焦点还给正文，不收
    if (this.fixed) {
      if (!this.panelEl.contains(document.activeElement)) return;
      e.preventDefault();
      e.stopPropagation();
      if (this.query) {
        this.clearSearch();
        this.searchInput.focus();
        return;
      }
      this.panelEl.blur();
      if (this.view.editor) this.view.editor.focus();
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    // 有搜索词：第一次 Esc 只清空搜索
    if (this.query) {
      this.clearSearch();
      this.searchInput.focus();
      return;
    }
    this.collapse();
  }

  handlePanelKey(e) {
    // 搜索框自己的按键在 handleSearchKey 里处理
    if (e.target === this.searchInput) return;
    // 面板拿着焦点时直接打字：转到搜索框里接着输（中文输入法按下的第一个键是 Process）
    if (!e.ctrlKey && !e.metaKey && !e.altKey && (e.key.length === 1 || e.key === 'Process') && e.key !== ' ') {
      this.searchInput.focus();
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      this.moveFocus(e.key === 'ArrowDown' ? 1 : -1);
    } else if (e.key === 'Enter' && this.focusIndex >= 0) {
      e.preventDefault();
      this.jumpTo(this.focusIndex);
    } else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && this.folds()) {
      const row = this.rows.get(this.focusIndex);
      if (!row || !row.hasClass('has-children')) return;
      e.preventDefault();
      if ((e.key === 'ArrowRight') !== this.isOpen(this.focusIndex)) this.toggleRow(this.focusIndex);
    }
  }

  /* ---------------- Search ---------------- */

  /** 放大镜、命令「搜索标题」：打开面板（固定住），光标进搜索框 */
  openSearch() {
    if (this.headings.length < this.plugin.settings.minHeadings) return;
    if (!this.expanded) this.expand(true);
    this.pinned = true;
    this.cancelClose();
    const focus = () => {
      if (!this.expanded || document.activeElement === this.searchInput) return;
      this.searchInput.focus();
      this.searchInput.select();
    };
    // 每次打开都全选原来的词：接着打字就是换一个词搜
    this.searchInput.focus();
    this.searchInput.select();
    // 从命令面板、快捷键执行完命令后，Obsidian 会把焦点还给编辑器：下一帧再放回来，不然打的字进了正文
    window.requestAnimationFrame(focus);
    window.setTimeout(focus, 60);
    window.setTimeout(focus, 150);
  }

  setQuery(value) {
    this.query = value.trim();
    // 连着打字（手机输入法一次上好几个字）合并到下一帧搜一次
    if (this.searchRaf) return;
    this.searchRaf = window.requestAnimationFrame(() => {
      this.searchRaf = 0;
      this.runSearch();
    });
  }

  clearSearch() {
    if (this.searchRaf) {
      window.cancelAnimationFrame(this.searchRaf);
      this.searchRaf = 0;
    }
    if (!this.query && !this.searchInput.value && !this.el.hasClass('gg-outline-searching')) return;
    this.searchInput.value = '';
    this.query = '';
    this.runSearch();
  }

  /**
   * 按搜索词筛标题：所有层级都搜（面板「展开到第几级」以外的小标题也算），只留匹配的和它们的上级（浅色、给上下文）；
   * 搜的时候不管折叠，清空后原来的面板原样回来。导轨上匹配的短横标成强调色
   */
  runSearch() {
    const terms = searchTerms(this.query);
    const on = terms.length > 0;
    this.el.toggleClass('gg-outline-searching', on);
    this.updateFoldBtn();
    this.matchList = [];
    this.resultRows = new Map();
    this.markRail(true);
    if (this.noneEl) this.noneEl.toggle(false);
    if (!on) {
      this.searchCount.setText('');
      this.resultFocus = -1;
      return;
    }
    const cache = this.searchRows();
    const hits = new Map();
    const keep = new Set();
    this.headings.forEach((h, i) => {
      const r = matchRanges(headingText(h.heading), terms);
      if (!r) return;
      hits.set(i, r);
      for (let p = i; p >= 0 && !keep.has(p); p = cache.parent[p]) keep.add(p);
    });
    // 每个标题一行，第一次搜时建好；之后每次只改显示、隐藏和高亮，变了的行才动（标题多时每打一个字都重建会卡）
    this.headings.forEach((h, i) => {
      const c = cache.rows[i];
      const hit = hits.get(i);
      const state = !keep.has(i) ? '' : hit ? 'm' + JSON.stringify(hit) : 'c';
      if (state !== c.state) {
        c.state = state;
        c.row.toggle(state !== '');
        c.row.toggleClass('is-match', !!hit);
        c.row.toggleClass('is-context', state === 'c');
        c.row.removeClass('is-focus');
        if (state !== '') {
          const was = c.marked;
          if (hit) {
            c.label.empty();
            fillHeading(c.label, h.heading, hit);
            setNumber(c.label, this.numFor(i));
            c.marked = true;
          } else if (was) {
            c.label.empty();
            fillHeading(c.label, h.heading);
            setNumber(c.label, this.numFor(i));
            c.marked = false;
          }
        }
      }
      if (hit) this.matchList.push(i);
      if (state !== '') this.resultRows.set(i, c.row);
    });
    this.markRail();
    this.searchCount.setText(hits.size ? t('searchCount').replace('{n}', String(hits.size)) : '');
    if (!hits.size) {
      if (!this.noneEl) this.noneEl = this.resultsEl.createDiv({ cls: 'gg-outline-search-none', text: t('searchNone') });
      this.noneEl.toggle(true);
    }
    this.resultFocus = -1;
    this.setResultFocus(this.matchList.length ? 0 : -1);
  }

  /** 搜索结果用的行：每个标题一行（先藏着），连同上级关系一起缓存；标题结构变了才重建 */
  searchRows() {
    if (this.resultCache) return this.resultCache;
    this.resultsEl.empty();
    this.noneEl = null;
    const base = this.headings.reduce((m, h) => Math.min(m, h.level), 12);
    const parent = [];
    const stack = [];
    const rows = [];
    this.headings.forEach((h, i) => {
      while (stack.length && this.headings[stack[stack.length - 1]].level >= h.level) stack.pop();
      parent[i] = stack.length ? stack[stack.length - 1] : -1;
      stack.push(i);
      const depth = h.level - base;
      const row = this.resultsEl.createEl('button', {
        cls: 'gg-outline-row gg-outline-result',
        attr: { type: 'button', 'data-depth': String(Math.min(depth, 3)), 'data-h': String(h.level) },
      });
      row.style.paddingInlineStart = 8 + depth * INDENT_STEP + 'px';
      row.toggle(false);
      if (this.plugin.settings.panelLevelTags) row.createSpan({ cls: 'gg-outline-ltag', text: 'H' + h.level });
      const label = row.createSpan({ cls: 'gg-outline-row-text' });
      fillHeading(label, h.heading);
      setNumber(label, this.numFor(i));
      row.addEventListener('mousedown', (e) => e.preventDefault());
      row.addEventListener('click', (e) => {
        e.preventDefault();
        if (this.clickLink(e)) return;
        this.jumpTo(i);
      });
      this.wireLinks(row);
      row.addEventListener('mouseenter', () => {
        const k = this.matchList.indexOf(i);
        if (k >= 0) this.setResultFocus(k);
      });
      rows.push({ row, label, state: '', marked: false });
    });
    this.resultCache = { rows, parent };
    return this.resultCache;
  }

  /** 导轨上匹配的短横标成强调色；clear 只清掉 */
  markRail(clear) {
    for (const item of this.listEl.querySelectorAll('.gg-outline-item.is-match')) item.removeClass('is-match');
    if (clear || !this.query) return;
    const items = this.listEl.children;
    for (const i of this.matchList) {
      const k = this.railItemFor(i);
      if (k >= 0 && items[k]) items[k].addClass('is-match');
    }
  }

  setResultFocus(k) {
    // 结果行是复用的：记住上一次高亮的那行，换词搜时也能清掉
    if (this.resultFocusRow) this.resultFocusRow.removeClass('is-focus');
    this.resultFocusRow = null;
    this.resultFocus = k;
    const row = this.resultRows?.get(this.matchList[k]);
    if (!row) return;
    row.addClass('is-focus');
    this.resultFocusRow = row;
    this.revealRow(row);
  }

  /** 搜索框里：↓/↑ 在匹配的标题间挪（跳过浅色的上级），回车跳过去；Esc 先清空，没字了再关面板（常驻时把焦点还给正文） */
  handleSearchKey(e) {
    if (e.isComposing) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      e.stopPropagation();
      const step = e.key === 'ArrowDown' ? 1 : -1;
      if (this.query) {
        const n = this.matchList.length;
        if (n) this.setResultFocus(Math.max(0, Math.min(n - 1, this.resultFocus + step)));
      } else {
        this.moveFocus(step);
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      const index = this.query ? this.matchList[this.resultFocus] : this.focusIndex;
      if (index !== undefined && index >= 0) this.jumpTo(index);
    } else if (e.key === 'Escape') {
      // 悬停 / 命令打开的面板：document 上的 Esc 处理会先收到（先清空、再关）；常驻时没有它，在这里处理
      if (!this.docked()) return;
      e.preventDefault();
      e.stopPropagation();
      if (this.query) this.clearSearch();
      else if (this.view.editor) this.view.editor.focus();
    }
  }

  /* ---------------- The wave ---------------- */

  queueWave(e) {
    this.lastY = e.clientY;
    this.trackDwell(e);
    if (this.raf) return;
    this.raf = requestAnimationFrame(() => {
      this.raf = 0;
      this.wave(this.lastY);
    });
  }

  /** 只改鼠标附近（3σ 以内）的短横，加上上一帧鼓起来、这一帧要回落的那些；
      以前每动一下要量、要改全部短横，标题一多（几百个）就卡 */
  wave(mouseY) {
    const items = this.listEl.children;
    const c = this.railCenters();
    if (!c.length) return;
    const y = mouseY - this.listEl.getBoundingClientRect().top;
    const reach = SIGMA * 3;
    const next = new Set();
    const k = this.nearestItem(mouseY);
    const nearest = k;
    for (let i = k; i >= 0 && y - c[i] <= reach; i--) next.add(i);
    for (let i = k + 1; i < c.length && c[i] - y <= reach; i++) next.add(i);
    for (const i of this.boosted) {
      if (next.has(i) || !items[i]) continue;
      const tick = items[i].firstChild;
      tick.style.width = '';
      tick.style.height = '';
    }
    for (const i of next) {
      const dy = y - c[i];
      const boost = Math.exp(-(dy * dy) / (2 * SIGMA * SIGMA));
      const tick = items[i].firstChild;
      tick.style.width = this.tickWidth() + MAX_EXTRA * boost + 'px';
      tick.style.height = BASE_H + MAX_EXTRA_H * boost + 'px';
    }
    this.boosted = next;

    if (nearest !== this.crest) {
      if (this.crest >= 0 && items[this.crest]) {
        items[this.crest].removeClass('is-crest');
      }
      this.crest = nearest;
      this.hoverIndex = nearest >= 0 ? this.railIdx[nearest] : -1;
      if (nearest >= 0) {
        items[nearest].addClass('is-crest');
        if (this.expanded) {
          // The panel already shows every heading, so the rail scrubs it
          // instead of stacking a preview card on top of it.
          this.setFocusRow(this.rowIndexFor(this.hoverIndex), true, false, true);
        } else if (this.touch && this.touch.live) {
          this.showPreview(this.hoverIndex, items[nearest], true);
        } else if (this.plugin.settings.showPreview && !this.mobile) {
          this.showPreview(this.hoverIndex, items[nearest]);
        }
      }
    }
  }

  /* ---------------- 触屏：长按导轨拖动 ---------------- */

  onTouchStart(e) {
    this.touchAt = Date.now();
    window.clearTimeout(this.pressTimer);
    // 两根手指（缩放）、面板开着：不管
    if (e.touches.length !== 1 || this.expanded) {
      this.endScrub();
      return;
    }
    const t = e.touches[0];
    this.touch = { x: t.clientX, y: t.clientY, live: false, last: -1 };
    this.pressTimer = window.setTimeout(() => this.startScrub(), LONG_PRESS);
  }

  onTouchMove(e) {
    this.touchAt = Date.now();
    const s = this.touch;
    if (!s) return;
    const t = e.touches[0];
    if (!s.live) {
      // 还没按够就挪开了：是在滑正文，交给浏览器滚
      if (Math.hypot(t.clientX - s.x, t.clientY - s.y) > PRESS_SLOP) this.endScrub();
      return;
    }
    // 浏览器已经接手滚动（按住时手指漂了几像素），拦不住了，就不拖
    if (!e.cancelable) {
      this.endScrub();
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    s.y = t.clientY;
    if (this.scrubRaf) return;
    this.scrubRaf = window.requestAnimationFrame(() => {
      this.scrubRaf = 0;
      this.scrubAt();
    });
  }

  onTouchEnd(e) {
    this.touchAt = Date.now();
    // 拖过的：不让浏览器再补发 click
    if (this.touch && this.touch.live && e.cancelable) e.preventDefault();
    this.endScrub();
  }

  startScrub() {
    const s = this.touch;
    if (!s || s.live || this.expanded) return;
    s.live = true;
    this.el.addClass('gg-outline-scrubbing');
    this.cancelDwell();
    try {
      if (navigator.vibrate) navigator.vibrate(8);
    } catch (err) {
      /* 不支持震动 */
    }
    this.scrubAt();
  }

  /** 波浪对到手指上；手指下的标题换了就把正文滚过去 */
  scrubAt() {
    const s = this.touch;
    if (!s || !s.live) return;
    this.wave(s.y);
    const index = this.hoverIndex;
    if (index >= 0 && index !== s.last) {
      s.last = index;
      this.cursorLine = null;
      this.jumpedIndex = index;
      this.scrollTo(index);
    }
  }

  endScrub() {
    window.clearTimeout(this.pressTimer);
    this.pressTimer = 0;
    if (this.scrubRaf) {
      cancelAnimationFrame(this.scrubRaf);
      this.scrubRaf = 0;
    }
    const live = this.touch && this.touch.live;
    this.touch = null;
    if (!live) return;
    this.el.removeClass('gg-outline-scrubbing');
    this.resetWave();
  }

  resetWave() {
    if (this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
    const items = this.listEl.children;
    for (const i of this.boosted || []) {
      if (!items[i]) continue;
      const tick = items[i].firstChild;
      tick.style.width = '';
      tick.style.height = '';
    }
    this.boosted = new Set();
    if (this.crest >= 0 && items[this.crest]) items[this.crest].removeClass('is-crest');
    this.crest = -1;
    this.hoverIndex = -1;
    this.hidePreview();
  }

  /* ---------------- Scroll plumbing ---------------- */

  attachScroll() {
    const s = this.scroller();
    if (!s) return;
    this.scrollEl = s;
    s.addEventListener('scroll', this.onScroll, { passive: true });
  }

  detachScroll() {
    if (this.scrollEl) this.scrollEl.removeEventListener('scroll', this.onScroll);
    this.scrollEl = null;
  }

  /** Scroller offset of a document line in editing mode.

      CM6 reports block positions relative to the top of the *document*,
      while scrollTop is relative to the top of the *scroller* — and
      Obsidian pads the scroller by --file-margins (32px by default), so
      the two origins are not the same. Measuring the gap rather than
      assuming it is zero is what keeps this honest across themes.

      (Reading mode uses line-based APIs instead — its DOM is
      virtualized, so pixel positions are unreliable there.) */
  lineTop(line) {
    const cm = this.view.editor && this.view.editor.cm;
    const s = this.scroller();
    if (!cm || !s) return null;
    return this.blockTop(cm, line, this.docOrigin(cm, s));
  }

  /** Distance between CM6's document origin and the scroller's scroll
      origin. One forced layout read, so callers walking every heading
      hoist it out of the loop. */
  docOrigin(cm, s) {
    const docTop =
      typeof cm.documentTop === 'number'
        ? cm.documentTop
        : cm.contentDOM.getBoundingClientRect().top;
    return docTop - s.getBoundingClientRect().top + s.scrollTop;
  }

  blockTop(cm, line, origin) {
    try {
      const pos = cm.state.doc.line(line + 1).from;
      return cm.lineBlockAt(pos).top + origin;
    } catch (e) {
      return null;
    }
  }

  scrollTo(index) {
    const h = this.headings[index];
    if (!h) return;
    const line = h.position.start.line;

    if (this.view.getMode() === 'preview') {
      // The preview virtualizes its DOM, so a pixel position only
      // exists while the target section is rendered. Prefer a smooth
      // pixel scroll when it is; otherwise fall back to Obsidian's
      // line-based applyScroll, which always works (but jumps).
      const s = this.scroller();
      const els = s ? Array.from(s.querySelectorAll('[data-heading]')) : [];
      const matches = els.filter(
        (el) => el.getAttribute('data-heading') === h.heading
      );
      if (s && matches.length === 1) {
        const top =
          matches[0].getBoundingClientRect().top -
          s.getBoundingClientRect().top +
          s.scrollTop;
        s.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      } else {
        this.view.currentMode.applyScroll(line);
      }
      this.setActive(index);
      return;
    }

    const cm = this.view.editor && this.view.editor.cm;
    const s = this.scroller();
    if (!cm || !s) return;

    // Editing mode is virtualized too: a line that has never been
    // rendered carries an *estimated* height, so a target computed from
    // the height map drifts by however much unmeasured content lies in
    // between — and drifts further mid-flight, as the scroll measures
    // those lines on the way past and rewrites the map underneath it.
    //
    // cm.viewport is the range CodeMirror has actually rendered. Inside
    // it every height is measured rather than estimated, so our own
    // arithmetic is exact and we can glide. Outside it, nothing we
    // compute is trustworthy, so CodeMirror places it instead — it
    // re-measures until its own target is stable. That lands exactly
    // but instantly, because it defers the scroll to its next measure
    // pass and there is no reliable moment to intercept.
    let pos = null;
    try {
      pos = cm.state.doc.line(line + 1).from;
    } catch (e) {
      pos = null;
    }
    const vp = cm.viewport;
    const rendered = pos != null && vp && pos >= vp.from && pos <= vp.to;

    if (rendered) {
      const top = this.blockTop(cm, line, this.docOrigin(cm, s));
      if (top != null) {
        s.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
        this.setActive(index);
        return;
      }
    }

    const effect = this.scrollEffect(cm, line);
    if (effect) {
      cm.dispatch({ effects: effect });
    } else {
      const top = this.lineTop(line);
      if (top == null) return;
      s.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
    this.setActive(index);
  }

  /** CM6's scrollIntoView effect for a document line, or null if this
      build exposes neither route to it. */
  scrollEffect(cm, line) {
    const V = EditorView || cm.constructor;
    if (!V || typeof V.scrollIntoView !== 'function') return null;
    try {
      return V.scrollIntoView(cm.state.doc.line(line + 1).from, { y: 'start' });
    } catch (e) {
      return null;
    }
  }

  /** 浮在滚动容器顶部的标题栏遮挡高度（手机端顶部栏浮在 .cm-scroller 上方，可视正文从标题栏下沿开始） */
  topInset(s) {
    const hdr = this.view.headerEl;
    if (!hdr) return 0;
    const sr = s.getBoundingClientRect();
    const hr = hdr.getBoundingClientRect();
    if (hr.height <= 0 || hr.bottom <= sr.top || hr.top >= sr.bottom) return 0;
    return Math.max(0, hr.bottom - sr.top);
  }

  syncActive() {
    if (this.view.getMode() === 'preview') {
      // getScroll() reports the line at the top of the preview
      // viewport — immune to DOM virtualization.
      const line = this.view.currentMode.getScroll();
      if (line == null) return;
      let next = -1;
      for (let i = 0; i < this.headings.length; i++) {
        if (this.headings[i].position.start.line <= line + 0.5) next = i;
        else break;
      }
      this.setActive(next);
      return;
    }

    const cm = this.view.editor && this.view.editor.cm;
    const s = this.scroller();
    if (!cm || !s) return;
    const origin = this.docOrigin(cm, s);
    // 光标在屏幕上：光标所在那一节（#4：点正文哪里，大纲就亮哪个标题）
    if (this.cursorLine != null) {
      const top = this.blockTop(cm, this.cursorLine, origin);
      if (top != null && top >= s.scrollTop - 4 && top < s.scrollTop + s.clientHeight) {
        let at = -1;
        for (let i = 0; i < this.headings.length; i++) {
          if (this.headings[i].position.start.line <= this.cursorLine) at = i;
          else break;
        }
        this.setActive(at);
        return;
      }
    }
    const probe = s.scrollTop + this.topInset(s) + 40;
    let next = -1;
    for (let i = 0; i < this.headings.length; i++) {
      const top = this.blockTop(cm, this.headings[i].position.start.line, origin);
      if (top == null) continue;
      if (top <= probe) next = i;
      else break;
    }
    // 刚点过去或刚拖过去的标题（#9 / 手机长按拖动）：滚不到让它到顶或手机端顶部栏让位后，
    // 它仍在屏幕上且后面的标题还没滚过判定线，就保持高亮它；连续拖动中不因旧滚动事件提前清掉
    const j = this.jumpedIndex;
    if (j != null && j >= 0 && this.headings[j]) {
      const top = this.blockTop(cm, this.headings[j].position.start.line, origin);
      if (next < j && top != null && top >= s.scrollTop - 4 && top < s.scrollTop + s.clientHeight) next = j;
      else if (!this.touch || !this.touch.live) this.jumpedIndex = null;
    }
    this.setActive(next);
  }

  setActive(index) {
    if (index === this.activeIndex) return;
    const prevRow = this.rows.get(this.activeIndex);
    if (prevRow) prevRow.removeClass('is-active');
    this.activeIndex = index;
    const items = this.listEl.children;
    const on = index >= 0 ? this.railItemFor(index) : -1;
    for (const el of this.listEl.querySelectorAll('.gg-outline-item.is-active')) {
      if (el !== items[on]) el.removeClass('is-active');
    }
    if (on >= 0 && items[on]) items[on].addClass('is-active');
    const row = this.rows.get(index);
    if (row) row.addClass('is-active');
    if (this.plugin.settings.panelFocusBranch) this.applyFolding();
    else this.markActiveProxy();
    // Keep the section being read in view while the panel stays open
    // #4：当前标题移到面板中间；鼠标在面板上（正在点、正在看）时只保证露出来，不把行从鼠标底下挪走
    if (this.expanded && !this.query) {
      const shown = this.rows.get(this.rowIndexFor(index));
      if (shown) this.revealRow(shown, !this.panelEl.matches(':hover'));
    }
  }

  /** 光标动了（CM6 updateListener 转过来的）：记下所在行，下一帧对一下当前标题 */
  onCursor(state) {
    try {
      this.cursorLine = state.doc.lineAt(state.selection.main.head).number - 1;
      // 动了光标：以光标为准，刚点的标题不再保留
      this.jumpedIndex = null;
    } catch (e) {
      return;
    }
    if (this.cursorRaf) return;
    this.cursorRaf = window.requestAnimationFrame(() => {
      this.cursorRaf = 0;
      if (this.view.getMode() !== 'preview') this.syncActive();
    });
  }

  /* ---------------- Preview ---------------- */

  /** Text between this heading and the next one, trimmed for display. */
  sectionPreview(index) {
    const editor = this.view.editor;
    if (!editor) return '';
    const start = this.headings[index].position.start.line + 1;
    const end = index + 1 < this.headings.length
      ? this.headings[index + 1].position.start.line
      : editor.lineCount();
    const lines = [];
    for (let l = start; l < end && lines.join(' ').length < 400; l++) {
      lines.push(editor.getLine(l));
    }
    const text = plainText(lines.join('\n'));
    const max = this.plugin.settings.previewChars;
    return text.length > max ? text.slice(0, max) + '…' : text;
  }

  /** titleOnly：触屏拖动时只浮出标题 */
  showPreview(index, anchor, titleOnly) {
    this.previewEl.empty();
    const title = this.previewEl.createDiv({ cls: 'gg-outline-preview-title' });
    if (fillHeading(title, this.headings[index].heading) && typeof finishRenderMath === 'function') finishRenderMath();
    setNumber(title, this.numFor(index));
    if (!titleOnly) {
      this.previewEl.createDiv({
        cls: 'gg-outline-preview-body',
        text: this.sectionPreview(index) || t('previewEmpty'),
      });
    }
    // Center on the crest dash, clamped so the card never leaves the pane.
    const host = this.view.contentEl.getBoundingClientRect();
    const railTop = this.el.getBoundingClientRect().top - host.top;
    const half = this.previewEl.offsetHeight / 2;
    let top = anchor.offsetTop + anchor.offsetHeight / 2;
    top = Math.max(half - railTop + 8, Math.min(top, host.height - railTop - half - 8));
    this.previewEl.style.top = top + 'px';
    this.el.addClass('gg-outline-has-preview');
  }

  hidePreview() {
    this.el.removeClass('gg-outline-has-preview');
  }

  destroy() {
    this.destroyed = true;
    this.numGen++;
    this.cancelDrag();
    if (this.raf) cancelAnimationFrame(this.raf);
    if (this.layoutRaf) cancelAnimationFrame(this.layoutRaf);
    if (this.styleRaf) cancelAnimationFrame(this.styleRaf);
    if (this.searchRaf) cancelAnimationFrame(this.searchRaf);
    if (this.cursorRaf) cancelAnimationFrame(this.cursorRaf);
    this.endScrub();
    this.removeMobileListeners();
    if (this.resizeObs) this.resizeObs.disconnect();
    this.cancelDwell();
    this.cancelClose();
    document.removeEventListener('keydown', this.onDocKey, true);
    this.detachScroll();
    this.view.contentEl.removeClass('gg-outline-docked-host');
    this.view.contentEl.removeEventListener('mousemove', this.onEdgeNear);
    this.view.contentEl.removeEventListener('mouseleave', this.onEdgeLeave);
    this.clearDockedBottom();
    this.el.remove();
    this.plugin.syncStatusWatch();
  }
}

module.exports = class GogogaOutline extends Plugin {
  async onload() {
    resolveLocale();
    this.settings = Object.assign({}, DEFAULTS, await this.loadData());
    // 别和 DEFAULTS 共用一个对象
    this.settings.paneWidths = Object.assign({}, this.settings.paneWidths);
    // 以前「面板展开层级」「其他标题显示几层」最多 6 = 全部；现在标题能到 H12（Extended Headings），老的 6 换成 12，
    // 不然装了它以后 H7 以下默认就被挡在面板外
    if (this.settings.panelMaxLevel === 6) this.settings.panelMaxLevel = 12;
    if (this.settings.panelOtherDepth === 6) this.settings.panelOtherDepth = 12;
    this.rails = new Map();
    this.statusWatchers = new Map();
    // Auto Headings 公开接口（#14）：当前订阅的接口和取消订阅函数
    this.ahApi = null;
    this.ahOff = null;
    // Headings with $formulas$ render them; MathJax loads once for the app
    if (typeof loadMathJax === 'function') {
      loadMathJax().then(() => {
        for (const rail of this.rails.values()) rail.refresh(true);
      }, () => {});
    }

    this.addSettingTab(new GogogaOutlineSettings(this.app, this));
    // 大纲里标题链接的悬停预览（#11），和正文一样按住 Ctrl/Cmd 才出（「页面预览」设置里能改）
    this.registerHoverLinkSource(HOVER_SOURCE, { display: 'gogoga Outline', defaultMod: true });

    // #4：光标移动转给对应窗格的导轨（大纲当前标题跟着光标）
    if (EditorView && EditorView.updateListener) {
      this.registerEditorExtension(
        EditorView.updateListener.of((u) => {
          if (!u.selectionSet) return;
          for (const rail of this.rails.values()) {
            const cm = rail.view.editor && rail.view.editor.cm;
            if (cm === u.view) rail.onCursor(u.state);
          }
        })
      );
    }

    this.addCommand({
      id: 'toggle-global-outline',
      name: t('commandToggleOutline'),
      checkCallback: (checking) => {
        const rail = this.activeRail();
        if (!rail || rail.headings.length < this.settings.minHeadings) return false;
        if (!checking) rail.togglePinned();
        return true;
      },
    });

    this.addCommand({
      id: 'pin-outline',
      name: t('commandPin'),
      checkCallback: (checking) => {
        const rail = this.activeRail();
        if (!rail || rail.docked() || rail.headings.length < this.settings.minHeadings) return false;
        if (!checking) rail.setFixed(!rail.fixed);
        return true;
      },
    });

    // #12：常驻是设置里的开关，给它一个命令好绑快捷键
    this.addCommand({
      id: 'toggle-docked-outline',
      name: t('commandDocked'),
      checkCallback: (checking) => {
        if (phoneDevice()) return false;
        if (!checking) {
          this.settings.panelDocked = !this.settings.panelDocked;
          this.saveSettings();
        }
        return true;
      },
    });

    this.addCommand({
      id: 'search-headings',
      name: t('commandSearch'),
      checkCallback: (checking) => {
        const rail = this.activeRail();
        if (!rail || rail.headings.length < this.settings.minHeadings) return false;
        if (!checking) rail.openSearch();
        return true;
      },
    });

    // #8：一键折叠 / 展开全部标题（开了「标题折叠箭头」或「只展开当前标题」才有）
    for (const [id, method] of [['fold-all-headings', 'foldAll'], ['unfold-all-headings', 'unfoldAll']]) {
      this.addCommand({
        id,
        name: t(method),
        checkCallback: (checking) => {
          const rail = this.activeRail();
          if (!rail || !rail.folds() || rail.headings.length < this.settings.minHeadings) return false;
          if (!checking) rail[method]();
          return true;
        },
      });
    }

    this.addCommand({
      id: 'toggle-focus-mode',
      name: t('commandToggleFocus'),
      callback: () => this.toggleWriting('focusMode', true),
    });
    this.addCommand({
      id: 'toggle-hover-highlight',
      name: t('commandToggleHover'),
      callback: () => this.toggleWriting('hoverHighlight', true),
    });
    this.applyWriting();
    // Popout windows have their own <body>
    this.registerEvent(this.app.workspace.on('window-open', () => this.applyWriting()));
    // 换主题、明暗模式、改代码片段：当前标题的字色重新判断
    this.registerEvent(
      this.app.workspace.on('css-change', () => {
        for (const rail of this.rails.values()) {
          rail.checkActiveContrast();
          if (rail.docked()) rail.queueLayout();
        }
      })
    );

    const sync = () => this.sync();
    this.registerEvent(this.app.workspace.on('layout-change', sync));
    this.registerEvent(this.app.workspace.on('active-leaf-change', sync));
    this.registerEvent(
      this.app.metadataCache.on('changed', (file) => {
        for (const [leaf, rail] of this.rails) {
          if (rail.view.file === file) rail.refresh();
        }
      })
    );
    this.app.workspace.onLayoutReady(sync);
    // Auto Headings 可能比这里晚加载：布局好了以后再问一遍编号
    this.app.workspace.onLayoutReady(() => {
      for (const rail of this.rails.values()) rail.loadNumbers();
    });
    // 窗口大小变了（平板分屏、转屏）：常驻与否可能跟着变，面板和正文的让位一起重新套，别一边变了一边没变
    this.registerEvent(
      this.app.workspace.on('resize', () => {
        for (const rail of this.rails.values()) {
          if (rail.el.hasClass('gg-outline-docked') !== rail.docked()) {
            rail.apply();
            rail.refresh(true);
          } else if (rail.docked()) {
            rail.queueLayout();
          }
        }
      })
    );
  }

  /** Every window's body, main window included. */
  bodies() {
    const out = [document.body];
    this.app.workspace.iterateAllLeaves((leaf) => {
      const body = leaf.view.containerEl.ownerDocument.body;
      if (!out.includes(body)) out.push(body);
    });
    return out;
  }

  /* Only adds classes for switches that are on. A switch that is off leaves
     the class alone, so Style Settings can still turn the effect on. */
  applyWriting() {
    for (const [key, w] of Object.entries(WRITING)) {
      if (this.settings[key]) for (const body of this.bodies()) body.addClass(w.cls);
    }
  }

  /** Flip from what is actually showing, whoever turned it on. */
  async toggleWriting(key, notify) {
    const w = WRITING[key];
    const next = !document.body.hasClass(w.cls);
    for (const body of this.bodies()) body.toggleClass(w.cls, next);
    this.settings[key] = next;
    await this.saveData(this.settings);
    if (notify) new Notice(t(next ? w.on : w.off), 1500);
  }

  activeRail() {
    const view = this.app.workspace.getActiveViewOfType(MarkdownView);
    if (!view) return null;
    for (const rail of this.rails.values()) {
      if (rail.view === view) return rail;
    }
    return null;
  }

  /** One rail per open markdown pane; drop rails for closed panes. */
  sync() {
    // 换笔记、切窗格时顺便看一眼 Auto Headings 有没有装上 / 卸掉（#14）
    if (this.rails.size) this.bindAutoHeadings();
    const live = new Set();
    for (const leaf of this.app.workspace.getLeavesOfType('markdown')) {
      const view = leaf.view;
      if (!(view instanceof MarkdownView)) continue;
      live.add(leaf);
      const existing = this.rails.get(leaf);
      if (existing && existing.view === view) {
        existing.refresh();
        if (existing.docked()) existing.queueLayout();
      } else {
        if (existing) existing.destroy();
        this.rails.set(leaf, new Rail(this, view));
      }
    }
    for (const [leaf, rail] of this.rails) {
      if (!live.has(leaf)) {
        rail.destroy();
        this.rails.delete(leaf);
      }
    }
    this.syncStatusWatch();
  }

  /** 关掉的窗格不再留它拖过的宽度 */
  prunePaneWidths() {
    const ids = new Set();
    // 回调返回真值会停止遍历：Set.add 返回 Set，必须包一层大括号
    this.app.workspace.iterateAllLeaves((leaf) => { ids.add(leaf.id); });
    const pw = this.settings.paneWidths || {};
    for (const id of Object.keys(pw)) if (!ids.has(id)) delete pw[id];
  }

  async saveSettings() {
    await this.saveData(this.settings);
    for (const rail of this.rails.values()) {
      rail.apply();
      rail.refresh(true);
    }
  }

  /**
   * 拿 Auto Headings 的公开接口，换了（装上、卸掉、重载）就重新订阅它的变化通知：
   * 某篇笔记变了只刷那篇，null 表示全部重查（改设置、插件卸载）
   */
  bindAutoHeadings() {
    const api = autoHeadingsApi(this.app);
    if (api !== this.ahApi) {
      this.unbindAutoHeadings();
      this.ahApi = api;
      if (api && typeof api.onChange === 'function') {
        try {
          this.ahOff = api.onChange((file) => {
            for (const rail of this.rails.values()) {
              if (!file || (rail.view.file && rail.view.file.path === file.path)) rail.loadNumbers();
            }
          });
        } catch (e) {
          this.ahOff = null;
        }
      }
      // 刚装上、重新启用、停用：每个窗格重新要一遍编号（停用时就是清掉）。这一轮问完再说，别在别的窗格的查询里套着发
      window.setTimeout(() => {
        if (this.ahApi !== api) return;
        for (const rail of this.rails.values()) rail.loadNumbers();
      }, 0);
    }
    return api;
  }

  unbindAutoHeadings() {
    const off = this.ahOff;
    this.ahOff = null;
    this.ahApi = null;
    if (typeof off === 'function') {
      try {
        off();
      } catch (e) {}
    }
  }

  /** 为存在常驻大纲的窗口监听 .status-bar 尺寸、显隐及样式变化（#17），无常驻窗格时立即断开 */
  syncStatusWatch() {
    if (!this.statusWatchers) return;
    const docs = new Set();
    for (const rail of this.rails.values()) {
      if (!rail.destroyed && rail.docked() && !rail.el.hasClass('gg-outline-empty')) {
        docs.add(rail.view.contentEl.ownerDocument);
      }
    }
    for (const [doc, w] of this.statusWatchers) {
      if (!docs.has(doc)) {
        this.disconnectStatusWatcher(w);
        this.statusWatchers.delete(doc);
      }
    }
    for (const doc of docs) {
      const existing = this.statusWatchers.get(doc);
      const bar = doc.querySelector('.status-bar');
      if (existing && existing.bar === bar && (!bar || bar.isConnected)) continue;
      if (existing) this.disconnectStatusWatcher(existing);
      this.statusWatchers.set(doc, this.createStatusWatcher(doc, bar));
    }
  }

  createStatusWatcher(doc, bar) {
    const win = doc.defaultView || window;
    const notify = () => {
      for (const rail of this.rails.values()) {
        if (!rail.destroyed && rail.docked() && rail.view.contentEl.ownerDocument === doc) {
          rail.queueLayout();
        }
      }
    };
    let ro = null;
    let barMo = null;
    const MO = win.MutationObserver || MutationObserver;
    if (bar) {
      const RO = win.ResizeObserver || ResizeObserver;
      ro = new RO(notify);
      ro.observe(bar);
      barMo = new MO(notify);
      barMo.observe(bar, { attributes: true, attributeFilter: ['style', 'class', 'hidden'] });
    }
    const bodyMo = doc.body ? new MO(notify) : null;
    if (bodyMo) bodyMo.observe(doc.body, { attributes: true, attributeFilter: ['class'] });
    const headMo = doc.head ? new MO(notify) : null;
    if (headMo) headMo.observe(doc.head, { childList: true });
    return { bar, ro, barMo, bodyMo, headMo };
  }

  disconnectStatusWatcher(w) {
    if (!w) return;
    if (w.ro) w.ro.disconnect();
    if (w.barMo) w.barMo.disconnect();
    if (w.bodyMo) w.bodyMo.disconnect();
    if (w.headMo) w.headMo.disconnect();
  }

  clearStatusWatchers() {
    if (!this.statusWatchers) return;
    for (const w of this.statusWatchers.values()) this.disconnectStatusWatcher(w);
    this.statusWatchers.clear();
  }

  onunload() {
    this.unbindAutoHeadings();
    for (const [key, w] of Object.entries(WRITING)) {
      if (this.settings[key]) for (const body of this.bodies()) body.removeClass(w.cls);
    }
    for (const rail of this.rails.values()) rail.destroy();
    this.rails.clear();
    this.clearStatusWatchers();
  }
};

class GogogaOutlineSettings extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display() {
    const { containerEl } = this;
    containerEl.empty();

    new Setting(containerEl)
      .setName(t('sideName'))
      .setDesc(t('sideDesc'))
      .addDropdown((d) =>
        d
          .addOption('right', t('sideRight'))
          .addOption('left', t('sideLeft'))
          .setValue(this.plugin.settings.side)
          .onChange(async (v) => {
            this.plugin.settings.side = v;
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName(t('tickWidthName'))
      .setDesc(t('tickWidthDesc'))
      .addSlider((s) =>
        s
          .setLimits(4, 16, 1)
          .setDynamicTooltip()
          .setValue(this.plugin.settings.railTickWidth)
          .onChange(async (v) => {
            this.plugin.settings.railTickWidth = v;
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName(t('autoHideName'))
      .setDesc(t('autoHideDesc'))
      .addToggle((tg) =>
        tg.setValue(!!this.plugin.settings.railAutoHide).onChange(async (v) => {
          this.plugin.settings.railAutoHide = v;
          await this.plugin.saveSettings();
        })
      );

    new Setting(containerEl)
      .setName(t('minHeadingsName'))
      .setDesc(t('minHeadingsDesc'))
      .addSlider((s) =>
        s
          .setLimits(1, 10, 1)
          .setDynamicTooltip()
          .setValue(this.plugin.settings.minHeadings)
          .onChange(async (v) => {
            this.plugin.settings.minHeadings = v;
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName(t('showPreviewName'))
      .setDesc(t('showPreviewDesc'))
      .addToggle((t) =>
        t.setValue(this.plugin.settings.showPreview).onChange(async (v) => {
          this.plugin.settings.showPreview = v;
          await this.plugin.saveSettings();
        })
      );

    containerEl.createEl('h3', { text: t('globalOutlineHeading') });

    new Setting(containerEl)
      .setName(t('expandModeName'))
      .setDesc(t('expandModeDesc'))
      .addDropdown((d) =>
        d
          .addOption('dwell', t('expandModeDwell'))
          .addOption('edge', t('expandModeEdge'))
          .addOption('hotkey', t('expandModeHotkey'))
          .setValue(this.plugin.settings.expandMode)
          .onChange(async (v) => {
            this.plugin.settings.expandMode = v;
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName(t('dwellDelayName'))
      .setDesc(t('dwellDelayDesc'))
      .addSlider((s) =>
        s
          .setLimits(200, 1000, 50)
          .setDynamicTooltip()
          .setValue(this.plugin.settings.dwellDelay)
          .onChange(async (v) => {
            this.plugin.settings.dwellDelay = v;
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName(t('autoWidthName'))
      .setDesc(t('autoWidthDesc'))
      .addToggle((tg) =>
        tg.setValue(!!this.plugin.settings.panelAutoWidth).onChange(async (v) => {
          this.plugin.settings.panelAutoWidth = v;
          this.plugin.settings.paneWidths = {};
          await this.plugin.saveSettings();
        })
      );

    new Setting(containerEl)
      .setName(t('panelWidthName'))
      .setDesc(t('panelWidthDesc'))
      .addSlider((s) =>
        s
          .setLimits(140, 600, 10)
          .setDynamicTooltip()
          .setValue(this.plugin.settings.panelWidth)
          .onChange(async (v) => {
            this.plugin.settings.panelWidth = v;
            // 在设置里改宽度：各窗格拖出来的宽度都作废，统一用这个
            this.plugin.settings.paneWidths = {};
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName(t('panelMaxLevelName'))
      .setDesc(t('panelMaxLevelDesc'))
      .addSlider((s) =>
        s
          .setLimits(1, 12, 1)
          .setDynamicTooltip()
          .setValue(this.plugin.settings.panelMaxLevel)
          .onChange(async (v) => {
            this.plugin.settings.panelMaxLevel = v;
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName(t('dockedName'))
      .setDesc(t('dockedDesc'))
      .addToggle((tg) =>
        tg.setValue(this.plugin.settings.panelDocked).onChange(async (v) => {
          this.plugin.settings.panelDocked = v;
          await this.plugin.saveSettings();
        })
      );

    new Setting(containerEl)
      .setName(t('stayOpenName'))
      .setDesc(t('stayOpenDesc'))
      .addToggle((tg) =>
        tg.setValue(this.plugin.settings.panelStayOpen).onChange(async (v) => {
          this.plugin.settings.panelStayOpen = v;
          await this.plugin.saveSettings();
        })
      );

    new Setting(containerEl)
      .setName(t('focusBranchName'))
      .setDesc(t('focusBranchDesc'))
      .addToggle((tg) =>
        tg.setValue(this.plugin.settings.panelFocusBranch).onChange(async (v) => {
          this.plugin.settings.panelFocusBranch = v;
          await this.plugin.saveSettings();
          this.display();
        })
      );

    if (this.plugin.settings.panelFocusBranch) {
      new Setting(containerEl)
        .setName(t('otherDepthName'))
        .setDesc(t('otherDepthDesc'))
        .addDropdown((d) =>
          d
            .addOption('1', '1')
            .addOption('2', '2')
            .addOption('3', '3')
            // 「全部」= 12 级（Extended Headings 的 H12 也算）：其余标题不再自动折叠，只有手动点的箭头收起
            .addOption('12', t('otherDepthAll'))
            .setValue(String(this.plugin.settings.panelOtherDepth))
            .onChange(async (v) => {
              this.plugin.settings.panelOtherDepth = Number(v);
              await this.plugin.saveSettings();
            })
        );
    }

    new Setting(containerEl)
      .setName(t('foldArrowsName'))
      .setDesc(t('foldArrowsDesc'))
      .addToggle((tg) =>
        tg.setValue(!!this.plugin.settings.panelFoldArrows).onChange(async (v) => {
          this.plugin.settings.panelFoldArrows = v;
          await this.plugin.saveSettings();
        })
      );

    new Setting(containerEl)
      .setName(t('wrapName'))
      .setDesc(t('wrapDesc'))
      .addToggle((tg) =>
        tg.setValue(this.plugin.settings.panelWrap).onChange(async (v) => {
          this.plugin.settings.panelWrap = v;
          await this.plugin.saveSettings();
        })
      );

    new Setting(containerEl)
      .setName(t('headingStyleName'))
      .setDesc(t('headingStyleDesc'))
      .addToggle((tg) =>
        tg.setValue(this.plugin.settings.panelHeadingStyle).onChange(async (v) => {
          this.plugin.settings.panelHeadingStyle = v;
          await this.plugin.saveSettings();
        })
      );

    new Setting(containerEl)
      .setName(t('fontSizeName'))
      .setDesc(t('fontSizeDesc'))
      .addSlider((s) =>
        s
          .setLimits(11, 18, 0.5)
          .setDynamicTooltip()
          .setValue(Number(this.plugin.settings.panelFontSize) || 12.5)
          .onChange(async (v) => {
            this.plugin.settings.panelFontSize = v;
            await this.plugin.saveSettings();
          })
      )
      .addExtraButton((b) =>
        b.setIcon('rotate-ccw').onClick(async () => {
          this.plugin.settings.panelFontSize = DEFAULTS.panelFontSize;
          await this.plugin.saveSettings();
          this.display();
        })
      );

    new Setting(containerEl)
      .setName(t('guidesName'))
      .setDesc(t('guidesDesc'))
      .addToggle((tg) =>
        tg.setValue(!!this.plugin.settings.panelGuides).onChange(async (v) => {
          this.plugin.settings.panelGuides = v;
          await this.plugin.saveSettings();
        })
      );

    new Setting(containerEl)
      .setName(t('levelTagsName'))
      .setDesc(t('levelTagsDesc'))
      .addToggle((tg) =>
        tg.setValue(this.plugin.settings.panelLevelTags).onChange(async (v) => {
          this.plugin.settings.panelLevelTags = v;
          await this.plugin.saveSettings();
        })
      );

    containerEl.createEl('h3', { text: t('writingHeading') });
    containerEl.createEl('p', { text: t('writingDesc'), cls: 'setting-item-description' });

    for (const [key, name, desc] of [
      ['focusMode', 'focusName', 'focusDesc'],
      ['hoverHighlight', 'hoverName', 'hoverDesc'],
    ]) {
      new Setting(containerEl)
        .setName(t(name))
        .setDesc(t(desc))
        .addToggle((tg) =>
          tg.setValue(document.body.hasClass(WRITING[key].cls)).onChange(async (v) => {
            if (v !== document.body.hasClass(WRITING[key].cls)) await this.plugin.toggleWriting(key, false);
          })
        );
    }
  }
}
