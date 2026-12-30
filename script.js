// Typing passages

const passages = {

    easy: [
        "The sun rises in the east. Birds sing in the morning. We should learn something new every day.",
        "Practice makes a person better. Reading books improves knowledge. Good habits make life easier."
    ],

    medium: [
        "Typing is an important skill in today's digital world. Regular practice helps improve typing speed and accuracy. A good typing skill saves time and increases productivity.",
        "Technology has changed the way people communicate and work. Learning computer skills helps students become more confident and prepared for the future."
    ],

    hard: [
        "Programming requires logical thinking, patience, and continuous practice. Developers use different technologies to create applications that solve real-world problems.",
        "Cybersecurity protects computer systems, networks, and sensitive information from digital threats. Strong passwords and regular updates help improve online security."
    ]

};

// Get HTML elements

const input = document.getElementById("input");
const passage = document.getElementById("passage");
const timer = document.getElementById("timer");
const wpm = document.getElementById("wpm");
const accuracy = document.getElementById("accuracy");
const best = document.getElementById("best");
const progress = document.getElementById("progress");
const result = document.getElementById("result");
const startBtn = document.getElementById("startBtn");

const difficulty = document.getElementById("difficulty");
const duration = document.getElementById("duration");

// Variables

let timeLeft = 60;
let totalTime = 60;
let interval = null;
let started = false;
let finished = false;
let currentText = "";

// Saved data

let history = JSON.parse(
    localStorage.getItem("typingHistory") || "[]"
);

let personalBest = Number(
    localStorage.getItem("personalBest") || 0
);

// Display personal best

best.innerText = personalBest;


// Select passage

function newPassage() {

    if (started && !finished) {
        return;
    }

    const level = difficulty.value;
    const options = passages[level];

    currentText = options[
        Math.floor(Math.random() * options.length)
    ];

    displayPassage();
    resetTest();

}


// Display passage with highlighting

function displayPassage() {

    passage.innerHTML = "";

    currentText.split("").forEach((char, index) => {

        const span = document.createElement("span");

        span.textContent = char;
        span.id = "char" + index;

        passage.appendChild(span);

    });

}


// Start test

function startTest() {

    if (started || finished) return;

    started = true;

    totalTime = Number(duration.value);
    timeLeft = totalTime;

    timer.innerText = timeLeft;

    input.disabled = false;
    input.focus();

    startBtn.disabled = true;
    startBtn.innerText = "Test Running";

    difficulty.disabled = true;
    duration.disabled = true;

    interval = setInterval(() => {

        timeLeft--;

        timer.innerText = timeLeft;

        calculateResults();

        if (timeLeft <= 0) {
            finishTest();
        }

    }, 1000);

}


// Typing event

input.addEventListener("input", () => {

    if (!started || finished) return;

    const typedText = input.value;

    // Update character colours

    for (let i = 0; i < currentText.length; i++) {

        const character = document.getElementById("char" + i);

        character.className = "";

        if (i < typedText.length) {

            if (typedText[i] === currentText[i]) {
                character.classList.add("correct");
            } else {
                character.classList.add("incorrect");
            }

        } else if (i === typedText.length) {

            character.classList.add("current");

        }

    }

    calculateResults();

    // Update progress bar

    const percentage = Math.min(
        (typedText.length / currentText.length) * 100,
        100
    );

    progress.style.width = percentage + "%";

    if (typedText.length >= currentText.length) {
        finishTest();
    }

});


// Calculate WPM and accuracy

function calculateResults() {

    const typedText = input.value;

    let correct = 0;

    for (let i = 0; i < typedText.length; i++) {

        if (typedText[i] === currentText[i]) {
            correct++;
        }

    }

    const total = typedText.length;

    const accuracyValue = total > 0
        ? (correct / total) * 100
        : 100;

    const elapsed = totalTime - timeLeft;

    const speed = elapsed > 0
        ? (total / 5) / (elapsed / 60)
        : 0;

    wpm.innerText = Math.round(speed);

    accuracy.innerText =
        Math.round(accuracyValue) + "%";

}


// Finish test

function finishTest() {

    if (finished || !started) return;

    finished = true;

    clearInterval(interval);

    input.disabled = true;

    const finalWPM = Number(wpm.innerText);
    const finalAccuracy = accuracy.innerText;

    // Save personal best

    if (finalWPM > personalBest) {

        personalBest = finalWPM;

        localStorage.setItem(
            "personalBest",
            personalBest
        );

        best.innerText = personalBest;

    }

    // Save history

    const record = {
        wpm: finalWPM,
        accuracy: finalAccuracy,
        difficulty: difficulty.value,
        date: new Date().toLocaleDateString()
    };

    history.unshift(record);

    history = history.slice(0, 5);

    localStorage.setItem(
        "typingHistory",
        JSON.stringify(history)
    );

    displayHistory();

    result.innerHTML =
        "Test Completed!<br>" +
        "Typing Speed: " + finalWPM + " WPM<br>" +
        "Accuracy: " + finalAccuracy;

    startBtn.innerText = "Test Finished";

}


// Display previous results

function displayHistory() {

    const historyList = document.getElementById("historyList");

    historyList.innerHTML = "";

    if (history.length === 0) {

        historyList.innerHTML =
            "<li>No previous tests</li>";

        return;

    }

    history.forEach((record) => {

        const li = document.createElement("li");

        li.textContent =
            record.wpm + " WPM | " +
            record.accuracy + " Accuracy | " +
            record.difficulty + " | " +
            record.date;

        historyList.appendChild(li);

    });

}


// Restart test

function resetTest() {

    clearInterval(interval);

    timeLeft = Number(duration.value);
    totalTime = timeLeft;

    timer.innerText = timeLeft;

    wpm.innerText = "0";
    accuracy.innerText = "100%";

    progress.style.width = "0%";

    input.value = "";
    input.disabled = true;

    result.innerHTML = "";

    started = false;
    finished = false;

    startBtn.disabled = false;
    startBtn.innerText = "Start Test";

    difficulty.disabled = false;
    duration.disabled = false;

    displayPassage();

}


// Dark mode

function toggleTheme() {

    document.body.classList.toggle("dark");

    const darkMode = document.body.classList.contains("dark");

    document.querySelector(".theme-btn").innerText =
        darkMode ? "☀️ Light Mode" : "🌙 Dark Mode";

}


// Difficulty change

difficulty.addEventListener("change", newPassage);


// Timer change

duration.addEventListener("change", resetTest);


// Initial setup

displayPassage();

resetTest();

displayHistory();