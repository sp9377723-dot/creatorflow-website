/* =========================================================
   CreatorFlow — app.js
   Dashboard logic for app.html. Plain vanilla JavaScript.
   Data is stored only in this browser (localStorage).
   ========================================================= */
(function () {
  'use strict';

  /* =========================================================
     Constants
     ========================================================= */
  var STORAGE_KEY = 'creatorflow.data.v1';
  var APP_VERSION = 1;
  var MAX_ITEMS = 5000;            /* most records kept per list (videos, ideas, scripts, analytics) */
  var MAX_METRIC = 999999999999;   /* largest accepted views/likes/comments/shares value */
  var FIELD_LIMITS = { title: 200, hook: 300, description: 1000, script: 50000, cta: 300, hashtags: 300, notes: 1000, body: 50000, activity: 300 };
  var PLATFORMS = ['YouTube Shorts', 'Instagram Reels', 'TikTok'];
  var STATUSES = ['Idea', 'Scripting', 'Recording', 'Editing', 'Scheduled', 'Published'];
  var IDEA_CATEGORIES = ['Hooks', 'Tutorials', 'Trends', 'Storytelling', 'Behind the Scenes', 'Q&A', 'Other'];

  var PLATFORM_META = {
    'YouTube Shorts': { key: 'youtube', color: '#E5484D' },
    'Instagram Reels': { key: 'instagram', color: '#C13584' },
    'TikTok': { key: 'tiktok', color: '#111827' }
  };

  var STATUS_COLORS = {
    'Idea': '#7c8aa3',
    'Scripting': '#7c5cf0',
    'Recording': '#e09a1f',
    'Editing': '#16a3c7',
    'Scheduled': '#2f6bff',
    'Published': '#17a56b'
  };

  var MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var WEEKDAYS_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  var ICONS = {
    grid: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    calendar: '<rect x="3" y="4.5" width="18" height="16" rx="2.5"/><path d="M8 2.5v4M16 2.5v4M3 9.5h18"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
    pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-7"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    check: '<path d="M5 12l5 5L20 7"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z"/>',
    comment: '<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.5 8.5 0 0 0-3.8.9L3 21l1.2-4.2A8.4 8.4 0 1 1 21 11.5z"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>',
    youtube: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.3l5 2.7-5 2.7z"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
    tiktok: '<path d="M14 4v10.5a4 4 0 1 1-3-3.9"/><path d="M14 4c.6 2.8 2.6 4.7 5.5 5"/>',
    tag: '<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowUpRight: '<path d="M7 17L17 7M8 7h9v9"/>',
    trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    play: '<path d="M8 5.5v13l11-6.5z"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 12.5l9 5 9-5M3 17l9 5 9-5"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-2.6-6.4L21 8"/><path d="M21 3v5h-5"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>'
  };

  function icon(name, cls) {
    return '<svg class="icon' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }

  /* =========================================================
     Small helpers
     ========================================================= */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function str(v) { return v == null ? '' : String(v); }
  function clip(v, max) { return str(v).slice(0, max); }
  /* Non-negative whole number, capped so one bad value cannot break totals or charts. */
  function num(v) {
    var n = Number(v);
    if (!isFinite(n) || n <= 0) return 0;
    n = Math.round(n);
    return n > MAX_METRIC ? MAX_METRIC : n;
  }
  /* YYYY-MM-DD that is also a real calendar date. */
  function isDateStr(s) {
    if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    var p = s.split('-');
    var y = Number(p[0]), m = Number(p[1]), d = Number(p[2]);
    if (y < 1900 || y > 2200) return false;
    var dt = new Date(y, m - 1, d);
    return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
  }
  /* An ISO date or date-time between 2000 and 2100, stored back as a clean ISO string.
     Anything else (numbers, junk text, odd years) becomes the fallback time. */
  function isoTime(v, fallback) {
    if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}(T|$)/.test(v)) return fallback;
    var t = new Date(v).getTime();
    if (isNaN(t)) return fallback;
    var y = new Date(t).getFullYear();
    return y < 2000 || y > 2100 ? fallback : new Date(t).toISOString();
  }
  function uid(prefix) {
    return prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }
  /* Ids appear in data attributes, so keep them short and plain. */
  function cleanId(v, prefix) {
    var s = str(v).trim();
    return /^[A-Za-z0-9_-]{1,64}$/.test(s) ? s : uid(prefix);
  }
  function fmtNum(n) { return Math.round(Number(n) || 0).toLocaleString('en-US'); }
  function compact(n) {
    n = Number(n) || 0;
    if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
    if (n >= 10000) return Math.round(n / 1000) + 'K';
    if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
    return String(Math.round(n));
  }

  function toDateStr(d) {
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }
  function todayStr() { return toDateStr(new Date()); }
  function parseDateStr(s) {
    var p = String(s).split('-');
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }
  function formatDate(s) {
    if (!isDateStr(s)) return '';
    var d = parseDateStr(s);
    var out = MONTHS_SHORT[d.getMonth()] + ' ' + d.getDate();
    if (d.getFullYear() !== new Date().getFullYear()) out += ', ' + d.getFullYear();
    return out;
  }
  function daysUntil(s) {
    if (!isDateStr(s)) return null;
    var now = parseDateStr(todayStr());
    var target = parseDateStr(s);
    return Math.round((target - now) / 86400000);
  }
  function relativeDay(s) {
    var diff = daysUntil(s);
    if (diff === null) return 'No date';
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Tomorrow';
    if (diff === -1) return 'Yesterday';
    if (diff > 1) return 'In ' + diff + ' days';
    return Math.abs(diff) + ' days ago';
  }
  function relativeTime(iso) {
    var t = new Date(iso).getTime();
    if (isNaN(t)) return '';
    var diff = Date.now() - t;
    if (diff < 60000) return 'Just now';
    var mins = Math.floor(diff / 60000);
    if (mins < 60) return mins + (mins === 1 ? ' minute ago' : ' minutes ago');
    var hours = Math.floor(mins / 60);
    if (hours < 24) return hours + (hours === 1 ? ' hour ago' : ' hours ago');
    var days = Math.floor(hours / 24);
    if (days === 1) return 'Yesterday';
    if (days < 7) return days + ' days ago';
    return formatDate(toDateStr(new Date(t)));
  }
  function statusClass(s) { return 'is-' + String(s || 'Idea').toLowerCase(); }
  function platformClass(p) { return 'is-' + (PLATFORM_META[p] ? PLATFORM_META[p].key : 'youtube'); }
  function platformPill(p) {
    var key = PLATFORM_META[p] ? PLATFORM_META[p].key : 'youtube';
    return '<span class="platform ' + platformClass(p) + '">' + icon(key) + esc(p) + '</span>';
  }

  /* =========================================================
     State
     ========================================================= */
  var state = emptyState(true);
  var scriptEditor = { id: null, dirty: false };
  var editingVideoId = null;
  var editingIdeaId = null;
  var editingAnalyticsId = null;

  var ui = {
    view: 'overview',
    planner: { q: '', platform: 'all', status: 'all', sort: 'publish-asc' },
    vault: { q: '', category: 'all', sort: 'newest' }
  };

  var DEMO_MARKER_IDS = ['vid_1', 'vid_11', 'idea_1', 'idea_6', 'scr_1', 'scr_2', 'anl_1', 'anl_6', 'act_1'];

  function emptyState(dismissedWelcome) {
    return { mode: 'user', dismissedWelcome: !!dismissedWelcome, videos: [], ideas: [], scripts: [], analytics: [], activity: [] };
  }

  function isDemo() {
    return state.mode === 'demo';
  }

  function isEmptyWorkspace() {
    return state.videos.length === 0 && state.ideas.length === 0 && state.scripts.length === 0 && state.analytics.length === 0;
  }

  /* Older saved workspaces had no mode flag. Sample records keep their original ids, so we can detect them. */
  function detectDemoMode(src) {
    var keys = ['videos', 'ideas', 'scripts', 'analytics', 'activity'];
    for (var i = 0; i < keys.length; i++) {
      var list = src[keys[i]];
      if (!Array.isArray(list)) continue;
      for (var j = 0; j < list.length; j++) {
        var item = list[j];
        if (item && typeof item === 'object' && DEMO_MARKER_IDS.indexOf(item.id) !== -1) return 'demo';
      }
    }
    return 'user';
  }

  /* ---------- Normalizers (also protect against bad imported data) ---------- */
  function normalizeVideo(v) {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
    var now = new Date().toISOString();
    return {
      id: cleanId(v.id, 'vid'),
      title: clip(v.title, FIELD_LIMITS.title).trim() || 'Untitled video',
      hook: clip(v.hook, FIELD_LIMITS.hook),
      platform: PLATFORMS.indexOf(v.platform) !== -1 ? v.platform : PLATFORMS[0],
      description: clip(v.description, FIELD_LIMITS.description),
      script: clip(v.script, FIELD_LIMITS.script),
      cta: clip(v.cta, FIELD_LIMITS.cta),
      hashtags: clip(v.hashtags, FIELD_LIMITS.hashtags),
      publishDate: isDateStr(v.publishDate) ? v.publishDate : '',
      status: STATUSES.indexOf(v.status) !== -1 ? v.status : 'Idea',
      notes: clip(v.notes, FIELD_LIMITS.notes),
      createdAt: isoTime(v.createdAt, now),
      updatedAt: isoTime(v.updatedAt, now)
    };
  }
  function normalizeIdea(i) {
    if (!i || typeof i !== 'object' || Array.isArray(i)) return null;
    var now = new Date().toISOString();
    return {
      id: cleanId(i.id, 'idea'),
      title: clip(i.title, FIELD_LIMITS.title).trim() || 'Untitled idea',
      notes: clip(i.notes, FIELD_LIMITS.notes),
      category: IDEA_CATEGORIES.indexOf(i.category) !== -1 ? i.category : 'Other',
      videoId: /^[A-Za-z0-9_-]{1,64}$/.test(str(i.videoId)) ? str(i.videoId) : '',
      createdAt: isoTime(i.createdAt, now),
      updatedAt: isoTime(i.updatedAt, now)
    };
  }
  function normalizeScript(s) {
    if (!s || typeof s !== 'object' || Array.isArray(s)) return null;
    var now = new Date().toISOString();
    return {
      id: cleanId(s.id, 'scr'),
      title: clip(s.title, FIELD_LIMITS.title).trim() || 'Untitled script',
      hook: clip(s.hook, FIELD_LIMITS.hook),
      body: clip(s.body, FIELD_LIMITS.body),
      cta: clip(s.cta, FIELD_LIMITS.cta),
      hashtags: clip(s.hashtags, FIELD_LIMITS.hashtags),
      videoId: /^[A-Za-z0-9_-]{1,64}$/.test(str(s.videoId)) ? str(s.videoId) : '',
      createdAt: isoTime(s.createdAt, now),
      updatedAt: isoTime(s.updatedAt, now)
    };
  }
  function normalizeAnalytics(a) {
    if (!a || typeof a !== 'object' || Array.isArray(a)) return null;
    return {
      id: cleanId(a.id, 'anl'),
      videoTitle: clip(a.videoTitle, FIELD_LIMITS.title).trim() || 'Untitled video',
      platform: PLATFORMS.indexOf(a.platform) !== -1 ? a.platform : PLATFORMS[0],
      publishDate: isDateStr(a.publishDate) ? a.publishDate : '',
      views: num(a.views),
      likes: num(a.likes),
      comments: num(a.comments),
      shares: num(a.shares),
      createdAt: isoTime(a.createdAt, new Date().toISOString())
    };
  }
  function normalizeActivity(a) {
    if (!a || typeof a !== 'object' || Array.isArray(a)) return null;
    return {
      id: cleanId(a.id, 'act'),
      text: clip(a.text, FIELD_LIMITS.activity),
      type: clip(a.type, 20) || 'system',
      at: isoTime(a.at, new Date().toISOString())
    };
  }

  function normalizeState(src) {
    src = src && typeof src === 'object' ? src : {};
    function list(key, fn) {
      if (!Array.isArray(src[key])) return [];
      return src[key].slice(0, MAX_ITEMS).map(fn).filter(Boolean);
    }
    var videos = list('videos', normalizeVideo);
    var ideas = list('ideas', normalizeIdea);
    var scripts = list('scripts', normalizeScript);
    var analytics = list('analytics', normalizeAnalytics);
    var activity = list('activity', normalizeActivity).slice(0, 50);
    var mode = src.mode === 'demo' || src.mode === 'user' ? src.mode : detectDemoMode(src);
    return {
      mode: mode,
      dismissedWelcome: src.dismissedWelcome !== false,
      videos: videos,
      ideas: ideas,
      scripts: scripts,
      analytics: analytics,
      activity: activity
    };
  }

  /* =========================================================
     Persistence
     ========================================================= */
  function saveState(silent) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      var el = $('#saveState');
      if (el) {
        el.classList.remove('is-error');
        el.title = 'Saved in this browser at ' + new Date().toLocaleTimeString();
      }
    } catch (err) {
      var el2 = $('#saveState');
      if (el2) {
        el2.classList.add('is-error');
        el2.title = 'Could not save. Browser storage may be full or blocked.';
      }
      if (!silent) toast('Could not save to this browser. Storage may be full or blocked.', 'error');
    }
  }

  /* Returns true when this browser has no saved workspace yet (first run). */
  function loadState() {
    var raw = null;
    try { raw = localStorage.getItem(STORAGE_KEY); } catch (e) { raw = null; }
    if (!raw) {
      state = emptyState(false);
      return true;
    }
    try {
      var parsed = JSON.parse(raw);
      state = normalizeState(parsed);
    } catch (e) {
      state = emptyState(false);
      setTimeout(function () {
        toast('Saved data could not be read. Choose demo data or start fresh.', 'error');
      }, 300);
    }
    return false;
  }

  function logActivity(text, type) {
    state.activity.unshift({ id: uid('act'), text: text, type: type || 'system', at: new Date().toISOString() });
    if (state.activity.length > 40) state.activity.length = 40;
  }

  /* =========================================================
     Sample data
     ========================================================= */
  function buildSampleData() {
    function d(offset) {
      var dt = new Date();
      dt.setDate(dt.getDate() + offset);
      return toDateStr(dt);
    }
    function ago(minutes) { return new Date(Date.now() - minutes * 60000).toISOString(); }
    var now = new Date().toISOString();

    var videos = [
      {
        id: 'vid_1', title: '5 Hook Formulas That Stop the Scroll', platform: 'YouTube Shorts', status: 'Published', publishDate: d(-6),
        hook: 'If your first three seconds are boring, the rest of your video does not matter.',
        description: 'Five repeatable opening lines you can use for any short-form video.',
        script: 'If your first three seconds are boring, the rest of your video does not matter.\n\n1. The bold claim: "Most creators quit at the exact moment they are about to grow."\n2. The mistake: "You are probably posting at the worst possible time for your audience."\n3. The list: "Three things I wish I knew before posting my first 100 videos."\n4. The question: "Why did this 12-second video get more views than my best edit?"\n5. The contrast: "Everyone tells you to post more. Here is why I post less."\n\nPick one, adapt it to your topic, and say it in the first line.',
        cta: 'Save this video so you can steal these hooks for your next script.',
        hashtags: '#shorts #hooks #contentstrategy',
        notes: 'Best performer so far. Try the contrast hook again in two weeks.',
        createdAt: ago(60 * 24 * 9), updatedAt: ago(60 * 24 * 6)
      },
      {
        id: 'vid_2', title: 'How I Script a Short in 10 Minutes', platform: 'Instagram Reels', status: 'Published', publishDate: d(-4),
        hook: 'Here is my entire 10-minute scripting routine, start to finish.',
        description: 'A simple three-part structure: hook, three points, call to action.',
        script: 'Here is my entire 10-minute scripting routine.\n\nMinute 1 to 2: Pick one idea and write the promise of the video in one sentence.\nMinute 3 to 5: Write the hook in three different ways and keep the shortest one.\nMinute 6 to 9: Write three quick points. One sentence each.\nMinute 10: Close with a single clear call to action.',
        cta: 'Follow for the editing routine next.',
        hashtags: '#reels #scriptwriting #creatorworkflow',
        notes: 'Viewers asked for the template. Add it to the description next time.',
        createdAt: ago(60 * 24 * 7), updatedAt: ago(60 * 24 * 4)
      },
      {
        id: 'vid_8', title: 'What I Learned From Posting 30 Days Straight', platform: 'TikTok', status: 'Published', publishDate: d(-10),
        hook: 'I posted for 30 days straight. The biggest lesson was not about consistency.',
        description: 'Honest recap of a 30-day posting challenge with three practical lessons.',
        script: 'I posted for 30 days straight, and the biggest lesson was not about consistency.\n\nLesson one: My worst videos taught me more than my best ones.\nLesson two: Simple ideas explained clearly beat clever ideas explained fast.\nLesson three: The first 10 videos are practice. Do not judge them.',
        cta: 'Comment "30" and I will share my full content calendar.',
        hashtags: '#tiktok #30daychallenge #creatorlessons',
        notes: '',
        createdAt: ago(60 * 24 * 12), updatedAt: ago(60 * 24 * 10)
      },
      {
        id: 'vid_9', title: 'Batching a Week of Content in One Afternoon', platform: 'YouTube Shorts', status: 'Scheduled', publishDate: d(1),
        hook: 'One afternoon. Seven videos. Here is the exact plan I follow.',
        description: 'Walk through a simple batch day schedule: script, film, edit, schedule.',
        script: '',
        cta: 'Save this plan for your next batch day.',
        hashtags: '#shorts #batching #productivity',
        notes: 'Film on Thursday. Use the natural light by the window.',
        createdAt: ago(60 * 24 * 3), updatedAt: ago(60 * 30)
      },
      {
        id: 'vid_3', title: '3 Editing Cuts That Keep Viewers Watching', platform: 'TikTok', status: 'Editing', publishDate: d(2),
        hook: 'Stop using the same zoom effect for every cut.',
        description: 'Three simple editing cuts that improve pacing without fancy software.',
        script: 'Stop using the same zoom effect for every cut.\n\nCut one: The jump cut. Remove every pause and every "um".\nCut two: The cutaway. Show what you are talking about instead of saying it.\nCut three: The pattern break. Change the angle or the background every five seconds.',
        cta: 'Follow to see how I edit a full video in 20 minutes.',
        hashtags: '#tiktok #videoediting #creatorhacks',
        notes: 'Need a good cutaway clip for the pattern break example.',
        createdAt: ago(60 * 24 * 5), updatedAt: ago(60 * 50)
      },
      {
        id: 'vid_4', title: 'Behind the Scenes: Filming Day Setup', platform: 'YouTube Shorts', status: 'Scheduled', publishDate: d(3),
        hook: 'This is everything I use to film a week of content in one day.',
        description: 'Quick tour of a simple filming setup for phone-only creators.',
        script: '',
        cta: 'Follow for the editing side of this setup next week.',
        hashtags: '#shorts #behindthescenes #filming',
        notes: 'Show the tripod first, then the light, then the microphone.',
        createdAt: ago(60 * 24 * 4), updatedAt: ago(60 * 20)
      },
      {
        id: 'vid_10', title: 'Turning Comments Into Your Next 10 Videos', platform: 'Instagram Reels', status: 'Scripting', publishDate: d(4),
        hook: 'Your next ten videos are already sitting in your comment section.',
        description: 'How to turn questions and arguments in comments into a content list.',
        script: 'Your next ten videos are already sitting in your comment section.\n\nStep one: Screenshot every question you get this week.\nStep two: Group similar questions together.\nStep three: Turn each group into a title and treat it as a promise.',
        cta: 'Comment with your most common question and I will answer it in a video.',
        hashtags: '#reels #community #contentideas',
        notes: '',
        createdAt: ago(60 * 24 * 2), updatedAt: ago(60 * 95)
      },
      {
        id: 'vid_5', title: 'Stop Using This Outdated Hashtag Strategy', platform: 'TikTok', status: 'Scripting', publishDate: d(5),
        hook: 'Adding thirty hashtags to every post is not helping you. Here is why.',
        description: 'Explain why fewer, specific hashtags work better than a long list.',
        script: '',
        cta: 'Try three specific hashtags on your next post and tell me what changed.',
        hashtags: '#tiktok #hashtags #growth',
        notes: 'Keep it friendly. Do not attack anyone specific.',
        createdAt: ago(60 * 24 * 2), updatedAt: ago(60 * 60 * 7)
      },
      {
        id: 'vid_6', title: 'My Content Calendar System for Busy Creators', platform: 'YouTube Shorts', status: 'Recording', publishDate: d(7),
        hook: 'You do not need a complicated calendar. You need four columns.',
        description: 'Show a simple four-column content calendar built around statuses.',
        script: '',
        cta: 'Grab the CreatorFlow template through the link in my bio.',
        hashtags: '#shorts #contentcalendar #creator',
        notes: 'Record the screen for the calendar part. Keep hands out of the shot.',
        createdAt: ago(60 * 24 * 3), updatedAt: ago(60 * 60 * 4)
      },
      {
        id: 'vid_7', title: 'One Idea, Three Platforms: Repurposing 101', platform: 'Instagram Reels', status: 'Idea', publishDate: d(9),
        hook: 'One idea should never live on only one platform.',
        description: 'How to take a single idea and adapt it for YouTube Shorts, Reels and TikTok.',
        script: '',
        cta: '',
        hashtags: '',
        notes: 'Maybe a side-by-side example using the hook formula video.',
        createdAt: ago(60 * 24), updatedAt: ago(60 * 24)
      },
      {
        id: 'vid_11', title: 'What Should I Film When I Have No Time?', platform: 'TikTok', status: 'Idea', publishDate: '',
        hook: '',
        description: 'Low-effort video formats for busy weeks.',
        script: '',
        cta: '',
        hashtags: '',
        notes: 'List format: talking head, voiceover over b-roll, screen recording, reply to a comment.',
        createdAt: ago(60 * 10), updatedAt: ago(60 * 10)
      }
    ];

    var ideas = [
      { id: 'idea_1', title: 'Myths about the algorithm, debunked', category: 'Trends', notes: 'Pick three common myths. Explain what actually matters: watch time, rewatches, shares.', videoId: '', createdAt: ago(60 * 26), updatedAt: ago(60 * 26) },
      { id: 'idea_2', title: 'My 5-minute filming setup for phone-only creators', category: 'Behind the Scenes', notes: 'Phone, tripod, window light, cheap lapel mic. Show the total cost.', videoId: '', createdAt: ago(60 * 40), updatedAt: ago(60 * 40) },
      { id: 'idea_3', title: 'What I would do differently as a new creator', category: 'Storytelling', notes: 'Start with the mistake. End with the one habit that changed everything.', videoId: '', createdAt: ago(60 * 55), updatedAt: ago(60 * 55) },
      { id: 'idea_4', title: 'Q&A: How do you pick your first 10 video topics?', category: 'Q&A', notes: 'Answer with one question: what do people already ask you in real life?', videoId: '', createdAt: ago(60 * 75), updatedAt: ago(60 * 75) },
      { id: 'idea_5', title: "Hook template: 'Nobody talks about this…'", category: 'Hooks', notes: 'Use for a myth-busting video. Follow with the real reason in one sentence.', videoId: '', createdAt: ago(60 * 90), updatedAt: ago(60 * 90) },
      { id: 'idea_6', title: '3 mistakes I made with my first brand deal', category: 'Storytelling', notes: 'Focus on pricing and usage rights. Keep the brand anonymous.', videoId: '', createdAt: ago(60 * 110), updatedAt: ago(60 * 110) }
    ];

    var scripts = [
      {
        id: 'scr_1', title: '5 Hook Formulas That Stop the Scroll', videoId: 'vid_1',
        hook: 'If your first three seconds are boring, the rest of your video does not matter.',
        body: videos[0].script,
        cta: 'Save this video so you can steal these hooks for your next script.',
        hashtags: '#shorts #hooks #contentstrategy',
        createdAt: ago(60 * 24 * 8), updatedAt: ago(45)
      },
      {
        id: 'scr_2', title: 'Day in the life: filming day', videoId: '',
        hook: 'Everyone sees the finished video. Nobody sees the four hours before it.',
        body: '7:00 AM — Coffee, then a quick review of the shot list.\n8:00 AM — Set up the phone, tripod and light in the same spot every time.\n9:00 AM — Film the three easiest videos first to warm up.\n11:00 AM — Break. Review the footage and tick off the shot list.\n12:00 PM — Film the rest in one take where possible.\n1:00 PM — Back up the footage to two places before editing.',
        cta: 'Follow for the editing day version next.',
        hashtags: '#behindthescenes #filmingday #creator',
        createdAt: ago(60 * 30), updatedAt: ago(60 * 30)
      },
      {
        id: 'scr_3', title: 'How I Script a Short in 10 Minutes', videoId: 'vid_2',
        hook: 'Here is my entire 10-minute scripting routine, start to finish.',
        body: videos[1].script,
        cta: 'Follow for the editing routine next.',
        hashtags: '#reels #scriptwriting #creatorworkflow',
        createdAt: ago(60 * 24 * 6), updatedAt: ago(60 * 24 * 4)
      }
    ];

    var analytics = [
      { id: 'anl_1', videoTitle: '5 Hook Formulas That Stop the Scroll', platform: 'YouTube Shorts', publishDate: d(-6), views: 12480, likes: 942, comments: 86, shares: 143, createdAt: ago(60 * 24 * 5) },
      { id: 'anl_2', videoTitle: 'How I Script a Short in 10 Minutes', platform: 'Instagram Reels', publishDate: d(-4), views: 8320, likes: 715, comments: 54, shares: 96, createdAt: ago(60 * 24 * 3) },
      { id: 'anl_3', videoTitle: 'What I Learned From Posting 30 Days Straight', platform: 'TikTok', publishDate: d(-10), views: 24900, likes: 2180, comments: 204, shares: 318, createdAt: ago(60 * 24 * 9) },
      { id: 'anl_4', videoTitle: 'The 3-Second Rule for Better Retention', platform: 'YouTube Shorts', publishDate: d(-14), views: 6750, likes: 512, comments: 41, shares: 67, createdAt: ago(60 * 24 * 13) },
      { id: 'anl_5', videoTitle: 'My Filming Setup Under $100', platform: 'Instagram Reels', publishDate: d(-17), views: 4120, likes: 366, comments: 24, shares: 39, createdAt: ago(60 * 24 * 16) },
      { id: 'anl_6', videoTitle: 'Why Your Views Dropped (and What to Do)', platform: 'TikTok', publishDate: d(-21), views: 9640, likes: 804, comments: 72, shares: 118, createdAt: ago(60 * 24 * 20) }
    ];

    var activity = [
      { id: 'act_1', text: 'Script saved: “5 Hook Formulas That Stop the Scroll”', type: 'script', at: ago(45) },
      { id: 'act_2', text: 'Video moved to Scheduled: “Behind the Scenes: Filming Day Setup”', type: 'video', at: ago(180) },
      { id: 'act_3', text: 'Analytics entry added: “5 Hook Formulas That Stop the Scroll”', type: 'analytics', at: ago(60 * 26) },
      { id: 'act_4', text: 'Idea added: “Hook template: Nobody talks about this…”', type: 'idea', at: ago(60 * 50) },
      { id: 'act_5', text: 'Sample workspace loaded', type: 'system', at: ago(60 * 72) }
    ];

    return normalizeState({ mode: 'demo', dismissedWelcome: true, videos: videos, ideas: ideas, scripts: scripts, analytics: analytics, activity: activity });
  }

  /* =========================================================
     Toasts & modals
     ========================================================= */
  function toast(message, type) {
    var stack = $('#toastStack');
    if (!stack) return;
    var el = document.createElement('div');
    el.className = 'toast' + (type === 'error' ? ' toast-error' : type === 'info' ? ' toast-info' : '');
    el.setAttribute('role', 'status');
    el.textContent = message;
    stack.appendChild(el);
    setTimeout(function () {
      el.classList.add('is-leaving');
      setTimeout(function () { el.remove(); }, 220);
    }, type === 'error' || type === 'info' ? 4600 : 3200);
  }

  function openModal(dlg) {
    if (!dlg) return;
    document.documentElement.classList.add('modal-open');
    if (typeof dlg.showModal === 'function') {
      if (!dlg.open) dlg.showModal();
    } else {
      dlg.setAttribute('open', '');
    }
  }

  function confirmDialog(opts) {
    return new Promise(function (resolve) {
      var dlg = $('#confirmModal');
      $('[data-confirm-title]', dlg).textContent = opts.title || 'Are you sure?';
      $('[data-confirm-message]', dlg).textContent = opts.message || '';
      var okBtn = $('[data-confirm-ok]', dlg);
      var cancelBtn = $('[data-confirm-cancel]', dlg);
      okBtn.textContent = opts.confirmText || 'Confirm';
      cancelBtn.textContent = opts.cancelText || 'Cancel';
      okBtn.classList.toggle('btn-danger', !!opts.danger);
      okBtn.classList.toggle('btn-primary', !opts.danger);

      var result = false;
      var settled = false;
      function finish(value) {
        if (settled) return;
        settled = true;
        okBtn.removeEventListener('click', onOk);
        cancelBtn.removeEventListener('click', onCancel);
        dlg.removeEventListener('close', onClose);
        if (dlg.open) dlg.close();
        resolve(value);
      }
      function onOk() { finish(true); }
      function onCancel() { finish(false); }
      /* Fires when the dialog is dismissed with Escape (or closed in any other way). */
      function onClose() { finish(result); }
      okBtn.addEventListener('click', onOk);
      cancelBtn.addEventListener('click', onCancel);
      dlg.addEventListener('close', onClose);
      openModal(dlg);
      cancelBtn.focus();
    });
  }

  function openGumroad() {
    var url = typeof getGumroadUrl === 'function' ? getGumroadUrl() : '';
    if (!url) {
      toast('CreatorFlow is coming soon. The store is not open yet. Please check back shortly.', 'info');
      return;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  /* =========================================================
     Navigation
     ========================================================= */
  var VIEW_META = {
    overview: { title: 'Overview' },
    planner: { title: 'Content Planner' },
    vault: { title: 'Idea Vault' },
    scripts: { title: 'Script Workspace' },
    analytics: { title: 'Analytics' },
    settings: { title: 'Settings' }
  };

  function showView(name) {
    if (!VIEW_META[name]) name = 'overview';
    ui.view = name;
    $$('.view').forEach(function (el) {
      el.classList.toggle('is-active', el.getAttribute('data-view') === name);
    });
    $$('.nav-item').forEach(function (btn) {
      var active = btn.getAttribute('data-nav') === name;
      btn.classList.toggle('is-active', active);
      if (active) btn.setAttribute('aria-current', 'page'); else btn.removeAttribute('aria-current');
    });
    var titleEl = $('#viewTitle');
    if (titleEl) titleEl.textContent = VIEW_META[name].title;
    document.title = VIEW_META[name].title + ' · CreatorFlow';
    closeSidebar();
    if (name === 'scripts') {
      if (!scriptEditor.dirty) resetScriptWorkspace();
      else refreshScriptList();
    } else {
      renderCurrentView();
    }
    window.scrollTo(0, 0);
  }

  function navigate(name) {
    if (!VIEW_META[name]) name = 'overview';
    if (location.hash.slice(1) !== name) {
      try { history.pushState(null, '', '#' + name); } catch (e) { location.hash = name; }
    }
    showView(name);
  }

  function openSidebar() {
    $('#sidebar').classList.add('is-open');
    $('#sidebarScrim').hidden = false;
    $('#menuBtn').setAttribute('aria-expanded', 'true');
    document.body.classList.add('sidebar-open');
  }
  function closeSidebar() {
    var sb = $('#sidebar');
    if (!sb || !sb.classList.contains('is-open')) return;
    sb.classList.remove('is-open');
    $('#sidebarScrim').hidden = true;
    $('#menuBtn').setAttribute('aria-expanded', 'false');
    document.body.classList.remove('sidebar-open');
  }

  function renderCurrentView() {
    switch (ui.view) {
      case 'overview': renderOverview(); break;
      case 'planner': renderPlanner(); break;
      case 'vault': renderVault(); break;
      case 'scripts': refreshScriptList(); break;
      case 'analytics': renderAnalytics(); break;
      case 'settings': renderSettings(); break;
    }
    refreshChrome();
  }

  function renderAll() {
    renderCurrentView();
  }

  /* Replaces the whole workspace and resets the editors that depend on it. */
  function replaceWorkspace(next) {
    state = next;
    scriptEditor = { id: null, dirty: false };
    saveState();
    resetScriptWorkspace();
    renderAll();
  }

  function updateNavBadges() {
    var v = $('[data-badge="videos"]');
    var i = $('[data-badge="ideas"]');
    if (v) v.textContent = String(state.videos.length);
    if (i) i.textContent = String(state.ideas.length);
  }

  /* Sidebar workspace name, "Demo Data" labels and counters in one place. */
  function refreshChrome() {
    updateNavBadges();

    var demo = isDemo();
    var name = $('#wsName');
    var sub = $('#wsSub');
    if (name) name.textContent = demo ? 'Demo Workspace' : 'My Workspace';
    if (sub) sub.textContent = demo ? 'Demo Data · saved locally' : 'Saved in this browser';

    $$('[data-demo-badge]').forEach(function (el) {
      el.innerHTML = demo ? '<span class="demo-badge">Demo Data</span>' : '';
    });
  }

  /* =========================================================
     OVERVIEW
     ========================================================= */
  function getUpcomingVideos() {
    var today = todayStr();
    var list = state.videos.filter(function (v) {
      if (v.status === 'Published') return false;
      return !v.publishDate || v.publishDate >= today;
    });
    list.sort(function (a, b) {
      if (!a.publishDate && !b.publishDate) return 0;
      if (!a.publishDate) return 1;
      if (!b.publishDate) return -1;
      return a.publishDate.localeCompare(b.publishDate);
    });
    return list;
  }

  function statCard(o) {
    return '<div class="card stat-card">' +
      '<div class="stat-top">' +
        '<span class="stat-icon ' + o.tint + '">' + icon(o.icon) + '</span>' +
        (o.chip ? '<span class="stat-chip">' + esc(o.chip) + '</span>' : '') +
      '</div>' +
      '<div>' +
        '<div class="stat-value">' + esc(o.value) + '</div>' +
        '<div class="stat-label">' + esc(o.label) + '</div>' +
        '<div class="stat-sub">' + esc(o.sub) + '</div>' +
      '</div>' +
    '</div>';
  }

  function renderOverview() {
    var root = $('#view-overview');
    if (!root) return;

    /* New, empty workspace: offer demo data or a fresh start. */
    if (isEmptyWorkspace() && !state.dismissedWelcome) {
      root.innerHTML = onboardingHtml();
      return;
    }

    var total = state.videos.length;
    var published = state.videos.filter(function (v) { return v.status === 'Published'; }).length;
    var upcoming = getUpcomingVideos();
    var scheduled = state.videos.filter(function (v) { return v.status === 'Scheduled'; }).length;
    var ideasCount = state.ideas.length;
    var hour = new Date().getHours();
    var greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
    var dateLine = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

    var html = '';

    if (isDemo()) {
      html += demoNoticeHtml('<strong>You are viewing the demo workspace.</strong> Every video, idea, script and analytics number here is sample content for the live demo. It is not real data.');
    }

    html += '<div class="ov-hero">' +
      '<div><h1>' + greet + ', Creator</h1><p>' + esc(dateLine) + ' · Here is what is happening with your content pipeline.</p></div>' +
      '<div class="ov-actions">' +
        '<button class="btn btn-ghost" type="button" data-action="new-idea">' + icon('bulb') + 'New idea</button>' +
        '<button class="btn btn-primary" type="button" data-action="new-video">' + icon('plus') + 'New video</button>' +
      '</div>' +
    '</div>';

    html += '<div class="stat-grid">' +
      statCard({ icon: 'layers', tint: 'tint-blue', value: fmtNum(total), label: 'Total Videos', sub: total === 0 ? 'Your planner is empty' : published + ' published · ' + (total - published) + ' in progress', chip: 'Planner' }) +
      statCard({ icon: 'check', tint: 'tint-green', value: fmtNum(published), label: 'Published Videos', sub: total ? Math.round((published / total) * 100) + '% of all planned videos' : 'Mark videos as Published to count them', chip: 'Live' }) +
      statCard({ icon: 'clock', tint: 'tint-amber', value: fmtNum(upcoming.length), label: 'Upcoming Videos', sub: scheduled + ' marked as Scheduled · not published yet', chip: 'Pipeline' }) +
      statCard({ icon: 'bulb', tint: 'tint-violet', value: fmtNum(ideasCount), label: 'Saved Ideas', sub: ideasCount ? 'Waiting in your Idea Vault' : 'Capture your first idea', chip: 'Vault' }) +
    '</div>';

    /* Weekly content overview */
    var counts = WEEKDAYS_SHORT.map(function () { return { published: 0, planned: 0 }; });
    var undated = 0;
    state.videos.forEach(function (v) {
      if (!isDateStr(v.publishDate)) { undated++; return; }
      var dayIdx = (parseDateStr(v.publishDate).getDay() + 6) % 7;
      if (v.status === 'Published') counts[dayIdx].published++;
      else counts[dayIdx].planned++;
    });
    var todayIdx = (new Date().getDay() + 6) % 7;
    var maxDay = 1;
    counts.forEach(function (c) { maxDay = Math.max(maxDay, c.published + c.planned); });
    var plotHeight = 170;
    var hasDated = undated < state.videos.length;

    var weekHtml = '';
    if (!hasDated) {
      weekHtml = '<div class="empty empty-sm">' +
        '<span class="empty-icon">' + icon('calendar') + '</span>' +
        '<h3>No publishing dates yet</h3>' +
        '<p>Add a publishing date to your videos to see your week at a glance.</p>' +
      '</div>';
    } else {
      weekHtml = '<div class="week-chart" role="img" aria-label="Videos per weekday, split by published and planned">';
      WEEKDAYS_SHORT.forEach(function (day, idx) {
        var c = counts[idx];
        var totalDay = c.published + c.planned;
        var pubH = c.published ? Math.max(6, Math.round((c.published / maxDay) * plotHeight) - (c.planned ? 2 : 0)) : 0;
        var planH = c.planned ? Math.max(6, Math.round((c.planned / maxDay) * plotHeight) - (c.published ? 2 : 0)) : 0;
        var tip = day + ': ' + c.published + ' published, ' + c.planned + ' planned';
        weekHtml += '<div class="week-col' + (idx === todayIdx ? ' is-today' : '') + (totalDay === 0 ? ' is-empty' : '') + '" title="' + esc(tip) + '">' +
          '<span class="week-total">' + (totalDay || 0) + '</span>' +
          '<div class="week-plot"><div class="week-stack">' +
            (pubH ? '<span class="seg seg-published" style="height:' + pubH + 'px"></span>' : '') +
            (planH ? '<span class="seg seg-planned" style="height:' + planH + 'px"></span>' : '') +
          '</div></div>' +
          '<span class="week-day">' + day + '</span>' +
        '</div>';
      });
      weekHtml += '</div>';
      weekHtml += '<p class="chart-note">' + (undated ? undated + (undated === 1 ? ' video has' : ' videos have') + ' no publishing date yet and are not shown in this chart.' : 'All ' + total + ' videos are placed on the week above. Highlighted day is today.') + '</p>';
    }

    html += '<div class="dash-grid">' +
      '<div class="card chart-card">' +
        '<div class="card-head">' +
          '<div><h2>Weekly Content Overview</h2><p>Videos by publishing day, Monday to Sunday</p></div>' +
          '<span class="legend"><span><i style="background:#17a56b"></i>Published</span><span><i style="background:#2f6bff"></i>Planned</span></span>' +
        '</div>' +
        weekHtml +
      '</div>' +
      '<div class="card chart-card">' +
        '<div class="card-head"><div><h2>Content Pipeline</h2><p>Where your videos are right now</p></div></div>' +
        renderPipeline() +
      '</div>' +
    '</div>';

    /* Upcoming queue + recent activity */
    var queueHtml = '';
    if (upcoming.length === 0) {
      queueHtml = '<div class="empty empty-sm">' +
        '<span class="empty-icon">' + icon('calendar') + '</span>' +
        '<h3>Nothing upcoming</h3>' +
        '<p>' + (total === 0 ? 'Create your first video to start planning.' : 'Every planned video is published. Time to plan the next one.') + '</p>' +
      '</div>';
    } else {
      queueHtml = '<div class="simple-list">';
      upcoming.slice(0, 4).forEach(function (v) {
        var dateHtml;
        if (isDateStr(v.publishDate)) {
          var pd = parseDateStr(v.publishDate);
          dateHtml = '<span class="queue-date"><strong>' + pd.getDate() + '</strong><span>' + MONTHS_SHORT[pd.getMonth()] + '</span></span>';
        } else {
          dateHtml = '<span class="queue-date is-none"><strong>—</strong><span>No date</span></span>';
        }
        queueHtml += '<button class="queue-row" type="button" data-action="edit-video" data-id="' + esc(v.id) + '">' +
          dateHtml +
          '<span class="queue-body"><strong>' + esc(v.title) + '</strong><span>' + esc(v.platform) + ' · ' + esc(relativeDay(v.publishDate)) + '</span></span>' +
          '<span class="status ' + statusClass(v.status) + '">' + esc(v.status) + '</span>' +
        '</button>';
      });
      queueHtml += '</div>';
    }

    var activityHtml = '';
    if (state.activity.length === 0) {
      activityHtml = '<div class="empty empty-sm">' +
        '<span class="empty-icon">' + icon('clock') + '</span>' +
        '<h3>No activity yet</h3>' +
        '<p>Your recent changes will show up here.</p>' +
      '</div>';
    } else {
      activityHtml = '<div class="simple-list">';
      state.activity.slice(0, 6).forEach(function (a) {
        var meta = activityMeta(a.type);
        activityHtml += '<div class="activity-row">' +
          '<span class="activity-icon ' + meta.tint + '">' + icon(meta.icon) + '</span>' +
          '<div class="activity-body"><p>' + esc(a.text) + '</p><time datetime="' + esc(a.at) + '">' + esc(relativeTime(a.at)) + '</time></div>' +
        '</div>';
      });
      activityHtml += '</div>';
    }

    html += '<div class="dash-grid">' +
      '<div class="card chart-card">' +
        '<div class="card-head"><div><h2>Upcoming Videos</h2><p>Next items in your publishing queue</p></div>' +
          '<button class="link-btn" type="button" data-action="go-planner">Open planner</button></div>' +
        queueHtml +
      '</div>' +
      '<div class="card chart-card">' +
        '<div class="card-head"><div><h2>Recent Activity</h2><p>Your latest changes in this workspace</p></div></div>' +
        activityHtml +
      '</div>' +
    '</div>';

    root.innerHTML = html;
  }

  /* Amber "Demo Data" banner with a Reset Demo Data button. */
  function demoNoticeHtml(message) {
    return '<div class="notice demo">' +
      '<span class="demo-badge">Demo Data</span>' +
      '<p>' + message + '</p>' +
      '<div class="notice-actions"><button class="btn btn-ghost btn-sm" type="button" data-action="reset-demo">Reset Demo Data</button></div>' +
    '</div>';
  }

  function onboardingHtml() {
    return '<div class="card onboarding">' +
      '<span class="eyebrow">Get started</span>' +
      '<h1>Set up your creator workspace</h1>' +
      '<p>Your workspace is empty. Explore CreatorFlow with realistic demo data, or start fresh and add your own content. Everything stays in this browser.</p>' +
      '<div class="onboarding-options">' +
        '<button class="welcome-option" type="button" data-action="load-demo">' +
          '<span class="welcome-icon tint-blue" aria-hidden="true">' + icon('layers') + '</span>' +
          '<strong>Load Demo Data</strong>' +
          '<span>Fills the workspace with sample videos, ideas, scripts and analytics. Every sample number is labeled <em>Demo Data</em> and can be reset later.</span>' +
        '</button>' +
        '<button class="welcome-option" type="button" data-action="start-fresh">' +
          '<span class="welcome-icon tint-green" aria-hidden="true">' + icon('plus') + '</span>' +
          '<strong>Start fresh</strong>' +
          '<span>Keep the workspace empty and add your own videos, ideas, scripts and manual analytics.</span>' +
        '</button>' +
      '</div>' +
    '</div>';
  }

  function activityMeta(type) {
    switch (type) {
      case 'video': return { icon: 'calendar', tint: 'tint-blue' };
      case 'idea': return { icon: 'bulb', tint: 'tint-violet' };
      case 'script': return { icon: 'pen', tint: 'tint-cyan' };
      case 'analytics': return { icon: 'chart', tint: 'tint-green' };
      default: return { icon: 'refresh', tint: 'tint-amber' };
    }
  }

  function renderPipeline() {
    var total = state.videos.length;
    if (total === 0) {
      return '<div class="empty empty-sm">' +
        '<span class="empty-icon">' + icon('layers') + '</span>' +
        '<h3>No videos yet</h3>' +
        '<p>Add a video and move it through Idea, Scripting, Recording, Editing, Scheduled and Published.</p>' +
      '</div>';
    }
    var rows = '';
    STATUSES.forEach(function (st) {
      var count = state.videos.filter(function (v) { return v.status === st; }).length;
      var pct = Math.round((count / total) * 100);
      rows += '<div class="pipe-row">' +
        '<div class="pipe-head"><span class="status-dot ' + statusClass(st) + '"></span><span>' + esc(st) + '</span><strong>' + count + '</strong></div>' +
        '<div class="pipe-track"><span class="pipe-fill" style="width:' + (count ? Math.max(pct, 4) : 0) + '%;background:' + STATUS_COLORS[st] + '"></span></div>' +
      '</div>';
    });
    var published = state.videos.filter(function (v) { return v.status === 'Published'; }).length;
    rows += '<div class="pipe-foot"><span><strong>' + published + '</strong> of <strong>' + total + '</strong> videos published</span><span>' + Math.round((published / total) * 100) + '% complete</span></div>';
    return '<div class="pipe-list">' + rows + '</div>';
  }

  /* =========================================================
     CONTENT PLANNER
     ========================================================= */
  function getFilteredVideos() {
    var f = ui.planner;
    var q = f.q.trim().toLowerCase();
    var list = state.videos.filter(function (v) {
      if (f.platform !== 'all' && v.platform !== f.platform) return false;
      if (f.status !== 'all' && v.status !== f.status) return false;
      if (q) {
        var hay = [v.title, v.hook, v.description, v.script, v.cta, v.hashtags, v.notes].join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    if (f.sort === 'title') {
      list.sort(function (a, b) { return a.title.localeCompare(b.title); });
    } else if (f.sort === 'updated') {
      list.sort(function (a, b) { return String(b.updatedAt).localeCompare(String(a.updatedAt)); });
    } else {
      list.sort(function (a, b) {
        if (!a.publishDate && !b.publishDate) return String(b.updatedAt).localeCompare(String(a.updatedAt));
        if (!a.publishDate) return 1;
        if (!b.publishDate) return -1;
        return a.publishDate.localeCompare(b.publishDate);
      });
    }
    return list;
  }

  function hasPlannerFilters() {
    var f = ui.planner;
    return !!(f.q.trim() || f.platform !== 'all' || f.status !== 'all');
  }

  function renderPlanner() {
    var f = ui.planner;
    var searchEl = $('#plannerSearch');
    if (searchEl && searchEl.value !== f.q) searchEl.value = f.q;
    var platEl = $('#plannerPlatform');
    if (platEl) platEl.value = f.platform;
    var statEl = $('#plannerStatus');
    if (statEl) statEl.value = f.status;
    var sortEl = $('#plannerSort');
    if (sortEl) sortEl.value = f.sort;

    var grid = $('#videoGrid');
    var countEl = $('#plannerCount');
    var clearBtn = $('#plannerClear');
    if (!grid) return;

    var list = getFilteredVideos();
    var total = state.videos.length;
    if (countEl) {
      countEl.textContent = total === 0 ? 'No videos yet' : 'Showing ' + list.length + ' of ' + total + (total === 1 ? ' video' : ' videos');
    }
    if (clearBtn) clearBtn.hidden = !hasPlannerFilters();

    if (total === 0) {
      grid.innerHTML = '<div class="empty" style="grid-column:1/-1">' +
        '<span class="empty-icon">' + icon('calendar') + '</span>' +
        '<h3>Your planner is empty</h3>' +
        '<p>Create your first video to start planning. Pick a platform, set a status and add a publishing date.</p>' +
        '<div class="empty-actions">' +
          '<button class="btn btn-primary" type="button" data-action="new-video">' + icon('plus') + 'New video</button>' +
          '<button class="btn btn-ghost" type="button" data-action="go-vault">Open Idea Vault</button>' +
        '</div>' +
      '</div>';
      return;
    }

    if (list.length === 0) {
      grid.innerHTML = '<div class="empty" style="grid-column:1/-1">' +
        '<span class="empty-icon">' + icon('eye') + '</span>' +
        '<h3>No videos match your filters</h3>' +
        '<p>Try a different search, platform or status.</p>' +
        '<div class="empty-actions"><button class="btn btn-ghost" type="button" data-action="clear-planner">Clear filters</button></div>' +
      '</div>';
      return;
    }

    var today = todayStr();
    var html = '';
    list.forEach(function (v) {
      var hashtagCount = v.hashtags.split(/\s+/).filter(function (t) { return t.replace('#', '').length > 0; }).length;
      var dateHtml = isDateStr(v.publishDate)
        ? '<span' + (v.publishDate < today && v.status !== 'Published' ? ' class="is-late"' : '') + '>' + icon('calendar') + esc(formatDate(v.publishDate)) + (v.publishDate < today && v.status !== 'Published' ? ' · past due' : '') + '</span>'
        : '<span>' + icon('calendar') + 'No publishing date</span>';
      var options = STATUSES.map(function (st) {
        return '<option value="' + esc(st) + '"' + (st === v.status ? ' selected' : '') + '>' + esc(st) + '</option>';
      }).join('');

      html += '<article class="video-card" data-id="' + esc(v.id) + '">' +
        '<div class="vc-top">' +
          platformPill(v.platform) +
          '<span class="status status-select ' + statusClass(v.status) + '">' +
            '<select data-action="video-status" data-id="' + esc(v.id) + '" aria-label="Change status for ' + esc(v.title) + '">' + options + '</select>' +
            '<svg class="sel-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>' +
          '</span>' +
        '</div>' +
        '<h3 class="vc-title">' + esc(v.title) + '</h3>' +
        (v.hook ? '<p class="vc-hook">“' + esc(v.hook) + '”</p>' : '<p class="vc-hook is-empty">No hook added yet</p>') +
        (v.description ? '<p class="vc-desc">' + esc(v.description) + '</p>' : '') +
        '<div class="vc-meta">' +
          dateHtml +
          (hashtagCount ? '<span>' + icon('tag') + hashtagCount + (hashtagCount === 1 ? ' hashtag' : ' hashtags') + '</span>' : '') +
        '</div>' +
        '<div class="vc-actions">' +
          '<button class="btn btn-soft btn-sm" type="button" data-action="edit-video" data-id="' + esc(v.id) + '">' + icon('edit') + 'Edit</button>' +
          '<button class="btn btn-ghost btn-sm" type="button" data-action="script-video" data-id="' + esc(v.id) + '">' + icon('pen') + 'Script</button>' +
          '<span class="spacer"></span>' +
          '<button class="icon-btn danger" type="button" data-action="delete-video" data-id="' + esc(v.id) + '" aria-label="Delete ' + esc(v.title) + '">' + icon('trash') + '</button>' +
        '</div>' +
      '</article>';
    });
    grid.innerHTML = html;
  }

  function clearPlannerFilters() {
    ui.planner.q = '';
    ui.planner.platform = 'all';
    ui.planner.status = 'all';
    ui.planner.sort = 'publish-asc';
    renderPlanner();
  }

  function openVideoModal(id) {
    var dlg = $('#videoModal');
    var form = $('#videoForm');
    var v = id ? state.videos.find(function (x) { return x.id === id; }) : null;
    editingVideoId = v ? v.id : null;
    form.reset();
    $('#videoFormError').hidden = true;

    $('#videoModalTitle').textContent = v ? 'Edit video' : 'New video';
    $('#videoModalSub').textContent = v ? 'Update the details for this video.' : 'Add the details for your next piece of content.';
    $('#videoSaveBtn').textContent = v ? 'Save changes' : 'Create video';

    $('#vTitle').value = v ? v.title : '';
    $('#vPlatform').value = v ? v.platform : PLATFORMS[0];
    $('#vStatus').value = v ? v.status : 'Idea';
    $('#vHook').value = v ? v.hook : '';
    $('#vDescription').value = v ? v.description : '';
    $('#vScript').value = v ? v.script : '';
    $('#vCta').value = v ? v.cta : '';
    $('#vHashtags').value = v ? v.hashtags : '';
    $('#vDate').value = v ? v.publishDate : '';
    $('#vNotes').value = v ? v.notes : '';

    openModal(dlg);
    setTimeout(function () { $('#vTitle').focus(); }, 30);
  }

  function submitVideoForm(e) {
    e.preventDefault();
    var errEl = $('#videoFormError');
    var title = $('#vTitle').value.trim();
    if (!title) {
      errEl.textContent = 'Please add a video title.';
      errEl.hidden = false;
      $('#vTitle').focus();
      return;
    }
    errEl.hidden = true;

    var data = {
      title: title,
      platform: $('#vPlatform').value,
      status: $('#vStatus').value,
      hook: $('#vHook').value.trim(),
      description: $('#vDescription').value.trim(),
      script: $('#vScript').value,
      cta: $('#vCta').value.trim(),
      hashtags: $('#vHashtags').value.trim(),
      publishDate: $('#vDate').value,
      notes: $('#vNotes').value.trim()
    };
    var now = new Date().toISOString();

    if (editingVideoId) {
      var existing = state.videos.find(function (x) { return x.id === editingVideoId; });
      if (existing) {
        var oldStatus = existing.status;
        Object.assign(existing, normalizeVideo(Object.assign({}, existing, data)), { updatedAt: now });
        if (oldStatus !== existing.status) {
          logActivity('Video moved to ' + existing.status + ': “' + existing.title + '”', 'video');
        } else {
          logActivity('Video updated: “' + existing.title + '”', 'video');
        }
        saveState();
        $('#videoModal').close();
        renderAll();
        toast('Changes saved', 'success');
      }
    } else {
      var video = normalizeVideo(Object.assign({ id: uid('vid'), createdAt: now, updatedAt: now }, data));
      state.videos.unshift(video);
      logActivity('New video added: “' + video.title + '”', 'video');
      saveState();
      $('#videoModal').close();
      renderAll();
      toast('Video created', 'success');
    }
  }

  async function deleteVideo(id) {
    var v = state.videos.find(function (x) { return x.id === id; });
    if (!v) return;
    var ok = await confirmDialog({
      title: 'Delete video?',
      message: '“' + v.title + '” will be removed from your Content Planner. Linked scripts stay in the Script Workspace. This cannot be undone.',
      confirmText: 'Delete video',
      danger: true
    });
    if (!ok) return;
    state.videos = state.videos.filter(function (x) { return x.id !== id; });
    state.ideas.forEach(function (idea) { if (idea.videoId === id) idea.videoId = ''; });
    state.scripts.forEach(function (s) { if (s.videoId === id) s.videoId = ''; });
    logActivity('Video deleted: “' + v.title + '”', 'video');
    saveState();
    renderAll();
    if (ui.view === 'scripts') { refreshScriptList(); }
    toast('Video deleted', 'success');
  }

  function changeVideoStatus(id, status) {
    var v = state.videos.find(function (x) { return x.id === id; });
    if (!v || STATUSES.indexOf(status) === -1 || v.status === status) return;
    v.status = status;
    v.updatedAt = new Date().toISOString();
    logActivity('Video moved to ' + status + ': “' + v.title + '”', 'video');
    saveState();
    renderCurrentView();
    toast('Status changed to ' + status, 'success');
  }

  /* =========================================================
     IDEA VAULT
     ========================================================= */
  function getFilteredIdeas() {
    var f = ui.vault;
    var q = f.q.trim().toLowerCase();
    var list = state.ideas.filter(function (i) {
      if (f.category !== 'all' && i.category !== f.category) return false;
      if (q) {
        var hay = [i.title, i.notes, i.category].join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    if (f.sort === 'oldest') {
      list.sort(function (a, b) { return String(a.createdAt).localeCompare(String(b.createdAt)); });
    } else if (f.sort === 'title') {
      list.sort(function (a, b) { return a.title.localeCompare(b.title); });
    } else {
      list.sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
    }
    return list;
  }

  function hasVaultFilters() {
    return !!(ui.vault.q.trim() || ui.vault.category !== 'all');
  }

  function renderVault() {
    var f = ui.vault;
    var searchEl = $('#vaultSearch');
    if (searchEl && searchEl.value !== f.q) searchEl.value = f.q;
    var sortEl = $('#vaultSort');
    if (sortEl) sortEl.value = f.sort;

    var chipsEl = $('#vaultChips');
    var grid = $('#ideaGrid');
    var countEl = $('#vaultCount');
    var clearBtn = $('#vaultClear');
    if (!grid) return;

    /* Category chips */
    var chipHtml = '<button class="chip' + (f.category === 'all' ? ' is-active' : '') + '" type="button" data-action="vault-category" data-category="all">All ideas <span>' + state.ideas.length + '</span></button>';
    IDEA_CATEGORIES.forEach(function (cat) {
      var c = state.ideas.filter(function (i) { return i.category === cat; }).length;
      chipHtml += '<button class="chip' + (f.category === cat ? ' is-active' : '') + '" type="button" data-action="vault-category" data-category="' + esc(cat) + '">' + esc(cat) + ' <span>' + c + '</span></button>';
    });
    if (chipsEl) chipsEl.innerHTML = chipHtml;

    var list = getFilteredIdeas();
    var total = state.ideas.length;
    if (countEl) {
      countEl.textContent = total === 0 ? 'No ideas yet' : 'Showing ' + list.length + ' of ' + total + (total === 1 ? ' idea' : ' ideas');
    }
    if (clearBtn) clearBtn.hidden = !hasVaultFilters();

    if (total === 0) {
      grid.innerHTML = '<div class="empty" style="grid-column:1/-1">' +
        '<span class="empty-icon">' + icon('bulb') + '</span>' +
        '<h3>Your Idea Vault is empty</h3>' +
        '<p>Save raw ideas here before they disappear. Add a category, then convert the best ones into planned videos.</p>' +
        '<div class="empty-actions"><button class="btn btn-primary" type="button" data-action="new-idea">' + icon('plus') + 'New idea</button></div>' +
      '</div>';
      return;
    }

    if (list.length === 0) {
      grid.innerHTML = '<div class="empty" style="grid-column:1/-1">' +
        '<span class="empty-icon">' + icon('eye') + '</span>' +
        '<h3>No ideas match your filters</h3>' +
        '<p>Try another search or choose a different category.</p>' +
        '<div class="empty-actions"><button class="btn btn-ghost" type="button" data-action="clear-vault">Clear filters</button></div>' +
      '</div>';
      return;
    }

    var html = '';
    list.forEach(function (idea) {
      var planned = idea.videoId && state.videos.some(function (v) { return v.id === idea.videoId; });
      html += '<article class="idea-card" data-id="' + esc(idea.id) + '">' +
        '<div class="ic-top">' +
          '<span class="category-pill">' + icon('tag') + esc(idea.category) + '</span>' +
          '<span class="ic-date">' + esc(formatDate(toDateStr(new Date(new Date(idea.createdAt).getTime() || Date.now())))) + '</span>' +
        '</div>' +
        '<h3>' + esc(idea.title) + '</h3>' +
        (idea.notes ? '<p class="ic-notes">' + esc(idea.notes) + '</p>' : '<p class="ic-notes is-empty">No notes yet.</p>') +
        '<div class="ic-foot">' +
          (planned
            ? '<span class="planned-pill">' + icon('check') + 'Planned</span><button class="btn btn-ghost btn-sm" type="button" data-action="open-video" data-id="' + esc(idea.videoId) + '">Open video</button>'
            : '<button class="btn btn-soft btn-sm" type="button" data-action="convert-idea" data-id="' + esc(idea.id) + '">' + icon('arrowRight') + 'Convert to video</button>') +
          '<span class="spacer"></span>' +
          '<button class="icon-btn" type="button" data-action="edit-idea" data-id="' + esc(idea.id) + '" aria-label="Edit ' + esc(idea.title) + '">' + icon('edit') + '</button>' +
          '<button class="icon-btn danger" type="button" data-action="delete-idea" data-id="' + esc(idea.id) + '" aria-label="Delete ' + esc(idea.title) + '">' + icon('trash') + '</button>' +
        '</div>' +
      '</article>';
    });
    grid.innerHTML = html;
  }

  function clearVaultFilters() {
    ui.vault.q = '';
    ui.vault.category = 'all';
    ui.vault.sort = 'newest';
    renderVault();
  }

  function openIdeaModal(id) {
    var dlg = $('#ideaModal');
    var form = $('#ideaForm');
    var idea = id ? state.ideas.find(function (x) { return x.id === id; }) : null;
    editingIdeaId = idea ? idea.id : null;
    form.reset();
    $('#ideaFormError').hidden = true;
    $('#ideaModalTitle').textContent = idea ? 'Edit idea' : 'New idea';
    $('#iTitle').value = idea ? idea.title : '';
    $('#iCategory').value = idea ? idea.category : 'Hooks';
    $('#iNotes').value = idea ? idea.notes : '';
    openModal(dlg);
    setTimeout(function () { $('#iTitle').focus(); }, 30);
  }

  function submitIdeaForm(e) {
    e.preventDefault();
    var errEl = $('#ideaFormError');
    var title = $('#iTitle').value.trim();
    if (!title) {
      errEl.textContent = 'Please add an idea title.';
      errEl.hidden = false;
      $('#iTitle').focus();
      return;
    }
    errEl.hidden = true;
    var data = {
      title: title,
      category: $('#iCategory').value,
      notes: $('#iNotes').value.trim()
    };
    var now = new Date().toISOString();
    if (editingIdeaId) {
      var existing = state.ideas.find(function (x) { return x.id === editingIdeaId; });
      if (existing) {
        Object.assign(existing, normalizeIdea(Object.assign({}, existing, data)), { updatedAt: now });
        logActivity('Idea updated: “' + existing.title + '”', 'idea');
        saveState();
        $('#ideaModal').close();
        renderAll();
        toast('Idea updated', 'success');
      }
    } else {
      var idea = normalizeIdea(Object.assign({ id: uid('idea'), createdAt: now, updatedAt: now }, data));
      state.ideas.unshift(idea);
      logActivity('Idea added: “' + idea.title + '”', 'idea');
      saveState();
      $('#ideaModal').close();
      renderAll();
      toast('Idea saved to your vault', 'success');
    }
  }

  async function deleteIdea(id) {
    var idea = state.ideas.find(function (x) { return x.id === id; });
    if (!idea) return;
    var ok = await confirmDialog({
      title: 'Delete idea?',
      message: '“' + idea.title + '” will be removed from your Idea Vault. This cannot be undone.',
      confirmText: 'Delete idea',
      danger: true
    });
    if (!ok) return;
    state.ideas = state.ideas.filter(function (x) { return x.id !== id; });
    logActivity('Idea deleted: “' + idea.title + '”', 'idea');
    saveState();
    renderAll();
    toast('Idea deleted', 'success');
  }

  function convertIdea(id) {
    var idea = state.ideas.find(function (x) { return x.id === id; });
    if (!idea) return;
    if (idea.videoId && state.videos.some(function (v) { return v.id === idea.videoId; })) {
      navigate('planner');
      openVideoModal(idea.videoId);
      return;
    }
    var now = new Date().toISOString();
    var video = normalizeVideo({
      id: uid('vid'),
      title: idea.title,
      description: idea.notes,
      platform: PLATFORMS[0],
      status: 'Idea',
      publishDate: '',
      createdAt: now,
      updatedAt: now
    });
    state.videos.unshift(video);
    idea.videoId = video.id;
    idea.updatedAt = now;
    logActivity('Idea converted to video: “' + idea.title + '”', 'idea');
    saveState();
    renderAll();
    toast('Added to Content Planner as a planned video', 'success');
  }

  /* =========================================================
     SCRIPT WORKSPACE
     ========================================================= */
  var scriptEls = {};

  function cacheScriptEls() {
    scriptEls = {
      title: $('#scriptTitle'),
      video: $('#scriptVideo'),
      hook: $('#scriptHook'),
      body: $('#scriptBody'),
      cta: $('#scriptCta'),
      hashtags: $('#scriptHashtags'),
      hookCounter: $('#hookCounter'),
      bodyCounter: $('#bodyCounter'),
      ctaCounter: $('#ctaCounter'),
      stats: $('#editorStats'),
      heading: $('#editorHeading'),
      meta: $('#editorMeta'),
      dirty: $('#dirtyBadge'),
      deleteBtn: $('#deleteScriptBtn'),
      saveBtn: $('#saveScriptBtn'),
      copyBtn: $('#copyScriptBtn'),
      newBtn: $('#newScriptBtn'),
      list: $('#scriptList'),
      count: $('#scriptCount')
    };
  }

  function renderScriptVideoOptions(selectedId) {
    if (!scriptEls.video) return;
    var html = '<option value="">No video — standalone draft</option>';
    state.videos.forEach(function (v) {
      html += '<option value="' + esc(v.id) + '">' + esc(v.title) + '</option>';
    });
    scriptEls.video.innerHTML = html;
    scriptEls.video.value = selectedId || '';
    if (scriptEls.video.value !== (selectedId || '')) scriptEls.video.value = '';
  }

  function scriptCharCount(s) { return s.length ? s.length : 0; }

  function updateScriptCounters() {
    if (!scriptEls.body) return;
    var hook = scriptEls.hook.value;
    var body = scriptEls.body.value;
    var cta = scriptEls.cta.value;
    scriptEls.hookCounter.textContent = fmtNum(scriptCharCount(hook)) + (hook.length === 1 ? ' character' : ' characters');
    scriptEls.bodyCounter.textContent = fmtNum(scriptCharCount(body)) + (body.length === 1 ? ' character' : ' characters');
    scriptEls.ctaCounter.textContent = fmtNum(scriptCharCount(cta)) + (cta.length === 1 ? ' character' : ' characters');
    var words = body.trim() ? body.trim().split(/\s+/).length : 0;
    var seconds = Math.round(words / 2.5);
    scriptEls.stats.textContent = fmtNum(body.length) + (body.length === 1 ? ' character' : ' characters') + ' · ' + fmtNum(words) + (words === 1 ? ' word' : ' words') + ' · ~' + seconds + 's spoken';
  }

  function updateScriptMeta() {
    if (!scriptEls.heading) return;
    var title = scriptEls.title.value.trim();
    var existing = scriptEditor.id ? state.scripts.find(function (s) { return s.id === scriptEditor.id; }) : null;

    scriptEls.heading.textContent = title || (existing ? existing.title : 'New script');
    if (existing) {
      scriptEls.meta.textContent = scriptEditor.dirty
        ? 'Editing a saved script · changes not saved yet'
        : 'Saved ' + relativeTime(existing.updatedAt) + ' · attached to ' + (existing.videoId && state.videos.some(function (v) { return v.id === existing.videoId; }) ? 'a planned video' : 'no video');
    } else {
      scriptEls.meta.textContent = scriptEditor.dirty ? 'New script · not saved yet' : 'New script · choose a title and start writing';
    }
    scriptEls.dirty.hidden = !scriptEditor.dirty;
    scriptEls.deleteBtn.hidden = !scriptEditor.id;
    if (scriptEls.count) scriptEls.count.textContent = String(state.scripts.length);
  }

  function refreshScriptList() {
    if (!scriptEls.list) return;
    var currentVideo = scriptEls.video ? scriptEls.video.value : '';
    renderScriptVideoOptions(currentVideo);
    if (scriptEls.count) scriptEls.count.textContent = String(state.scripts.length);

    if (state.scripts.length === 0) {
      scriptEls.list.innerHTML = '<div class="empty"><p>No saved scripts yet. Write one on the right and press <strong>Save script</strong>.</p></div>';
      updateScriptMeta();
      return;
    }

    var html = '';
    state.scripts.forEach(function (s) {
      var linked = s.videoId ? state.videos.find(function (v) { return v.id === s.videoId; }) : null;
      var chars = s.body ? s.body.length : 0;
      html += '<button class="script-item' + (s.id === scriptEditor.id ? ' is-active' : '') + '" type="button" data-script-id="' + esc(s.id) + '">' +
        '<strong>' + esc(s.title) + '</strong>' +
        '<small>' + fmtNum(chars) + (chars === 1 ? ' character' : ' characters') + ' · ' + esc(relativeTime(s.updatedAt)) + '</small>' +
        (linked ? '<span class="linked-tag">' + icon('link') + esc(linked.title) + '</span>' : '') +
      '</button>';
    });
    scriptEls.list.innerHTML = html;
    updateScriptMeta();
  }

  function fillScriptEditor(s, isDraft) {
    renderScriptVideoOptions(s && s.videoId ? s.videoId : '');
    scriptEls.title.value = s ? s.title || '' : '';
    scriptEls.hook.value = s ? s.hook || '' : '';
    scriptEls.body.value = s ? s.body || '' : '';
    scriptEls.cta.value = s ? s.cta || '' : '';
    scriptEls.hashtags.value = s ? s.hashtags || '' : '';
    scriptEditor.id = s && s.id ? s.id : null;
    scriptEditor.dirty = !!isDraft;
    refreshScriptList();
    updateScriptCounters();
  }

  function resetScriptWorkspace() {
    if (!scriptEls.list) return;
    scriptEditor.dirty = false;
    if (state.scripts.length > 0) fillScriptEditor(state.scripts[0], false);
    else fillScriptEditor(null, false);
  }

  function readScriptFields() {
    return {
      title: scriptEls.title.value.trim(),
      videoId: scriptEls.video.value || '',
      hook: scriptEls.hook.value.trim(),
      body: scriptEls.body.value,
      cta: scriptEls.cta.value.trim(),
      hashtags: scriptEls.hashtags.value.trim()
    };
  }

  function markScriptDirty() {
    if (!scriptEditor.dirty) {
      scriptEditor.dirty = true;
      updateScriptMeta();
    }
    updateScriptCounters();
  }

  function maybeDiscardScript() {
    if (!scriptEditor.dirty) return Promise.resolve(true);
    return confirmDialog({
      title: 'Discard unsaved changes?',
      message: 'Your current script has changes that are not saved yet. They will be lost if you continue.',
      confirmText: 'Discard changes',
      cancelText: 'Keep editing',
      danger: true
    });
  }

  function newScript() {
    return maybeDiscardScript().then(function (ok) {
      if (!ok) return;
      fillScriptEditor(null, false);
      scriptEls.title.focus();
    });
  }

  function selectScript(id) {
    if (id === scriptEditor.id) return Promise.resolve();
    return maybeDiscardScript().then(function (ok) {
      if (!ok) return;
      var s = state.scripts.find(function (x) { return x.id === id; });
      if (s) fillScriptEditor(s, false);
    });
  }

  function saveScript() {
    var f = readScriptFields();
    if (!f.title) {
      toast('Add a script title before saving.', 'error');
      scriptEls.title.focus();
      return;
    }
    var now = new Date().toISOString();
    var script = scriptEditor.id ? state.scripts.find(function (s) { return s.id === scriptEditor.id; }) : null;
    var isNew = false;

    if (script) {
      Object.assign(script, normalizeScript(Object.assign({}, script, {
        title: f.title,
        videoId: f.videoId,
        hook: f.hook,
        body: f.body,
        cta: f.cta,
        hashtags: f.hashtags,
        updatedAt: now
      })));
    } else {
      isNew = true;
      script = normalizeScript({
        id: uid('scr'),
        title: f.title,
        videoId: f.videoId,
        hook: f.hook,
        body: f.body,
        cta: f.cta,
        hashtags: f.hashtags,
        createdAt: now,
        updatedAt: now
      });
      state.scripts.unshift(script);
      scriptEditor.id = script.id;
    }

    var linkedVideo = f.videoId ? state.videos.find(function (v) { return v.id === f.videoId; }) : null;
    if (linkedVideo) {
      linkedVideo.hook = clip(f.hook, FIELD_LIMITS.hook);
      linkedVideo.script = clip(f.body, FIELD_LIMITS.script);
      linkedVideo.cta = clip(f.cta, FIELD_LIMITS.cta);
      linkedVideo.hashtags = clip(f.hashtags, FIELD_LIMITS.hashtags);
      linkedVideo.updatedAt = now;
    }

    scriptEditor.dirty = false;
    logActivity((isNew ? 'Script created: “' : 'Script saved: “') + script.title + '”', 'script');
    if (linkedVideo) logActivity('Video updated from script: “' + linkedVideo.title + '”', 'video');
    saveState();
    refreshScriptList();
    updateScriptCounters();
    updateNavBadges();
    toast(linkedVideo ? 'Script saved and synced to “' + linkedVideo.title + '”' : 'Script saved', 'success');
  }

  async function deleteScript() {
    var script = scriptEditor.id ? state.scripts.find(function (s) { return s.id === scriptEditor.id; }) : null;
    if (!script) return;
    var ok = await confirmDialog({
      title: 'Delete script?',
      message: '“' + script.title + '” will be removed from your Script Workspace. The attached video stays in the planner.',
      confirmText: 'Delete script',
      danger: true
    });
    if (!ok) return;
    state.scripts = state.scripts.filter(function (x) { return x.id !== script.id; });
    logActivity('Script deleted: “' + script.title + '”', 'script');
    scriptEditor.dirty = false;
    saveState();
    resetScriptWorkspace();
    updateScriptCounters();
    updateNavBadges();
    toast('Script deleted', 'success');
  }

  function buildScriptText(f) {
    var parts = [];
    if (f.title) parts.push(f.title);
    if (f.hook) parts.push('HOOK\n' + f.hook);
    if (f.body) parts.push('MAIN SCRIPT\n' + f.body);
    if (f.cta) parts.push('ENDING / CTA\n' + f.cta);
    if (f.hashtags) parts.push('HASHTAGS\n' + f.hashtags);
    return parts.join('\n\n');
  }

  function copyScript() {
    var f = readScriptFields();
    var text = buildScriptText(f);
    if (!text) {
      toast('Nothing to copy yet. Write your script first.', 'info');
      return;
    }
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-1000px';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand('copy');
        ta.remove();
        if (ok) toast('Script copied to clipboard', 'success');
        else toast('Could not copy automatically. Select the text and copy it manually.', 'error');
      } catch (err) {
        toast('Could not copy automatically. Select the text and copy it manually.', 'error');
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        toast('Script copied to clipboard', 'success');
      }, fallback);
    } else {
      fallback();
    }
  }

  async function openScriptForVideo(videoId) {
    var video = state.videos.find(function (v) { return v.id === videoId; });
    if (!video) return;
    var ok = await maybeDiscardScript();
    if (!ok) return;
    scriptEditor.dirty = false;
    navigate('scripts');
    var existing = state.scripts.find(function (s) { return s.videoId === videoId; });
    if (existing) {
      fillScriptEditor(existing, false);
    } else {
      fillScriptEditor({ title: video.title, videoId: video.id, hook: video.hook, body: video.script, cta: video.cta, hashtags: video.hashtags }, true);
    }
    refreshScriptList();
    updateScriptCounters();
    scriptEls.body.focus();
  }

  /* =========================================================
     ANALYTICS (manual data only)
     ========================================================= */
  function analyticsTotals() {
    var entries = state.analytics;
    var totalViews = 0, totalLikes = 0, totalComments = 0, totalShares = 0;
    var best = null;
    entries.forEach(function (e) {
      totalViews += e.views;
      totalLikes += e.likes;
      totalComments += e.comments;
      totalShares += e.shares;
      if (!best || e.views > best.views) best = e;
    });
    var publishedVideos = state.videos.filter(function (v) { return v.status === 'Published'; }).length;
    return {
      entries: entries,
      count: entries.length,
      totalViews: totalViews,
      totalLikes: totalLikes,
      totalComments: totalComments,
      totalShares: totalShares,
      avgViews: entries.length ? Math.round(totalViews / entries.length) : 0,
      publishedVideos: publishedVideos,
      best: best
    };
  }

  function renderAnalytics() {
    var t = analyticsTotals();
    var demo = isDemo();

    /* Notice: Demo Data workspaces are labeled clearly. User workspaces show the manual-data note. */
    var noticeEl = $('#analyticsNotice');
    if (noticeEl) {
      noticeEl.innerHTML = demo
        ? demoNoticeHtml('<strong>These numbers are Demo Data.</strong> Every view, like, comment and share on this page is a sample value for the live demo. It is not real analytics. Add your own entry to start tracking your own numbers, or reset the demo.')
        : '<div class="notice info">' + icon('info') +
            '<p><strong>Manual analytics only.</strong> CreatorFlow does not connect to YouTube, Instagram or TikTok. Every metric on this page is typed in by you and saved in this browser.</p>' +
          '</div>';
    }

    /* Stat cards: always calculated from the entries saved in this workspace. */
    var statsEl = $('#analyticsStats');
    if (statsEl) {
      statsEl.innerHTML =
        statCard({ icon: 'eye', tint: 'tint-blue', value: fmtNum(t.totalViews), label: 'Total Views', sub: demo ? 'Sum of the 6 sample entries (Demo Data)' : 'Sum of your saved entries', chip: demo ? 'Demo Data' : 'Manual' }) +
        statCard({ icon: 'heart', tint: 'tint-violet', value: fmtNum(t.totalLikes), label: 'Total Likes', sub: demo ? 'Sample likes from Demo Data' : (t.totalViews ? ((t.totalLikes / t.totalViews) * 100).toFixed(1) + '% like rate across entries' : 'No entries yet'), chip: demo ? 'Demo Data' : 'Manual' }) +
        statCard({ icon: 'chart', tint: 'tint-amber', value: fmtNum(t.avgViews), label: 'Average Views', sub: t.count ? 'Total views ÷ ' + t.count + (t.count === 1 ? ' entry' : ' entries') : 'Add an entry to calculate', chip: demo ? 'Demo Data' : 'Calculated' }) +
        statCard({ icon: 'check', tint: 'tint-green', value: fmtNum(t.publishedVideos), label: 'Published Videos', sub: demo ? 'Demo videos marked Published in the planner' : 'Marked Published in the Content Planner', chip: demo ? 'Demo Data' : 'Planner' });
    }

    /* Views by video (top 6 bars) */
    var barsEl = $('#analyticsBars');
    if (barsEl) {
      if (t.count === 0) {
        barsEl.innerHTML = emptyBlock('chart', 'No analytics yet', 'Add your first entry to see which videos get the most views.');
      } else {
        var sorted = t.entries.slice().sort(function (a, b) { return b.views - a.views; }).slice(0, 6);
        var maxViews = Math.max(1, sorted[0].views);
        var barsHtml = '';
        sorted.forEach(function (e) {
          var pct = Math.max(2, Math.round((e.views / maxViews) * 100));
          var color = PLATFORM_META[e.platform] ? PLATFORM_META[e.platform].color : '#2f6bff';
          barsHtml += '<div class="hbar-row">' +
            '<div class="hbar-head"><span class="hbar-label" title="' + esc(e.videoTitle) + '">' + esc(e.videoTitle) + '</span><span class="hbar-val">' + fmtNum(e.views) + '</span></div>' +
            '<div class="hbar-track"><span class="hbar-fill" style="--w:' + pct + '%;background:' + color + '"></span></div>' +
          '</div>';
        });
        barsEl.innerHTML = barsHtml;
      }
    }

    /* Platform donut */
    var donutEl = $('#analyticsDonut');
    if (donutEl) {
      donutEl.innerHTML = renderDonut(t);
    }

    /* Trend chart */
    var trendEl = $('#analyticsTrend');
    if (trendEl) {
      trendEl.innerHTML = renderTrend(t);
    }

    /* Best performing video */
    var bestEl = $('#analyticsBest');
    if (bestEl) {
      if (!t.best) {
        bestEl.innerHTML = '<div class="best-kicker">' + icon('star') + 'Best-performing video</div>' +
          '<div class="empty empty-sm" style="flex:1;display:flex;flex-direction:column;justify-content:center">' +
            '<span class="empty-icon">' + icon('star') + '</span>' +
            '<h3>No data yet</h3>' +
            '<p>Add an analytics entry and your best-performing video will appear here.</p>' +
          '</div>';
      } else {
        var b = t.best;
        var share = t.totalViews ? Math.round((b.views / t.totalViews) * 100) : 0;
        bestEl.innerHTML =
          '<div class="best-kicker">' + icon('star') + 'Best-performing video' + (demo ? '<span class="demo-badge best-demo">Demo Data</span>' : '') + '</div>' +
          platformPill(b.platform) +
          '<h3>' + esc(b.videoTitle) + '</h3>' +
          '<p class="best-meta">' + (isDateStr(b.publishDate) ? 'Published ' + esc(formatDate(b.publishDate)) + ' · ' : '') + (demo ? 'Demo Data — sample numbers, not real analytics' : 'Manually entered data') + '</p>' +
          '<div class="best-views"><strong>' + fmtNum(b.views) + '</strong><span>views</span></div>' +
          '<div class="best-share">' +
            '<div class="best-share-track"><i style="width:' + share + '%"></i></div>' +
            '<p>' + share + '% of your total tracked views</p>' +
          '</div>' +
          '<div class="best-mini">' +
            '<div><strong>' + fmtNum(b.likes) + '</strong><span>Likes</span></div>' +
            '<div><strong>' + fmtNum(b.comments) + '</strong><span>Comments</span></div>' +
            '<div><strong>' + fmtNum(b.shares) + '</strong><span>Shares</span></div>' +
          '</div>';
      }
    }

    /* Table */
    var tableEl = $('#analyticsTable');
    var tableCount = $('#analyticsTableCount');
    if (tableCount) {
      tableCount.textContent = t.count === 0
        ? 'No entries yet'
        : t.count + (t.count === 1 ? ' entry' : ' entries') + (demo ? ' · sample values (Demo Data), not real analytics' : ' · totals, averages and charts update automatically');
    }
    if (tableEl) {
      if (t.count === 0) {
        tableEl.innerHTML = emptyBlock('chart', 'No analytics entries yet', 'Click “Add entry” and type the numbers from your platform’s analytics screen.');
      } else {
        var entries = t.entries.slice().sort(function (a, b) {
          if (!a.publishDate && !b.publishDate) return 0;
          if (!a.publishDate) return 1;
          if (!b.publishDate) return -1;
          return b.publishDate.localeCompare(a.publishDate);
        });
        var rows = '';
        entries.forEach(function (e) {
          var eng = e.views ? (((e.likes + e.comments + e.shares) / e.views) * 100).toFixed(1) + '%' : '—';
          rows += '<tr>' +
            '<td class="t-title-cell"><span class="t-title" title="' + esc(e.videoTitle) + '">' + esc(e.videoTitle) + '</span></td>' +
            '<td>' + platformPill(e.platform) + '</td>' +
            '<td class="t-num">' + (isDateStr(e.publishDate) ? esc(formatDate(e.publishDate)) : '—') + '</td>' +
            '<td class="t-num">' + fmtNum(e.views) + '</td>' +
            '<td class="t-num">' + fmtNum(e.likes) + '</td>' +
            '<td class="t-num">' + fmtNum(e.comments) + '</td>' +
            '<td class="t-num">' + fmtNum(e.shares) + '</td>' +
            '<td class="t-num">' + eng + '</td>' +
            '<td><div class="t-actions">' +
              '<button class="icon-btn" type="button" data-action="edit-analytics" data-id="' + esc(e.id) + '" aria-label="Edit entry for ' + esc(e.videoTitle) + '">' + icon('edit') + '</button>' +
              '<button class="icon-btn danger" type="button" data-action="delete-analytics" data-id="' + esc(e.id) + '" aria-label="Delete entry for ' + esc(e.videoTitle) + '">' + icon('trash') + '</button>' +
            '</div></td>' +
          '</tr>';
        });
        tableEl.innerHTML = '<table class="data-table">' +
          '<thead><tr><th>Video title</th><th>Platform</th><th>Published</th><th>Views</th><th>Likes</th><th>Comments</th><th>Shares</th><th>Engagement</th><th><span class="sr-only">Actions</span></th></tr></thead>' +
          '<tbody>' + rows + '</tbody>' +
        '</table>';
      }
    }
  }

  function emptyBlock(iconName, title, text) {
    return '<div class="empty empty-sm" style="flex:1;display:flex;flex-direction:column;justify-content:center;min-height:180px">' +
      '<span class="empty-icon">' + icon(iconName) + '</span>' +
      '<h3>' + esc(title) + '</h3>' +
      '<p>' + esc(text) + '</p>' +
    '</div>';
  }

  function renderDonut(t) {
    if (t.count === 0 || t.totalViews === 0) {
      return emptyBlock('chart', 'No platform data yet', 'Add analytics entries with views to see the platform split.');
    }
    var byPlatform = PLATFORMS.map(function (p) {
      var views = 0;
      t.entries.forEach(function (e) { if (e.platform === p) views += e.views; });
      return { name: p, views: views, color: PLATFORM_META[p].color };
    }).filter(function (p) { return p.views > 0; }).sort(function (a, b) { return b.views - a.views; });

    var total = byPlatform.reduce(function (sum, p) { return sum + p.views; }, 0);
    var r = 58;
    var cx = 82, cy = 82;
    var circ = 2 * Math.PI * r;
    var offset = 0;
    var circles = '';
    byPlatform.forEach(function (p) {
      var frac = p.views / total;
      var len = frac * circ;
      var shown = Math.max(0, len - (byPlatform.length > 1 ? 3 : 0));
      circles += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + p.color + '" stroke-width="18" stroke-dasharray="' + shown.toFixed(2) + ' ' + (circ - shown).toFixed(2) + '" stroke-dashoffset="' + (-offset).toFixed(2) + '" transform="rotate(-90 ' + cx + ' ' + cy + ')"><title>' + esc(p.name + ': ' + fmtNum(p.views) + ' views') + '</title></circle>';
      offset += len;
    });

    var legend = '';
    byPlatform.forEach(function (p) {
      legend += '<div class="legend-row"><i style="background:' + p.color + '"></i><span class="lr-name">' + esc(p.name) + '</span><strong>' + fmtNum(p.views) + '</strong><small>' + Math.round((p.views / total) * 100) + '%</small></div>';
    });

    return '<div class="donut-wrap">' +
      '<svg class="donut-svg" viewBox="0 0 164 164" role="img" aria-label="Views by platform">' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="#EEF1F7" stroke-width="18"/>' +
        circles +
        '<text x="' + cx + '" y="' + (cy - 2) + '" text-anchor="middle" class="donut-total">' + esc(compact(total)) + '</text>' +
        '<text x="' + cx + '" y="' + (cy + 15) + '" text-anchor="middle" class="donut-cap">total views</text>' +
      '</svg>' +
      '<div class="donut-legend">' + legend + '</div>' +
    '</div>';
  }

  function niceMax(v) {
    if (v <= 0) return 10;
    var pow = Math.pow(10, Math.floor(Math.log10(v)));
    var n = v / pow;
    var step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
    return step * pow;
  }

  function renderTrend(t) {
    var map = {};
    var noDate = 0;
    t.entries.forEach(function (e) {
      if (!isDateStr(e.publishDate)) { noDate++; return; }
      map[e.publishDate] = (map[e.publishDate] || 0) + e.views;
    });
    var keys = Object.keys(map).sort();
    if (keys.length === 0) {
      return emptyBlock('chart', 'No dated entries yet', 'Add a publishing date to your analytics entries to see views over time.');
    }
    var points = keys.map(function (k) { return { date: k, views: map[k] }; });
    var W = 640, H = 240, padL = 50, padR = 18, padT = 18, padB = 34;
    var w = W - padL - padR;
    var h = H - padT - padB;
    var maxV = niceMax(Math.max.apply(null, points.map(function (p) { return p.views; })));
    var n = points.length;

    function xAt(i) { return n === 1 ? padL + w / 2 : padL + (i / (n - 1)) * w; }
    function yAt(v) { return padT + h - (v / maxV) * h; }

    var grid = '';
    for (var g = 0; g <= 4; g++) {
      var gv = (maxV / 4) * g;
      var gy = yAt(gv);
      grid += '<line class="trend-grid" x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + gy.toFixed(1) + '"/>';
      grid += '<text class="trend-axis-label" x="' + (padL - 8) + '" y="' + (gy + 4).toFixed(1) + '" text-anchor="end">' + esc(compact(Math.round(gv))) + '</text>';
    }

    var coords = points.map(function (p, i) { return { x: xAt(i), y: yAt(p.views), p: p }; });
    var line = coords.map(function (c, i) { return (i === 0 ? 'M' : 'L') + c.x.toFixed(1) + ' ' + c.y.toFixed(1); }).join(' ');
    var area = line + ' L' + coords[coords.length - 1].x.toFixed(1) + ' ' + (padT + h) + ' L' + coords[0].x.toFixed(1) + ' ' + (padT + h) + ' Z';

    var dots = '';
    coords.forEach(function (c) {
      dots += '<circle class="trend-dot" cx="' + c.x.toFixed(1) + '" cy="' + c.y.toFixed(1) + '" r="4"><title>' + esc(formatDate(c.p.date) + ': ' + fmtNum(c.p.views) + ' views') + '</title></circle>';
    });

    var labels = '';
    var step = Math.max(1, Math.ceil(n / 6));
    coords.forEach(function (c, i) {
      if (i % step !== 0 && i !== n - 1) return;
      if (i === n - 1 && i % step !== 0 && i - Math.floor(i / step) * step < step / 2 && n > 2) {
        /* Skip a last label that would collide with its neighbour. */
        if ((i % step) < step - 1 && (i % step) !== 0) return;
      }
      labels += '<text class="trend-axis-label" x="' + c.x.toFixed(1) + '" y="' + (H - 10) + '" text-anchor="middle">' + esc(formatDate(c.p.date)) + '</text>';
    });

    var note = '<p class="chart-note">' + (noDate ? noDate + (noDate === 1 ? ' entry has' : ' entries have') + ' no publishing date and ' + (noDate === 1 ? 'is' : 'are') + ' not shown here. ' : '') + 'Showing ' + n + (n === 1 ? ' publish date' : ' publish dates') + '.</p>';

    return '<div class="trend-wrap">' +
      '<svg class="trend-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Views by publish date line chart">' +
        '<defs><linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2F6BFF" stop-opacity=".26"/><stop offset="1" stop-color="#2F6BFF" stop-opacity="0"/></linearGradient></defs>' +
        grid +
        '<path d="' + area + '" fill="url(#trendFill)"/>' +
        '<path class="trend-line" d="' + line + '"/>' +
        dots + labels +
      '</svg>' +
      note +
    '</div>';
  }

  function openAnalyticsModal(id) {
    var dlg = $('#analyticsModal');
    var form = $('#analyticsForm');
    var e = id ? state.analytics.find(function (x) { return x.id === id; }) : null;
    editingAnalyticsId = e ? e.id : null;
    form.reset();
    $('#analyticsFormError').hidden = true;
    $('#analyticsModalTitle').textContent = e ? 'Edit analytics entry' : 'Add analytics entry';

    /* Suggestions from videos marked as Published */
    var dl = $('#publishedVideoTitles');
    if (dl) {
      dl.innerHTML = state.videos.filter(function (v) { return v.status === 'Published'; }).map(function (v) {
        return '<option value="' + esc(v.title) + '"></option>';
      }).join('');
    }

    $('#aTitle').value = e ? e.videoTitle : '';
    $('#aPlatform').value = e ? e.platform : PLATFORMS[0];
    $('#aDate').value = e ? e.publishDate : todayStr();
    $('#aViews').value = e ? String(e.views) : '';
    $('#aLikes').value = e ? String(e.likes) : '';
    $('#aComments').value = e ? String(e.comments) : '';
    $('#aShares').value = e ? String(e.shares) : '';

    openModal(dlg);
    setTimeout(function () { $('#aTitle').focus(); }, 30);
  }

  async function submitAnalyticsForm(e) {
    e.preventDefault();
    var errEl = $('#analyticsFormError');
    var title = $('#aTitle').value.trim();
    if (!title) {
      errEl.textContent = 'Please add the video title.';
      errEl.hidden = false;
      $('#aTitle').focus();
      return;
    }
    errEl.hidden = true;

    var data = {
      videoTitle: title,
      platform: $('#aPlatform').value,
      publishDate: $('#aDate').value,
      views: num($('#aViews').value),
      likes: num($('#aLikes').value),
      comments: num($('#aComments').value),
      shares: num($('#aShares').value)
    };

    if (editingAnalyticsId) {
      var existing = state.analytics.find(function (x) { return x.id === editingAnalyticsId; });
      if (existing) {
        Object.assign(existing, normalizeAnalytics(Object.assign({}, existing, data)));
        logActivity('Analytics entry updated: “' + existing.videoTitle + '”', 'analytics');
        saveState();
        $('#analyticsModal').close();
        renderAll();
        toast('Analytics entry updated', 'success');
      }
      return;
    }

    var entry = normalizeAnalytics(Object.assign({ id: uid('anl'), createdAt: new Date().toISOString() }, data));

    /* Demo data and real analytics are never mixed. The first own entry starts a clean, unlabeled workspace. */
    if (isDemo()) {
      var ok = await confirmDialog({
        title: 'Save your own analytics?',
        message: 'This workspace is showing Demo Data. To keep your numbers separate from the sample values, CreatorFlow will remove the demo analytics entries and save only your new entry. Demo videos, ideas and scripts stay in your workspace.',
        confirmText: 'Clear demo numbers & save',
        cancelText: 'Cancel'
      });
      if (!ok) return;
      state.analytics = [];
      state.mode = 'user';
      logActivity('Demo analytics removed. Your own analytics tracking started.', 'system');
    }

    state.analytics.unshift(entry);
    logActivity('Analytics entry added: “' + entry.videoTitle + '”', 'analytics');
    saveState();
    $('#analyticsModal').close();
    renderAll();
    toast('Your analytics entry is saved', 'success');
  }

  async function deleteAnalytics(id) {
    var entry = state.analytics.find(function (x) { return x.id === id; });
    if (!entry) return;
    var ok = await confirmDialog({
      title: 'Delete analytics entry?',
      message: 'The manual entry for “' + entry.videoTitle + '” will be removed. Totals and charts will be recalculated. This cannot be undone.',
      confirmText: 'Delete entry',
      danger: true
    });
    if (!ok) return;
    state.analytics = state.analytics.filter(function (x) { return x.id !== id; });
    logActivity('Analytics entry deleted: “' + entry.videoTitle + '”', 'analytics');
    saveState();
    renderAll();
    toast('Analytics entry deleted', 'success');
  }

  /* =========================================================
     SETTINGS & DATA MANAGEMENT
     ========================================================= */
  function renderSettings() {
    var summary = $('#storageSummary');
    if (summary) {
      var used = 0;
      try { used = (localStorage.getItem(STORAGE_KEY) || '').length; } catch (e) { used = 0; }
      summary.innerHTML =
        '<div class="kv"><strong>' + fmtNum(state.videos.length) + '</strong><span>Videos</span></div>' +
        '<div class="kv"><strong>' + fmtNum(state.ideas.length) + '</strong><span>Ideas</span></div>' +
        '<div class="kv"><strong>' + fmtNum(state.scripts.length) + '</strong><span>Scripts</span></div>' +
        '<div class="kv"><strong>' + fmtNum(state.analytics.length) + '</strong><span>Analytics entries</span></div>' +
        '<div class="kv"><strong>' + fmtNum(state.activity.length) + '</strong><span>Activity records</span></div>' +
        '<div class="kv"><strong>' + (used / 1024).toFixed(1) + ' KB</strong><span>Local storage used</span></div>';
    }
    var status = $('#gumroadStatus');
    if (status) {
      var url = typeof getGumroadUrl === 'function' ? getGumroadUrl() : '';
      status.classList.toggle('is-ok', !!url);
      status.innerHTML = url
        ? '<i></i>Store link is ready.'
        : '<i></i>Store link: coming soon.';
    }
  }

  function exportData() {
    var stamp = new Date();
    logActivity('Workspace exported as a JSON backup', 'system');
    saveState(true);
    var payload = {
      app: 'CreatorFlow',
      version: APP_VERSION,
      exportedAt: stamp.toISOString(),
      data: {
        mode: state.mode,
        dismissedWelcome: state.dismissedWelcome,
        videos: state.videos,
        ideas: state.ideas,
        scripts: state.scripts,
        analytics: state.analytics,
        activity: state.activity
      }
    };
    try {
      var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.rel = 'noopener';
      a.download = 'creatorflow-backup-' + todayStr() + '.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
      if (ui.view === 'settings') renderSettings();
      updateNavBadges();
      toast('Backup file downloaded', 'success');
    } catch (err) {
      toast('Could not create the backup file in this browser.', 'error');
    }
  }

  function showImportResult(message, type) {
    var el = $('#importResult');
    if (!el) return;
    el.hidden = false;
    el.className = 'import-result ' + (type === 'error' ? 'is-error' : 'is-success');
    el.textContent = message;
  }

  function extractBackup(parsed) {
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    var data = parsed;
    if (parsed.app === 'CreatorFlow' && parsed.data && typeof parsed.data === 'object' && !Array.isArray(parsed.data)) {
      data = parsed.data;
    }
    var keys = ['videos', 'ideas', 'scripts', 'analytics', 'activity'];
    var found = keys.filter(function (k) { return Object.prototype.hasOwnProperty.call(data, k); });
    if (found.length === 0) return null;
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (Object.prototype.hasOwnProperty.call(data, k) && !Array.isArray(data[k])) return null;
    }
    return data;
  }

  function handleImportFile(file) {
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      showImportResult('That file is larger than 8 MB. Choose a CreatorFlow JSON backup.', 'error');
      return;
    }
    var reader = new FileReader();
    reader.onerror = function () {
      showImportResult('The file could not be read. Try again.', 'error');
      toast('Import failed: the file could not be read.', 'error');
    };
    reader.onload = function () {
      var parsed;
      try {
        parsed = JSON.parse(String(reader.result));
      } catch (err) {
        showImportResult('Import failed: this file is not valid JSON. Choose a backup exported from CreatorFlow.', 'error');
        toast('Import failed: invalid JSON file', 'error');
        return;
      }
      var source = extractBackup(parsed);
      if (!source) {
        showImportResult('Import failed: this file is not a CreatorFlow backup. A valid backup contains videos, ideas, scripts and analytics lists.', 'error');
        toast('Import failed: not a CreatorFlow backup', 'error');
        return;
      }
      var tooMany = ['videos', 'ideas', 'scripts', 'analytics', 'activity'].some(function (k) {
        return Array.isArray(source[k]) && source[k].length > MAX_ITEMS;
      });
      if (tooMany) {
        showImportResult('Import failed: this backup has too many items. The limit is ' + MAX_ITEMS + ' per list.', 'error');
        toast('Import failed: backup is too large', 'error');
        return;
      }
      var next = normalizeState(source);
      var summary = next.videos.length + ' videos, ' + next.ideas.length + ' ideas, ' + next.scripts.length + ' scripts and ' + next.analytics.length + ' analytics ' + (next.analytics.length === 1 ? 'entry' : 'entries');
      confirmDialog({
        title: 'Import this backup?',
        message: 'This will replace your current workspace with the backup (' + summary + '). Your current data in this browser will be overwritten.',
        confirmText: 'Import & replace',
        danger: true
      }).then(function (ok) {
        if (!ok) {
          showImportResult('Import cancelled. Your current data was not changed.', 'success');
          return;
        }
        state = next;
        scriptEditor = { id: null, dirty: false };
        logActivity('Workspace restored from a backup file', 'system');
        saveState();
        resetScriptWorkspace();
        renderAll();
        showImportResult('Import complete: ' + summary + '.', 'success');
        toast('Backup imported', 'success');
      });
    };
    reader.readAsText(file);
  }

  /* First-run and onboarding choice: load the demo workspace or start with an empty workspace. */
  function chooseWelcome(useDemo) {
    var dlg = $('#welcomeModal');
    if (dlg && dlg.open) dlg.close();
    replaceWorkspace(useDemo ? buildSampleData() : emptyState(true));
    toast(useDemo ? 'Demo Data loaded. Every sample number is labeled Demo Data.' : 'Fresh workspace ready. Add your first video or idea.', 'success');
  }

  /* Keeps an empty workspace empty and hides the onboarding choices. */
  function startFresh() {
    if (isEmptyWorkspace()) chooseWelcome(false);
  }

  /* Restores the demo workspace. Works from demo mode and from a user workspace. */
  async function resetDemoData() {
    var demo = isDemo();
    var ok = await confirmDialog({
      title: 'Reset Demo Data?',
      message: demo
        ? 'This restores the original demo workspace for the live demo: sample videos, ideas, scripts, analytics and activity. Changes you made in this demo workspace will be lost.'
        : 'This replaces your current workspace with the demo workspace. Your videos, ideas, scripts and analytics will be removed. Demo numbers are sample values only and will be labeled Demo Data. Export a backup first if you want to keep your data.',
      confirmText: 'Reset Demo Data',
      danger: !demo && !isEmptyWorkspace()
    });
    if (!ok) return;
    replaceWorkspace(buildSampleData());
    showImportResult('Demo Data restored. Sample videos, ideas, scripts and analytics are loaded and labeled Demo Data.', 'success');
    toast('Demo Data restored', 'success');
  }

  async function deleteAllData() {
    var ok = await confirmDialog({
      title: 'Delete all data?',
      message: 'This removes all videos, ideas, scripts, analytics entries and activity from this browser. It cannot be undone. Export a backup first if you want to keep a copy.',
      confirmText: 'Delete everything',
      danger: true
    });
    if (!ok) return;
    replaceWorkspace(emptyState(false));
    showImportResult('All workspace data was deleted. The Overview page now lets you load Demo Data or start fresh.', 'success');
    toast('All data deleted', 'success');
  }

  /* =========================================================
     Global event wiring
     ========================================================= */
  function bindEvents() {
    /* Sidebar / navigation */
    $$('.nav-item').forEach(function (btn) {
      btn.addEventListener('click', function () { navigate(btn.getAttribute('data-nav')); });
    });
    var menuBtn = $('#menuBtn');
    if (menuBtn) menuBtn.addEventListener('click', openSidebar);
    var closeBtn = $('#sidebarClose');
    if (closeBtn) closeBtn.addEventListener('click', closeSidebar);
    var scrim = $('#sidebarScrim');
    if (scrim) scrim.addEventListener('click', closeSidebar);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeSidebar();
    });
    window.addEventListener('hashchange', function () {
      var name = location.hash.slice(1) || 'overview';
      if (name !== ui.view) showView(name);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1024) closeSidebar();
    });

    /* Gumroad buttons */
    $$('[data-gumroad]').forEach(function (btn) {
      btn.addEventListener('click', openGumroad);
    });

    /* Delegated actions */
    document.addEventListener('click', function (e) {
      var el = e.target.closest ? e.target.closest('[data-action]') : null;
      if (!el) return;
      var action = el.getAttribute('data-action');
      var id = el.getAttribute('data-id');
      if (el.tagName === 'SELECT') return; /* status selects use the change event */
      switch (action) {
        case 'new-video': openVideoModal(null); break;
        case 'new-idea': openIdeaModal(null); break;
        case 'new-analytics': openAnalyticsModal(null); break;
        case 'edit-video': openVideoModal(id); break;
        case 'delete-video': deleteVideo(id); break;
        case 'script-video': openScriptForVideo(id); break;
        case 'go-planner': navigate('planner'); break;
        case 'go-vault': navigate('vault'); break;
        case 'clear-planner': clearPlannerFilters(); break;
        case 'vault-category':
          ui.vault.category = el.getAttribute('data-category') || 'all';
          renderVault();
          break;
        case 'clear-vault': clearVaultFilters(); break;
        case 'edit-idea': openIdeaModal(id); break;
        case 'delete-idea': deleteIdea(id); break;
        case 'convert-idea': convertIdea(id); break;
        case 'open-video': navigate('planner'); openVideoModal(id); break;
        case 'edit-analytics': openAnalyticsModal(id); break;
        case 'delete-analytics': deleteAnalytics(id); break;
        case 'reset-demo': resetDemoData(); break;
        case 'load-demo': chooseWelcome(true); break;
        case 'start-fresh': startFresh(); break;
      }
    });

    document.addEventListener('change', function (e) {
      var t = e.target;
      if (t && t.getAttribute && t.getAttribute('data-action') === 'video-status') {
        changeVideoStatus(t.getAttribute('data-id'), t.value);
      }
    });

    /* Planner controls */
    var ps = $('#plannerSearch');
    if (ps) ps.addEventListener('input', function () { ui.planner.q = ps.value; renderPlanner(); });
    var pp = $('#plannerPlatform');
    if (pp) pp.addEventListener('change', function () { ui.planner.platform = pp.value; renderPlanner(); });
    var pst = $('#plannerStatus');
    if (pst) pst.addEventListener('change', function () { ui.planner.status = pst.value; renderPlanner(); });
    var pso = $('#plannerSort');
    if (pso) pso.addEventListener('change', function () { ui.planner.sort = pso.value; renderPlanner(); });
    var pc = $('#plannerClear');
    if (pc) pc.addEventListener('click', clearPlannerFilters);

    /* Vault controls */
    var vs = $('#vaultSearch');
    if (vs) vs.addEventListener('input', function () { ui.vault.q = vs.value; renderVault(); });
    var vso = $('#vaultSort');
    if (vso) vso.addEventListener('change', function () { ui.vault.sort = vso.value; renderVault(); });
    var vc = $('#vaultClear');
    if (vc) vc.addEventListener('click', clearVaultFilters);

    /* Script workspace */
    scriptEls.newBtn.addEventListener('click', newScript);
    scriptEls.saveBtn.addEventListener('click', saveScript);
    scriptEls.copyBtn.addEventListener('click', copyScript);
    scriptEls.deleteBtn.addEventListener('click', deleteScript);
    [scriptEls.title, scriptEls.hook, scriptEls.body, scriptEls.cta, scriptEls.hashtags].forEach(function (el) {
      el.addEventListener('input', markScriptDirty);
    });
    scriptEls.video.addEventListener('change', markScriptDirty);
    scriptEls.list.addEventListener('click', function (e) {
      var item = e.target.closest ? e.target.closest('[data-script-id]') : null;
      if (item) selectScript(item.getAttribute('data-script-id'));
    });

    /* Forms */
    $('#videoForm').addEventListener('submit', submitVideoForm);
    $('#ideaForm').addEventListener('submit', submitIdeaForm);
    $('#analyticsForm').addEventListener('submit', submitAnalyticsForm);

    /* Modals: close buttons + backdrop click */
    $$('dialog.modal').forEach(function (dlg) {
      dlg.addEventListener('click', function (e) {
        if (e.target === dlg) dlg.close();
      });
      $$('[data-close]', dlg).forEach(function (btn) {
        btn.addEventListener('click', function () { dlg.close(); });
      });
      dlg.addEventListener('close', function () {
        if (!$('dialog.modal[open]')) document.documentElement.classList.remove('modal-open');
      });
    });

    /* Settings */
    var exportBtn = $('#exportBtn');
    if (exportBtn) exportBtn.addEventListener('click', exportData);
    var importBtn = $('#importBtn');
    var importFile = $('#importFile');
    if (importBtn && importFile) {
      importBtn.addEventListener('click', function () { importFile.click(); });
      importFile.addEventListener('change', function () {
        var file = importFile.files && importFile.files[0];
        handleImportFile(file);
        importFile.value = '';
      });
    }
    var welcomeDemo = $('#welcomeDemo');
    if (welcomeDemo) welcomeDemo.addEventListener('click', function () { chooseWelcome(true); });
    var welcomeFresh = $('#welcomeFresh');
    if (welcomeFresh) welcomeFresh.addEventListener('click', function () { chooseWelcome(false); });
    var deleteAllBtn = $('#deleteAllBtn');
    if (deleteAllBtn) deleteAllBtn.addEventListener('click', deleteAllData);

    /* Warn before leaving with unsaved script changes */
    window.addEventListener('beforeunload', function (e) {
      if (scriptEditor.dirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    });
  }

  /* =========================================================
     Init
     ========================================================= */
  function init() {
    cacheScriptEls();
    var firstRun = loadState();
    bindEvents();
    var initial = location.hash.slice(1);
    var startView = VIEW_META[initial] ? initial : 'overview';
    if (startView === 'scripts') {
      ui.view = 'scripts';
      resetScriptWorkspace();
    }
    showView(startView);
    if (firstRun) {
      var welcome = $('#welcomeModal');
      if (welcome) openModal(welcome);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
