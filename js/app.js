import { subscribeTournamentData, saveTournamentData } from "./firebase-config.js";

const ORGANIZER_WHATSAPP = "212713685314";
const BACKUP_ADMIN_CODES = ["chaoui_37", "chaoui123"];
const NEWS_EMOJIS = [
  { key: "haha", icon: "😂", label: "ضحك" },
  { key: "angry", icon: "😡", label: "تعصب" },
  { key: "sad", icon: "😢", label: "حزن" },
  { key: "like", icon: "👍", label: "إعجاب" },
  { key: "fire", icon: "🔥", label: "دعم" }
];
const DEFAULT_AVATAR =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" rx="40" fill="#201a0c"/><circle cx="40" cy="31" r="14" fill="#f5b921"/><path d="M16 68c4-13 14-20 24-20s20 7 24 20" fill="#ffd34d"/></svg>`
  );

const DEFAULT_STATE = {
  adminCode: "chaoui_37",
  tournamentName: "CHAOUI-PRO LEAGUE",
  tournamentStage: "المجموعات",
  scheduledUpdateAt: "",
  appOnline: true,
  updateMode: false,
  updateEndsAt: 0,
  chatEnabled: true,
  registrationOpen: true,
  rulesVisible: true,
  musicPlaying: false,
  musicTrackIdx: 0,
  rulesText:
    "1. احترام المنظم وجميع اللاعبين داخل وخارج الملعب.\n" +
    "2. إدخال النتائج الصحيحة في الوقت المحدد واعتمادها من المنظم.\n" +
    "3. الالتزام بوقت المباراة وعدم التلاعب بالنتائج.\n" +
    "4. أي مخالفة أو غياب للمصداقية قد يؤدي للتنبيه أو إيقاف إدخال النتائج أو الإقصاء.",
  maintenanceMsg: "البطولة متوقفة مؤقتاً من طرف المنظم. سنعود بعد قليل!",
  updateMsg: "🔄 جاري تحديث البطولة وإضافة تحسينات جديدة... سيعود التطبيق تلقائياً عند انتهاء الوقت.",
  bannerText: "📢 مرحباً بكم في بطولة Chaoui-Pro الرسمية! تواصل مع المنظم 0713685314 لأي مساعدة.",
  news: [
    {
      id: 1,
      title: "انطلاق التسجيل في بطولة Chaoui-Pro",
      body: "سجل اسمك الحقيقي، نمرة واتساب صحيحة، واسمك في اللعبة للحصول على كود المشاركة.",
      date: "اليوم",
      targetGroup: "ALL",
      pinned: true,
      reactions: {}
    }
  ],
  alerts: {},
  personalAlertsHistory: {},
  blockedPairs: [],
  messages: [],
  highScoreRecord: {
    score: 0,
    playerName: "",
    ingameName: "",
    avatar: ""
  },
  roundEndTimestamp: Date.now() + 15 * 60 * 1000,
  players: [
    {
      id: 1,
      name: "ياسين",
      whatsapp: "0600000001",
      ingameName: "Yassine_PRO",
      pastTourney: "لا",
      code: "PES-101",
      group: "A",
      avatar: "",
      notifyAlerts: true,
      suspended: false,
      eliminated: false
    },
    {
      id: 2,
      name: "حمزة",
      whatsapp: "0600000002",
      ingameName: "Hamza_FC",
      pastTourney: "نعم",
      code: "PES-102",
      group: "A",
      avatar: "",
      notifyAlerts: true,
      suspended: false,
      eliminated: false
    }
  ],
  matches: [
    {
      id: 101,
      group: "A",
      p1: "PES-101",
      p2: "PES-102",
      s1: 2,
      s2: 1,
      kickoffAt: "",
      deadlineMinutes: 30,
      autoConfirmEnabled: false,
      reportedAt: 0,
      proofNote: "",
      locked: false,
      disputeReason: "",
      status: "confirmed"
    }
  ],
  knockout: [
    { id: 0, round: "نصف النهائي 1", p1: "أول المجموعة A", p2: "ثاني المجموعة B", winner: "", score: "لم يُلعب" },
    { id: 1, round: "نصف النهائي 2", p1: "أول المجموعة B", p2: "ثاني المجموعة A", winner: "", score: "لم يُلعب" },
    { id: 2, round: "النهائي الكبير 🏆", p1: "الفائز 1", p2: "الفائز 2", winner: "", score: "قريباً" }
  ],
  logs: ["تم تشغيل نظام Chaoui-Pro بنجاح."]
};

function normalizeState(raw) {
  const base = structuredClone(DEFAULT_STATE);
  if (!raw || typeof raw !== "object") return base;
  const normNews = Array.isArray(raw.news)
    ? raw.news.map(n => ({
        ...n,
        targetGroup: n.targetGroup || "ALL",
        pinned: Boolean(n.pinned),
        reactions: n && n.reactions && typeof n.reactions === "object" ? n.reactions : {}
      }))
    : base.news;

  return {
    ...base,
    ...raw,
    tournamentStage: raw.tournamentStage || base.tournamentStage,
    scheduledUpdateAt: raw.scheduledUpdateAt || "",
    appOnline: raw.appOnline !== undefined ? Boolean(raw.appOnline) : true,
    updateMode: Boolean(raw.updateMode),
    updateEndsAt: Number(raw.updateEndsAt || 0),
    chatEnabled: raw.chatEnabled !== undefined ? Boolean(raw.chatEnabled) : true,
    rulesVisible: raw.rulesVisible !== undefined ? Boolean(raw.rulesVisible) : true,
    musicPlaying: Boolean(raw.musicPlaying),
    musicTrackIdx: Number.isInteger(raw.musicTrackIdx) ? raw.musicTrackIdx : 0,
    rulesText: typeof raw.rulesText === "string" && raw.rulesText.trim() ? raw.rulesText : base.rulesText,
    news: normNews,
    alerts: raw.alerts && typeof raw.alerts === "object" ? raw.alerts : {},
    personalAlertsHistory: raw.personalAlertsHistory && typeof raw.personalAlertsHistory === "object" ? raw.personalAlertsHistory : {},
    blockedPairs: Array.isArray(raw.blockedPairs) ? raw.blockedPairs : [],
    messages: Array.isArray(raw.messages) ? raw.messages : [],
    highScoreRecord: raw.highScoreRecord && typeof raw.highScoreRecord === "object"
      ? { ...base.highScoreRecord, ...raw.highScoreRecord }
      : base.highScoreRecord,
    players: Array.isArray(raw.players) ? raw.players.map(p => ({ ...p, suspended: Boolean(p.suspended), eliminated: Boolean(p.eliminated) })) : base.players,
    matches: Array.isArray(raw.matches) ? raw.matches.map(m => ({
      ...m,
      deadlineMinutes: Number(m.deadlineMinutes || 30),
      autoConfirmEnabled: Boolean(m.autoConfirmEnabled),
      reportedAt: Number(m.reportedAt || 0),
      proofNote: m.proofNote || "",
      locked: Boolean(m.locked)
    })) : base.matches,
    knockout: Array.isArray(raw.knockout) ? raw.knockout : base.knockout,
    logs: Array.isArray(raw.logs) ? raw.logs : base.logs
  };
}

let state = normalizeState(JSON.parse(localStorage.getItem("chaoui_pro_cache") || "null"));
let currentUser = null;
let activeTabId = "homeTab";
let activeAdminSection = "admGroupsSec";
let selectedChatPeerCode = "";
let activePlayerSubView = "dashboard";
let matchFilterMode = "all";
let playerCardOrder = ["focus", "history", "news", "chat", "standings", "game", "stats", "proof", "settings"];
let rulesInitializedInEditor = false;
let gameLoopId = null;
let gameState = null;
let toastTimeoutId = null;

function showToast(msg) {
  const el = document.getElementById("toastBanner");
  if (!el) return;
  el.textContent = msg;
  el.classList.remove("hidden");
  if (toastTimeoutId) clearTimeout(toastTimeoutId);
  toastTimeoutId = setTimeout(() => {
    el.classList.add("hidden");
  }, 2400);
}

function isValidAdminCode(input) {
  if (!input) return false;
  return input === state.adminCode || BACKUP_ADMIN_CODES.includes(input);
}

function requireAdmin(showAlert = true) {
  const allowed = Boolean(currentUser && currentUser.role === "admin");
  if (!allowed && showAlert) {
    alert("⛔ هذه العملية متاحة للمنظم فقط بعد تسجيل الدخول.");
  }
  return allowed;
}

function getActivePlayerSession() {
  if (!currentUser || currentUser.role !== "player") return null;
  return state.players.find(p => p.code === currentUser.playerCode) || null;
}

function normalizePhone(phone) {
  return String(phone || "").replace(/\D/g, "");
}

function toWhatsappInternational(phone) {
  const digits = normalizePhone(phone);
  if (!digits) return "";
  if (digits.startsWith("212")) return digits;
  if (digits.startsWith("0")) return "212" + digits.slice(1);
  return digits;
}

function getPlayerAvatar(player) {
  return (player && player.avatar) ? player.avatar : DEFAULT_AVATAR;
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function setSyncStatus(text, isOk = true) {
  const el = document.getElementById("cloudSyncBadge");
  if (!el) return;
  el.textContent = text;
  el.style.color = isOk ? "var(--gold-bright)" : "var(--danger)";
}

window.skipIntroSplash = function() {
  const splash = document.getElementById("introSplash");
  if (!splash) return;
  splash.classList.add("fade-out");
  setTimeout(() => splash.classList.add("hidden"), 420);
};

setTimeout(() => {
  window.skipIntroSplash();
}, 4000);

window.setAdminMusicControl = function(action, selectedIdx = null) {
  if (!requireAdmin()) return;
  const currentIdx = Number(state.musicTrackIdx || 0);
  if (action === "toggle") {
    state.musicPlaying = !state.musicPlaying;
  } else if (action === "play") {
    state.musicPlaying = true;
  } else if (action === "stop") {
    state.musicPlaying = false;
  } else if (action === "next") {
    state.musicTrackIdx = (currentIdx + 1) % 10;
    state.musicPlaying = true;
  } else if (action === "select" && selectedIdx !== null) {
    state.musicTrackIdx = Math.max(0, Math.min(9, parseInt(selectedIdx, 10) || 0));
    state.musicPlaying = true;
  }
  addLog(`تحكم المنظم في الموسيقى (${action}) — المقطع #${state.musicTrackIdx + 1}.`);
  saveState();
};

function unlockAutoMusicOnFirstTouch() {
  const handler = () => {
    if (state.musicPlaying && typeof window.applyCloudMusicState === "function") {
      window.applyCloudMusicState(true, state.musicTrackIdx);
    }
    document.removeEventListener("pointerdown", handler);
    document.removeEventListener("keydown", handler);
  };
  document.addEventListener("pointerdown", handler, { once: true });
  document.addEventListener("keydown", handler, { once: true });
}
unlockAutoMusicOnFirstTouch();

subscribeTournamentData((cloudData) => {
  if (cloudData === null) {
    const initialState = normalizeState(state);
    saveTournamentData(initialState)
      .then(() => setSyncStatus("🟢 متصل بالسحابة", true))
      .catch(() => setSyncStatus("🔴 خطأ في السحابة", false));
  } else {
    state = normalizeState(cloudData);
    localStorage.setItem("chaoui_pro_cache", JSON.stringify(state));
    setSyncStatus("🟢 متصل بالسحابة", true);
    renderAll();
  }
}, (err) => {
  console.error(err);
  setSyncStatus("🟠 وضع محلي", false);
});

function saveState() {
  state = normalizeState(state);
  localStorage.setItem("chaoui_pro_cache", JSON.stringify(state));
  setSyncStatus("🟡 جاري الحفظ...", false);
  saveTournamentData(state)
    .then(() => setSyncStatus("🟢 متصل بالسحابة", true))
    .catch((err) => {
      console.error(err);
      setSyncStatus("🔴 فشل الحفظ", false);
    });
  renderAll();
}

function addLog(msg) {
  const time = new Date().toLocaleTimeString("ar-MA");
  state.logs.unshift(`[${time}] ${msg}`);
  if (state.logs.length > 90) state.logs.pop();
}

function recordPlayerAlertHistory(code, msg) {
  if (!state.personalAlertsHistory[code]) state.personalAlertsHistory[code] = [];
  state.personalAlertsHistory[code].unshift({
    msg,
    time: new Date().toLocaleString("ar-MA", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" })
  });
  if (state.personalAlertsHistory[code].length > 20) state.personalAlertsHistory[code].pop();
}

function isUserTyping() {
  const el = document.activeElement;
  return el && (el.tagName === "INPUT" || el.tagName === "SELECT" || el.tagName === "TEXTAREA");
}

window.openOrganizerWhatsapp = function(customText = "") {
  const activePlayer = getActivePlayerSession();
  const defaultMsg = activePlayer
    ? `السلام عليكم المنظم، أنا اللاعب ${activePlayer.name} (${activePlayer.code}) - ${activePlayer.ingameName}`
    : "السلام عليكم المنظم، بغيت نتواصل بخصوص بطولة Chaoui-Pro";
  const text = encodeURIComponent(customText || defaultMsg);
  window.open(`https://wa.me/${ORGANIZER_WHATSAPP}?text=${text}`, "_blank", "noopener");
};

window.messagePlayerWhatsapp = function(playerCode) {
  if (!requireAdmin()) return;
  const p = state.players.find(x => x.code === playerCode);
  if (!p) return;
  const waNum = toWhatsappInternational(p.whatsapp);
  if (!waNum) return alert("رقم واتساب اللاعب غير متوفر.");
  const msg = encodeURIComponent(`السلام عليكم ${p.name}، الكود الخاص بك في بطولة ${state.tournamentName} هو: ${p.code}`);
  window.open(`https://wa.me/${waNum}?text=${msg}`, "_blank", "noopener");
};

window.sendWhatsappTemplate = function(playerCode, templateType) {
  if (!requireAdmin()) return;
  const p = state.players.find(x => x.code === playerCode);
  if (!p) return;
  const waNum = toWhatsappInternational(p.whatsapp);
  if (!waNum) return alert("رقم واتساب اللاعب غير متوفر.");
  let body = `السلام عليكم ${p.name} (${p.code}) بخصوص بطولة ${state.tournamentName}.`;
  if (templateType === "match") {
    body = `مرحباً ${p.name}، لديك مباراة قادمة في بطولة ${state.tournamentName}. المرجو الالتزام بالموعد وإدخال النتيجة بدقة.`;
  } else if (templateType === "qualified") {
    body = `مبروك ${p.name}! تهانينا على الأداء في ${state.tournamentName}. تابع الجدول التالي من صفحتك.`;
  } else if (templateType === "warning") {
    body = `تنبيه مهم من منظم ${state.tournamentName} للاعب ${p.name} (${p.code}): المرجو الالتزام بقواعد البطولة ومصداقية النتائج.`;
  }
  window.open(`https://wa.me/${waNum}?text=${encodeURIComponent(body)}`, "_blank", "noopener");
};

window.copyPlayerCode = function(code) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(code)
      .then(() => showToast(`✅ تم نسخ الكود: ${code}`))
      .catch(() => prompt("انسخ الكود:", code));
  } else {
    prompt("انسخ الكود:", code);
  }
};

