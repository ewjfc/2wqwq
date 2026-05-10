const STORAGE_KEY = "life30000-webapp-v1";

const quotes = [
  "不是提醒你时间不多了，而是提醒你，今天还在手里。",
  "今天，是你余生里最年轻的一天。",
  "你仍拥有许多个清晨。",
  "今日不虚度，便是好光阴。",
  "少争一句，多行一步。",
  "慢一点，清楚一点，稳一点。",
  "心中有秩序，脚下有方向。",
  "人生不是赶路，而是修路。"
];

const taskPool = [
  ["修身", "散步二十分钟", ["定力值", "松弛值"]],
  ["修身", "认真喝一杯水", ["定力值", "松弛值"]],
  ["修心", "遇事先慢三秒", ["定力值", "智慧值"]],
  ["修心", "允许今天慢一点", ["定力值", "智慧值"]],
  ["修言", "今天不说伤人的话", ["德行值", "家风值"]],
  ["修言", "多说一句谢谢", ["德行值", "家风值"]],
  ["修事", "完成一件拖延的小事", ["行动力", "智慧值"]],
  ["修事", "写下明天最重要的一件事", ["行动力", "智慧值"]],
  ["修善", "做一件不求回报的小事", ["善行值", "德行值"]],
  ["修美", "拍下一处今天的美", ["审美值", "松弛值"]],
  ["修美", "给生活留一点仪式感", ["审美值", "松弛值"]],
  ["修家", "给家人发一句问候", ["家风值", "感恩值"]],
  ["修家", "今天让家里更暖一点", ["家风值", "感恩值"]]
];

const hexagrams = [
  {
    name: "乾为天",
    symbol: "䷀",
    original: "乾：元，亨，利，贞。初九：潜龙勿用。九二：见龙在田，利见大人。九三：君子终日乾乾，夕惕若厉，无咎。",
    advice: "今日宜主动、宜立志、宜推进长期目标；忌急躁逞强。"
  },
  {
    name: "坤为地",
    symbol: "䷁",
    original: "坤：元，亨，利牝马之贞。君子有攸往，先迷后得主，利。",
    advice: "今日宜承载、整理、配合、蓄力；先把根基铺稳，再谈速度。"
  },
  {
    name: "水雷屯",
    symbol: "䷂",
    original: "屯：元亨，利贞。勿用有攸往，利建侯。",
    advice: "开始总有阻力，今日先定方向，不必急着求成。"
  },
  {
    name: "山水蒙",
    symbol: "䷃",
    original: "蒙：亨。匪我求童蒙，童蒙求我。初筮告，再三渎，渎则不告。",
    advice: "今日适合学习、请教、复盘，不适合反复犹疑。"
  }
];

const themes = ["宋纸", "月影", "茶席", "山水", "花笺", "朱印", "雪夜", "青绿"];
const meritNames = ["德行值", "智慧值", "定力值", "行动力", "感恩值", "善行值", "家风值", "审美值", "松弛值"];

const defaultData = {
  tab: "today",
  profile: {
    nickname: "修行人",
    birthDate: "1992-01-01",
    targetAge: 83,
    status: "想重新开始",
    focus: "人生秩序"
  },
  tasks: {},
  wishes: [],
  gratitude: {},
  merit: Object.fromEntries(meritNames.map((name) => [name, 0])),
  selectedTheme: "宋纸",
  ritualDays: []
};

let state = loadState();

