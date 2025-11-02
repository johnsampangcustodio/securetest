// Handles displaying the score and review on results.html

document.addEventListener("DOMContentLoaded", () => {
  const state = JSON.parse(localStorage.getItem("testState"));
  const studentName = localStorage.getItem("studentName");

  // Get DOM elements
  const studentNameEl = document.getElementById("student-name-display");
  const scoreDisplayEl = document.getElementById("score-display");
  const scoreDetailsEl = document.getElementById("score-details");
  const resultsReviewEl = document.getElementById("results-review");
  const restartBtn = document.getElementById("restart-btn");

  // --- THIS IS THE FIX ---
  // The event listener is now attached immediately,
  // regardless of whether test state exists.
  // 3. Restart Button
  restartBtn.addEventListener("click", () => {
    if (
      confirm(
        "This will clear your results and start a new test. Are you sure?",
      )
    ) {
      localStorage.clear(); // Clear all test data
      window.location.href = "index.html";
    }
  });
  // --- END FIX ---

  if (studentName) {
    studentNameEl.textContent = `Results for: ${studentName}`;
  }

  if (!state) {
    scoreDisplayEl.textContent = "Error";
    scoreDetailsEl.textContent = "No test data found. Please start a new test.";
    // I also updated this message to be more helpful
    resultsReviewEl.innerHTML =
      "<p>Could not load results. Click 'Take Test Again' to start.</p>";
    return; // Now it's safe to return
  }

  // 1. Display Score (F-09)
  const { score, totalQuestions, answers, questionOrder } = state;

  // Ensure totalQuestions is based on the actual question bank length
  const actualTotalQuestions = questions.length;
  const percentage = ((score / actualTotalQuestions) * 100).toFixed(0);

  scoreDisplayEl.textContent = `${percentage}%`;
  scoreDetailsEl.textContent = `(${score} out of ${actualTotalQuestions} correct)`;

  // 2. Display Question Review (F-09)
  resultsReviewEl.innerHTML = ""; // Clear any loading text

  questionOrder.forEach((questionIndex, i) => {
    const question = questions[questionIndex];
    const userAnswerIndex = answers[i];
    const correctAnswerIndex = question.correct;
    const isCorrect = userAnswerIndex === correctAnswerIndex;

    let reviewHtml = `
            <div class="review-question">
                <div class="review-question-text">
                    <strong>${i + 1}. ${question.text}</strong>
                </div>
                <div class="review-body">
        `;

    // Display options
    question.options.forEach((option, optIndex) => {
      let className = "";
      let indicator = "";

      if (optIndex === correctAnswerIndex) {
        className = "correct";
        indicator = " (Correct Answer)";
      }

      if (optIndex === userAnswerIndex && !isCorrect) {
        className = "incorrect";
        indicator = " (Your Answer)";
      } else if (optIndex === userAnswerIndex && isCorrect) {
        indicator = " (Your Answer)";
      }

      reviewHtml += `
                <div class="review-answer ${className}">
                    ${option} ${indicator}
                </div>
            `;
    });

    // Add explanation
    reviewHtml += `
                    <div class="review-explanation">
                        <strong>Explanation:</strong> ${question.explanation}
                    </div>
                </div>
            </div>
        `;

    resultsReviewEl.innerHTML += reviewHtml;
  });
});
