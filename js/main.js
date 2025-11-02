// This is the main orchestrator file.
// It runs when the test.html page is loaded.

document.addEventListener("DOMContentLoaded", () => {
  // Check if a test is already in progress
  let testState = JSON.parse(localStorage.getItem("testState"));

  if (!testState) {
    // If no test state, create a new one
    console.log("No test state found. Initializing new test.");

    // 1. Shuffle question order (F-03)
    const shuffledIndices = shuffleArray([...Array(questions.length).keys()]);

    testState = {
      totalTime: 3600, // 60 minutes (F-01)
      remainingTime: 3600,
      currentQuestionIndex: 0,
      questionOrder: shuffledIndices,
      answers: new Array(questions.length).fill(null),
      secureMode: true, // (F-04)
      lockoutTriggered: false,
      startTime: Date.now(),
    };

    saveState(testState);

    // 2. Prompt for fullscreen (F-06)
    // We must do this *after* a user interaction (like clicking 'Start')
    // So, we'll move this logic to the index.html start button
    // For now, we just initialize security.
  } else {
    console.log("Resuming test from saved state.");
    // Ensure remaining time is accurate if tab was closed
    const timeElapsedSinceSave = Math.floor(
      (Date.now() - testState.lastSavedTime) / 1000,
    );
    testState.remainingTime -= timeElapsedSinceSave;
    if (testState.remainingTime < 0) testState.remainingTime = 0;
  }

  // 3. Initialize all modules
  if (!testState.lockoutTriggered) {
    initializeTimer(testState.remainingTime);
    initializeSecurity(testState.secureMode);
    initializeNavigation(testState.currentQuestionIndex);
  } else {
    // If test was already locked, just show the lockout screen
    triggerLockout("Test was previously locked.");
  }
});

// Utility function to shuffle an array (Fisher-Yates)
function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

// Central state saving function (N-04)
function saveState(state) {
  state.lastSavedTime = Date.now();
  localStorage.setItem("testState", JSON.stringify(state));
}

// Central state loading function
function loadState() {
  return JSON.parse(localStorage.getItem("testState"));
}

// Centralized function to submit the test
function submitTest() {
  console.log("Submitting test...");
  stopTimer(); // from timer.js

  let state = loadState();
  if (state.lockoutTriggered) return; // Don't submit if locked out

  // Calculate score
  let score = 0;
  state.questionOrder.forEach((qIndex, i) => {
    const question = questions[qIndex];
    const userAnswerIndex = state.answers[i];
    if (userAnswerIndex !== null && userAnswerIndex == question.correct) {
      score++;
    }
  });

  state.score = score;
  state.totalQuestions = questions.length;
  saveState(state);

  // Redirect to results page
  window.location.href = "results.html";
}
