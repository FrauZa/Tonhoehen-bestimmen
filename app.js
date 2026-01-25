const noteCategories = {
    'stammtöne': [
        { name: 'C', img: 'assets/c1.jpg' },
        { name: 'D', img: 'assets/d1.jpg' },
        { name: 'E', img: 'assets/e1.jpg' },
        { name: 'F', img: 'assets/f1.jpg' },
        { name: 'G', img: 'assets/g1.jpg' },
        { name: 'A', img: 'assets/a1.jpg' },
        { name: 'H', img: 'assets/h1.jpg' },
        { name: 'C', img: 'assets/c2.jpg' }
    ],
    'kreuze': [
        { name: 'Cis', img: 'assets/cis1_k.jpg' },
        { name: 'Dis', img: 'assets/dis1_k.jpg' },
        { name: 'Fis', img: 'assets/fis1_k.jpg' },
        { name: 'Gis', img: 'assets/gis1_k.jpg' },
        { name: 'Ais', img: 'assets/ais1_k.jpg' }
    ],
    'be': [
        { name: 'Des', img: 'assets/des1_b.jpg' },
        { name: 'Es', img: 'assets/es1_b.jpg' },
        { name: 'Ges', img: 'assets/ges1_b.jpg' },
        { name: 'As', img: 'assets/as1_b.jpg' },
        { name: 'B', img: 'assets/b1_b.jpg' }
    ]
};

let currentMode = 'stammtöne';
let currentNoteIndex = 0;
let score = 0;
let totalQuestions = 0;
let timeLeft = 180; // 3 minutes
let timerInterval;
let attempts = 0;
let gameActive = false;
let shuffledNotes = [];

const startScreen = document.getElementById('start-screen');
const gameScreen = document.getElementById('game-screen');
const resultScreen = document.getElementById('result-screen');
const modeButtons = document.querySelectorAll('.mode-btn');
const restartBtn = document.getElementById('restart-btn');
const noteImg = document.getElementById('note-image');
const scoreDisplay = document.getElementById('current-score');
const timeText = document.getElementById('time-text');
const timerBar = document.getElementById('timer-bar');
const feedbackEl = document.getElementById('feedback');
const finalResultText = document.getElementById('final-result-text');
const hintBtn = document.getElementById('hint-btn');
const hintContainer = document.getElementById('hint-container');
const buttonGrid = document.querySelector('.button-grid');
const backBtn = document.getElementById('back-btn');

const modeButtonLayouts = {
    'stammtöne': ['C', 'D', 'E', 'F', 'G', 'A', 'H', 'C'],
    'kreuze': ['Cis', 'Dis', 'Fis', 'Gis', 'Ais'],
    'be': ['Des', 'Es', 'Ges', 'As', 'B']
};

function initGame() {
    modeButtons.forEach(btn => {
        btn.onclick = () => {
            currentMode = btn.getAttribute('data-mode');
            startGame();
        };
    });

    restartBtn.onclick = () => location.reload();
    backBtn.onclick = quitGame;
    hintBtn.addEventListener('click', () => {
        hintContainer.classList.toggle('active');
    });
}

function startGame() {
    startScreen.classList.remove('active');
    gameScreen.classList.add('active');
    resultScreen.classList.remove('active'); // Ensure result screen is hidden
    score = 0;
    totalQuestions = 0;
    timeLeft = 180;
    gameActive = true;

    // Reset hint container
    hintContainer.classList.remove('active');

    // Adjust buttons based on mode
    updateNoteButtons();

    shuffleAndFillNotes();
    updateDisplay();
    startTimer();
}

function updateNoteButtons() {
    // Clear existing buttons
    buttonGrid.innerHTML = '';

    // Get button layout for current mode
    const layout = modeButtonLayouts[currentMode] || [];

    // Create buttons based on layout
    layout.forEach(name => {
        const btn = document.createElement('button');
        btn.className = 'note-btn';
        btn.setAttribute('data-note', name);
        btn.textContent = name;
        btn.addEventListener('click', () => handleGuess(btn));
        buttonGrid.appendChild(btn);
    });
}

function quitGame() {
    if (confirm("Möchtest du das Spiel wirklich abbrechen? Dein Fortschritt geht verloren.")) {
        gameActive = false;
        clearInterval(timerInterval);
        gameScreen.classList.remove('active');
        startScreen.classList.add('active');
        hintContainer.classList.remove('active');
    }
}

function shuffleAndFillNotes() {
    const notes = noteCategories[currentMode] || noteCategories['stammtöne'];
    shuffledNotes = [...notes].sort(() => Math.random() - 0.5);
    currentNoteIndex = 0;
}

function updateDisplay() {
    if (currentNoteIndex >= shuffledNotes.length) {
        shuffleAndFillNotes();
    }

    const currentNote = shuffledNotes[currentNoteIndex];
    noteImg.src = currentNote.img;
    scoreDisplay.textContent = score;
    attempts = 0;

    // Reset button states
    const dynamicButtons = document.querySelectorAll('.note-btn');
    dynamicButtons.forEach(btn => {
        btn.classList.remove('correct', 'wrong');
        btn.disabled = false;
    });

    // Hide hint if not in stammtöne (or update hint)
    if (currentMode !== 'stammtöne') {
        hintBtn.style.display = 'none';
    } else {
        hintBtn.style.display = 'block';
    }
}

function startTimer() {
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        timeLeft--;
        const mins = Math.floor(timeLeft / 60);
        const secs = timeLeft % 60;
        timeText.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;

        const percent = (timeLeft / 180) * 100;
        timerBar.style.width = `${percent}%`;

        if (timeLeft <= 0) {
            endGame();
        }
    }, 1000);
}

function handleGuess(btn) {
    if (!gameActive) return;

    const guess = btn.getAttribute('data-note');
    const currentNote = shuffledNotes[currentNoteIndex];

    // Comparison is now direct since buttons match note names
    let isCorrect = guess === currentNote.name;

    totalQuestions++;

    if (isCorrect) {
        score++;
        showFeedback('Super!', 'correct');
        btn.classList.add('correct');
        disableButtons();
        setTimeout(nextQuestion, 1000);
    } else {
        attempts++;
        btn.classList.add('wrong');
        btn.disabled = true;

        if (attempts === 1) {
            showFeedback('Versuch es nochmal!', 'wrong');
        } else {
            showFeedback(`Richtig wäre: ${currentNote.name}`, 'wrong');
            disableButtons();
            setTimeout(nextQuestion, 2000);
        }
    }
}

function showFeedback(text, type) {
    feedbackEl.textContent = text;
    feedbackEl.className = `show ${type}`;
    setTimeout(() => {
        feedbackEl.classList.remove('show');
    }, 1500);
}

function disableButtons() {
    const dynamicButtons = document.querySelectorAll('.note-btn');
    dynamicButtons.forEach(btn => btn.disabled = true);
}

function nextQuestion() {
    currentNoteIndex++;
    updateDisplay();
}

function endGame() {
    gameActive = false;
    clearInterval(timerInterval);
    gameScreen.classList.remove('active');
    resultScreen.classList.add('active');

    let rating = "";
    if (score < 5) {
        rating = "Übe fleißig weiter! 🎶";
    } else if (score < 12) {
        rating = "Gut gemacht! 🌟";
    } else {
        rating = "Prima! Du bist ein echter Noten-Profi! 🏆";
    }

    finalResultText.innerHTML = `${rating}<br><br>Du hast ${score} von ${totalQuestions} richtig erkannt!`;
}

initGame();
