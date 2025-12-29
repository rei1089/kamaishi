const rollButton = document.getElementById("roll-button");
const lockButton = document.getElementById("lock-button");
const resetButton = document.getElementById("reset-button");
const copyButton = document.getElementById("copy-button");
const statusText = document.getElementById("status");
const missionTitle = document.getElementById("mission-title");
const missionSummary = document.getElementById("mission-summary");
const historyList = document.getElementById("history-list");
const rollCountText = document.getElementById("roll-count");
const lockCountText = document.getElementById("lock-count");

const slotElements = {
  theme: document.getElementById("slot-theme"),
  location: document.getElementById("slot-location"),
  interviewee: document.getElementById("slot-interviewee"),
  angle: document.getElementById("slot-angle"),
  twist: document.getElementById("slot-twist"),
};

const reels = {
  theme: document.querySelector('[data-slot="theme"]'),
  location: document.querySelector('[data-slot="location"]'),
  interviewee: document.querySelector('[data-slot="interviewee"]'),
  angle: document.querySelector('[data-slot="angle"]'),
  twist: document.querySelector('[data-slot="twist"]'),
};

const data = {
  theme: [
    "三陸の漁と水産加工の今",
    "製鉄とものづくりの現場",
    "防災と復興の取り組み",
    "郷土芸能と祭りの力",
    "ラグビー文化の根付き方",
    "商店街の小さな挑戦",
  ],
  location: [
    "釜石大観音",
    "根浜海岸",
    "釜石市魚市場",
    "釜石市郷土資料館",
    "鵜住居駅前",
    "橋上市場",
    "釜石製鉄所の周辺",
    "うのすまい・トモス",
  ],
  interviewee: [
    "漁業関係者",
    "水産加工場の担当者",
    "商店街の店主",
    "鵜住居の地域団体メンバー",
    "ラグビー経験者",
    "郷土芸能の担い手",
    "釜石製鉄所のOB",
    "移住してきた起業家",
  ],
  angle: [
    "現場の音で臨場感を出す",
    "写真中心のスナップ記録",
    "朝と夕方の対比で描く",
    "1日の動きに密着する",
    "数字で変化を見せる",
    "街歩きルートで紹介する",
  ],
  twist: [
    "方言ミニ講座を入れる",
    "撮影は徒歩移動のみ",
    "地元の味を1品必ず紹介",
    "10枚写真で完結させる",
    "地図付きでルート提示",
    "1人につき質問は3つだけ",
  ],
};

const state = {
  current: null,
  rolling: false,
  rollCount: 0,
  lockCount: 0,
  history: [],
};

const pickRandom = (list) => list[Math.floor(Math.random() * list.length)];

const buildMission = (slots) => {
  const title = `${slots.location}で${slots.interviewee}を取材`;
  const summary = `${slots.theme}をテーマに、${slots.angle}。おまけ条件: ${slots.twist}。`;
  return { title, summary };
};

const setStatus = (text) => {
  statusText.textContent = text;
};

const updateCounters = () => {
  rollCountText.textContent = String(state.rollCount);
  lockCountText.textContent = String(state.lockCount);
};

const updateHistory = () => {
  historyList.innerHTML = "";
  if (state.history.length === 0) {
    const empty = document.createElement("li");
    empty.textContent = "まだ確定ミッションがありません。";
    historyList.appendChild(empty);
    return;
  }

  state.history.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = `${item.title} / ${item.summary}`;
    historyList.appendChild(li);
  });
};

const updateMissionDisplay = (slots) => {
  const mission = buildMission(slots);
  missionTitle.textContent = mission.title;
  missionSummary.textContent = mission.summary;
};

const updateSlotText = (slots) => {
  Object.entries(slots).forEach(([key, value]) => {
    slotElements[key].textContent = value;
  });
};

const setRollingState = (value) => {
  state.rolling = value;
  rollButton.disabled = value;
  lockButton.disabled = value;
  resetButton.disabled = value;
  copyButton.disabled = value;
};

const spinSlot = (key, duration) =>
  new Promise((resolve) => {
    const items = data[key];
    const reel = reels[key];
    reel.classList.add("is-spinning");
    const interval = setInterval(() => {
      slotElements[key].textContent = pickRandom(items);
    }, 90);

    setTimeout(() => {
      clearInterval(interval);
      const finalValue = pickRandom(items);
      slotElements[key].textContent = finalValue;
      reel.classList.remove("is-spinning");
      resolve(finalValue);
    }, duration);
  });

const rollAll = async () => {
  if (state.rolling) return;
  setRollingState(true);
  setStatus("釜石ルーレット回転中...");

  const durations = {
    theme: 600,
    location: 750,
    interviewee: 900,
    angle: 1050,
    twist: 1200,
  };

  const results = await Promise.all(
    Object.keys(slotElements).map((key) => spinSlot(key, durations[key]))
  );

  const slots = {
    theme: results[0],
    location: results[1],
    interviewee: results[2],
    angle: results[3],
    twist: results[4],
  };

  state.current = slots;
  updateMissionDisplay(slots);
  state.rollCount += 1;
  updateCounters();
  setStatus("生成完了！気に入ったら確定を押そう。");
  setRollingState(false);
};

const lockMission = () => {
  if (!state.current) {
    setStatus("先にランダム生成してください。");
    return;
  }

  const mission = buildMission(state.current);
  state.history.unshift(mission);
  state.history = state.history.slice(0, 4);
  state.lockCount += 1;
  updateCounters();
  updateHistory();
  setStatus("ミッション確定！履歴に保存しました。");
};

const resetMission = () => {
  state.current = null;
  updateSlotText({
    theme: "---",
    location: "---",
    interviewee: "---",
    angle: "---",
    twist: "---",
  });
  missionTitle.textContent = "未生成";
  missionSummary.textContent = "まだ内容が決まっていません。";
  setStatus("準備完了。回してみよう！");
};

const copyMission = async () => {
  if (!state.current) {
    setStatus("コピーする前にミッションを生成してください。");
    return;
  }
  const mission = buildMission(state.current);
  const text = `${mission.title}。${mission.summary}`;

  try {
    await navigator.clipboard.writeText(text);
    setStatus("ミッションをコピーしました。");
  } catch (error) {
    setStatus("コピーに失敗しました。手動で選択してください。");
  }
};

rollButton.addEventListener("click", rollAll);
lockButton.addEventListener("click", lockMission);
resetButton.addEventListener("click", resetMission);
copyButton.addEventListener("click", copyMission);

updateCounters();
updateHistory();
