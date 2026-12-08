const TRACKS = Array.from({ length: 10 }, (_, idx) => {
  const num = idx + 1;
  const baseNotes = [
    [261.63, 329.63, 392.00, 523.25],
    [293.66, 369.99, 440.00, 587.33],
    [220.00, 261.63, 329.63, 392.00],
    [349.23, 440.00, 523.25, 659.25],
    [196.00, 246.94, 293.66, 392.00],
    [329.63, 392.00, 493.88, 659.25],
    [246.94, 311.13, 369.99, 493.88],
    [261.63, 311.13, 392.00, 466.16],
    [392.00, 493.88, 587.33, 783.99],
    [220.00, 277.18, 329.63, 440.00]
  ];
  return {
    title: `${String(num).padStart(2, "0")}. Track ${num} — Chaoui Mix`,
    file: `audio/track${num}.m4a`,
    notes: baseNotes[idx],
    tempo: 0.22 + (idx % 3) * 0.02
  };
});

let trackIdx = 0;
let isPlaying = false;
let synthTimer = null;
let progressTimer = null;
let noteStep = 0;
let elapsedSec = 0;
let audioCtx = null;
let playRequestSeq = 0;

const htmlAudio = new Audio();
htmlAudio.preload = "metadata";

function clearTimers() {
  if (synthTimer) {
    clearInterval(synthTimer);
    synthTimer = null;
  }
  if (progressTimer) {
    clearInterval(progressTimer);
    progressTimer = null;
  }
}

function stopCurrentSound() {
  playRequestSeq++;
  clearTimers();
  try {
    htmlAudio.pause();
  } catch (_) {}
}

function playSynthNote(freq, dur) {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  } catch (_) {}
}

function startSynthFallback(tr, seq) {
  clearTimers();
  const tempoMs = Math.max(160, (tr.tempo || 0.24) * 1000);
  playSynthNote(tr.notes[0], (tr.tempo || 0.24) * 0.88);
  noteStep = 1;

  synthTimer = setInterval(() => {
    if (!isPlaying || seq !== playRequestSeq) return;
    const freq = tr.notes[noteStep % tr.notes.length];
    playSynthNote(freq, (tr.tempo || 0.24) * 0.88);
    noteStep++;
    if (noteStep % 4 === 0) elapsedSec++;
    if (elapsedSec >= 40) {
      window.nextTrack();
      return;
    }
    updateMusicUI();
  }, tempoMs);
}

function startAudioProgressTimer(seq) {
  clearTimers();
  progressTimer = setInterval(() => {
    if (!isPlaying || seq !== playRequestSeq) return;
    if (!htmlAudio.paused && !isNaN(htmlAudio.currentTime)) {
      elapsedSec = Math.floor(htmlAudio.currentTime);
    } else {
      elapsedSec += 1;
    }
    updateMusicUI();
  }, 1000);
}

function startCurrentTrack() {
  stopCurrentSound();
  if (!isPlaying) {
    updateMusicUI();
    return;
  }

  const seq = playRequestSeq;
  const tr = TRACKS[trackIdx];
  elapsedSec = 0;
  noteStep = 0;

  const targetSrc = tr.url || tr.file;
  htmlAudio.src = targetSrc;
  htmlAudio.currentTime = 0;

  const playPromise = htmlAudio.play();
  if (playPromise && typeof playPromise.then === "function") {
    playPromise
      .then(() => {
        if (!isPlaying || seq !== playRequestSeq) return;
        startAudioProgressTimer(seq);
      })
      .catch(() => {
        if (!isPlaying || seq !== playRequestSeq) return;
        startSynthFallback(tr, seq);
      });
  } else {
    startSynthFallback(tr, seq);
  }
  updateMusicUI();
}

htmlAudio.addEventListener("ended", () => {
  if (isPlaying) {
    window.nextTrack();
  }
});

