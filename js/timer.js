// Handles the 60-minute test timer.

let timerInterval = null;
let timerEl;

function initializeTimer(startTimeInSeconds) {
  timerEl = document.getElementById("timer");
  let remainingTime = startTimeInSeconds;

  if (remainingTime <= 0) {
    timerEl.textContent = "Time Left: 00:00";
    submitTest();
    return;
  }

  // Update display immediately
  updateTimerDisplay(remainingTime);

  timerInterval = setInterval(() => {
    remainingTime--;

    updateTimerDisplay(remainingTime);

    // Save remaining time to localStorage (N-04)
    let state = loadState();
    if (state) {
      state.remainingTime = remainingTime;
      saveState(state);
    }

    // Auto-submit at 0:00 (F-01)
    if (remainingTime <= 0) {
      stopTimer();
      alert("Time's up! Your test will be submitted automatically.");
      submitTest(); // from main.js
    }
  }, 1000);
}

function updateTimerDisplay(timeInSeconds) {
  const minutes = Math.floor(timeInSeconds / 60);
  const seconds = timeInSeconds % 60;
  timerEl.textContent = `Time Left: ${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function stopTimer() {
  clearInterval(timerInterval);
}