window.copyTournamentSummary = function() {
  const summary =
    `🏆 ${state.tournamentName} (${state.tournamentStage})\n` +
    `👥 عدد اللاعبين: ${state.players.length}\n` +
    `📞 تواصل مع المنظم: 0713685314`;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(summary).then(() => showToast("✅ تم نسخ ملخص البطولة."));
  }
};

window.toggleRulesModal = function(show) {
  const modal = document.getElementById("rulesModal");
  if (!modal) return;
  if (show && !state.rulesVisible && !requireAdmin(false)) {
    return alert("🔒 القواعد مخفية حالياً من طرف المنظم.");
  }
  modal.classList.toggle("hidden", !show);
};

window.handleBackdropClick = function(event) {
  if (event.target && event.target.id === "rulesModal") {
    window.toggleRulesModal(false);
  }
};

window.goToPlayerPage = function() {
  activeTabId = "playerTab";
  renderAll();
};

window.openPlayerSection = function(viewName) {
  activePlayerSubView = viewName;
  activeTabId = "playerTab";
  if (viewName !== "game") stopMiniGame();
  renderAll();
};

window.setMatchFilterMode = function(mode) {
  matchFilterMode = mode;
  renderAll();
};

window.movePlayerCardOrder = function(key, direction) {
  const idx = playerCardOrder.indexOf(key);
  if (idx === -1) return;
  const nextIdx = idx + direction;
  if (nextIdx < 0 || nextIdx >= playerCardOrder.length) return;
  const copy = [...playerCardOrder];
  const [item] = copy.splice(idx, 1);
  copy.splice(nextIdx, 0, item);
  playerCardOrder = copy;
  renderAll();
};

window.submitIssueReport = function(playerCode) {
  const activePlayer = getActivePlayerSession();
  const input = document.getElementById("issueReportInput");
  const details = (input ? input.value : "").trim();
  if (!details) return alert("اكتب وصف المشكلة أولاً!");
  const senderLabel = activePlayer ? `${activePlayer.name} (${activePlayer.code})` : (playerCode || "زائر");
  addLog(`🐞 إبلاغ عن مشكلة من ${senderLabel}: ${details}`);
  if (input) input.value = "";
  saveState();
  showToast("✅ تم إرسال الإبلاغ عن المشكلة إلى المنظم.");
};

window.saveMatchProofNote = function(matchId) {
  const activePlayer = getActivePlayerSession();
  const isAdmin = requireAdmin(false);
  const m = state.matches.find(x => x.id === matchId);
  if (!m) return;
  if (!isAdmin && (!activePlayer || (m.p1 !== activePlayer.code && m.p2 !== activePlayer.code))) {
    return alert("⛔ يمكنك إرفاق إثبات لمباراتك فقط.");
  }
  const inp = document.getElementById(`proof_${matchId}`);
  const val = (inp ? inp.value : "").trim();
  if (!val) return alert("أدخل وصف الإثبات أو رابط لقطة الشاشة!");
  m.proofNote = val;
  addLog(`📸 إرفاق إثبات للمباراة #${matchId}: ${val}`);
  saveState();
  showToast("✅ تم حفظ إثبات المباراة.");
};

window.loginFromPlayerTab = function() {
  const tabInput = document.getElementById("playerTabLoginInput");
  const mainInput = document.getElementById("loginInput");
  if (!tabInput) return;
  const val = tabInput.value.trim();
  if (!val) return alert("دخل الكود أو نمرة الواتساب!");
  if (mainInput) mainInput.value = val;
  window.handleLogin("player");
};

window.handleLogin = function(mode = "auto") {
  const rawVal = document.getElementById("loginInput").value.trim();
  if (!rawVal) return alert("دخل الكود أو نمرة الواتساب!");

  if (mode === "admin" || isValidAdminCode(rawVal)) {
    if (!isValidAdminCode(rawVal)) {
      return alert("❌ كود المنظم غير صحيح!");
    }
    currentUser = { role: "admin" };
    activeTabId = "adminTab";
    addLog("دخول المنظم إلى لوحة التحكم.");
    saveState();
    return;
  }

  const digitsQuery = normalizePhone(rawVal);
  const found = state.players.find(p =>
    p.code.toLowerCase() === rawVal.toLowerCase() ||
    (digitsQuery && normalizePhone(p.whatsapp) === digitsQuery)
  );

  if (!found) {
    return alert("❌ الكود أو نمرة الواتساب غير موجودة! تأكد أو سجل لاعباً جديداً.");
  }

  if (found.suspended) {
    return alert("⏸️ حسابك موقوف مؤقتاً من طرف المنظم للمراجعة. تواصل مع المنظم للاستفسار.");
  }

  currentUser = { role: "player", playerCode: found.code };
  activeTabId = "playerTab";
  activePlayerSubView = "dashboard";
  addLog(`دخول اللاعب ${found.name} (${found.code}).`);
  saveState();
};

window.promptAdminQuick = function() {
  const code = prompt("أدخل كود المنظم:");
  if (code === null) return;
  const trimmed = code.trim();
  if (isValidAdminCode(trimmed)) {
    currentUser = { role: "admin" };
    activeTabId = "adminTab";
    addLog("دخول سريع للمنظم.");
    saveState();
  } else {
    alert("كود غير صحيح!");
  }
};

window.unlockFromMaintenance = function() {
  const inputEl = document.getElementById("adminUnlockInput");
  const code = (inputEl ? inputEl.value : "").trim();
  if (isValidAdminCode(code)) {
    currentUser = { role: "admin" };
    activeTabId = "adminTab";
    state.appOnline = true;
    state.updateMode = false;
    state.updateEndsAt = 0;
    if (inputEl) inputEl.value = "";
    addLog("دخول المنظم وإعادة تشغيل التطبيق.");
    saveState();
  } else {
    alert("كود المنظم غير صحيح!");
  }
};

window.logout = function() {
  stopMiniGame();
  currentUser = null;
  activeTabId = "homeTab";
  const loginEl = document.getElementById("loginInput");
  if (loginEl) loginEl.value = "";
  renderAll();
};

window.registerPlayer = function() {
  if (!state.registrationOpen) return alert("🔒 باب التسجيل مقفل حالياً!");

  const name = document.getElementById("regName").value.trim();
  const whatsappRaw = document.getElementById("regWhatsapp").value.trim();
  const ingameName = document.getElementById("regIngameName").value.trim();
  const pastTourney = document.getElementById("regPastTourney").value;
  const accepted = document.getElementById("regAcceptRules").checked;

  if (!name || !whatsappRaw || !ingameName) {
    return alert("عمر السمية، نمرة الواتساب، والسمية فـ اللعبة!");
  }

  const cleanWa = normalizePhone(whatsappRaw);
  if (cleanWa.length < 9 || cleanWa.length > 15) {
    return alert("❌ المرجو إدخال نمرة واتساب حقيقية وصحيحة!");
  }

  const duplicate = state.players.some(p => normalizePhone(p.whatsapp) === cleanWa);
  if (duplicate) {
    return alert("❌ هاد نمرة الواتساب راها مسجلة من قبل وما يمكنش تتعاود!");
  }

  if (!accepted) {
    return alert("⚠️ خاصك توافق على قواعد البطولة قبل التسجيل!");
  }

  const maxNum = state.players.reduce((max, p) => {
    const n = parseInt((p.code || "").replace(/\D/g, ""), 10);
    return !isNaN(n) && n > max ? n : max;
  }, 100);

  const newCode = "PES-" + (maxNum + 1);
  const group = state.players.length % 2 === 0 ? "A" : "B";

  state.players.push({
    id: Date.now(),
    name,
    whatsapp: whatsappRaw,
    ingameName,
    pastTourney,
    code: newCode,
    group,
    avatar: "",
    notifyAlerts: true,
    suspended: false,
    eliminated: false
  });

  addLog(`تسجيل لاعب جديد: ${name} (${ingameName}) — الكود ${newCode}.`);
  document.getElementById("regResult").innerHTML =
    `✅ تم التسجيل بنجاح! الكود ديالك هو: <code>${escapeHtml(newCode)}</code> — احتفظ به للدخول.`;

  document.getElementById("regName").value = "";
  document.getElementById("regWhatsapp").value = "";
  document.getElementById("regIngameName").value = "";
  document.getElementById("regAcceptRules").checked = false;

  saveState();
};

