// js/start.js
document.addEventListener("DOMContentLoaded", () => {
  const startBtn = document.getElementById("start-btn");
  if (!startBtn) return; // Guard clause

  startBtn.addEventListener("click", () => {
    const studentName = document.getElementById("student-name").value;

    // Clear any old test data
    localStorage.clear();

    if (studentName) {
      localStorage.setItem("studentName", studentName);
    }

    // --- Fullscreen Request ---
    // We request fullscreen *here* on a user click,
    // which is required by browsers.
    const elem = document.documentElement;
    if (elem.requestFullscreen) {
      elem
        .requestFullscreen()
        .then(() => {
          window.location.href = "test.html"; // Go to test *after* fullscreen
        })
        .catch((err) => {
          alert(`Fullscreen required. Please allow and try again.`);
          console.error(`Fullscreen error: ${err.message}`);
        });
    } else if (elem.webkitRequestFullscreen) {
      /* Safari */
      elem
        .webkitRequestFullscreen()
        .then(() => {
          window.location.href = "test.html";
        })
        .catch((err) => {
          alert(`Fullscreen required. Please allow and try again.`);
        });
    } else {
      // Fallback for browsers that don't support it or if it fails
      console.warn("Fullscreen API not fully supported. Proceeding anyway.");
      window.location.href = "test.html";
    }
  });
});
