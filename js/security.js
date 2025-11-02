// Handles all security and anti-cheating features.

let secureModeActive = true;
let hiddenStartTime = null;
let warningTimer = null;

let lockoutOverlayEl, warningBannerEl, warningMessageEl, hiddenBtnEl;

function initializeSecurity(isSecure) {
  secureModeActive = isSecure;

  // Get DOM elements
  lockoutOverlayEl = document.getElementById("lockout-overlay");
  warningBannerEl = document.getElementById("warning-banner");
  warningMessageEl = document.getElementById("warning-message");
  hiddenBtnEl = document.getElementById("hidden-btn");

  if (!secureModeActive) {
    console.warn("Secure mode is INACTIVE.");
    return; // Don't attach listeners if mode is off
  }

  console.log("Secure mode is ACTIVE.");

  // 1. Fullscreen Enforcement (F-06)
  // We must request fullscreen *after* a user gesture.
  // This is now handled on the 'Start Test' button click in index.html,
  // but we add it here as a fallback and to manage exits.

  // Re-check fullscreen on start
  if (!document.fullscreenElement) {
    requestAppFullscreen();
  }

  document.addEventListener("fullscreenchange", handleFullscreenChange);

  // 2. Tab Inactivity (F-04)
  document.addEventListener("visibilitychange", handleVisibilityChange);

  // 3. Cheat Prevention (F-07)
  document.addEventListener("contextmenu", (e) => e.preventDefault()); // Disable right-click

  // Disable copy/paste
  ["copy", "cut", "paste"].forEach((event) => {
    document.addEventListener(event, (e) => e.preventDefault());
  });

  // Disable common shortcuts
  document.addEventListener("keydown", (e) => {
    if (
      (e.ctrlKey &&
        ["p", "s", "a", "c", "v", "u"].includes(e.key.toLowerCase())) ||
      e.key === "F12" ||
      (e.ctrlKey &&
        e.shiftKey &&
        ["i", "j", "c"].includes(e.key.toLowerCase())) ||
      (e.metaKey && e.altKey && ["i", "j", "c"].includes(e.key.toLowerCase())) // Mac DevTools
    ) {
      e.preventDefault();
    }
  });

  // 4. Hidden Override Button (F-05)
  hiddenBtnEl.addEventListener("click", () => {
    if (confirm("ADMIN: Disable secure mode? This will stop all monitoring.")) {
      secureModeActive = false;
      let state = loadState();
      state.secureMode = false;
      saveState(state);

      // Remove listeners
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener("visibilitychange", handleVisibilityChange);

      hideWarning();
      alert("Secure mode has been disabled for this session.");
    }
  });
}

function requestAppFullscreen() {
  const elem = document.documentElement; // Request fullscreen on the whole page
  if (elem.requestFullscreen) {
    elem.requestFullscreen().catch((err) => {
      alert(
        `Error attempting to enable fullscreen: ${err.message} (${err.name}). Please enable it manually (F11).`,
      );
    });
  } else if (elem.webkitRequestFullscreen) {
    /* Safari */
    elem.webkitRequestFullscreen();
  } else if (elem.msRequestFullscreen) {
    /* IE11 */
    elem.msRequestFullscreen();
  }
}

function handleFullscreenChange() {
  if (!secureModeActive) return;

  if (!document.fullscreenElement) {
    showWarning(
      "You have exited fullscreen. Please return to fullscreen (F11) or your test will be locked.",
      false,
    );
    // Note: We can't *force* them back in. We can only warn or lock.
    // For MVP, we just warn. A stricter rule could triggerLockout.
  } else {
    hideWarning();
  }
}

function handleVisibilityChange() {
  if (!secureModeActive || loadState().lockoutTriggered) return;

  if (document.hidden) {
    // User left the tab
    hiddenStartTime = Date.now();

    // Show a 3-second countdown warning
    let secondsLeft = 3;
    showWarning(
      `Return to tab immediately! Locking in ${secondsLeft}...`,
      true,
    );

    warningTimer = setInterval(() => {
      secondsLeft--;
      showWarning(
        `Return to tab immediately! Locking in ${secondsLeft}...`,
        true,
      );
      if (secondsLeft <= 0) {
        clearInterval(warningTimer);
      }
    }, 1000);
  } else {
    // User returned to the tab
    if (hiddenStartTime) {
      const hiddenDuration = Date.now() - hiddenStartTime;
      hiddenStartTime = null;
      clearInterval(warningTimer);

      if (hiddenDuration > 3000) {
        // User was gone for > 3 seconds
        triggerLockout(
          `Test locked due to tab inactivity (${(hiddenDuration / 1000).toFixed(1)}s).`,
        );
      } else {
        // User returned in time
        hideWarning();
      }
    }
  }
}

function showWarning(message, isUrgent) {
  warningMessageEl.textContent = message;
  warningBannerEl.style.background = isUrgent ? "var(--error-red)" : "#f0ad4e";
  warningBannerEl.classList.remove("hidden");
}

function hideWarning() {
  warningBannerEl.classList.add("hidden");
}

function triggerLockout(message) {
  console.error("LOCKOUT TRIGGERED:", message);

  // Stop everything
  stopTimer(); // from timer.js
  secureModeActive = false;

  // Save lockout state
  let state = loadState();
  if (state) {
    state.lockoutTriggered = true;
    state.remainingTime = 0;
    state.secureMode = false; // Stop listeners
    saveState(state);
  }

  // Show overlay
  document.getElementById("lockout-message").textContent = message;
  lockoutOverlayEl.classList.remove("hidden");

  // Hide test and warnings
  document.getElementById("test-container").classList.add("hidden");
  hideWarning();
}