htmlAudio.addEventListener("error", () => {
  if (!isPlaying) return;
  const tr = TRACKS[trackIdx];
  if (!synthTimer) {
    startSynthFallback(tr, playRequestSeq);
  }
});

function formatTime(sec) {
  const safeSec = Math.max(0, Math.floor(Number(sec) || 0));
  const m = String(Math.floor(safeSec / 60)).padStart(2, "0");
  const s = String(safeSec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function updateMusicUI() {
  const titleEl = document.getElementById("trackTitle");
  const stateEl = document.getElementById("musicStateBadge");
  const timerEl = document.getElementById("trackTimer");
  const adminSel = document.getElementById("adminTrackSelect");

  if (titleEl) titleEl.textContent = TRACKS[trackIdx].title;
  if (stateEl) stateEl.textContent = isPlaying ? "▶️ شغال" : "⏸️ متوقف";
  if (timerEl) timerEl.textContent = formatTime(elapsedSec);
  if (adminSel && document.activeElement !== adminSel) {
    adminSel.value = String(trackIdx);
  }
}

window.applyCloudMusicState = function(cloudPlaying, cloudTrackIdx) {
  const nextIdx = Math.max(0, Math.min(TRACKS.length - 1, parseInt(cloudTrackIdx, 10) || 0));
  const shouldPlay = Boolean(cloudPlaying);
  const trackChanged = nextIdx !== trackIdx;

  trackIdx = nextIdx;
  if (trackChanged) {
    elapsedSec = 0;
  }

  if (shouldPlay && !isPlaying) {
    isPlaying = true;
    startCurrentTrack();
  } else if (shouldPlay && trackChanged) {
    startCurrentTrack();
  } else if (!shouldPlay && isPlaying) {
    isPlaying = false;
    stopCurrentSound();
  }
  updateMusicUI();
};

window.syncAdminTrackSelect = function() {
  const adminSel = document.getElementById("adminTrackSelect");
  if (!adminSel) return;
  adminSel.innerHTML = TRACKS.map((t, i) => `<option value="${i}">${t.title}</option>`).join("");
  adminSel.value = String(trackIdx);
};

window.addLocalAudioFiles = function(fileList) {
  if (!fileList || !fileList.length) return;
  const files = Array.from(fileList).slice(0, 10);
  files.forEach((file, i) => {
    const cleanName = file.name.replace(/\.[^/.]+$/, "");
    const targetIndex = i < TRACKS.length ? i : TRACKS.length - 1;
    if (TRACKS[targetIndex].url && TRACKS[targetIndex].url.startsWith("blob:")) {
      try {
        URL.revokeObjectURL(TRACKS[targetIndex].url);
      } catch (_) {}
    }
    TRACKS[targetIndex] = {
      ...TRACKS[targetIndex],
      title: `${String(targetIndex + 1).padStart(2, "0")}. ${cleanName}`,
      url: URL.createObjectURL(file)
    };
  });
  trackIdx = 0;
  isPlaying = true;
  window.syncAdminTrackSelect();
  startCurrentTrack();
  updateMusicUI();
};

window.adminSelectTrack = function(idx) {
  trackIdx = Math.max(0, Math.min(TRACKS.length - 1, parseInt(idx, 10) || 0));
  elapsedSec = 0;
  isPlaying = true;
  startCurrentTrack();
  updateMusicUI();
};

window.toggleMusic = function() {
  isPlaying = !isPlaying;
  if (isPlaying) startCurrentTrack();
  else stopCurrentSound();
  updateMusicUI();
};

window.nextTrack = function() {
  trackIdx = (trackIdx + 1) % TRACKS.length;
  elapsedSec = 0;
  if (isPlaying) startCurrentTrack();
  updateMusicUI();
};

window.prevTrack = function() {
  trackIdx = (trackIdx - 1 + TRACKS.length) % TRACKS.length;
  elapsedSec = 0;
  if (isPlaying) startCurrentTrack();
  updateMusicUI();
};

window.syncAdminTrackSelect();
updateMusicUI();