function loadState() {
  try {
    return { ...structuredClone(defaultData), ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") };
  } catch {
    return structuredClone(defaultData);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function todayKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

function cnDate(date = new Date()) {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long"
  }).format(date);
}

function seededIndex(seed, max) {
  let hash = 0;
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return Math.abs(hash) % max;
}

function ensureTasks() {
  const key = todayKey();
  if (state.tasks[key]?.length) return;
  const start = seededIndex(key, taskPool.length);
  state.tasks[key] = [0, 1, 2].map((offset) => {
    const item = taskPool[(start + offset * 3) % taskPool.length];
    return { id: crypto.randomUUID(), category: item[0], title: item[1], merits: item[2], done: false };
  });
  saveState();
}

function lifeStats() {
  const birth = new Date(state.profile.birthDate);
  const now = new Date();
  const dayMs = 24 * 60 * 60 * 1000;
  const lived = Math.max(0, Math.floor((now - birth) / dayMs));
  const total = Math.floor(state.profile.targetAge * 365.2425);
  const remaining = Math.max(0, total - lived);
  const yearStart = new Date(now.getFullYear(), 0, 1);
  const yearEnd = new Date(now.getFullYear() + 1, 0, 1);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const birthday = nextBirthday(birth, now);
  return {
    lived,
    remaining,
    total,
    lifeProgress: lived / total,
    yearProgress: (now - yearStart) / (yearEnd - yearStart),
    monthProgress: (now - monthStart) / (monthEnd - monthStart),
    birthdayDays: Math.ceil((birthday - now) / dayMs)
  };
}

function nextBirthday(birth, now) {
  let next = new Date(now.getFullYear(), birth.getMonth(), birth.getDate());
  if (next < now) next = new Date(now.getFullYear() + 1, birth.getMonth(), birth.getDate());
  return next;
}

function percent(value) {
  return `${Math.max(0, Math.min(100, value * 100)).toFixed(1)}%`;
}

function currentLevel(total) {
  const levels = [
    [0, "初入山门", "愿从今日起，日日有课"],
    [100, "闻道学人", "心有方向，脚下有路"],
    [300, "静心居士", "静处见自己"],
    [600, "明德雅士", "明德修身，温润成器"],
    [1000, "入境知音", "心入其境，日有回响"],
    [1500, "妙善上宾", "善念渐深，福田渐开"],
    [2200, "心灯行者", "持一盏灯，走自己的路"],
    [3000, "福田长者", "厚德载物，日用有光"],
    [4000, "知命君子", "知所来，明所往"],
    [6000, "自在之人", "心有山河，身有清风"]
  ];
  return levels.filter(([score]) => total >= score).at(-1);
}

function lifeSeason() {
  const age = new Date().getFullYear() - new Date(state.profile.birthDate).getFullYear();
  if (age <= 24) return ["春生", "春生之时，不急定型，先养根气。", "生发、学习、试错"];
  if (age <= 40) return ["夏长", "夏长之时，适合立身成事，也要记得养心。", "行动、建立、发光"];
  if (age <= 60) return ["秋收", "秋收之时，沉淀所得，筛去虚耗。", "沉淀、取舍、长期"];
  return ["冬藏", "冬藏之时，把心安住，把福气留给日常。", "通达、安住、自在"];
}

function meritTotal() {
  return Object.values(state.merit).reduce((sum, value) => sum + value, 0);
}

function meritPortrait() {
  const entries = Object.entries(state.merit).sort((a, b) => b[1] - a[1]);
  const strongest = entries[0]?.[0] || "行动力";
  const weakest = entries.at(-1)?.[0] || "松弛值";
  const second = entries[1]?.[0] || "感恩值";
  return `你是${shortMerit(strongest)}强、${shortMerit(second)}渐成、${shortMerit(weakest)}待修的人。`;
}

function shortMerit(name) {
  return name.replace("值", "");
}

function ritualCompleteRate() {
  const tasksDone = (state.tasks[todayKey()] || []).filter((task) => task.done).length >= 3;
  const gratitudeDone = Boolean(state.gratitude[todayKey()]);
  const wishDone = state.wishes.length > 0;
  const cardDone = true;
  return [tasksDone, gratitudeDone, wishDone, cardDone].filter(Boolean).length / 4;
}

function toast(text) {
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = text;
  document.body.append(el);
  setTimeout(() => el.remove(), 1800);
}

function setTab(tab) {
  state.tab = tab;
  saveState();
  render();
}

function completeTask(id) {
  const tasks = state.tasks[todayKey()] || [];
  const task = tasks.find((item) => item.id === id);
  if (!task || task.done) return;
  task.done = true;
  task.merits.forEach((name) => {
    state.merit[name] = (state.merit[name] || 0) + 10;
  });
  saveState();
  toast("今日已修，修为 +10");
  render();
}

function refreshTasks() {
  const key = todayKey();
  const completed = (state.tasks[key] || []).filter((task) => task.done);
  const start = seededIndex(`${key}-${Date.now()}`, taskPool.length);
  const additions = [];
  for (let index = 0; additions.length < 3 - completed.length && index < taskPool.length; index++) {
    const item = taskPool[(start + index) % taskPool.length];
    if (completed.some((task) => task.title === item[1])) continue;
    additions.push({ id: crypto.randomUUID(), category: item[0], title: item[1], merits: item[2], done: false });
  }
  state.tasks[key] = [...completed, ...additions];
  saveState();
  toast(completed.length ? "已保留完成任务，其余已换新" : "今日功课已换新");
  render();
}

function addWish() {
  const input = document.querySelector("#wishInput");
  if (!input.value.trim()) return toast("先写下一个愿望");
  state.wishes.unshift({ id: crypto.randomUUID(), title: input.value.trim(), date: cnDate(), progress: 0.08 });
  input.value = "";
  saveState();
  toast("愿已入池，你又靠近了一点");
  render();
}

function saveGratitude() {
  const values = ["g1", "g2", "g3"].map((id) => document.querySelector(`#${id}`).value.trim());
  if (values.some((value) => !value)) return toast("请写满今日三喜");
  state.gratitude[todayKey()] = values;
  state.merit["感恩值"] += 10;
  state.merit["松弛值"] += 10;
  saveState();
  toast("今日欢喜已存下");
  render();
}

function render() {
  ensureTasks();
  document.querySelector("#app").innerHTML = `
    <main class="app-shell">
      ${topbar()}
      ${views[state.tab]()}
    </main>
    ${tabbar()}
  `;
  bindActions();
}

function topbar() {
  return `
    <header class="topbar">
      <img class="logo" src="./assets/logo.png" alt="人生不过三万天 logo" />
      <div>
        <h1 class="brand-title">人生不过三万天</h1>
        <p class="brand-subtitle">一日一修，向内生长 · 妙善书院</p>
      </div>
    </header>
  `;
}

function todayView() {
  const stats = lifeStats();
  const quote = quotes[seededIndex(todayKey(), quotes.length)];
  return `
    <section class="hero">
      <span class="seal">今日仪式</span>
      <h2>${state.profile.nickname}的人生卡</h2>
      <p class="hero-copy">${quote}<br />不是告诉你还剩多少天，而是提醒你仍拥有多少个清晨。</p>
      <div class="hero-grid">
        <div class="metric"><b>${stats.lived}</b><span>已走过天数</span></div>
        <div class="metric"><b>${stats.remaining}</b><span>仍拥有的清晨</span></div>
        <div class="metric"><b>${percent(stats.lifeProgress)}</b><span>人生进度</span></div>
      </div>
    </section>
    <section class="grid">
      ${progressCard("今日仪式完成率", ritualCompleteRate(), "完成一修、愿望、感恩与图卡，日活闭环更完整。")}
      ${progressCard("今年进度", stats.yearProgress, "把今年过稳，就是一种长期主义。")}
      ${progressCard("本月进度", stats.monthProgress, "本月还有许多可认真安顿的日子。")}
      <article class="card full">
        <h3>距离下一个生日</h3>
        <p class="muted">还有 ${stats.birthdayDays} 天。今天仍是新的清晨。</p>
        <div class="button-row">
          <button class="btn" data-tab="practice">完成今日一修</button>
          <button class="btn secondary" data-tab="cards">生成今日图卡</button>
        </div>
      </article>
    </section>
  `;
}

function practiceView() {
  const tasks = state.tasks[todayKey()] || [];
  const draw = hexagrams[seededIndex(todayKey(), hexagrams.length)];
  return `
    <section class="grid">
      <article class="card full">
        <div class="row"><div><h3>一日一修</h3><p class="muted">每天做一件小事，慢慢修好自己。</p></div><span class="seal">${tasks.filter((t) => t.done).length}/3</span></div>
        ${tasks.map((task) => `
          <div class="task">
            <button class="check ${task.done ? "done" : ""}" data-complete="${task.id}">${task.done ? "✓" : ""}</button>
            <div><b>${task.category}</b><div>${task.title}</div><small class="muted">${task.merits.join(" · ")}</small></div>
          </div>
        `).join("")}
        <div class="button-row"><button class="btn secondary" data-refresh>刷新未完成任务</button></div>
      </article>
      <article class="card full">
        <div class="row"><h3>周易每日一签</h3><span class="seal">${draw.name}</span></div>
        <p style="font-size:56px;margin:8px 0;color:var(--cinnabar)">${draw.symbol}</p>
        <p><b>周易原文：</b>${draw.original}</p>
        <p class="muted"><b>今日解读：</b>${draw.advice}</p>
      </article>
    </section>
  `;
}

function wishView() {
  return `
    <section class="grid">
      <article class="card full">
        <h3>愿望池</h3>
        <p class="muted">愿不是空想，愿是你愿意靠近的方向。</p>
        <input id="wishInput" class="input" placeholder="写下一个值得靠近的方向" />
        <button class="btn" data-add-wish style="margin-top:10px">存入愿望池</button>
      </article>
      ${state.wishes.length ? state.wishes.map((wish) => `
        <article class="card">
          <span class="seal">进行中</span>
          <h3>${wish.title}</h3>
          <p class="muted">${wish.date}</p>
          ${progress("愿望进度", wish.progress)}
        </article>
      `).join("") : `<article class="card full"><h3>你还没有愿望</h3><p class="muted">不妨先写下一个值得靠近的方向。</p></article>`}
    </section>
  `;
}

function gratitudeView() {
  const saved = state.gratitude[todayKey()];
  return `
    <section class="grid">
      <article class="card full">
        <h3>今日三喜</h3>
        <p class="muted">不是每一天都完美，但每一天都有值得感谢的地方。</p>
        <textarea id="g1" class="input" placeholder="一喜">${saved?.[0] || ""}</textarea>
        <textarea id="g2" class="input" placeholder="二喜">${saved?.[1] || ""}</textarea>
        <textarea id="g3" class="input" placeholder="三喜">${saved?.[2] || ""}</textarea>
        <button class="btn" data-save-gratitude style="margin-top:10px">存下今日欢喜</button>
      </article>
    </section>
  `;
}

function mineView() {
  const total = meritTotal();
  const level = currentLevel(total);
  const season = lifeSeason();
  return `
    <section class="grid">
      <article class="card full">
        <div class="row"><div><h3>修为系统</h3><p class="muted">等级 ${currentLevelIndex(total)} · ${level[1]}</p></div><span class="seal">${total}</span></div>
        <p style="font-size:22px;color:var(--cinnabar)">${meritPortrait()}</p>
        <p class="muted">今日建议：选择最容易落地的一步，先让心安下来，再推进外在事务。</p>
      </article>
      <article class="card full">
        <h3>人生四季 · ${season[0]}</h3>
        <p style="font-size:22px;color:var(--cinnabar)">${season[1]}</p>
        <div class="pill-list">${season[2].split("、").map((item) => `<span class="pill">${item}</span>`).join("")}</div>
      </article>
      ${meritNames.map((name) => `<article class="card third">${progress(name, Math.min(1, state.merit[name] / 120))}<p class="muted">${state.merit[name]} 点</p></article>`).join("")}
    </section>
  `;
}

function cardsView() {
  const stats = lifeStats();
  return `
    <section class="grid">
      <article class="card full">
        <h3>模板风格库</h3>
        <p class="muted">宋纸、月影、茶席、山水、花笺、朱印、雪夜、青绿。</p>
        <div class="themes">
          ${themes.map((theme) => `<button class="theme ${theme === state.selectedTheme ? "active" : ""}" data-theme="${theme}"><b>${theme}</b><br /><small>适合今日图卡</small></button>`).join("")}
        </div>
      </article>
      <article class="card full">
        <div class="share-card" data-card-theme="${state.selectedTheme}">
          <span class="seal">${state.selectedTheme}</span>
          <h3>${state.profile.nickname}的今日人生卡</h3>
          <p>${cnDate()}</p>
          <p>我已走过：${stats.lived} 天<br />我仍拥有：${stats.remaining} 个清晨<br />人生进度：${percent(stats.lifeProgress)}</p>
          <p>${quotes[seededIndex(Date.now().toString(), quotes.length)]}</p>
          <p style="position:absolute;left:28px;bottom:24px">人生不过三万天<br />妙善书院</p>
        </div>
        <div class="button-row">
          <button class="btn" data-share>分享网页</button>
          <button class="btn secondary" data-copy>复制图卡文案</button>
        </div>
      </article>
    </section>
  `;
}

function currentLevelIndex(total) {
  return ["初入山门", "闻道学人", "静心居士", "明德雅士", "入境知音", "妙善上宾", "心灯行者", "福田长者", "知命君子", "自在之人"].indexOf(currentLevel(total)[1]) + 1;
}

function progressCard(title, value, text) {
  return `<article class="card third"><h3>${title}</h3>${progress("", value)}<p class="muted">${text}</p></article>`;
}

function progress(title, value) {
  return `${title ? `<div class="row"><b>${title}</b><span>${percent(value)}</span></div>` : ""}<div class="progress" style="--p:${Math.max(0, Math.min(1, value))}"><i></i></div>`;
}

function tabbar() {
  const tabs = [
    ["today", "今日"],
    ["practice", "一日一修"],
    ["wish", "愿望池"],
    ["gratitude", "感恩"],
    ["mine", "我的"]
  ];
  return `<nav class="tabbar">${tabs.map(([key, label]) => `<button class="${state.tab === key ? "active" : ""}" data-tab="${key}">${label}</button>`).join("")}</nav>`;
}

const views = {
  today: todayView,
  practice: practiceView,
  wish: wishView,
  gratitude: gratitudeView,
  mine: mineView,
  cards: cardsView
};

function bindActions() {
  document.querySelectorAll("[data-tab]").forEach((button) => button.addEventListener("click", () => setTab(button.dataset.tab)));
  document.querySelectorAll("[data-complete]").forEach((button) => button.addEventListener("click", () => completeTask(button.dataset.complete)));
  document.querySelector("[data-refresh]")?.addEventListener("click", refreshTasks);
  document.querySelector("[data-add-wish]")?.addEventListener("click", addWish);
  document.querySelector("[data-save-gratitude]")?.addEventListener("click", saveGratitude);
  document.querySelectorAll("[data-theme]").forEach((button) => button.addEventListener("click", () => {
    state.selectedTheme = button.dataset.theme;
    saveState();
    render();
  }));
  document.querySelector("[data-share]")?.addEventListener("click", async () => {
    if (navigator.share) {
      await navigator.share({ title: "人生不过三万天", text: "今天，是我余生里最年轻的一天。", url: location.href });
    } else {
      await navigator.clipboard.writeText(location.href);
      toast("链接已复制");
    }
  });
  document.querySelector("[data-copy]")?.addEventListener("click", async () => {
    const stats = lifeStats();
    await navigator.clipboard.writeText(`${state.profile.nickname}的今日人生卡\n${cnDate()}\n我已走过：${stats.lived} 天\n我仍拥有：${stats.remaining} 个清晨\n人生不过三万天 · 妙善书院`);
    toast("图卡文案已复制");
  });
}

render();
