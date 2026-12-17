/**
 * CIRCUIT BREAK: GPTC PUNALUR - Auth, Profile & Google Sheets Leaderboard API
 * KLM Esports | Version 2.0.0
 */

const urlParams = new URLSearchParams(window.location.search);
let playerIdentity = {
  gameId: urlParams.get("gameId") || "GPTC_CIRCUIT_BREAK",
  userId: urlParams.get("userId") || "",
  name: urlParams.get("name") || "",
  ign: urlParams.get("ign") || "",
  isGuest: urlParams.get("isGuest") !== "false"
};

let remoteBoard = [];
let times = [];
let topGhostFrames = [];

function getDisplayName() {
  return (playerIdentity.ign || playerIdentity.name || "കളിക്കാരൻ").trim();
}

function getSeasonStorageKey() {
  return "KLM_GPTC_SEASONS_" + (playerIdentity.userId || "local");
}

function loadTimes() {
  try {
    times = JSON.parse(localStorage.getItem(getSeasonStorageKey())) || [];
  } catch (e) {
    times = [];
  }
  return times;
}

function totalTime(t) {
  return t.reduce((a, b) => a + b, 0);
}

function evaluateAuthLock() {
  const isLocked = playerIdentity.isGuest === true || playerIdentity.isGuest === "true" || !playerIdentity.userId;
  const lockEl = document.getElementById("guest-lock-screen");
  const hudName = document.getElementById("hud-player-name");
  const lobbyName = document.getElementById("lobby-player-name");

  if (isLocked) {
    if (lockEl) lockEl.classList.remove("hidden");
    return false;
  }
  if (lockEl) lockEl.classList.add("hidden");
  if (hudName) hudName.textContent = getDisplayName();
  if (lobbyName) lobbyName.textContent = getDisplayName();
  return true;
}

function setupAuthListener(onAuthenticated) {
  window.addEventListener("message", (event) => {
    if (!ALLOWED_ORIGINS.includes(event.origin) && event.origin !== "null") return;
    if (event.data && event.data.type === "KLM_USER_INFO") {
      playerIdentity = {
        gameId: event.data.gameId || playerIdentity.gameId,
        userId: event.data.userId || "",
        name: event.data.name || "",
        ign: event.data.ign || "",
        isGuest: Boolean(event.data.isGuest)
      };
      const unlocked = evaluateAuthLock();
      if (unlocked && typeof onAuthenticated === "function") {
        onAuthenticated(playerIdentity);
      }
    }
  });
}

async function fetchLeaderboardInit(onGhostLoaded) {
  try {
    const res = await fetch(`${SCRIPT_URL}?action=init&gameId=${encodeURIComponent(playerIdentity.gameId)}`);
    const data = await res.json();
    if (data && Array.isArray(data.leaderboard)) remoteBoard = data.leaderboard;
    if (data && data.status === "success" && data.topGhost) {
      topGhostFrames = JSON.parse(data.topGhost);
      if (typeof onGhostLoaded === "function") onGhostLoaded(topGhostFrames);
    }
  } catch (e) {}
}

async function submitGameScore(payload, statusEl) {
  if (statusEl) statusEl.textContent = "നിങ്ങളുടെ മികച്ച സ്കോർ KLM Esports ലീഡർബോർഡിൽ സേവ് ചെയ്യുന്നു...";
  try {
    const res = await fetch(SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (data && data.status === "success") {
      if (statusEl) {
        statusEl.textContent = "സ്കോർ വിജയകരമായി KLM Esports ലീഡർബോർഡിൽ രേഖപ്പെടുത്തി!";
        statusEl.style.color = "#2ec4b6";
      }
    } else if (statusEl) {
      statusEl.textContent = (data && data.message) ? data.message : "സ്കോർ രേഖപ്പെടുത്തി.";
    }
  } catch (err) {
    if (statusEl) statusEl.textContent = "നെറ്റ്‌വർക്ക് തടസ്സം: സ്കോർ അപ്‌ഡേറ്റ് ചെയ്യാൻ സാധിച്ചില്ല.";
  }
}
