// Handles question loading, navigation, and answer saving.

// DOM Elements
let questionTextEl,
  optionsContainerEl,
  nextBtn,
  prevBtn,
  submitBtn,
  questionCounterEl,
  progressBarEl;

function initializeNavigation(startIndex) {
  // Get all DOM elements
  questionTextEl = document.getElementById("question-text");
  optionsContainerEl = document.getElementById("options-container");
  nextBtn = document.getElementById("next-btn");
  prevBtn = document.getElementById("prev-btn");
  submitBtn = document.getElementById("submit-btn");
  questionCounterEl = document.getElementById("question-counter");
  progressBarEl = document.getElementById("progress-bar");

  // Add event listeners
  nextBtn.addEventListener("click", nextQuestion);
  prevBtn.addEventListener("click", prevQuestion);
  submitBtn.addEventListener("click", () => {
    if (confirm("Are you sure you want to submit your test?")) {
      submitTest(); // from main.js
    }
  });

  // Load the first (or current) question
  loadQuestion(startIndex);
}

function loadQuestion(index) {
  let state = loadState();
  if (!state) return;

  // Get the *actual* question index from the shuffled order
  const questionIndex = state.questionOrder[index];
  const question = questions[questionIndex];

  // 1. Update question text
  questionTextEl.textContent = question.text;

  // 2. Clear old options
  optionsContainerEl.innerHTML = "";

  // 3. Shuffle answer options (F-03)
  // We don't shuffle options here, just render them.
  // Shuffling options would require a more complex mapping to save answers.
  // We will render them in the order they appear in questions.js

  question.options.forEach((option, i) => {
    const radioId = `option-${i}`;

    const optionLabel = document.createElement("label");
    optionLabel.className = "option";
    optionLabel.htmlFor = radioId;

    const radioInput = document.createElement("input");
    radioInput.type = "radio";
    radioInput.name = "answer";
    radioInput.id = radioId;
    radioInput.value = i; // The value is the *original* index

    // Add change listener to save answer
    //
    // *** THIS IS THE FIX ***
    //
    radioInput.addEventListener("change", () => saveAnswer(index));

    optionLabel.appendChild(radioInput);
    optionLabel.appendChild(document.createTextNode(option));

    optionsContainerEl.appendChild(optionLabel);
  });

  // 4. Re-select saved answer (N-04)
  const savedAnswerIndex = state.answers[index];
  if (savedAnswerIndex !== null) {
    const radioToSelect = document.querySelector(
      `input[value="${savedAnswerIndex}"]`,
    );
    if (radioToSelect) {
      radioToSelect.checked = true;
      radioToSelect.parentElement.classList.add("selected");
    }
  }

  // 5. Update UI (Progress bar, counters, buttons)
  updateUI(index, state.questionOrder.length); // Use questionOrder.length
  state.currentQuestionIndex = index;
  saveState(state);
}

function saveAnswer(questionIndex) {
  let state = loadState();

  // Find selected radio
  const selectedRadio = document.querySelector('input[name="answer"]:checked');
  let selectedValue = null;

  // Remove 'selected' class from all
  document
    .querySelectorAll(".option")
    .forEach((opt) => opt.classList.remove("selected"));

  if (selectedRadio) {
    selectedValue = parseInt(selectedRadio.value);
    state.answers[questionIndex] = selectedValue;
    selectedRadio.parentElement.classList.add("selected");
  } else {
    state.answers[questionIndex] = null;
  }

  saveState(state);
}

function nextQuestion() {
  let state = loadState();
  saveAnswer(state.currentQuestionIndex); // Save answer just in case

  if (state.currentQuestionIndex < state.questionOrder.length - 1) {
    loadQuestion(state.currentQuestionIndex + 1);
  }
}

function prevQuestion() {
  let state = loadState();
  saveAnswer(state.currentQuestionIndex); // Save answer just in case

  if (state.currentQuestionIndex > 0) {
    loadQuestion(state.currentQuestionIndex - 1);
  }
}

function updateUI(index, total) {
  // Update progress bar & counter (F-08)
  questionCounterEl.textContent = `Question ${index + 1}/${total}`;
  const progressPercent = ((index + 1) / total) * 100;
  progressBarEl.style.width = `${progressPercent}%`;

  // Update button states
  prevBtn.disabled = index === 0;
  nextBtn.disabled = index === total - 1;

  // Show/hide next/submit
  if (index === total - 1) {
    nextBtn.classList.add("hidden");
    submitBtn.classList.remove("hidden");
  } else {
    nextBtn.classList.remove("hidden");
    submitBtn.classList.add("hidden");
  }
}
