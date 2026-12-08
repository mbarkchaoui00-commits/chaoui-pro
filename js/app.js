import { subscribeTournamentData, saveTournamentData } from "./firebase-config.js";

const ORGANIZER_WHATSAPP = "212713685314";
const BACKUP_ADMIN_CODES = ["chaoui_37", "chaoui123"];
const DEFAULT_AVATAR =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" rx="40" fill="#18233b"/><circle cx="40" cy="31" r="14" fill="#3b82f6"/><path d="M16 68c4-13 14-20 24-20s20 7 24 20" fill="#00e676"/></svg>`
  );

const DEFAULT_STATE = {
  adminCode: "chaoui_37",
  tournamentName: "CHAOUI-PRO LEAGUE",
  appOnline: true,
  updateMode: false,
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
  updateMsg: "🔄 جاري تحديث البطولة وإضافة تحسينات جديدة... المرجو الانتظار قليلاً.",
  bannerText: "📢 مرحباً بكم في بطولة Chaoui-Pro الرسمية! تواصل مع المنظم 0713685314 لأي مساعدة.",
  news: [
    {
      id: 1,
      title: "انطلاق التسجيل في بطولة Chaoui-Pro",
      body: "سجل اسمك الحقيقي، نمرة واتساب صحيحة، واسمك في اللعبة للحصول على كود المشاركة.",
      date: "اليوم"
    }
  ],
  alerts: {},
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
  return {
    ...base,
    ...raw,
    appOnline: raw.appOnline !== undefined ? Boolean(raw.appOnline) : true,
    updateMode: Boolean(raw.updateMode),
    chatEnabled: raw.chatEnabled !== undefined ? Boolean(raw.chatEnabled) : true,
    rulesVisible: raw.rulesVisible !== undefined ? Boolean(raw.rulesVisible) : true,
    musicPlaying: Boolean(raw.musicPlaying),
    musicTrackIdx: Number.isInteger(raw.musicTrackIdx) ? raw.musicTrackIdx : 0,
    rulesText: typeof raw.rulesText === "string" && raw.rulesText.trim() ? raw.rulesText : base.rulesText,
    news: Array.isArray(raw.news) ? raw.news : base.news,
    alerts: raw.alerts && typeof raw.alerts === "object" ? raw.alerts : {},
    blockedPairs: Array.isArray(raw.blockedPairs) ? raw.blockedPairs : [],
    messages: Array.isArray(raw.messages) ? raw.messages : [],
    highScoreRecord: raw.highScoreRecord && typeof raw.highScoreRecord === "object"
      ? { ...base.highScoreRecord, ...raw.highScoreRecord }
      : base.highScoreRecord,
    players: Array.isArray(raw.players) ? raw.players : base.players,
    matches: Array.isArray(raw.matches) ? raw.matches : base.matches,
    knockout: Array.isArray(raw.knockout) ? raw.knockout : base.knockout,
    logs: Array.isArray(raw.logs) ? raw.logs : base.logs
  };
}

let state = normalizeState(JSON.parse(localStorage.getItem("chaoui_pro_cache") || "null"));
let currentUser = null;
let activeTabId = "homeTab";
let activeAdminSection = "admGroupsSec";
let selectedChatPeerCode = "";
let activePlayerSubView = "overview";
let rulesInitializedInEditor = false;
let gameLoopId = null;
let gameState = null;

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
  el.style.color = isOk ? "var(--accent)" : "var(--warn)";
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
  if (state.logs.length > 70) state.logs.pop();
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

window.copyPlayerCode = function(code) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(code).then(() => {
      alert(`✅ تم نسخ الكود: ${code}`);
    }).catch(() => {
      prompt("انسخ الكود:", code);
    });
  } else {
    prompt("انسخ الكود:", code);
  }
};

