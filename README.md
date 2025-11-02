# SecureTest Pro

**SecureTest Pro** is a secure, frontend-only web application for timed dental terminology exams. It's built with vanilla HTML, CSS, and JavaScript and features a dark-mode UI.

This project simulates a proctored exam environment by locking down the browser, tracking tab focus, and enforcing fullscreen mode.



## Core Features

* **Secure Browser Mode**: Automatically locks the test if the user switches tabs for more than 3 seconds.
* **Anti-Cheat Measures**: Disables right-click, copy/paste, and print/developer keyboard shortcuts.
* **Fullscreen Enforcement**: Prompts the user to enter fullscreen and warns them if they exit.
* **60-Minute Timed Test**: A persistent countdown timer that auto-submits the test when it reaches 0:00.
* **State Persistence**: Test progress (answers, time left) is saved to `localStorage`, allowing users to resume after a refresh.
* **Focus Locus UI**: A production-grade, "digital cockpit" dark mode designed to minimize eye strain and eliminate distractions.
* **Dynamic Results**: An immediate score and detailed question-by-question review page is generated after submission.
* **Hidden Admin Override**: An inconspicuous button (`x` in the footer) allows an admin to disable all security features for the session.

## Tech Stack

* **HTML5**: Semantic markup for the three pages (Start, Test, Results).
* **CSS3**: Advanced "Focus Locus" design system with custom properties (tokens), a 4pt grid, and custom-styled components.
* **JavaScript (ES6+)**: All core logic is modularized:
    * `start.js`: Handles start page logic and fullscreen request.
    * `main.js`: The main orchestrator for the test.
    * `security.js`: Manages tab focus, fullscreen, and cheat prevention.
    * `timer.js`: Runs the 60-minute countdown.
    * `navigation.js`: Handles loading questions and saving answers.
    * `results.js`: Calculates the score and builds the review page.
    * `questions.js`: The question bank.

## How to Run

This is a static, frontend-only project. No build process or server is required.

1.  Clone the repository:
    ```sh
    git clone [https://github.com/YourUsername/securetest-dental.git](https://github.com/YourUsername/securetest-dental.git)
    ```
2.  Navigate to the directory:
    ```sh
    cd securetest-dental
    ```
3.  Open the `index.html` file in any modern browser (Chrome, Firefox, Edge).

That's it! You can now take the test.