window.handleAvatarUpload = function(fileInput, targetPlayerCode) {
  const activePlayer = getActivePlayerSession();
  const isAdmin = requireAdmin(false);
  if (!isAdmin && (!activePlayer || activePlayer.code !== targetPlayerCode)) {
    return alert("⛔ يمكنك تعديل صورتك الشخصية فقط.");
  }

  const file = fileInput && fileInput.files && fileInput.files[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) return alert("المرجو اختيار صورة صحيحة!");

  const reader = new FileReader();
  reader.onload = function(ev) {
    const img = new Image();
    img.onload = function() {
      const maxDim = 180;
      let w = img.width;
      let h = img.height;
      if (w > h && w > maxDim) {
        h = Math.round((h * maxDim) / w);
        w = maxDim;
      } else if (h >= w && h > maxDim) {
        w = Math.round((w * maxDim) / h);
        h = maxDim;
      }
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      const compressedDataUrl = canvas.toDataURL("image/jpeg", 0.72);

      const p = state.players.find(x => x.code === targetPlayerCode);
      if (p) {
        p.avatar = compressedDataUrl;
        addLog(`تحديث صورة البروفايل للاعب ${p.name} (${p.code}).`);
        saveState();
      }
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
};

window.savePlayerSettings = function(playerCode) {
  const activePlayer = getActivePlayerSession();
  const isAdmin = requireAdmin(false);
  if (!isAdmin && (!activePlayer || activePlayer.code !== playerCode)) {
    return alert("⛔ يمكنك تعديل إعدادات حسابك فقط.");
  }

  const p = state.players.find(x => x.code === playerCode);
  if (!p) return;
  const newGameName = (document.getElementById("setIngameInput")?.value || "").trim();
  const notifyChecked = Boolean(document.getElementById("setNotifyCheck")?.checked);
  if (newGameName) p.ingameName = newGameName;
  p.notifyAlerts = notifyChecked;
  addLog(`حفظ إعدادات اللاعب ${p.name} (${p.code}).`);
  saveState();
  showToast("✅ تم حفظ إعداداتك بنجاح!");
};

window.setPlayerSubView = function(viewName) {
  activePlayerSubView = viewName;
  if (viewName !== "game") stopMiniGame();
  renderAll();
};

window.reactToNews = function(newsId, emojiKey) {
  const activePlayer = getActivePlayerSession();
  if (!activePlayer) {
    return alert("⛔ سجل الدخول إلى صفحتك للتفاعل بالإيموجي على الأخبار.");
  }
  const item = state.news.find(n => String(n.id) === String(newsId));
  if (!item) return;
  if (!item.reactions || typeof item.reactions !== "object") item.reactions = {};

  const prev = item.reactions[activePlayer.code];
  if (prev === emojiKey) {
    delete item.reactions[activePlayer.code];
    showToast("تمت إزالة تفاعلك");
  } else {
    item.reactions[activePlayer.code] = emojiKey;
    const foundEmoji = NEWS_EMOJIS.find(e => e.key === emojiKey);
    showToast(`تفاعلت بـ ${foundEmoji ? foundEmoji.icon : "👍"}`);
  }
  saveState();
};

window.openDirectOpponentChat = function(peerCode) {
  if (!peerCode) return;
  selectedChatPeerCode = peerCode;
  activePlayerSubView = "chat";
  activeTabId = "playerTab";
  renderAll();
};

window.selectChatPeer = function(code) {
  selectedChatPeerCode = code;
  renderAll();
};

window.sendPlayerMessage = function(senderCode) {
  if (!state.chatEnabled) return alert("🔒 مراسلات اللاعبين متوقفة حالياً من طرف المنظم.");
  const activePlayer = getActivePlayerSession();
  if (!activePlayer || activePlayer.code !== senderCode) {
    return alert("⛔ يجب تسجيل الدخول بحساب اللاعب لإرسال الرسائل.");
  }

  const peerSel = document.getElementById("chatPeerSelect");
  const msgInput = document.getElementById("chatMessageInput");
  const toCode = (peerSel ? peerSel.value : "") || selectedChatPeerCode;
  const text = (msgInput ? msgInput.value : "").trim();

  if (!toCode) return alert("اختر لاعباً للتراسل معه!");
  if (!text) return alert("اكتب رسالة أولاً!");
  if (toCode === senderCode) return alert("لا يمكنك مراسلة نفسك!");

  selectedChatPeerCode = toCode;
  state.messages.push({
    id: Date.now(),
    from: senderCode,
    to: toCode,
    text,
    time: new Date().toLocaleTimeString("ar-MA", { hour: "2-digit", minute: "2-digit" })
  });
  if (state.messages.length > 200) state.messages.shift();
  if (msgInput) msgInput.value = "";
  saveState();
};

window.reportChatToAdmin = function(reporterCode, peerCode) {
  const reporter = state.players.find(p => p.code === reporterCode);
  const peer = state.players.find(p => p.code === peerCode);
  addLog(`🚨 إبلاغ من ${reporter ? reporter.name : reporterCode} بخصوص محادثة مع ${peer ? peer.name : peerCode}.`);
  saveState();
  showToast("✅ تم إرسال الإبلاغ إلى المنظم.");
};

function isMatchTimeReached(match) {
  if (!match.kickoffAt) return true;
  const ts = new Date(match.kickoffAt).getTime();
  if (isNaN(ts)) return true;
  return Date.now() >= ts;
}

function getBlockedPairInfo(p1, p2) {
  return state.blockedPairs.find(b =>
    (b.p1 === p1 && b.p2 === p2) || (b.p1 === p2 && b.p2 === p1)
  );
}

window.submitPlayerScore = function(matchId) {
  const activePlayer = getActivePlayerSession();
  const isAdmin = requireAdmin(false);
  const m = state.matches.find(x => x.id === matchId);
  if (!m) return;

  if (!isAdmin && (!activePlayer || (m.p1 !== activePlayer.code && m.p2 !== activePlayer.code))) {
    return alert("⛔ يمكنك إدخال نتيجة مباراتك فقط بعد تسجيل الدخول.");
  }

  if (!isAdmin && activePlayer && (activePlayer.eliminated || activePlayer.suspended)) {
    return alert("⛔ حسابك مقيد أو موقوف ولا يمكنك إدخال النتائج حالياً.");
  }

  if (m.locked) {
    return alert("🔒 هذه المباراة مقفلة بعد اعتمادها من المنظم.");
  }

  if (m.status === "confirmed") {
    return alert("✅ هذه المباراة معتمدة بالفعل من طرف المنظم.");
  }

  if (!isMatchTimeReached(m)) {
    return alert("⏳ لم يحن بعد وقت المباراة الذي حدده المنظم!");
  }

  const blockInfo = getBlockedPairInfo(m.p1, m.p2);
  if (blockInfo) {
    return alert(`⛔ تم إيقاف إدخال النتائج لكلا الطرفين (${blockInfo.reason || "عدم المصداقية"}).`);
  }

  const inp1 = document.getElementById(`s1_${matchId}`);
  const inp2 = document.getElementById(`s2_${matchId}`);
  if (!inp1 || !inp2 || inp1.value === "" || inp2.value === "") {
    return alert("⚠️ المرجو إدخال أهداف الطرفين معاً!");
  }

  const s1 = parseInt(inp1.value, 10);
  const s2 = parseInt(inp2.value, 10);
  if (isNaN(s1) || isNaN(s2) || s1 < 0 || s2 < 0) return alert("أدخل نتيجة صحيحة!");

  m.s1 = s1;
  m.s2 = s2;
  m.reportedAt = Date.now();
  m.disputeReason = "";
  m.status = "reported";
  addLog(`إرسال نتيجة المباراة #${matchId}: (${s1} - ${s2}).`);
  saveState();
  showToast("✅ تم إرسال النتيجة وهي بانتظار الاعتماد.");
};

window.disputeMatchScore = function(matchId) {
  const activePlayer = getActivePlayerSession();
  const isAdmin = requireAdmin(false);
  const m = state.matches.find(x => x.id === matchId);
  if (!m) return;

  if (!isAdmin && (!activePlayer || (m.p1 !== activePlayer.code && m.p2 !== activePlayer.code))) {
    return alert("⛔ يمكنك الاعتراض على نتيجة مباراتك فقط.");
  }

  if (m.locked) {
    return alert("🔒 هذه المباراة مقفلة ولا يمكن الاعتراض عليها بعد الاعتماد.");
  }

  if (m.status !== "reported" && m.status !== "disputed") {
    return alert("⚠️ يمكن الاعتراض فقط بعد إرسال نتيجة للمباراة.");
  }

  const reason = prompt("ما سبب الاعتراض على هذه النتيجة؟");
  if (!reason || !reason.trim()) return;
  m.status = "disputed";
  m.disputeReason = reason.trim();
  addLog(`⚠️ اعتراض على نتيجة المباراة #${matchId}: ${reason.trim()}`);
  saveState();
  showToast("✅ تم تسجيل الاعتراض وإرساله إلى المنظم.");
};

window.setMatchTimingAndPolicy = function(matchId) {
  if (!requireAdmin()) return;
  const m = state.matches.find(x => x.id === matchId);
  if (!m) return;
  const kickInp = document.getElementById(`kickoff_${matchId}`);
  const dlInp = document.getElementById(`deadline_${matchId}`);
  const autoChk = document.getElementById(`autoconfirm_${matchId}`);
  if (kickInp) m.kickoffAt = kickInp.value;
  if (dlInp) m.deadlineMinutes = Math.max(1, parseInt(dlInp.value, 10) || 30);
  if (autoChk) m.autoConfirmEnabled = Boolean(autoChk.checked);
  addLog(`تحديث توقيت ومهلة المباراة #${matchId} (${m.deadlineMinutes} د).`);
  saveState();
};

window.toggleMatchLock = function(matchId) {
  if (!requireAdmin()) return;
  const m = state.matches.find(x => x.id === matchId);
  if (!m) return;
  m.locked = !m.locked;
  addLog(m.locked ? `قفل المباراة #${matchId}.` : `فتح قفل المباراة #${matchId}.`);
  saveState();
};

window.setKnockoutWinner = function(idx, winnerName) {
  if (!requireAdmin()) return;
  const match = state.knockout[idx];
  if (!match) return;
  match.winner = winnerName;
  match.score = `المتأهل: ${winnerName}`;
  if (idx === 0 && state.knockout[2]) state.knockout[2].p1 = winnerName;
  if (idx === 1 && state.knockout[2]) state.knockout[2].p2 = winnerName;
  addLog(`تأهيل ${winnerName} في ${match.round}.`);
  saveState();
};

window.scheduleMaintenanceWindow = function() {
  if (!requireAdmin()) return;
  const val = document.getElementById("scheduledUpdateAtInput")?.value || "";
  state.scheduledUpdateAt = val;
  addLog(val ? `جدولة تحديث البطولة في: ${val.replace("T", " ")}` : "إلغاء جدولة التحديث.");
  saveState();
};

window.triggerAppUpdateLock = function() {
  if (!requireAdmin()) return;
  const msg = (document.getElementById("updateMsgInput")?.value || "").trim();
  const minsRaw = parseInt(document.getElementById("updateDurationMinutes")?.value || "0", 10);
  const mins = isNaN(minsRaw) || minsRaw < 0 ? 0 : minsRaw;

  if (msg) state.updateMsg = msg;
  state.updateMode = true;
  state.appOnline = false;
  state.scheduledUpdateAt = "";
  state.updateEndsAt = mins > 0 ? Date.now() + mins * 60 * 1000 : 0;

  addLog(mins > 0
    ? `تفعيل وضع التحديث لمدة ${mins} دقيقة (فتح تلقائي عند انتهاء الوقت).`
    : "تفعيل وضع التحديث وإغلاق التطبيق مؤقتاً للاعبين."
  );
  saveState();
};

window.toggleAppPower = function(status) {
  if (!requireAdmin()) return;
  state.appOnline = Boolean(status);
  if (status) {
    state.updateMode = false;
    state.updateEndsAt = 0;
  }
  addLog(status ? "تشغيل التطبيق." : "إيقاف التطبيق.");
  saveState();
};

window.toggleChatFeature = function() {
  if (!requireAdmin()) return;
  state.chatEnabled = !state.chatEnabled;
  addLog(state.chatEnabled ? "تفعيل مراسلات اللاعبين." : "إيقاف مراسلات اللاعبين.");
  saveState();
};

window.resetHighScoreRecord = function() {
  if (!requireAdmin()) return;
  state.highScoreRecord = { score: 0, playerName: "", ingameName: "", avatar: "" };
  addLog("تصفير الرقم القياسي للعبة.");
  saveState();
};

window.setTournamentStage = function(stage) {
  if (!requireAdmin()) return;
  state.tournamentStage = stage;
  addLog(`تغيير مرحلة البطولة إلى: ${stage}.`);
  saveState();
};

window.exportTournamentReport = function() {
  if (!requireAdmin()) return;
  const gA = computeStandings("A");
  const gB = computeStandings("B");
  const lines = [
    `تقرير بطولة: ${state.tournamentName} (${state.tournamentStage})`,
    `تاريخ التصدير: ${new Date().toLocaleString("ar-MA")}`,
    `عدد اللاعبين: ${state.players.length} | عدد المباريات: ${state.matches.length}`,
    "--- ترتيب المجموعة A ---",
    ...gA.map((r, i) => `${i + 1}. ${r.name} (${r.code}) - نقاط: ${r.pts} | ف:${r.w} ت:${r.d} خ:${r.l}`),
    "--- ترتيب المجموعة B ---",
    ...gB.map((r, i) => `${i + 1}. ${r.name} (${r.code}) - نقاط: ${r.pts} | ف:${r.w} ت:${r.d} خ:${r.l}`)
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `chaoui-pro-report-${Date.now()}.txt`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("✅ تم تنزيل تقرير البطولة.");
};

window.updateTournamentName = function() {
  if (!requireAdmin()) return;
  const name = document.getElementById("tournamentNameInput").value.trim();
  if (!name) return;
  state.tournamentName = name;
  document.getElementById("tournamentNameInput").value = "";
  addLog(`تغيير اسم البطولة إلى: ${name}.`);
  saveState();
};

window.updateBanner = function() {
  if (!requireAdmin()) return;
  const txt = document.getElementById("bannerInput").value.trim();
  if (!txt) return;
  state.bannerText = "📢 " + txt;
  document.getElementById("bannerInput").value = "";
  addLog("تحديث شريط الإعلانات.");
  saveState();
};

window.publishNewsItem = function() {
  if (!requireAdmin()) return;
  const title = document.getElementById("newsTitleInput").value.trim();
  const body = document.getElementById("newsBodyInput").value.trim();
  const targetGroup = document.getElementById("newsTargetGroupSelect")?.value || "ALL";
  const pinned = Boolean(document.getElementById("newsPinnedCheck")?.checked);
  if (!title || !body) return alert("اكتب عنوان الخبر وتفاصيله!");
  state.news.unshift({
    id: Date.now(),
    title,
    body,
    targetGroup,
    pinned,
    date: new Date().toLocaleDateString("ar-MA"),
    reactions: {}
  });
  if (state.news.length > 30) state.news.pop();
  document.getElementById("newsTitleInput").value = "";
  document.getElementById("newsBodyInput").value = "";
  if (document.getElementById("newsPinnedCheck")) document.getElementById("newsPinnedCheck").checked = false;
  addLog(`نشر خبر (${targetGroup}): ${title}${pinned ? " [مثبت]" : ""}`);
  saveState();
};

window.changeAdminCode = function() {
  if (!requireAdmin()) return;
  const newCode = document.getElementById("newAdminCodeInput").value.trim();
  if (!newCode || newCode.length < 4) return alert("أدخل كوداً من 4 أحرف أو أرقام على الأقل!");
  state.adminCode = newCode;
  document.getElementById("newAdminCodeInput").value = "";
  addLog("تغيير كود المنظم.");
  saveState();
  showToast("✅ تم تغيير كود المنظم بنجاح!");
};

window.toggleRegistrationLock = function() {
  if (!requireAdmin()) return;
  state.registrationOpen = !state.registrationOpen;
  addLog(state.registrationOpen ? "فتح التسجيل." : "قفل التسجيل.");
  saveState();
};

window.toggleRulesVisibility = function() {
  if (!requireAdmin()) return;
  state.rulesVisible = !state.rulesVisible;
  addLog(state.rulesVisible ? "إظهار القواعد للاعبين." : "إخفاء القواعد عن اللاعبين.");
  saveState();
};

window.saveTournamentRules = function() {
  if (!requireAdmin()) return;
  const txt = document.getElementById("rulesEditorInput").value.trim();
  if (!txt) return alert("اكتب نص القواعد أولاً!");
  state.rulesText = txt;
  addLog("تحديث قواعد البطولة.");
  saveState();
  showToast("✅ تم حفظ القواعد بنجاح!");
};

window.sendPlayerAlert = function() {
  if (!requireAdmin()) return;
  const code = document.getElementById("alertPlayerSelect").value;
  const msg = document.getElementById("alertMessageInput").value.trim();
  if (!code || !msg) return alert("اختر اللاعب واكتب التنبيه!");
  state.alerts[code] = msg;
  recordPlayerAlertHistory(code, msg);
  document.getElementById("alertMessageInput").value = "";
  addLog(`تنبيه للاعب ${code}: ${msg}`);
  saveState();
};

window.clearPlayerAlert = function() {
  if (!requireAdmin()) return;
  const code = document.getElementById("alertPlayerSelect").value;
  if (code && state.alerts[code]) {
    delete state.alerts[code];
    addLog(`مسح تنبيه اللاعب ${code}.`);
    saveState();
  }
};

window.blockPairScores = function() {
  if (!requireAdmin()) return;
  const p1 = document.getElementById("blockP1Select").value;
  const p2 = document.getElementById("blockP2Select").value;
  const reason = (document.getElementById("blockReasonInput").value || "").trim() || "غياب المصداقية";
  if (!p1 || !p2 || p1 === p2) return alert("اختر لاعبين مختلفين!");

  state.blockedPairs = state.blockedPairs.filter(b =>
    !((b.p1 === p1 && b.p2 === p2) || (b.p1 === p2 && b.p2 === p1))
  );
  state.blockedPairs.push({ p1, p2, reason });
  document.getElementById("blockReasonInput").value = "";
  addLog(`⛔ إيقاف الطرفين ${p1} و ${p2} من إدخال النتائج (${reason}).`);
  saveState();
};

window.unblockPairAt = function(idx) {
  if (!requireAdmin()) return;
  const removed = state.blockedPairs[idx];
  state.blockedPairs.splice(idx, 1);
  if (removed) addLog(`فك إيقاف إدخال النتائج بين ${removed.p1} و ${removed.p2}.`);
  saveState();
};

window.clearBlockedPairs = function() {
  if (!requireAdmin()) return;
  state.blockedPairs = [];
  addLog("فك جميع إيقافات إدخال النتائج.");
  saveState();
};

window.setPlayerGroup = function(code, group) {
  if (!requireAdmin()) return;
  const p = state.players.find(x => x.code === code);
  if (!p) return;
  p.group = group;
  addLog(`تغيير مجموعة اللاعب ${p.name} (${p.code}) إلى المجموعة ${group}.`);
  saveState();
};

window.movePlayerAndSyncMatches = function() {
  if (!requireAdmin()) return;
  const code = document.getElementById("movePlayerSelect")?.value;
  const targetGroup = document.getElementById("moveTargetGroupSelect")?.value || "A";
  const p = state.players.find(x => x.code === code);
  if (!p) return;
  p.group = targetGroup;

  state.matches = state.matches.filter(m => !(m.status !== "confirmed" && (m.p1 === code || m.p2 === code)));
  const peers = state.players.filter(x => x.group === targetGroup && x.code !== code && !x.eliminated);
  let nextId = state.matches.reduce((max, x) => Math.max(max, Number(x.id) || 0), 300) + 1;
  peers.forEach(peer => {
    state.matches.push({
      id: nextId++,
      group: targetGroup,
      p1: code,
      p2: peer.code,
      s1: null,
      s2: null,
      kickoffAt: "",
      deadlineMinutes: 30,
      autoConfirmEnabled: false,
      reportedAt: 0,
      proofNote: "",
      locked: false,
      disputeReason: "",
      status: "pending"
    });
  });

  addLog(`🚚 نقل ${p.name} (${code}) إلى المجموعة ${targetGroup} وتحديث مبارياته المعلقة.`);
  saveState();
};

window.fillEditPlayerForm = function() {
  const code = document.getElementById("editPlayerSelect")?.value;
  const p = state.players.find(x => x.code === code);
  if (!p) return;
  if (document.getElementById("editPlayerNameInput")) document.getElementById("editPlayerNameInput").value = p.name || "";
  if (document.getElementById("editPlayerIngameInput")) document.getElementById("editPlayerIngameInput").value = p.ingameName || "";
  if (document.getElementById("editPlayerWaInput")) document.getElementById("editPlayerWaInput").value = p.whatsapp || "";
};

window.saveEditedPlayerInfo = function() {
  if (!requireAdmin()) return;
  const code = document.getElementById("editPlayerSelect")?.value;
  const p = state.players.find(x => x.code === code);
  if (!p) return;
  const nName = (document.getElementById("editPlayerNameInput")?.value || "").trim();
  const nIngame = (document.getElementById("editPlayerIngameInput")?.value || "").trim();
  const nWa = (document.getElementById("editPlayerWaInput")?.value || "").trim();
  if (nName) p.name = nName;
  if (nIngame) p.ingameName = nIngame;
  if (nWa) p.whatsapp = nWa;
  addLog(`✏️ تعديل بيانات اللاعب (${code}): ${p.name} — ${p.ingameName}.`);
  saveState();
  showToast("✅ تم تحديث بيانات اللاعب.");
};

window.toggleSuspendPlayer = function(code) {
  if (!requireAdmin()) return;
  const p = state.players.find(x => x.code === code);
  if (!p) return;
  p.suspended = !p.suspended;
  addLog(p.suspended ? `⏸️ إيقاف مؤقت لحساب ${p.name} (${code}).` : `▶️ إعادة تفعيل حساب ${p.name} (${code}).`);
  saveState();
};

window.toggleEliminatePlayer = function(code) {
  if (!requireAdmin()) return;
  const p = state.players.find(x => x.code === code);
  if (!p) return;
  p.eliminated = !p.eliminated;
  addLog(p.eliminated ? `إقصاء ${p.name} (${p.code}).` : `إعادة ${p.name} (${p.code}).`);
  saveState();
};

window.removePlayer = function(code) {
  if (!requireAdmin()) return;
  state.players = state.players.filter(p => p.code !== code);
  addLog(`حذف اللاعب ${code}.`);
  saveState();
};

window.adminConfirmMatch = function(matchId) {
  if (!requireAdmin()) return;
  const m = state.matches.find(x => x.id === matchId);
  if (m) {
    const inp1 = document.getElementById(`adm_s1_${matchId}`);
    const inp2 = document.getElementById(`adm_s2_${matchId}`);
    if (inp1 && inp2) {
      const s1 = parseInt(inp1.value, 10);
      const s2 = parseInt(inp2.value, 10);
      if (!isNaN(s1) && !isNaN(s2)) { m.s1 = s1; m.s2 = s2; }
    }
    m.disputeReason = "";
    m.status = "confirmed";
    m.locked = true;
    addLog(`اعتماد وقفل نتيجة #${matchId}: (${m.s1} - ${m.s2}).`);
    saveState();
  }
};

window.autoDistributeGroups = function() {
  if (!requireAdmin()) return;
  const active = state.players.filter(p => !p.eliminated);
  const shuffled = [...active].sort(() => Math.random() - 0.5);
  shuffled.forEach((p, idx) => { p.group = idx % 2 === 0 ? "A" : "B"; });
  addLog("قرعة وتوزيع تلقائي على المجموعات.");
  saveState();
};

window.generateGroupMatches = function(doubleRound = false) {
  if (!requireAdmin()) return;
  const newMatches = [];
  let matchCounter = 200;
  ["A", "B"].forEach(g => {
    const gp = state.players.filter(p => p.group === g && !p.eliminated);
    for (let i = 0; i < gp.length; i++) {
      for (let j = i + 1; j < gp.length; j++) {
        newMatches.push({
          id: matchCounter++,
          group: g,
          p1: gp[i].code,
          p2: gp[j].code,
          s1: null,
          s2: null,
          kickoffAt: "",
          deadlineMinutes: 30,
          autoConfirmEnabled: false,
          reportedAt: 0,
          proofNote: "",
          locked: false,
          disputeReason: "",
          status: "pending"
        });
        if (doubleRound) {
          newMatches.push({
            id: matchCounter++,
            group: g,
            p1: gp[j].code,
            p2: gp[i].code,
            s1: null,
            s2: null,
            kickoffAt: "",
            deadlineMinutes: 30,
            autoConfirmEnabled: false,
            reportedAt: 0,
            proofNote: "",
            locked: false,
            disputeReason: "",
            status: "pending"
          });
        }
      }
    }
  });
  if (!newMatches.length) return alert("أضف لاعبين في المجموعات أولاً!");
  state.matches = newMatches;
  addLog(doubleRound ? "توليد مباريات المجموعات (ذهاب وإياب)." : "توليد مباريات المجموعات (ذهاب).");
  saveState();
};

window.generateKnockoutFromGroups = function() {
  if (!requireAdmin()) return;
  const gA = computeStandings("A").filter(p => !p.eliminated);
  const gB = computeStandings("B").filter(p => !p.eliminated);
  state.knockout = [
    { id: 0, round: "نصف النهائي 1", p1: gA[0] ? `${gA[0].name} (${gA[0].ingameName})` : "أول A", p2: gB[1] ? `${gB[1].name} (${gB[1].ingameName})` : "ثاني B", winner: "", score: "جاهز للعب" },
    { id: 1, round: "نصف النهائي 2", p1: gB[0] ? `${gB[0].name} (${gB[0].ingameName})` : "أول B", p2: gA[1] ? `${gA[1].name} (${gA[1].ingameName})` : "ثاني A", winner: "", score: "جاهز للعب" },
    { id: 2, round: "النهائي الكبير 🏆", p1: "الفائز 1", p2: "الفائز 2", winner: "", score: "قريباً" }
  ];
  addLog("توليد الأدوار الإقصائية من المجموعات.");
  saveState();
};

window.resetAllDemoData = function() {
  if (!requireAdmin()) return;
  if (!confirm("هل تريد استرجاع البيانات الافتراضية؟ سيتم استبدال حالة البطولة الحالية.")) return;
  const preservedAdminCode = state.adminCode;
  localStorage.removeItem("chaoui_pro_cache");
  state = normalizeState({
    ...structuredClone(DEFAULT_STATE),
    adminCode: preservedAdminCode || DEFAULT_STATE.adminCode
  });
  saveState();
};

function computeStandings(groupName) {
  const groupPlayers = state.players.filter(p => p.group === groupName);
  const stats = {};
  groupPlayers.forEach(p => {
    stats[p.code] = { ...p, mp: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 };
  });

  state.matches.filter(m => m.group === groupName && m.status === "confirmed").forEach(m => {
    const a = stats[m.p1], b = stats[m.p2];
    if (!a || !b) return;
    a.mp++; b.mp++;
    a.gf += Number(m.s1 || 0); a.ga += Number(m.s2 || 0);
    b.gf += Number(m.s2 || 0); b.ga += Number(m.s1 || 0);
    if (m.s1 > m.s2) { a.w++; a.pts += 3; b.l++; }
    else if (m.s1 < m.s2) { b.w++; b.pts += 3; a.l++; }
    else { a.d++; b.d++; a.pts += 1; b.pts += 1; }
  });

  return Object.values(stats).sort((x, y) => y.pts - x.pts || (y.gf - y.ga) - (x.gf - x.ga) || y.gf - x.gf);
}

function getPlayerCredibilityStats(code) {
  const pMatches = state.matches.filter(m => m.p1 === code || m.p2 === code);
  const confirmed = pMatches.filter(m => m.status === "confirmed").length;
  const disputed = pMatches.filter(m => m.status === "disputed").length;
  const score = Math.max(0, Math.min(100, 100 - disputed * 20 + confirmed * 3));
  return { confirmed, disputed, score };
}

function stopMiniGame() {
  if (gameLoopId) {
    cancelAnimationFrame(gameLoopId);
    gameLoopId = null;
  }
}

window.startMiniGame = function(playerCode) {
  stopMiniGame();
  const canvas = document.getElementById("miniGameCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  canvas.width = 520;
  canvas.height = 245;

  gameState = {
    playerCode,
    score: 0,
    playerX: canvas.width / 2,
    items: [],
    spawnTick: 0,
    over: false
  };

  const moveHandler = (clientX) => {
    if (!gameState || gameState.over) return;
    const rect = canvas.getBoundingClientRect();
    const relX = ((clientX - rect.left) / rect.width) * canvas.width;
    gameState.playerX = Math.max(26, Math.min(canvas.width - 26, relX));
  };

  canvas.onmousemove = (e) => moveHandler(e.clientX);
  canvas.ontouchmove = (e) => {
    if (e.touches && e.touches[0]) moveHandler(e.touches[0].clientX);
  };
  window.onkeydown = (e) => {
    if (!gameState || gameState.over) return;
    if (e.key === "ArrowLeft") gameState.playerX = Math.max(26, gameState.playerX - 24);
    if (e.key === "ArrowRight") gameState.playerX = Math.min(canvas.width - 26, gameState.playerX + 24);
  };

  function step() {
    if (!gameState) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "rgba(245,185,33,0.16)";
    ctx.strokeRect(12, 12, canvas.width - 24, canvas.height - 24);
    ctx.beginPath();
    ctx.arc(canvas.width / 2, canvas.height / 2, 34, 0, Math.PI * 2);
    ctx.stroke();

    if (!gameState.over) {
      gameState.spawnTick++;
      if (gameState.spawnTick % 24 === 0) {
        const isStar = Math.random() < 0.72;
        gameState.items.push({
          x: 28 + Math.random() * (canvas.width - 56),
          y: 16,
          vy: 2.3 + Math.min(3.5, gameState.score * 0.06),
          isStar
        });
      }

      for (let i = gameState.items.length - 1; i >= 0; i--) {
        const it = gameState.items[i];
        it.y += it.vy;

        ctx.beginPath();
        ctx.arc(it.x, it.y, 10, 0, Math.PI * 2);
        ctx.fillStyle = it.isStar ? "#ffd34d" : "#ff3b5c";
        ctx.fill();

        const dx = Math.abs(it.x - gameState.playerX);
        const dy = Math.abs(it.y - (canvas.height - 28));
        if (dx < 26 && dy < 18) {
          gameState.items.splice(i, 1);
          if (it.isStar) {
            gameState.score += 10;
          } else {
            gameState.over = true;
            finalizeGameScore(gameState.playerCode, gameState.score);
            break;
          }
          continue;
        }

        if (it.y > canvas.height + 15) {
          gameState.items.splice(i, 1);
        }
      }
    }

    ctx.fillStyle = "#f5b921";
    ctx.beginPath();
    ctx.roundRect(gameState.playerX - 24, canvas.height - 34, 48, 14, 7);
    ctx.fill();

    ctx.fillStyle = "#faf7f0";
    ctx.font = "bold 15px Tahoma";
    ctx.fillText(`النقاط: ${gameState.score}`, 22, 32);

    if (gameState.over) {
      ctx.fillStyle = "rgba(7, 6, 3, 0.82)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#ffd34d";
      ctx.font = "bold 20px Tahoma";
      ctx.fillText(`انتهت الجولة — نتيجتك: ${gameState.score}`, canvas.width / 2 - 115, canvas.height / 2 - 6);
      ctx.fillStyle = "#e6dec8";
      ctx.font = "13px Tahoma";
      ctx.fillText("اضغط «بدء جولة جديدة» للعب مرة أخرى", canvas.width / 2 - 110, canvas.height / 2 + 22);
      stopMiniGame();
      return;
    }

    gameLoopId = requestAnimationFrame(step);
  }

  step();
};

function finalizeGameScore(playerCode, finalScore) {
  const currentBest = Number(state.highScoreRecord?.score || 0);
  if (finalScore > currentBest) {
    const p = state.players.find(x => x.code === playerCode);
    state.highScoreRecord = {
      score: finalScore,
      playerName: p ? p.name : playerCode,
      ingameName: p ? p.ingameName : "",
      avatar: p ? getPlayerAvatar(p) : DEFAULT_AVATAR
    };
    addLog(`🏅 رقم قياسي جديد في اللعبة (${finalScore}) بواسطة ${p ? p.name : playerCode}!`);
    saveState();
  }
}

window.switchTab = function(tabId) {
  if (tabId === "adminTab" && !requireAdmin()) return;
  if (tabId !== "playerTab" || activePlayerSubView !== "game") stopMiniGame();
  activeTabId = tabId;
  renderAll();
};

window.switchAdminSection = function(secId, btn) {
  if (!requireAdmin()) return;
  activeAdminSection = secId;
  document.querySelectorAll(".admin-section").forEach(el => el.classList.add("hidden"));
  document.querySelectorAll(".subtab-btn").forEach(el => el.classList.remove("active"));
  const sec = document.getElementById(secId);
  if (sec) sec.classList.remove("hidden");
  if (btn) btn.classList.add("active");
};

function applyActiveTabUI(isAdmin) {
  if (activeTabId === "adminTab" && !isAdmin) activeTabId = "homeTab";
  document.querySelectorAll(".tab-content").forEach(el => el.classList.add("hidden"));
  const sec = document.getElementById(activeTabId);
  if (sec) sec.classList.remove("hidden");

  document.querySelectorAll(".top-nav-btn").forEach(b => b.classList.remove("active"));
  document.querySelectorAll(".bnav-btn").forEach(b => b.classList.remove("active"));

  if (activeTabId === "homeTab") {
    document.getElementById("topNavHome")?.classList.add("active");
    document.getElementById("bnavHome")?.classList.add("active");
  } else if (activeTabId === "playerTab") {
    document.getElementById("topNavPlayer")?.classList.add("active");
    if (activePlayerSubView === "overview") {
      document.getElementById("topNavMatches")?.classList.add("active");
      document.getElementById("bnavMatches")?.classList.add("active");
    } else if (activePlayerSubView === "news") {
      document.getElementById("topNavNews")?.classList.add("active");
      document.getElementById("bnavPlayer")?.classList.add("active");
    } else if (activePlayerSubView === "standings") {
      document.getElementById("topNavLeague")?.classList.add("active");
      document.getElementById("bnavPlayer")?.classList.add("active");
    } else if (activePlayerSubView === "chat") {
      document.getElementById("bnavChat")?.classList.add("active");
    } else if (activePlayerSubView === "more") {
      document.getElementById("bnavMore")?.classList.add("active");
    } else {
      document.getElementById("bnavPlayer")?.classList.add("active");
    }
  }

  if (isAdmin) {
    document.querySelectorAll(".admin-section").forEach(el => el.classList.add("hidden"));
    document.querySelectorAll(".subtab-btn").forEach(el => el.classList.remove("active"));
    const admSec = document.getElementById(activeAdminSection);
    if (admSec) admSec.classList.remove("hidden");
    const subMap = {
      admGroupsSec: 0,
      admKnockoutSec: 1,
      admPlayersSec: 2,
      admDisputesSec: 3,
      admSettingsSec: 4,
      admMusicSec: 5
    };
    const subBtns = document.querySelectorAll(".subtab-btn");
    if (subBtns[subMap[activeAdminSection]]) subBtns[subMap[activeAdminSection]].classList.add("active");
  }
}

function renderNewsFeedHTML(activePlayer) {
  const visibleNews = state.news
    .filter(n => !n.targetGroup || n.targetGroup === "ALL" || !activePlayer || activePlayer.group === n.targetGroup)
    .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));

  if (!visibleNews.length) {
    return `<p class="hint">لا توجد أخبار منشورة حالياً.</p>`;
  }

  return visibleNews.map(n => {
    const reactions = n.reactions && typeof n.reactions === "object" ? n.reactions : {};
    const myReaction = activePlayer ? reactions[activePlayer.code] : "";

    const counts = {};
    NEWS_EMOJIS.forEach(e => { counts[e.key] = 0; });
    Object.values(reactions).forEach(val => {
      if (counts[val] !== undefined) counts[val]++;
    });

    return `
      <div class="news-item" style="${n.pinned ? "border-right-color:#ffd34d; background:rgba(245,185,33,0.08);" : ""}">
        <div class="news-title">
          <span>${n.pinned ? "📌 " : ""}${escapeHtml(n.title)}</span>
          ${n.targetGroup && n.targetGroup !== "ALL" ? `<span class="badge">مج ${escapeHtml(n.targetGroup)}</span>` : ""}
        </div>
        <div class="news-body">${escapeHtml(n.body)}</div>
        <div class="news-date">${escapeHtml(n.date || "")}</div>

        <div class="reaction-bar" aria-label="تفاعل بالإيموجي على الخبر">
          ${NEWS_EMOJIS.map(e => `
            <button
              type="button"
              class="emoji-btn ${myReaction === e.key ? "active" : ""}"
              title="${e.label}"
              onclick="reactToNews('${escapeHtml(String(n.id))}', '${e.key}')"
            >
              <span>${e.icon}</span>
              <span>${counts[e.key] || 0}</span>
            </button>
          `).join("")}
        </div>
      </div>
    `;
  }).join("");
}

function renderStandingsHTML() {
  return ["A", "B"].map(g => {
    const rows = computeStandings(g);
    return `
      <div class="card" style="margin-bottom:12px;">
        <h3>📊 المجموعة ${g}</h3>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>#</th><th class="left-cell">اللاعب</th><th>لعب</th><th>ف</th><th>ت</th><th>خ</th><th>أهداف</th><th>نقاط</th></tr>
            </thead>
            <tbody>
              ${rows.map((r, i) => `
                <tr style="${r.eliminated ? "opacity:0.45;" : ""}">
                  <td>${i + 1}</td>
                  <td class="left-cell">
                    <div class="player-chip">
                      <img class="avatar-sm" src="${escapeHtml(getPlayerAvatar(r))}" alt="p" />
                      <div>
                        <div><b>${escapeHtml(r.name)}</b> ${r.eliminated ? '<span class="badge">مُقصى</span>' : ""}</div>
                        <div style="font-size:0.74rem; color:var(--muted);">${escapeHtml(r.ingameName || "")}</div>
                      </div>
                    </div>
                  </td>
                  <td>${r.mp}</td><td>${r.w}</td><td>${r.d}</td><td>${r.l}</td>
                  <td>${r.gf}:${r.ga}</td>
                  <td style="color:var(--gold-bright); font-weight:800;">${r.pts}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }).join("");
}

function renderKnockoutHTML() {
  return state.knockout.map(k => `
    <div class="match-box">
      <div style="color:var(--gold-bright); font-weight:800; margin-bottom:6px;">${escapeHtml(k.round)}</div>
      <div class="match-line"><span>${escapeHtml(k.p1)}</span></div>
      <div class="match-line"><span>${escapeHtml(k.p2)}</span></div>
      <div class="hint" style="margin:6px 0 0 0; font-size:0.8rem;">الحالة: ${escapeHtml(k.score)}</div>
    </div>
  `).join("");
}

function renderAwardsHTML() {
  const allStats = [...computeStandings("A"), ...computeStandings("B")];
  const topScorer = [...allStats].sort((a, b) => b.gf - a.gf)[0];
  const bestDefense = [...allStats].sort((a, b) => a.ga - b.ga)[0];
  return `
    <div class="grid">
      <div class="card"><h3>👟 هداف البطولة</h3><p style="font-size:1.1rem; font-weight:800; color:var(--gold-bright); margin:0;">${topScorer ? `${escapeHtml(topScorer.name)} (${topScorer.gf} أهداف)` : "لا يوجد"}</p></div>
      <div class="card"><h3>🛡️ أقوى خط دفاع</h3><p style="font-size:1.1rem; font-weight:800; color:var(--text); margin:0;">${bestDefense ? `${escapeHtml(bestDefense.name)} (عليه ${bestDefense.ga} أهداف)` : "لا يوجد"}</p></div>
    </div>
  `;
}

function renderMoreMenuHTML(p) {
  const personalAlert = (p.notifyAlerts !== false) ? state.alerts[p.code] : "";
  return `
    <div class="card">
      <h3>☰ المزيد والخدمات الخاصة</h3>
      <p class="hint">وصول سريع لمركز المواجهة، الإحصائيات والإثبات، الأخبار، الرسائل، الإبلاغ، واللعبة.</p>

      <div class="feature-grid" style="margin-bottom:14px;">
        <button type="button" class="feature-tile" onclick="setPlayerSubView('focus')">
          <span class="ftile-ico">🎯</span>
          <span class="ftile-title">مركزي (المواجهة والفرص)</span>
          <span class="ftile-sub">المواجهة القادمة، حاسبة التأهل، والتاريخ</span>
        </button>
        <button type="button" class="feature-tile" onclick="setPlayerSubView('stats')">
          <span class="ftile-ico">📈</span>
          <span class="ftile-title">إحصائياتي وتنبيهاتي</span>
          <span class="ftile-sub">نسبة الفوز، الانضباط، وتخصيص الصفحة</span>
        </button>
        <button type="button" class="feature-tile" onclick="setPlayerSubView('proof')">
          <span class="ftile-ico">📸</span>
          <span class="ftile-title">الإثبات والدعم</span>
          <span class="ftile-sub">إرفاق إثبات نتيجة أو إبلاغ عن مشكلة</span>
        </button>
        <button type="button" class="feature-tile" onclick="setPlayerSubView('news')">
          <span class="ftile-ico">📰</span>
          <span class="ftile-title">الأخبار والتفاعل</span>
          <span class="ftile-sub">تفاعل بالإيموجي على أخبار البطولة</span>
        </button>
        <button type="button" class="feature-tile" onclick="setPlayerSubView('standings')">
          <span class="ftile-ico">🏆</span>
          <span class="ftile-title">المجموعات والصدارة</span>
          <span class="ftile-sub">الترتيب، الإقصائيات، والهدافون</span>
        </button>
        <button type="button" class="feature-tile" onclick="setPlayerSubView('game')">
          <span class="ftile-ico">🎮</span>
          <span class="ftile-title">لعبة التسلية</span>
          <span class="ftile-sub">تحدي النقاط والرقم القياسي</span>
        </button>
      </div>

      ${personalAlert ? `<div class="alert-box">🔔 تنبيهك الحالي: <b>${escapeHtml(personalAlert)}</b></div>` : ""}
    </div>
  `;
}

function renderAll() {
  const isAdmin = Boolean(currentUser && currentUser.role === "admin");
  const activePlayer = getActivePlayerSession();

  if (state.scheduledUpdateAt && !state.updateMode) {
    const schedTs = new Date(state.scheduledUpdateAt).getTime();
    if (!isNaN(schedTs) && Date.now() >= schedTs) {
      state.updateMode = true;
      state.appOnline = false;
      state.scheduledUpdateAt = "";
      addLog("بدء التحديث المجدول تلقائياً.");
      saveState();
      return;
    }
  }

  if (typeof window.applyCloudMusicState === "function") {
    window.applyCloudMusicState(state.musicPlaying, state.musicTrackIdx);
  }

  document.title = `${state.tournamentName} - Chaoui-Pro`;
  document.getElementById("headerTournamentTitle").textContent = state.tournamentName;
  document.getElementById("introTournamentTitle").textContent = state.tournamentName;
  document.getElementById("liveBanner").textContent = state.bannerText;
  document.getElementById("rulesModalContent").textContent = state.rulesText;

  const isLocked = !state.appOnline || state.updateMode;
  document.getElementById("appStatusBadge").textContent = state.updateMode
    ? "🔄 جاري التحديث"
    : state.appOnline ? "🟢 شغال" : "⛔ متوقف";

  const footerRulesBtn = document.getElementById("footerRulesBtn");
  if (footerRulesBtn) {
    footerRulesBtn.classList.toggle("hidden", !state.rulesVisible && !isAdmin);
  }

  const hasAlertForPlayer = activePlayer && (activePlayer.notifyAlerts !== false) && Boolean(state.alerts[activePlayer.code]);
  const dotEl = document.getElementById("playerTabAlertDot");
  if (dotEl) dotEl.classList.toggle("hidden", !hasAlertForPlayer);

  const maintenanceScreen = document.getElementById("maintenanceView");
  if (isLocked && !isAdmin) {
    stopMiniGame();
    maintenanceScreen.classList.toggle("is-updating", Boolean(state.updateMode));
    document.getElementById("maintenanceIcon").textContent = state.updateMode ? "🔄" : "⛔";
    document.getElementById("maintenanceHeading").textContent = state.updateMode
      ? "🔄 التطبيق قيد التحديث الآن"
      : "⛔ التطبيق متوقف مؤقتاً";
    document.getElementById("maintenanceReason").textContent = state.updateMode
      ? state.updateMsg
      : state.maintenanceMsg;
    document.getElementById("maintenanceStatePill").textContent = state.updateMode
      ? "وضع التحديث نشط"
      : "وضع الصيانة نشط";

    const countdownBox = document.getElementById("updateCountdownBox");
    if (countdownBox) {
      countdownBox.classList.toggle("hidden", !(state.updateMode && Number(state.updateEndsAt || 0) > Date.now()));
    }

    maintenanceScreen.classList.remove("hidden");
    document.getElementById("mainAppView").classList.add("hidden");
    return;
  }

  maintenanceScreen.classList.add("hidden");
  document.getElementById("mainAppView").classList.remove("hidden");

  const badge = document.getElementById("currentUserBadge");
  if (isAdmin) badge.textContent = "🛡️ المنظم";
  else if (activePlayer) badge.textContent = `🎮 ${activePlayer.name} (${activePlayer.code})`;
  else badge.textContent = "زائر";

  document.getElementById("authSection").classList.toggle("hidden", Boolean(isAdmin || activePlayer));
  document.getElementById("regLockBadge").textContent = state.registrationOpen ? "🟢 مفتوح" : "🔒 مقفل";
  document.getElementById("regClosedBox").classList.toggle("hidden", state.registrationOpen);
  document.getElementById("regFormFields").classList.toggle("hidden", !state.registrationOpen);
  document.getElementById("tabAdminBtn").classList.toggle("hidden", !isAdmin);

  // 1. بطاقة حالة البطولة في الرئيسية
  const stageEl = document.getElementById("homeStageBanner");
  if (stageEl) {
    stageEl.innerHTML = `
      <div>
        <div style="font-weight:900; color:var(--gold-bright);">🏆 المرحلة الحالية: ${escapeHtml(state.tournamentStage || "المجموعات")}</div>
        <div class="hint" style="margin:2px 0 0 0;">المشاركون: <b>${state.players.length}</b> · التسجيل: <b>${state.registrationOpen ? "مفتوح" : "مقفل"}</b>${state.scheduledUpdateAt ? ` · تحديث مجدول: <b>${escapeHtml(state.scheduledUpdateAt.replace("T", " "))}</b>` : ""}</div>
      </div>
      <span class="badge">${escapeHtml(state.tournamentStage || "المجموعات")}</span>
    `;
  }

  // 2. شريط الأخبار والمواعيد المباشرة في الرئيسية
  const liveFeedEl = document.getElementById("homeLiveFeedCard");
  if (liveFeedEl) {
    const latestNews = state.news[0];
    const nextMatch = state.matches.find(m => m.status !== "confirmed");
    const lastConfirmed = [...state.matches].reverse().find(m => m.status === "confirmed");
    liveFeedEl.innerHTML = `
      <h3>⚡ نبض البطولة المباشر</h3>
      <div class="status-cards-grid">
        <div class="status-mini-box">
          <div class="status-mini-label">آخر خبر</div>
          <div class="status-mini-val">${latestNews ? escapeHtml(latestNews.title) : "لا توجد أخبار"}</div>
        </div>
        <div class="status-mini-box">
          <div class="status-mini-label">أقرب مواجهة قادمة</div>
          <div class="status-mini-val">${nextMatch ? `${escapeHtml(nextMatch.p1)} vs ${escapeHtml(nextMatch.p2)}${nextMatch.kickoffAt ? ` (${escapeHtml(nextMatch.kickoffAt.replace("T", " "))})` : ""}` : "لا توجد مواجهة معلقة"}</div>
        </div>
        <div class="status-mini-box">
          <div class="status-mini-label">آخر نتيجة معتمدة</div>
          <div class="status-mini-val">${lastConfirmed ? `${escapeHtml(lastConfirmed.p1)} (${lastConfirmed.s1} - ${lastConfirmed.s2}) ${escapeHtml(lastConfirmed.p2)}` : "لم تُعتمد نتائج بعد"}</div>
        </div>
      </div>
    `;
  }

  const rec = state.highScoreRecord || {};
  const recEl = document.getElementById("homeRecordBanner");
  if (recEl) {
    if (Number(rec.score || 0) > 0) {
      recEl.innerHTML = `
        <div class="player-chip">
          <img class="avatar-md" src="${escapeHtml(rec.avatar || DEFAULT_AVATAR)}" alt="record" />
          <div>
            <div style="font-weight:900; color:var(--gold-bright);">🏅 الرقم القياسي للتحدي الترفيهي: ${rec.score} نقطة</div>
            <div class="hint" style="margin:2px 0 0 0;">المحطم: <b>${escapeHtml(rec.playerName)}</b> ${rec.ingameName ? `(${escapeHtml(rec.ingameName)})` : ""}</div>
          </div>
        </div>
        <span class="badge">🔥 رقم قياسي نشط</span>
      `;
    } else {
      recEl.innerHTML = `
        <div>
          <div style="font-weight:800; color:var(--text);">🏅 تحدي الرقم القياسي للتسلية</div>
          <div class="hint" style="margin:2px 0 0 0;">ادخل إلى صفحتك وجرب تحطيم الرقم القياسي ليظهر اسمك وصورتك هنا!</div>
        </div>
        <span class="badge">0 نقطة مسجلة</span>
      `;
    }
  }

  const upcomingBox = document.getElementById("homeUpcomingMatchesBox");
  if (upcomingBox) {
    const upcomingPool = activePlayer
      ? state.matches.filter(m => (m.p1 === activePlayer.code || m.p2 === activePlayer.code) && m.status !== "confirmed")
      : state.matches.filter(m => m.status !== "confirmed");

    if (upcomingPool.length) {
      upcomingBox.innerHTML = upcomingPool.slice(0, 3).map(m => {
        const a = state.players.find(x => x.code === m.p1);
        const b = state.players.find(x => x.code === m.p2);
        return `
          <div class="match-box" style="margin-bottom:8px;">
            <div class="match-line">
              <span><b>${escapeHtml(a ? a.name : m.p1)}</b> vs <b>${escapeHtml(b ? b.name : m.p2)}</b></span>
              <span class="badge">مج ${escapeHtml(m.group)} · ${m.kickoffAt ? escapeHtml(m.kickoffAt.replace("T", " ")) : "بانتظار اللعب"}</span>
            </div>
          </div>
        `;
      }).join("");
    } else {
      upcomingBox.innerHTML = `<div class="match-box" style="margin-bottom:0;"><div class="hint" style="margin:0;">🕒 لا توجد مباراة قادمة حالياً، بانتظار جدولة المباريات.</div></div>`;
    }
  }

  // 3. لوحة المتصدرين والهدافين السريعة في الرئيسية
  const leadersBox = document.getElementById("homeLeadersBox");
  if (leadersBox) {
    const allStats = [...computeStandings("A"), ...computeStandings("B")];
    const topPts = [...allStats].sort((a, b) => b.pts - a.pts || b.gf - a.gf)[0];
    const topGoals = [...allStats].sort((a, b) => b.gf - a.gf)[0];
    leadersBox.innerHTML = `
      <div class="match-box" style="margin-bottom:8px;">
        <div class="match-line">
          <span>👑 المتصدر حالياً</span>
          <span class="badge" style="color:var(--gold-bright);">${topPts ? `${escapeHtml(topPts.name)} (${topPts.pts} ن)` : "لا يوجد"}</span>
        </div>
      </div>
      <div class="match-box" style="margin-bottom:0;">
        <div class="match-line">
          <span>⚽ الهداف الأبرز</span>
          <span class="badge">${topGoals ? `${escapeHtml(topGoals.name)} (${topGoals.gf} أهداف)` : "لا يوجد"}</span>
        </div>
      </div>
    `;
  }

  const pWork = document.getElementById("playerWorkspace");
  if (activePlayer) {
    const p = activePlayer;
    const myMatches = state.matches.filter(m => m.p1 === p.code || m.p2 === p.code);
    const confirmedCount = myMatches.filter(m => m.status === "confirmed").length;
    const disputedCount = myMatches.filter(m => m.status === "disputed").length;
    const personalAlert = (p.notifyAlerts !== false) ? state.alerts[p.code] : "";
    const alertHist = state.personalAlertsHistory[p.code] || [];
    const cred = getPlayerCredibilityStats(p.code);
    let wins = 0, draws = 0, losses = 0, goals = 0, conceded = 0;

    myMatches.filter(m => m.status === "confirmed").forEach(m => {
      const myG = Number(m.p1 === p.code ? m.s1 : m.s2) || 0;
      const opG = Number(m.p1 === p.code ? m.s2 : m.s1) || 0;
      goals += myG;
      conceded += opG;
      if (myG > opG) wins++;
      else if (myG < opG) losses++;
      else draws++;
    });

    const playedCount = wins + draws + losses;
    const winRate = playedCount ? Math.round((wins / playedCount) * 100) : 0;
    const avgGoals = playedCount ? (goals / playedCount).toFixed(1) : "0.0";

    const nextMyMatch = myMatches.find(m => m.status !== "confirmed");
    const nextOpCode = nextMyMatch ? (nextMyMatch.p1 === p.code ? nextMyMatch.p2 : nextMyMatch.p1) : "";
    const nextOp = state.players.find(x => x.code === nextOpCode);
    const h2hMatches = nextOpCode
      ? myMatches.filter(m => m.status === "confirmed" && (m.p1 === nextOpCode || m.p2 === nextOpCode))
      : [];

    const groupRows = computeStandings(p.group);
    const myRankIdx = groupRows.findIndex(r => r.code === p.code);
    const secondPlace = groupRows[1];
    const ptsGapToSecond = secondPlace && myRankIdx > 1 ? Math.max(0, (secondPlace.pts - (groupRows[myRankIdx]?.pts || 0)) + 1) : 0;

    const filteredMatches = myMatches.filter(m => {
      if (matchFilterMode === "upcoming") return m.status !== "confirmed";
      if (matchFilterMode === "completed") return m.status === "confirmed";
      return true;
    });

    const otherPlayers = state.players.filter(x => x.code !== p.code);
    if (!selectedChatPeerCode && otherPlayers[0]) selectedChatPeerCode = otherPlayers[0].code;
    const peerObj = otherPlayers.find(x => x.code === selectedChatPeerCode) || otherPlayers[0] || null;
    const activePeerCode = peerObj ? peerObj.code : "";

    const threadMessages = state.messages.filter(m =>
      (m.from === p.code && m.to === activePeerCode) ||
      (m.from === activePeerCode && m.to === p.code)
    );

    const bestScoreVal = state.highScoreRecord?.playerName === p.name ? state.highScoreRecord.score : 0;
    const computedLevel = Math.max(1, Math.floor((wins * 100 + goals * 25 + Number(bestScoreVal || 0)) / 100) + 1);

    pWork.innerHTML = `
      <div class="card" style="margin-bottom:14px;">
        ${personalAlert ? `<div class="alert-box">🚨 تنبيه من المنظم: ${escapeHtml(personalAlert)}</div>` : ""}
        ${p.eliminated ? `<div class="alert-box danger-box">⛔ تم إقصاؤك من البطولة بقرار المنظم.</div>` : ""}

        <div class="match-line">
          <div class="player-chip">
            <img class="avatar-lg" src="${escapeHtml(getPlayerAvatar(p))}" alt="avatar" />
            <div>
              <h3 style="margin:0;">${escapeHtml(p.name)} <span class="badge">${escapeHtml(p.ingameName)}</span> <span class="badge">مج ${escapeHtml(p.group)}</span> <span class="badge">🛡️ انضباط ${cred.score}%</span></h3>
              <div class="hint" style="margin:4px 0 0 0;">المعرف: <code>${escapeHtml(p.code)}</code> · المستوى: <b>Level ${computedLevel}</b> · واتساب: <code>${escapeHtml(p.whatsapp)}</code></div>
            </div>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="btn-ghost btn-sm" onclick="copyPlayerCode('${p.code}')">📋 نسخ الكود</button>
            <label class="btn-blue btn-sm" style="cursor:pointer;">
              📷 صورة من الهاتف
              <input type="file" accept="image/*" style="display:none;" onchange="handleAvatarUpload(this, '${p.code}')" />
            </label>
          </div>
        </div>

        <div style="margin-top:10px;">
          <span class="stat-pill">🏆 فوز: <b style="color:var(--gold-bright);">${wins}</b></span>
          <span class="stat-pill">🤝 تعادل: <b>${draws}</b></span>
          <span class="stat-pill">❌ خسارة: <b style="color:var(--danger);">${losses}</b></span>
          <span class="stat-pill">⚽ أهدافك: <b>${goals}</b></span>
        </div>

        <div class="admin-subtabs" style="margin-top:12px; margin-bottom:0;">
          <button type="button" class="subtab-btn ${activePlayerSubView === "dashboard" ? "active" : ""}" onclick="setPlayerSubView('dashboard')">⚡ حالتي الآن</button>
          <button type="button" class="subtab-btn ${activePlayerSubView === "overview" ? "active" : ""}" onclick="setPlayerSubView('overview')">⚔️ مبارياتي (${myMatches.length})</button>
          <button type="button" class="subtab-btn ${activePlayerSubView === "focus" ? "active" : ""}" onclick="setPlayerSubView('focus')">🎯 مركزي</button>
          <button type="button" class="subtab-btn ${activePlayerSubView === "stats" ? "active" : ""}" onclick="setPlayerSubView('stats')">📈 إحصائياتي</button>
          <button type="button" class="subtab-btn ${activePlayerSubView === "proof" ? "active" : ""}" onclick="setPlayerSubView('proof')">📸 الإثبات والدعم</button>
          <button type="button" class="subtab-btn ${activePlayerSubView === "news" ? "active" : ""}" onclick="setPlayerSubView('news')">📰 الأخبار (${state.news.length})</button>
          <button type="button" class="subtab-btn ${activePlayerSubView === "chat" ? "active" : ""}" onclick="setPlayerSubView('chat')">💬 مراسلات</button>
          <button type="button" class="subtab-btn ${activePlayerSubView === "standings" ? "active" : ""}" onclick="setPlayerSubView('standings')">🏆 البطولة</button>
          <button type="button" class="subtab-btn ${activePlayerSubView === "game" ? "active" : ""}" onclick="setPlayerSubView('game')">🎮 لعبة التسلية</button>
          <button type="button" class="subtab-btn ${activePlayerSubView === "settings" ? "active" : ""}" onclick="setPlayerSubView('settings')">⚙️ إعداداتي</button>
        </div>
      </div>

      ${activePlayerSubView === "dashboard" ? `
        <div class="card" style="margin-bottom:14px;">
          <h4>📊 حالتي الآن</h4>
          <div class="status-cards-grid">
            <div class="status-mini-box">
              <div class="status-mini-label">حالة المشاركة</div>
              <div class="status-mini-val" style="color:${p.eliminated ? "var(--danger)" : "var(--gold-bright)"};">${p.eliminated ? "مُقصى" : "نشط في البطولة"}</div>
            </div>
            <div class="status-mini-box">
              <div class="status-mini-label">المجموعة والترتيب</div>
              <div class="status-mini-val">مج ${escapeHtml(p.group)} · المركز ${myRankIdx >= 0 ? `#${myRankIdx + 1}` : "-"}</div>
            </div>
            <div class="status-mini-box">
              <div class="status-mini-label">سجلك الرسمي</div>
              <div class="status-mini-val"><span style="color:var(--gold-bright);">${wins} فوز</span> · ${draws} تعادل · <span style="color:var(--danger);">${losses} خسارة</span></div>
            </div>
            <div class="status-mini-box">
              <div class="status-mini-label">الاعتراضات والنتائج</div>
              <div class="status-mini-val">${confirmedCount} معتمدة · ${disputedCount} اعتراض</div>
            </div>
          </div>
        </div>

        <div class="card">
          <h4>⚡ تنقل سريع</h4>
          <div class="feature-grid">
            <button type="button" class="feature-tile" onclick="setPlayerSubView('overview')">
              <span class="ftile-ico">⚔️</span>
              <span class="ftile-title">مبارياتي</span>
              <span class="ftile-sub">عرض الفلتر وإرسال النتائج</span>
            </button>
            <button type="button" class="feature-tile" onclick="setPlayerSubView('focus')">
              <span class="ftile-ico">🎯</span>
              <span class="ftile-title">مركزي (المواجهة والفرص)</span>
              <span class="ftile-sub">المواجهة القادمة وحاسبة التأهل</span>
            </button>
            <button type="button" class="feature-tile" onclick="setPlayerSubView('stats')">
              <span class="ftile-ico">📈</span>
              <span class="ftile-title">إحصائياتي وتنبيهاتي</span>
              <span class="ftile-sub">نسبة الفوز وسجل التنبيهات</span>
            </button>
            <button type="button" class="feature-tile" onclick="setPlayerSubView('proof')">
              <span class="ftile-ico">📸</span>
              <span class="ftile-title">الإثبات والدعم</span>
              <span class="ftile-sub">إرفاق إثبات أو إبلاغ عن مشكلة</span>
            </button>
            <button type="button" class="feature-tile" onclick="setPlayerSubView('chat')">
              <span class="ftile-ico">💬</span>
              <span class="ftile-title">تواصل اللاعبين</span>
              <span class="ftile-sub">دردشة مباشرة مع الخصوم</span>
            </button>
            <button type="button" class="feature-tile" onclick="setPlayerSubView('game')">
              <span class="ftile-ico">🎮</span>
              <span class="ftile-title">لعبة التسلية</span>
              <span class="ftile-sub">تحدي النقاط والرقم القياسي</span>
            </button>
          </div>
        </div>
      ` : ""}

      ${activePlayerSubView === "focus" ? `
        <div class="card" style="margin-bottom:14px;">
          <h4>🎯 بطاقة المواجهة القادمة البارزة</h4>
          ${nextMyMatch ? `
            <div class="match-box">
              <div class="match-line">
                <span class="badge">مج ${escapeHtml(nextMyMatch.group)}</span>
                <span class="badge">${isMatchTimeReached(nextMyMatch) ? "🟢 وقت اللعب متاح" : "⏳ بانتظار الموعد"}</span>
              </div>
              <div style="margin-top:8px; font-weight:800; font-size:1rem;">
                ضد: ${escapeHtml(nextOp ? nextOp.name : nextOpCode)} <span class="badge">${escapeHtml(nextOp ? nextOp.ingameName : "")}</span>
              </div>
              <div class="hint" style="margin:6px 0;">
                الموعد: <b>${nextMyMatch.kickoffAt ? escapeHtml(nextMyMatch.kickoffAt.replace("T", " ")) : "يُحدد حسب الاتفاق / المنظم"}</b>
              </div>
              ${state.chatEnabled && nextOpCode ? `
                <button type="button" class="btn-primary btn-sm" onclick="openDirectOpponentChat('${escapeHtml(nextOpCode)}')">💬 مراسلة الخصم فوراً</button>
              ` : ""}
            </div>
          ` : `<p class="hint">لا توجد مواجهة قادمة معلقة حالياً.</p>`}

          <h4>🤝 سجل المواجهات المباشرة ضد الخصم</h4>
          ${h2hMatches.length ? h2hMatches.map(hm => `
            <div class="match-box">نتيجة سابقة: <b>${escapeHtml(hm.p1)}</b> (${hm.s1} - ${hm.s2}) <b>${escapeHtml(hm.p2)}</b></div>
          `).join("") : `<p class="hint">لا توجد لقاءات سابقة معتمدة مع الخصم الحالي بعد.</p>`}

          <h4>🧮 حاسبة فرص التأهل في المجموعة ${escapeHtml(p.group)}</h4>
          <div class="hint" style="margin:0;">
            ترتيبك الحالي: <b>${myRankIdx >= 0 ? `#${myRankIdx + 1}` : "-"}</b> · نقاطك: <b>${groupRows[myRankIdx]?.pts || 0}</b> ·
            ${ptsGapToSecond > 0 ? `تحتاج إلى <b>${ptsGapToSecond}</b> نقطة إضافية لمزاحمة المركز الثاني.` : "أنت في موقع تنافسي قوي داخل المجموعة."}
          </div>
        </div>
      ` : ""}

      ${activePlayerSubView === "stats" ? `
        <div class="card" style="margin-bottom:14px;">
          <h4>📈 إحصائيات الأداء التفصيلية والانضباط</h4>
          <div class="status-cards-grid" style="margin-bottom:12px;">
            <div class="status-mini-box">
              <div class="status-mini-label">نسبة الفوز</div>
              <div class="status-mini-val" style="color:var(--gold-bright);">${winRate}%</div>
            </div>
            <div class="status-mini-box">
              <div class="status-mini-label">معدل تسجيل الأهداف</div>
              <div class="status-mini-val">${avgGoals} هدف / مباراة</div>
            </div>
            <div class="status-mini-box">
              <div class="status-mini-label">أهداف مسجلة / مستقبلة</div>
              <div class="status-mini-val">${goals} / ${conceded}</div>
            </div>
            <div class="status-mini-box">
              <div class="status-mini-label">شارة الانضباط والمصداقية</div>
              <div class="status-mini-val">${cred.score}% (${cred.confirmed} معتمدة · ${cred.disputed} اعتراض)</div>
            </div>
          </div>

          <h4>🔔 سجل التنبيهات والقرارات الشخصية</h4>
          ${alertHist.length ? alertHist.map(ah => `
            <div class="match-box"><div style="font-weight:700;">${escapeHtml(ah.msg)}</div><div class="news-date">${escapeHtml(ah.time)}</div></div>
          `).join("") : `<p class="hint">لا توجد تنبيهات سابقة مسجلة لحسابك.</p>`}

          <h4>🧩 تخصيص عرض الصفحة الشخصية</h4>
          ${playerCardOrder.map((k, idx) => `
            <div class="match-line" style="border-bottom:1px solid var(--border); padding:5px 0;">
              <span>${idx + 1}. قسم <b>${escapeHtml(k)}</b></span>
              <span style="display:flex; gap:4px;">
                <button type="button" class="btn-ghost btn-sm" onclick="movePlayerCardOrder('${k}', -1)">⬆️</button>
                <button type="button" class="btn-ghost btn-sm" onclick="movePlayerCardOrder('${k}', 1)">⬇️</button>
              </span>
            </div>
          `).join("")}
        </div>
      ` : ""}

      ${activePlayerSubView === "proof" ? `
        <div class="card" style="margin-bottom:14px;">
          <h4>📸 إرفاق إثبات النتيجة أو لقطة الشاشة</h4>
          <p class="hint">اختر مباراة وأرفق وصف الإثبات أو رابط الصورة لتوثيق النتيجة عند وجود خلاف.</p>
          ${myMatches.length ? myMatches.map(m => `
            <div class="match-box">
              <div class="match-line"><span>مباراة #${m.id}: <b>${escapeHtml(m.p1)}</b> vs <b>${escapeHtml(m.p2)}</b></span><span class="badge">${escapeHtml(m.status)}</span></div>
              <div class="row" style="margin-top:6px; margin-bottom:0;">
                <input type="text" id="proof_${m.id}" value="${escapeHtml(m.proofNote || "")}" placeholder="وصف الإثبات أو رابط الصورة..." />
                <button type="button" class="btn-blue btn-sm" onclick="saveMatchProofNote(${m.id})">💾 حفظ الإثبات</button>
              </div>
            </div>
          `).join("") : `<p class="hint">لا توجد مباريات متاحة.</p>`}
        </div>

        <div class="card">
          <h4>🐞 إبلاغ عن مشكلة</h4>
          <p class="hint">أخبر المنظم بأي مشكل واجهته في المباراة أو الحساب أو التطبيق.</p>
          <div class="row">
            <textarea id="issueReportInput" rows="3" placeholder="اكتب تفاصيل المشكلة هنا..."></textarea>
          </div>
          <div class="row" style="margin-bottom:0;">
            <button type="button" class="btn-danger" onclick="submitIssueReport('${p.code}')">📤 إرسال الإبلاغ للمنظم</button>
            <button type="button" class="btn-wa" onclick="openOrganizerWhatsapp('السلام عليكم المنظم، أود الإبلاغ عن مشكلة في البطولة')">💬 مراسلة عبر واتساب</button>
          </div>
        </div>
      ` : ""}

      ${activePlayerSubView === "overview" ? `
        <div class="card">
          <h4>🏆 سجل المباريات <span class="badge">${filteredMatches.length} مباراة</span></h4>

          <div class="filter-pills" role="group" aria-label="فلترة المباريات">
            <button type="button" class="filter-pill-btn ${matchFilterMode === "all" ? "active" : ""}" onclick="setMatchFilterMode('all')">الكل (${myMatches.length})</button>
            <button type="button" class="filter-pill-btn ${matchFilterMode === "upcoming" ? "active" : ""}" onclick="setMatchFilterMode('upcoming')">القادمة (${myMatches.filter(m => m.status !== "confirmed").length})</button>
            <button type="button" class="filter-pill-btn ${matchFilterMode === "completed" ? "active" : ""}" onclick="setMatchFilterMode('completed')">المنتهية (${confirmedCount})</button>
          </div>

          ${filteredMatches.length ? filteredMatches.map(m => {
            const opCode = m.p1 === p.code ? m.p2 : m.p1;
            const op = state.players.find(x => x.code === opCode);
            const myVal = m.p1 === p.code ? (m.s1 ?? "") : (m.s2 ?? "");
            const opVal = m.p1 === p.code ? (m.s2 ?? "") : (m.s1 ?? "");
            const timeOpen = isMatchTimeReached(m);
            const pairBlock = getBlockedPairInfo(m.p1, m.p2);

            let outcomeBadge = "🕒 لم تُلعب";
            if (m.status === "confirmed") {
              const myG = Number(m.p1 === p.code ? m.s1 : m.s2) || 0;
              const opG = Number(m.p1 === p.code ? m.s2 : m.s1) || 0;
              outcomeBadge = myG > opG ? `🏆 فوز (${m.s1}-${m.s2})` : myG < opG ? `❌ خسارة (${m.s1}-${m.s2})` : `🤝 تعادل (${m.s1}-${m.s2})`;
            } else if (m.status === "disputed") {
              outcomeBadge = `⚠️ معترض (${m.s1}-${m.s2})`;
            } else if (m.status === "reported") {
              outcomeBadge = `⏳ بانتظار الاعتماد (${m.s1}-${m.s2})`;
            }

            return `
              <div class="match-box">
                <div class="match-line">
                  <span class="badge">مج ${escapeHtml(m.group)}</span>
                  <span class="badge">${outcomeBadge}${m.locked ? " · 🔒 مقفلة" : ""}</span>
                </div>

                <div class="match-line" style="margin-top:6px;">
                  <div class="player-chip">
                    <img class="avatar-sm" src="${escapeHtml(getPlayerAvatar(p))}" alt="me" />
                    <span><b>${escapeHtml(p.name)}</b> ضد</span>
                    <img class="avatar-sm" src="${escapeHtml(getPlayerAvatar(op))}" alt="op" />
                    <span><b>${escapeHtml(op ? op.name : opCode)}</b></span>
                  </div>
                  ${state.chatEnabled ? `<button type="button" class="btn-ghost btn-sm" onclick="openDirectOpponentChat('${escapeHtml(opCode)}')">💬 راسل الخصم</button>` : ""}
                </div>

                ${m.kickoffAt ? `<div class="hint" style="margin:4px 0 6px 0; font-size:0.78rem;">🗓️ موعد المباراة: <b>${escapeHtml(m.kickoffAt.replace("T", " "))}</b> · مهلة: <b>${m.deadlineMinutes || 30} د</b></div>` : ""}
                ${m.proofNote ? `<div class="hint" style="margin:2px 0 6px 0; font-size:0.78rem;">📸 إثبات: <b>${escapeHtml(m.proofNote)}</b></div>` : ""}

                ${m.disputeReason ? `
                  <div class="alert-box" style="margin:6px 0 8px 0; padding:8px 10px;">
                    ⚠️ سبب الاعتراض المسجل: <b>${escapeHtml(m.disputeReason)}</b>
                  </div>
                ` : ""}

                ${pairBlock ? `
                  <div class="alert-box danger-box" style="margin-top:8px; margin-bottom:0;">
                    ⛔ تم إيقاف إدخال النتائج لكلا الطرفين (${escapeHtml(pairBlock.reason || "عدم المصداقية")}).
                  </div>
                ` : m.locked ? `
                  <div class="hint" style="margin:6px 0 0 0;">🔒 تم اعتماد وقفل هذه المباراة نهائياً.</div>
                ` : !timeOpen && m.status !== "confirmed" ? `
                  <div class="alert-box" style="margin-top:8px; margin-bottom:0;">
                    ⏳ لا يمكن إدخال النتيجة قبل حلول الوقت المحدد من طرف المنظم.
                  </div>
                ` : m.status !== "confirmed" && !p.eliminated && !p.suspended ? `
                  <div class="row" style="margin-top:8px; margin-bottom:0; align-items:flex-end;">
                    <div class="field" style="margin-bottom:0;">
                      <label for="s1_${m.id}">أهدافك (${escapeHtml(p.code)})</label>
                      <input type="number" id="s1_${m.id}" inputmode="numeric" value="${escapeHtml(String(myVal))}" placeholder="0" min="0" />
                    </div>
                    <div class="field" style="margin-bottom:0;">
                      <label for="s2_${m.id}">أهداف الخصم (${escapeHtml(opCode)})</label>
                      <input type="number" id="s2_${m.id}" inputmode="numeric" value="${escapeHtml(String(opVal))}" placeholder="0" min="0" />
                    </div>
                    <button type="button" class="btn-primary" onclick="submitPlayerScore(${m.id})">📤 إرسال النتيجة</button>
                    ${(m.status === "reported" || m.status === "disputed") ? `<button type="button" class="btn-warn btn-sm" onclick="disputeMatchScore(${m.id})">⚠️ اعتراض</button>` : ""}
                  </div>
                ` : ""}
              </div>
            `;
          }).join("") : `<p class="hint">لا توجد مباريات مطابقة لهذا الفلتر حالياً.</p>`}
        </div>
      ` : ""}

      ${activePlayerSubView === "news" ? `
        <div class="card">
          <h3>📰 أخبار البطولة والتفاعل بالإيموجي</h3>
          <p class="hint">تفاعل على كل خبر بالإيموجي المناسب (ضحك 😂، تعصب 😡، حزن 😢، إعجاب 👍، دعم 🔥).</p>
          ${renderNewsFeedHTML(p)}
        </div>
      ` : ""}

      ${activePlayerSubView === "chat" ? `
        <div class="card">
          <h4>💬 مراسلات اللاعبين المباشرة</h4>
          ${!state.chatEnabled ? `
            <div class="alert-box">🔒 تم إيقاف مراسلات اللاعبين من طرف المنظم حالياً.</div>
          ` : otherPlayers.length ? `
            <div class="row">
              <select id="chatPeerSelect" onchange="selectChatPeer(this.value)">
                ${otherPlayers.map(op => `
                  <option value="${escapeHtml(op.code)}" ${op.code === activePeerCode ? "selected" : ""}>
                    ${escapeHtml(op.name)} (${escapeHtml(op.ingameName)})
                  </option>
                `).join("")}
              </select>
              ${peerObj ? `
                <button type="button" class="btn-ghost btn-sm" onclick="reportChatToAdmin('${p.code}', '${peerObj.code}')">🚨 إبلاغ للمنظم</button>
              ` : ""}
            </div>

            ${peerObj ? `
              <div class="player-chip" style="margin-bottom:8px;">
                <img class="avatar-sm" src="${escapeHtml(getPlayerAvatar(peerObj))}" alt="peer" />
                <span>المحادثة مع <b>${escapeHtml(peerObj.name)}</b> <span class="badge">${escapeHtml(peerObj.ingameName)}</span></span>
              </div>
            ` : ""}

            <div class="chat-box">
              ${threadMessages.length ? threadMessages.map(msg => {
                const sender = state.players.find(x => x.code === msg.from);
                const isMine = msg.from === p.code;
                return `
                  <div class="msg-bubble ${isMine ? "mine" : ""}">
                    <div class="match-line" style="padding:0 0 4px 0;">
                      <span class="player-chip">
                        <img class="avatar-sm" style="width:24px; height:24px;" src="${escapeHtml(getPlayerAvatar(sender))}" alt="s" />
                        <b>${escapeHtml(sender ? sender.name : msg.from)}</b>
                      </span>
                      <span style="font-size:0.72rem; color:var(--muted);">${escapeHtml(msg.time || "")}</span>
                    </div>
                    <div>${escapeHtml(msg.text)}</div>
                  </div>
                `;
              }).join("") : `<p class="hint" style="margin:auto;">لا توجد رسائل بعد. ابدأ المحادثة باحترام.</p>`}
            </div>

            <div class="row" style="margin-bottom:0;">
              <input type="text" id="chatMessageInput" placeholder="اكتب رسالتك للاعب..." />
              <button type="button" class="btn-primary" onclick="sendPlayerMessage('${p.code}')">إرسال</button>
            </div>
          ` : `<p class="hint">لا يوجد لاعبون آخرون مسجلون حالياً.</p>`}
        </div>
      ` : ""}

      ${activePlayerSubView === "standings" ? `
        <div>
          ${renderStandingsHTML()}
          <div class="card" style="margin-bottom:12px;">
            <h3>🏆 الأدوار الإقصائية</h3>
            <div class="bracket">${renderKnockoutHTML()}</div>
          </div>
          <div class="card">
            <h3>⭐ الصدارة والجوائز</h3>
            ${renderAwardsHTML()}
          </div>
        </div>
      ` : ""}

      ${activePlayerSubView === "game" ? `
        <div class="card" style="text-align:center;">
          <h4>🎮 لعبة التسلية — تحدي الملعب</h4>
          <p class="hint">اجمع الكرات الذهبية (+10 نقاط) وتفادى الكرات الحمراء. إذا حطمت الرقم القياسي سيظهر اسمك في الشاشة الرئيسية!</p>
          <canvas id="miniGameCanvas" class="game-canvas"></canvas>
          <button type="button" class="btn-primary" onclick="startMiniGame('${p.code}')">▶️ بدء جولة جديدة</button>
        </div>
      ` : ""}

      ${activePlayerSubView === "more" ? renderMoreMenuHTML(p) : ""}

      ${activePlayerSubView === "settings" ? `
        <div class="card">
          <h4>⚙️ إعدادات اللاعب</h4>
          <div class="row">
            <div class="field">
              <label for="setIngameInput">الاسم في اللعبة</label>
              <input type="text" id="setIngameInput" value="${escapeHtml(p.ingameName || "")}" />
            </div>
          </div>
          <div class="check-row">
            <input type="checkbox" id="setNotifyCheck" ${p.notifyAlerts !== false ? "checked" : ""} />
            <label for="setNotifyCheck">تفعيل استقبال تنبيهات المنظم</label>
          </div>
          <button type="button" class="btn-blue" onclick="savePlayerSettings('${p.code}')">💾 حفظ الإعدادات</button>
        </div>
      ` : ""}
    `;
  } else {
    pWork.innerHTML = `
      <div class="card" style="margin-bottom:12px;">
        <div class="pro-pill" style="margin-bottom:8px;">صفحة اللاعب</div>
        <h3>👤 ادخل إلى صفحتك الشخصية</h3>
        <p class="hint">اكتب كودك (مثل <code>PES-101</code>) أو نمرة الواتساب ثم اضغط «دخول إلى صفحتي» لعرض الأخبار، المباريات، المراسلات، واللعبة.</p>
        <div class="row" style="margin-bottom:0; align-items:flex-end;">
          <div class="field" style="margin-bottom:0;">
            <label for="playerTabLoginInput">الكود أو نمرة الواتساب</label>
            <input type="text" id="playerTabLoginInput" placeholder="مثال: PES-101 أو 0712345678..." />
          </div>
          <button type="button" class="btn-primary" onclick="loginFromPlayerTab()">🎮 دخول إلى صفحتي</button>
        </div>
      </div>

      <div class="card">
        <h3>📰 أخبار البطولة والتفاعل بالإيموجي</h3>
        <p class="hint">سجل الدخول إلى صفحتك للتفاعل بالإيموجي على الأخبار.</p>
        ${renderNewsFeedHTML(null)}
      </div>
    `;
  }

  if (isAdmin) {
    const disputedMatches = state.matches.filter(m => m.status === "disputed");
    document.getElementById("adminKpiBar").innerHTML = `
      <div class="kpi-box"><div class="kpi-label">عدد اللاعبين</div><div class="kpi-val">${state.players.length}</div></div>
      <div class="kpi-box"><div class="kpi-label">المباريات</div><div class="kpi-val">${state.matches.length}</div></div>
      <div class="kpi-box"><div class="kpi-label">اعتراضات النتائج</div><div class="kpi-val" style="color:var(--warn);">${disputedMatches.length}</div></div>
      <div class="kpi-box"><div class="kpi-label">أطراف موقوفة</div><div class="kpi-val" style="color:var(--danger);">${state.blockedPairs.length}</div></div>
    `;

    if (!rulesInitializedInEditor && !isUserTyping()) {
      document.getElementById("rulesEditorInput").value = state.rulesText;
      rulesInitializedInEditor = true;
    }

    const stageSel = document.getElementById("stageSelect");
    if (stageSel && !isUserTyping()) stageSel.value = state.tournamentStage || "المجموعات";

    const schedInp = document.getElementById("scheduledUpdateAtInput");
    if (schedInp && !isUserTyping()) schedInp.value = state.scheduledUpdateAt || "";

    const playerOpts = state.players.map(p => `<option value="${escapeHtml(p.code)}">${escapeHtml(p.name)} (${escapeHtml(p.code)})</option>`).join("");
    const moveSel = document.getElementById("movePlayerSelect");
    const editSel = document.getElementById("editPlayerSelect");
    if (moveSel && !isUserTyping()) {
      const prevM = moveSel.value;
      moveSel.innerHTML = playerOpts;
      if (prevM && state.players.some(p => p.code === prevM)) moveSel.value = prevM;
    }
    if (editSel && !isUserTyping()) {
      const prevE = editSel.value;
      editSel.innerHTML = playerOpts;
      if (prevE && state.players.some(p => p.code === prevE)) editSel.value = prevE;
      if (!document.getElementById("editPlayerNameInput")?.value && state.players[0]) {
        window.fillEditPlayerForm();
      }
    }

    document.getElementById("adminGroupAssignments").innerHTML = state.players.map(p => `
      <div class="match-line" style="border-bottom:1px solid var(--border); padding:6px 0;">
        <span class="player-chip">
          <img class="avatar-sm" src="${escapeHtml(getPlayerAvatar(p))}" alt="p" />
          <b>${escapeHtml(p.name)}</b> (<code>${escapeHtml(p.code)}</code>)
        </span>
        <select onchange="setPlayerGroup('${p.code}', this.value)" style="min-height:36px; padding:4px 8px; font-size:0.82rem;">
          <option value="A" ${p.group === "A" ? "selected" : ""}>المجموعة A</option>
          <option value="B" ${p.group === "B" ? "selected" : ""}>المجموعة B</option>
        </select>
      </div>
    `).join("");

    const adminBracketHtml = state.knockout.map((k, idx) => `
      <div class="match-box">
        <div style="color:var(--gold-bright); font-weight:800; margin-bottom:6px;">${escapeHtml(k.round)}</div>
        <div class="match-line">
          <span>${escapeHtml(k.p1)}</span>
          ${idx < 2 ? `<button type="button" class="btn-primary btn-sm" onclick="setKnockoutWinner(${idx}, '${k.p1.replace(/'/g, "\\'")}')">تأهيل</button>` : ""}
        </div>
        <div class="match-line">
          <span>${escapeHtml(k.p2)}</span>
          ${idx < 2 ? `<button type="button" class="btn-primary btn-sm" onclick="setKnockoutWinner(${idx}, '${k.p2.replace(/'/g, "\\'")}')">تأهيل</button>` : ""}
        </div>
        <div class="hint" style="margin:6px 0 0 0; font-size:0.8rem;">الحالة: ${escapeHtml(k.score)}</div>
      </div>
    `).join("");
    document.getElementById("adminKnockoutBracket").innerHTML = adminBracketHtml;

    const searchQ = (document.getElementById("playerSearchInput")?.value || "").trim().toLowerCase();
    const filteredPlayers = state.players.filter(p => {
      if (!searchQ) return true;
      return (
        (p.name || "").toLowerCase().includes(searchQ) ||
        (p.code || "").toLowerCase().includes(searchQ) ||
        (p.whatsapp || "").toLowerCase().includes(searchQ) ||
        (p.ingameName || "").toLowerCase().includes(searchQ)
      );
    });

    document.getElementById("adminPlayersCodesList").innerHTML = filteredPlayers.map(p => {
      const cred = getPlayerCredibilityStats(p.code);
      return `
        <div class="match-box">
          <div class="match-line">
            <span class="player-chip">
              <img class="avatar-sm" src="${escapeHtml(getPlayerAvatar(p))}" alt="p" />
              <span><b>${escapeHtml(p.name)}</b> — الكود: <code>${escapeHtml(p.code)}</code></span>
            </span>
            <span class="badge">${p.eliminated ? "⛔ مُقصى" : p.suspended ? "⏸️ موقوف مؤقتاً" : `مج ${escapeHtml(p.group)}`} · مصداقية ${cred.score}%</span>
          </div>
          <div class="hint" style="margin:6px 0 8px 0; font-size:0.8rem;">
            اللعبة: <b>${escapeHtml(p.ingameName || "-")}</b> · واتساب: <b>${escapeHtml(p.whatsapp || "-")}</b> · معتمدة: <b>${cred.confirmed}</b> · اعتراضات: <b>${cred.disputed}</b>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="btn-ghost btn-sm" onclick="copyPlayerCode('${p.code}')">📋 نسخ</button>
            <button type="button" class="btn-wa btn-sm" onclick="sendWhatsappTemplate('${p.code}', 'match')">💬 موعد</button>
            <button type="button" class="btn-wa btn-sm" onclick="sendWhatsappTemplate('${p.code}', 'qualified')">🏅 تأهل</button>
            <button type="button" class="btn-warn btn-sm" onclick="toggleSuspendPlayer('${p.code}')">${p.suspended ? "تفعيل" : "تجميد"}</button>
            <button type="button" class="btn-warn btn-sm" onclick="toggleEliminatePlayer('${p.code}')">${p.eliminated ? "إعادة" : "إقصاء"}</button>
            <button type="button" class="btn-danger btn-sm" onclick="removePlayer('${p.code}')">حذف</button>
          </div>
        </div>
      `;
    }).join("");

    const alertSel = document.getElementById("alertPlayerSelect");
    const b1Sel = document.getElementById("blockP1Select");
    const b2Sel = document.getElementById("blockP2Select");

    if (alertSel && !isUserTyping()) {
      const prevA = alertSel.value;
      alertSel.innerHTML = playerOpts;
      if (prevA && state.players.some(p => p.code === prevA)) alertSel.value = prevA;
    }
    if (b1Sel && b2Sel && !isUserTyping()) {
      const prev1 = b1Sel.value;
      const prev2 = b2Sel.value;
      b1Sel.innerHTML = playerOpts;
      b2Sel.innerHTML = playerOpts;
      if (prev1) b1Sel.value = prev1;
      if (prev2) b2Sel.value = prev2;
      else if (state.players[1]) b2Sel.value = state.players[1].code;
    }

    document.getElementById("blockedPairsBox").innerHTML = state.blockedPairs.length
      ? state.blockedPairs.map((b, idx) => `
          <div class="alert-box danger-box" style="margin-bottom:6px; padding:8px 10px;">
            <div class="match-line" style="padding:0;">
              <span>⛔ <b>${escapeHtml(b.p1)}</b> و <b>${escapeHtml(b.p2)}</b> — ${escapeHtml(b.reason)}</span>
              <button type="button" class="btn-ghost btn-sm" onclick="unblockPairAt(${idx})">فك</button>
            </div>
          </div>
        `).join("")
      : `<div class="hint" style="margin:0;">لا توجد أطراف موقوفة حالياً.</div>`;

    document.getElementById("adminDisputesList").innerHTML = disputedMatches.length
      ? disputedMatches.map(m => `
          <div class="match-box">
            <div class="match-line">
              <span>⚠️ مباراة #${m.id} (مج ${escapeHtml(m.group)}): <b>${escapeHtml(m.p1)}</b> (${m.s1} - ${m.s2}) <b>${escapeHtml(m.p2)}</b></span>
              <button type="button" class="btn-primary btn-sm" onclick="adminConfirmMatch(${m.id})">✅ حسم واعتماد</button>
            </div>
            <div class="hint" style="margin:6px 0 0 0;">سبب الاعتراض: <b>${escapeHtml(m.disputeReason || "-")}</b>${m.proofNote ? ` · إثبات: <b>${escapeHtml(m.proofNote)}</b>` : ""}</div>
          </div>
        `).join("")
      : `<p class="hint">لا توجد اعتراضات معلقة حالياً.</p>`;

    if (!isUserTyping()) {
      document.getElementById("adminMatchesList").innerHTML = state.matches.map(m => `
        <div class="match-box">
          <div class="match-line">
            <span>مج ${escapeHtml(m.group)}: <b>${escapeHtml(m.p1)}</b> vs <b>${escapeHtml(m.p2)}</b></span>
            <span class="badge">${escapeHtml(m.status)}${m.locked ? " · 🔒" : ""}</span>
          </div>
          ${m.proofNote ? `<div class="hint" style="margin:4px 0;">📸 إثبات: <b>${escapeHtml(m.proofNote)}</b></div>` : ""}
          ${m.disputeReason ? `<div class="alert-box" style="margin:6px 0; padding:7px 9px;">⚠️ اعتراض: ${escapeHtml(m.disputeReason)}</div>` : ""}
          <div class="row" style="margin-top:6px;">
            <input type="datetime-local" id="kickoff_${m.id}" value="${escapeHtml(m.kickoffAt || "")}" />
            <input type="number" id="deadline_${m.id}" value="${m.deadlineMinutes || 30}" min="1" title="مهلة الاعتماد التلقائي بالدقائق" style="max-width:95px;" />
            <label class="check-row" style="margin:0; font-size:0.78rem;">
              <input type="checkbox" id="autoconfirm_${m.id}" ${m.autoConfirmEnabled ? "checked" : ""} />
              <span>اعتماد تلقائي</span>
            </label>
            <button type="button" class="btn-ghost btn-sm" onclick="setMatchTimingAndPolicy(${m.id})">🗓️ حفظ</button>
          </div>
          <div class="row" style="margin-top:6px; margin-bottom:0;">
            <input type="number" id="adm_s1_${m.id}" value="${m.s1 ?? 0}" style="max-width:85px;" />
            <input type="number" id="adm_s2_${m.id}" value="${m.s2 ?? 0}" style="max-width:85px;" />
            <button type="button" class="btn-primary" onclick="adminConfirmMatch(${m.id})">اعتماد</button>
            <button type="button" class="btn-ghost btn-sm" onclick="toggleMatchLock(${m.id})">${m.locked ? "🔓 فتح" : "🔒 قفل"}</button>
          </div>
        </div>
      `).join("");
    }

    const logQ = (document.getElementById("logFilterInput")?.value || "").trim().toLowerCase();
    const visibleLogs = state.logs.filter(l => !logQ || String(l).toLowerCase().includes(logQ));
    document.getElementById("auditLogBox").innerHTML = visibleLogs.map(l => `<div>${escapeHtml(l)}</div>`).join("");
    if (typeof window.syncAdminTrackSelect === "function") window.syncAdminTrackSelect();
  }

  applyActiveTabUI(isAdmin);
}

window.resetRoundTimer = function() {
  if (!requireAdmin()) return;
  const mins = parseInt(document.getElementById("timerMinutes").value, 10) || 15;
  state.roundEndTimestamp = Date.now() + mins * 60 * 1000;
  addLog(`ضبط مؤقت الجولة على ${mins} دقيقة.`);
  saveState();
};

setInterval(() => {
  const target = state.roundEndTimestamp || (Date.now() + 15 * 60 * 1000);
  const remSec = Math.max(0, Math.floor((target - Date.now()) / 1000));
  const m = String(Math.floor(remSec / 60)).padStart(2, "0");
  const s = String(remSec % 60).padStart(2, "0");
  const el = document.getElementById("roundTimer");
  if (el) el.textContent = `${m}:${s}`;

  // الاعتماد التلقائي للنتائج بعد انتهاء المهلة بدون اعتراض
  let autoChanged = false;
  state.matches.forEach(match => {
    if (match.status === "reported" && match.autoConfirmEnabled && Number(match.reportedAt || 0) > 0) {
      const deadlineMs = (Number(match.deadlineMinutes || 30)) * 60 * 1000;
      if (Date.now() - Number(match.reportedAt) >= deadlineMs) {
        match.status = "confirmed";
        match.locked = true;
        addLog(`⚡ اعتماد تلقائي لنتيجة المباراة #${match.id} بعد انتهاء المهلة.`);
        autoChanged = true;
      }
    }
  });
  if (autoChanged && currentUser && currentUser.role === "admin") {
    saveState();
  }

  if (state.updateMode && Number(state.updateEndsAt || 0) > 0) {
    const leftSec = Math.max(0, Math.floor((Number(state.updateEndsAt) - Date.now()) / 1000));
    const um = String(Math.floor(leftSec / 60)).padStart(2, "0");
    const us = String(leftSec % 60).padStart(2, "0");
    const uEl = document.getElementById("updateCountdownTimer");
    if (uEl) uEl.textContent = `${um}:${us}`;

    if (leftSec <= 0) {
      state.updateMode = false;
      state.appOnline = true;
      state.updateEndsAt = 0;
      addLog("انتهاء وقت التحديث وفتح التطبيق تلقائياً.");
      saveState();
    }
  }
}, 1000);

renderAll();