window.copyTournamentSummary = function() {
  const summary =
    `🏆 ${state.tournamentName}\n` +
    `👥 عدد اللاعبين: ${state.players.length}\n` +
    `📞 تواصل مع المنظم: 0713685314`;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(summary).then(() => alert("✅ تم نسخ ملخص البطولة."));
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

  currentUser = { role: "player", playerCode: found.code };
  activeTabId = "playerTab";
  activePlayerSubView = "overview";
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
  alert("✅ تم حفظ إعداداتك بنجاح!");
};

window.setPlayerSubView = function(viewName) {
  activePlayerSubView = viewName;
  if (viewName !== "game") stopMiniGame();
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
  alert("✅ تم إرسال الإبلاغ إلى المنظم.");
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

  if (!isAdmin && activePlayer && activePlayer.eliminated) {
    return alert("⛔ تم إقصاؤك من البطولة ولا يمكنك إدخال النتائج.");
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
  m.disputeReason = "";
  m.status = "reported";
  addLog(`إرسال نتيجة المباراة #${matchId}: (${s1} - ${s2}).`);
  saveState();
  alert("✅ تم إرسال النتيجة وهي بانتظار اعتماد المنظم.");
};

window.disputeMatchScore = function(matchId) {
  const activePlayer = getActivePlayerSession();
  const isAdmin = requireAdmin(false);
  const m = state.matches.find(x => x.id === matchId);
  if (!m) return;

  if (!isAdmin && (!activePlayer || (m.p1 !== activePlayer.code && m.p2 !== activePlayer.code))) {
    return alert("⛔ يمكنك الاعتراض على نتيجة مباراتك فقط.");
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
  alert("✅ تم تسجيل الاعتراض وإرساله إلى المنظم.");
};

window.setMatchKickoff = function(matchId) {
  if (!requireAdmin()) return;
  const inp = document.getElementById(`kickoff_${matchId}`);
  const m = state.matches.find(x => x.id === matchId);
  if (!m || !inp) return;
  m.kickoffAt = inp.value;
  addLog(`تحديد وقت المباراة #${matchId}: ${inp.value || "مفتوح فوراً"}.`);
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

window.triggerAppUpdateLock = function() {
  if (!requireAdmin()) return;
  const msg = (document.getElementById("updateMsgInput")?.value || "").trim();
  if (msg) state.updateMsg = msg;
  state.updateMode = true;
  state.appOnline = false;
  addLog("تفعيل وضع التحديث وإغلاق التطبيق مؤقتاً للاعبين.");
  saveState();
};

window.toggleAppPower = function(status) {
  if (!requireAdmin()) return;
  state.appOnline = Boolean(status);
  if (status) state.updateMode = false;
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
  if (!title || !body) return alert("اكتب عنوان الخبر وتفاصيله!");
  state.news.unshift({
    id: Date.now(),
    title,
    body,
    date: new Date().toLocaleDateString("ar-MA")
  });
  if (state.news.length > 25) state.news.pop();
  document.getElementById("newsTitleInput").value = "";
  document.getElementById("newsBodyInput").value = "";
  addLog(`نشر خبر جديد: ${title}`);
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
  alert("✅ تم تغيير كود المنظم بنجاح!");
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
  alert("✅ تم حفظ القواعد بنجاح!");
};

window.sendPlayerAlert = function() {
  if (!requireAdmin()) return;
  const code = document.getElementById("alertPlayerSelect").value;
  const msg = document.getElementById("alertMessageInput").value.trim();
  if (!code || !msg) return alert("اختر اللاعب واكتب التنبيه!");
  state.alerts[code] = msg;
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
    const s1 = parseInt(document.getElementById(`adm_s1_${matchId}`).value, 10);
    const s2 = parseInt(document.getElementById(`adm_s2_${matchId}`).value, 10);
    if (!isNaN(s1) && !isNaN(s2)) { m.s1 = s1; m.s2 = s2; }
    m.disputeReason = "";
    m.status = "confirmed";
    addLog(`اعتماد نتيجة #${matchId}: (${m.s1} - ${m.s2}).`);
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

window.generateGroupMatches = function() {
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
          disputeReason: "",
          status: "pending"
        });
      }
    }
  });
  if (!newMatches.length) return alert("أضف لاعبين في المجموعات أولاً!");
  state.matches = newMatches;
  addLog("توليد مباريات دور المجموعات.");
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
  canvas.height = 250;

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

    ctx.strokeStyle = "rgba(255,255,255,0.12)";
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
        ctx.fillStyle = it.isStar ? "#00e676" : "#ff3b5c";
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

    ctx.fillStyle = "#3b82f6";
    ctx.beginPath();
    ctx.roundRect(gameState.playerX - 24, canvas.height - 34, 48, 14, 7);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 15px Tahoma";
    ctx.fillText(`النقاط: ${gameState.score}`, 22, 32);

    if (gameState.over) {
      ctx.fillStyle = "rgba(5, 8, 17, 0.78)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#ffb300";
      ctx.font = "bold 20px Tahoma";
      ctx.fillText(`انتهت الجولة — نتيجتك: ${gameState.score}`, canvas.width / 2 - 115, canvas.height / 2 - 6);
      ctx.fillStyle = "#cbd5e1";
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

window.switchTab = function(tabId, btn) {
  if (tabId === "adminTab" && !requireAdmin()) return;
  if (tabId !== "playerTab" || activePlayerSubView !== "game") stopMiniGame();
  activeTabId = tabId;
  document.querySelectorAll(".tab-content").forEach(el => el.classList.add("hidden"));
  document.querySelectorAll(".tab-btn").forEach(el => el.classList.remove("active"));
  const sec = document.getElementById(tabId);
  if (sec) sec.classList.remove("hidden");
  if (btn) btn.classList.add("active");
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
  document.querySelectorAll(".tab-btn").forEach(el => el.classList.remove("active"));

  const sec = document.getElementById(activeTabId);
  if (sec) sec.classList.remove("hidden");

  const idxMap = { homeTab: 0, playerTab: 1, groupsTab: 2, knockoutTab: 3, awardsTab: 4, adminTab: 5 };
  const btns = document.querySelectorAll(".tab-btn");
  if (btns[idxMap[activeTabId]]) btns[idxMap[activeTabId]].classList.add("active");

  if (isAdmin) {
    document.querySelectorAll(".admin-section").forEach(el => el.classList.add("hidden"));
    document.querySelectorAll(".subtab-btn").forEach(el => el.classList.remove("active"));
    const admSec = document.getElementById(activeAdminSection);
    if (admSec) admSec.classList.remove("hidden");
    const subMap = { admGroupsSec: 0, admKnockoutSec: 1, admPlayersSec: 2, admSettingsSec: 3, admMusicSec: 4 };
    const subBtns = document.querySelectorAll(".subtab-btn");
    if (subBtns[subMap[activeAdminSection]]) subBtns[subMap[activeAdminSection]].classList.add("active");
  }
}

function renderAll() {
  const isAdmin = Boolean(currentUser && currentUser.role === "admin");
  const activePlayer = getActivePlayerSession();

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

  const rec = state.highScoreRecord || {};
  const recEl = document.getElementById("homeRecordBanner");
  if (recEl) {
    if (Number(rec.score || 0) > 0) {
      recEl.innerHTML = `
        <div class="player-chip">
          <img class="avatar-md" src="${escapeHtml(rec.avatar || DEFAULT_AVATAR)}" alt="record" />
          <div>
            <div style="font-weight:900; color:var(--warn);">🏅 الرقم القياسي للتحدي الترفيهي: ${rec.score} نقطة</div>
            <div class="hint" style="margin:2px 0 0 0;">المحطم: <b>${escapeHtml(rec.playerName)}</b> ${rec.ingameName ? `(${escapeHtml(rec.ingameName)})` : ""}</div>
          </div>
        </div>
        <span class="badge">🔥 رقم قياسي نشط</span>
      `;
    } else {
      recEl.innerHTML = `
        <div>
          <div style="font-weight:800; color:#ffffff;">🏅 تحدي الرقم القياسي للتسلية</div>
          <div class="hint" style="margin:2px 0 0 0;">ادخل إلى صفحة اللاعب وجرب تحطيم الرقم القياسي ليظهر اسمك وصورتك هنا!</div>
        </div>
        <span class="badge">0 نقطة مسجلة</span>
      `;
    }
  }

  document.getElementById("newsFeedContainer").innerHTML = state.news.map(n => `
    <div class="news-item">
      <div class="news-title">${escapeHtml(n.title)}</div>
      <div class="news-body">${escapeHtml(n.body)}</div>
      <div class="news-date">${escapeHtml(n.date || "")}</div>
    </div>
  `).join("");

  document.getElementById("quickSummaryBox").innerHTML = `
    <span class="stat-pill">👥 اللاعبون: <b>${state.players.length}</b></span>
    <span class="stat-pill">⚽ المباريات: <b>${state.matches.length}</b></span>
    <span class="stat-pill">💬 المراسلات: <b>${state.chatEnabled ? "مفعلة" : "متوقفة"}</b></span>
  `;

  const pWork = document.getElementById("playerWorkspace");
  if (activePlayer) {
    const p = activePlayer;
    const myMatches = state.matches.filter(m => m.p1 === p.code || m.p2 === p.code);
    const confirmedCount = myMatches.filter(m => m.status === "confirmed").length;
    const disputedCount = myMatches.filter(m => m.status === "disputed").length;
    const personalAlert = (p.notifyAlerts !== false) ? state.alerts[p.code] : "";
    let wins = 0, goals = 0;

    myMatches.filter(m => m.status === "confirmed").forEach(m => {
      const myG = Number(m.p1 === p.code ? m.s1 : m.s2) || 0;
      const opG = Number(m.p1 === p.code ? m.s2 : m.s1) || 0;
      goals += myG;
      if (myG > opG) wins++;
    });

    const otherPlayers = state.players.filter(x => x.code !== p.code);
    if (!selectedChatPeerCode && otherPlayers[0]) selectedChatPeerCode = otherPlayers[0].code;
    const peerObj = otherPlayers.find(x => x.code === selectedChatPeerCode) || otherPlayers[0] || null;
    const activePeerCode = peerObj ? peerObj.code : "";

    const threadMessages = state.messages.filter(m =>
      (m.from === p.code && m.to === activePeerCode) ||
      (m.from === activePeerCode && m.to === p.code)
    );

    pWork.innerHTML = `
      <div class="card" style="margin-bottom:14px;">
        ${personalAlert ? `<div class="alert-box">🚨 تنبيه من المنظم: ${escapeHtml(personalAlert)}</div>` : ""}
        ${p.eliminated ? `<div class="alert-box danger-box">⛔ تم إقصاؤك من البطولة بقرار المنظم.</div>` : ""}

        <div class="match-line">
          <div class="player-chip">
            <img class="avatar-lg" src="${escapeHtml(getPlayerAvatar(p))}" alt="avatar" />
            <div>
              <h3 style="margin:0;">${escapeHtml(p.name)} <span class="badge">${escapeHtml(p.ingameName)}</span> <span class="badge">مج ${escapeHtml(p.group)}</span></h3>
              <div class="hint" style="margin:4px 0 0 0;">الكود: <code>${escapeHtml(p.code)}</code> · واتساب: <code>${escapeHtml(p.whatsapp)}</code></div>
            </div>
          </div>
          <label class="btn-blue btn-sm" style="cursor:pointer;">
            📷 صورة من الهاتف
            <input type="file" accept="image/*" style="display:none;" onchange="handleAvatarUpload(this, '${p.code}')" />
          </label>
        </div>

        <div style="margin-top:10px;">
          <span class="stat-pill">🏆 الفوز: <b>${wins}</b></span>
          <span class="stat-pill">⚽ الأهداف: <b>${goals}</b></span>
          <span class="stat-pill">🏅 أفضل رقمك: <b>${state.highScoreRecord?.playerName === p.name ? state.highScoreRecord.score : "—"}</b></span>
        </div>

        <div class="admin-subtabs" style="margin-top:12px; margin-bottom:0;">
          <button type="button" class="subtab-btn ${activePlayerSubView === "overview" ? "active" : ""}" onclick="setPlayerSubView('overview')">⚽ مبارياتي</button>
          <button type="button" class="subtab-btn ${activePlayerSubView === "chat" ? "active" : ""}" onclick="setPlayerSubView('chat')">💬 مراسلات اللاعبين</button>
          <button type="button" class="subtab-btn ${activePlayerSubView === "game" ? "active" : ""}" onclick="setPlayerSubView('game')">🎮 لعبة التسلية</button>
          <button type="button" class="subtab-btn ${activePlayerSubView === "settings" ? "active" : ""}" onclick="setPlayerSubView('settings')">⚙️ إعداداتي</button>
        </div>
      </div>

      ${activePlayerSubView === "overview" ? `
        <div class="card">
          <h4>📅 مبارياتك <span class="badge">${myMatches.length} مباراة</span></h4>
          <div style="margin-bottom:10px;">
            <span class="stat-pill">✅ معتمدة: <b>${confirmedCount}</b></span>
            <span class="stat-pill">⚠️ اعتراضات: <b>${disputedCount}</b></span>
          </div>
          ${myMatches.length ? myMatches.map(m => {
            const opCode = m.p1 === p.code ? m.p2 : m.p1;
            const op = state.players.find(x => x.code === opCode);
            const myVal = m.p1 === p.code ? (m.s1 ?? "") : (m.s2 ?? "");
            const opVal = m.p1 === p.code ? (m.s2 ?? "") : (m.s1 ?? "");
            const timeOpen = isMatchTimeReached(m);
            const pairBlock = getBlockedPairInfo(m.p1, m.p2);
            const statusLabel = m.status === "confirmed"
              ? `✅ ${m.s1} - ${m.s2}`
              : m.status === "disputed"
                ? `⚠️ معترض عليها (${m.s1}-${m.s2})`
                : m.status === "reported"
                  ? `⏳ بانتظار المنظم (${m.s1}-${m.s2})`
                  : "🕒 لم تُلعب";

            return `
              <div class="match-box">
                <div class="match-line">
                  <div class="player-chip">
                    <img class="avatar-sm" src="${escapeHtml(getPlayerAvatar(p))}" alt="me" />
                    <span><b>${escapeHtml(p.name)}</b> ضد</span>
                    <img class="avatar-sm" src="${escapeHtml(getPlayerAvatar(op))}" alt="op" />
                    <span><b>${escapeHtml(op ? op.name : opCode)}</b></span>
                  </div>
                  <span class="badge">${statusLabel}</span>
                </div>

                ${m.kickoffAt ? `<div class="hint" style="margin:4px 0 6px 0; font-size:0.78rem;">🗓️ موعد المباراة: <b>${escapeHtml(m.kickoffAt.replace("T", " "))}</b></div>` : ""}

                ${m.disputeReason ? `
                  <div class="alert-box" style="margin:6px 0 8px 0; padding:8px 10px;">
                    ⚠️ سبب الاعتراض المسجل: <b>${escapeHtml(m.disputeReason)}</b>
                  </div>
                ` : ""}

                ${pairBlock ? `
                  <div class="alert-box danger-box" style="margin-top:8px; margin-bottom:0;">
                    ⛔ تم إيقاف إدخال النتائج لكلا الطرفين (${escapeHtml(pairBlock.reason || "عدم المصداقية")}).
                  </div>
                ` : !timeOpen && m.status !== "confirmed" ? `
                  <div class="alert-box" style="margin-top:8px; margin-bottom:0;">
                    ⏳ لا يمكن إدخال النتيجة قبل حلول الوقت المحدد من طرف المنظم.
                  </div>
                ` : m.status !== "confirmed" && !p.eliminated ? `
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
          }).join("") : `<p class="hint">لا توجد مباريات مسجلة لك حالياً.</p>`}
        </div>
      ` : ""}

      ${activePlayerSubView === "chat" ? `
        <div class="card">
          <h4>💬 مراسلات اللاعبين</h4>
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

      ${activePlayerSubView === "game" ? `
        <div class="card" style="text-align:center;">
          <h4>🎮 لعبة التسلية — تحدي الملعب</h4>
          <p class="hint">اجمع الكرات الخضراء (+10 نقاط) وتفادى الكرات الحمراء. إذا حطمت الرقم القياسي سيظهر اسمك في الشاشة الرئيسية!</p>
          <canvas id="miniGameCanvas" class="game-canvas"></canvas>
          <button type="button" class="btn-primary" onclick="startMiniGame('${p.code}')">▶️ بدء جولة جديدة</button>
        </div>
      ` : ""}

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
      <div class="card">
        <h3>👤 صفحة اللاعب</h3>
        <p class="hint">سجل الدخول عبر زر «دخول إلى صفحتي» بالكود أو نمرة الواتساب للوصول إلى ملفك، المراسلات، الإعدادات، ولعبة التسلية.</p>
      </div>
    `;
  }

  document.getElementById("groupsContainer").innerHTML = ["A", "B"].map(g => {
    const rows = computeStandings(g);
    return `
      <div class="card">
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
                  <td style="color:var(--accent); font-weight:800;">${r.pts}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }).join("");

  const bracketHtml = state.knockout.map((k, idx) => `
    <div class="match-box">
      <div style="color:var(--accent); font-weight:800; margin-bottom:6px;">${escapeHtml(k.round)}</div>
      <div class="match-line">
        <span>${escapeHtml(k.p1)}</span>
        ${isAdmin && idx < 2 ? `<button type="button" class="btn-primary btn-sm" onclick="setKnockoutWinner(${idx}, '${k.p1.replace(/'/g, "\\'")}')">تأهيل</button>` : ""}
      </div>
      <div class="match-line">
        <span>${escapeHtml(k.p2)}</span>
        ${isAdmin && idx < 2 ? `<button type="button" class="btn-primary btn-sm" onclick="setKnockoutWinner(${idx}, '${k.p2.replace(/'/g, "\\'")}')">تأهيل</button>` : ""}
      </div>
      <div class="hint" style="margin:6px 0 0 0; font-size:0.8rem;">الحالة: ${escapeHtml(k.score)}</div>
    </div>
  `).join("");
  document.getElementById("bracketContainer").innerHTML = bracketHtml;
  document.getElementById("adminKnockoutBracket").innerHTML = bracketHtml;

  const allStats = [...computeStandings("A"), ...computeStandings("B")];
  const topScorer = [...allStats].sort((a, b) => b.gf - a.gf)[0];
  const bestDefense = [...allStats].sort((a, b) => a.ga - b.ga)[0];
  document.getElementById("awardsContainer").innerHTML = `
    <div class="card"><h3>👟 هداف البطولة</h3><p style="font-size:1.15rem; font-weight:700; color:var(--accent); margin:0;">${topScorer ? `${escapeHtml(topScorer.name)} (${topScorer.gf} أهداف)` : "لا يوجد"}</p></div>
    <div class="card"><h3>🛡️ أقوى خط دفاع</h3><p style="font-size:1.15rem; font-weight:700; color:var(--blue); margin:0;">${bestDefense ? `${escapeHtml(bestDefense.name)} (عليه ${bestDefense.ga} أهداف)` : "لا يوجد"}</p></div>
  `;

  if (isAdmin) {
    const disputedCount = state.matches.filter(m => m.status === "disputed").length;
    document.getElementById("adminKpiBar").innerHTML = `
      <div class="kpi-box"><div class="kpi-label">عدد اللاعبين</div><div class="kpi-val">${state.players.length}</div></div>
      <div class="kpi-box"><div class="kpi-label">المباريات</div><div class="kpi-val">${state.matches.length}</div></div>
      <div class="kpi-box"><div class="kpi-label">اعتراضات النتائج</div><div class="kpi-val" style="color:var(--warn);">${disputedCount}</div></div>
      <div class="kpi-box"><div class="kpi-label">أطراف موقوفة</div><div class="kpi-val" style="color:var(--danger);">${state.blockedPairs.length}</div></div>
    `;

    if (!rulesInitializedInEditor && !isUserTyping()) {
      document.getElementById("rulesEditorInput").value = state.rulesText;
      rulesInitializedInEditor = true;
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

    document.getElementById("adminPlayersCodesList").innerHTML = filteredPlayers.map(p => `
      <div class="match-box">
        <div class="match-line">
          <span class="player-chip">
            <img class="avatar-sm" src="${escapeHtml(getPlayerAvatar(p))}" alt="p" />
            <span><b>${escapeHtml(p.name)}</b> — الكود: <code>${escapeHtml(p.code)}</code></span>
          </span>
          <span class="badge">${p.eliminated ? "⛔ مُقصى" : `مج ${escapeHtml(p.group)}`}</span>
        </div>
        <div class="hint" style="margin:6px 0 8px 0; font-size:0.8rem;">
          اللعبة: <b>${escapeHtml(p.ingameName || "-")}</b> · واتساب: <b>${escapeHtml(p.whatsapp || "-")}</b> · دوري سابق: <b>${escapeHtml(p.pastTourney || "لا")}</b>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn-ghost btn-sm" onclick="copyPlayerCode('${p.code}')">📋 نسخ الكود</button>
          <button type="button" class="btn-wa btn-sm" onclick="messagePlayerWhatsapp('${p.code}')">💬 واتساب</button>
          <button type="button" class="btn-warn btn-sm" onclick="toggleEliminatePlayer('${p.code}')">${p.eliminated ? "إعادة" : "إقصاء"}</button>
          <button type="button" class="btn-danger btn-sm" onclick="removePlayer('${p.code}')">حذف</button>
        </div>
      </div>
    `).join("");

    const alertSel = document.getElementById("alertPlayerSelect");
    const b1Sel = document.getElementById("blockP1Select");
    const b2Sel = document.getElementById("blockP2Select");
    const playerOpts = state.players.map(p => `<option value="${escapeHtml(p.code)}">${escapeHtml(p.name)} (${escapeHtml(p.code)})</option>`).join("");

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

    if (!isUserTyping()) {
      document.getElementById("adminMatchesList").innerHTML = state.matches.map(m => `
        <div class="match-box">
          <div class="match-line">
            <span>مج ${escapeHtml(m.group)}: <b>${escapeHtml(m.p1)}</b> vs <b>${escapeHtml(m.p2)}</b></span>
            <span class="badge">${escapeHtml(m.status)}</span>
          </div>
          ${m.disputeReason ? `<div class="alert-box" style="margin:6px 0; padding:7px 9px;">⚠️ اعتراض: ${escapeHtml(m.disputeReason)}</div>` : ""}
          <div class="row" style="margin-top:6px;">
            <input type="datetime-local" id="kickoff_${m.id}" value="${escapeHtml(m.kickoffAt || "")}" />
            <button type="button" class="btn-ghost btn-sm" onclick="setMatchKickoff(${m.id})">🗓️ حفظ الوقت</button>
          </div>
          <div class="row" style="margin-top:6px; margin-bottom:0;">
            <input type="number" id="adm_s1_${m.id}" value="${m.s1 ?? 0}" style="max-width:85px;" />
            <input type="number" id="adm_s2_${m.id}" value="${m.s2 ?? 0}" style="max-width:85px;" />
            <button type="button" class="btn-primary" onclick="adminConfirmMatch(${m.id})">اعتماد</button>
          </div>
        </div>
      `).join("");
    }

    document.getElementById("auditLogBox").innerHTML = state.logs.map(l => `<div>${escapeHtml(l)}</div>`).join("");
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
}, 1000);

renderAll();
