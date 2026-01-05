// ==================== Global State ====================
let selectedTables = [];
let questionCount = 10;
let questions = [];
let currentQuestionIndex = 0;
let correctCount = 0;
let userAnswers = [];
let isAnswerSubmitted = false;

// ==================== Initialization ====================
document.addEventListener('DOMContentLoaded', function() {
    initializeTableGrid();
    initializeBackgroundStars();
});

// ==================== Setup Screen Functions ====================

function initializeTableGrid() {
    const tableGrid = document.getElementById('tableGrid');
    tableGrid.innerHTML = '';
    
    for (let i = 1; i <= 20; i++) {
        const checkboxDiv = document.createElement('div');
        checkboxDiv.className = 'table-checkbox';
        
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.id = `table-${i}`;
        checkbox.value = i;
        
        const label = document.createElement('label');
        label.htmlFor = `table-${i}`;
        label.textContent = i;
        
        checkboxDiv.appendChild(checkbox);
        checkboxDiv.appendChild(label);
        tableGrid.appendChild(checkboxDiv);
    }
}

function selectAllTables() {
    const checkboxes = document.querySelectorAll('.table-checkbox input[type="checkbox"]');
    checkboxes.forEach(cb => cb.checked = true);
}

function clearAllTables() {
    const checkboxes = document.querySelectorAll('.table-checkbox input[type="checkbox"]');
    checkboxes.forEach(cb => cb.checked = false);
}

function selectRange() {
    const start = prompt('Enter start number (1-20):', '1');
    const end = prompt('Enter end number (1-20):', '10');
    
    if (start && end) {
        const startNum = parseInt(start);
        const endNum = parseInt(end);
        
        if (startNum >= 1 && endNum <= 20 && startNum <= endNum) {
            clearAllTables();
            for (let i = startNum; i <= endNum; i++) {
                document.getElementById(`table-${i}`).checked = true;
            }
        } else {
            alert('Invalid range! Please enter numbers between 1-20, with start ≤ end.');
        }
    }
}

function getSelectedTables() {
    const checkboxes = document.querySelectorAll('.table-checkbox input[type="checkbox"]:checked');
    return Array.from(checkboxes).map(cb => parseInt(cb.value));
}

function startQuiz() {
    // Get selected tables
    selectedTables = getSelectedTables();
    
    if (selectedTables.length === 0) {
        alert('Please select at least one table!');
        return;
    }
    
    // Get question count
    const countInput = document.getElementById('questionCount');
    questionCount = parseInt(countInput.value);
    
    if (isNaN(questionCount) || questionCount < 1 || questionCount > 100) {
        alert('Please enter a valid number of questions (1-100)!');
        return;
    }
    
    // Generate questions
    questions = generateQuestions(selectedTables, questionCount);
    
    // Reset state
    currentQuestionIndex = 0;
    correctCount = 0;
    userAnswers = [];
    isAnswerSubmitted = false;
    
    // Switch to quiz screen
    switchScreen('quizScreen');
    displayQuestion();
}

// ==================== Question Generation ====================

function generateQuestions(tables, count) {
    const questions = [];
    for (let i = 0; i < count; i++) {
        const table = tables[Math.floor(Math.random() * tables.length)];
        const multiplier = Math.floor(Math.random() * 10) + 1;
        questions.push({
            num1: table,
            num2: multiplier,
            correctAnswer: table * multiplier
        });
    }
    return questions;
}

// ==================== Quiz Screen Functions ====================

function displayQuestion() {
    if (currentQuestionIndex >= questions.length) {
        showSummary();
        return;
    }
    
    const question = questions[currentQuestionIndex];
    const questionText = document.getElementById('questionText');
    const answerInput = document.getElementById('answerInput');
    const feedbackMessage = document.getElementById('feedbackMessage');
    const questionCard = document.getElementById('questionCard');
    
    // Update question text
    questionText.textContent = `${question.num1} × ${question.num2} = ?`;
    
    // Clear input and feedback
    answerInput.value = '';
    answerInput.disabled = false;
    feedbackMessage.textContent = '';
    feedbackMessage.className = 'feedback-message';
    
    // Remove animation classes
    questionCard.classList.remove('correct', 'wrong');
    
    // Update progress
    document.getElementById('questionProgress').textContent = 
        `Question ${currentQuestionIndex + 1} of ${questions.length}`;
    document.getElementById('currentScore').textContent = 
        `Score: ${correctCount}/${currentQuestionIndex}`;
    
    // Update progress bar
    const progressPercent = (currentQuestionIndex / questions.length) * 100;
    document.getElementById('progressFill').style.width = progressPercent + '%';
    
    // Focus on input
    answerInput.focus();
    
    // Reset submission flag
    isAnswerSubmitted = false;
}

function handleEnterKey(event) {
    if (event.key === 'Enter') {
        checkAnswer();
    }
}

function checkAnswer() {
    if (isAnswerSubmitted) {
        // Move to next question
        currentQuestionIndex++;
        displayQuestion();
        return;
    }
    
    const answerInput = document.getElementById('answerInput');
    const userAnswer = parseInt(answerInput.value);
    const question = questions[currentQuestionIndex];
    const feedbackMessage = document.getElementById('feedbackMessage');
    const questionCard = document.getElementById('questionCard');
    const submitButton = document.querySelector('.answer-container .btn-primary');
    
    if (isNaN(userAnswer)) {
        alert('Please enter a valid number!');
        return;
    }
    
    // Store user answer
    userAnswers.push({
        questionNum: currentQuestionIndex + 1,
        question: `${question.num1} × ${question.num2}`,
        userAnswer: userAnswer,
        correctAnswer: question.correctAnswer,
        isCorrect: userAnswer === question.correctAnswer
    });
    
    // Check if correct
    const isCorrect = userAnswer === question.correctAnswer;
    
    if (isCorrect) {
        correctCount++;
        questionCard.classList.add('correct');
        feedbackMessage.textContent = '✓ Correct! Great job!';
        feedbackMessage.className = 'feedback-message correct';
    } else {
        questionCard.classList.add('wrong');
        feedbackMessage.textContent = `✗ Wrong. The correct answer is ${question.correctAnswer}`;
        feedbackMessage.className = 'feedback-message wrong';
    }
    
    // Disable input and change button text
    answerInput.disabled = true;
    submitButton.textContent = '➜ Next';
    isAnswerSubmitted = true;
    
    // Auto-advance after 2 seconds
    setTimeout(() => {
        if (isAnswerSubmitted) {
            currentQuestionIndex++;
            displayQuestion();
        }
    }, 2000);
}

// ==================== Summary Screen Functions ====================

function showSummary() {
    // Calculate stats
    const totalQuestions = questions.length;
    const percentage = Math.round((correctCount / totalQuestions) * 100);
    
    // Update score card
    document.getElementById('scoreMain').textContent = `${correctCount}/${totalQuestions}`;
    document.getElementById('scorePercentage').textContent = `${percentage}%`;
    
    // Set emoji and message based on percentage
    let emoji, message;
    if (percentage === 100) {
        emoji = '🌟';
        message = 'Perfect score! Outstanding work!';
        createConfetti();
    } else if (percentage >= 90) {
        emoji = '🎉';
        message = 'Excellent job! You\'re a math star!';
        createConfetti();
    } else if (percentage >= 80) {
        emoji = '👍';
        message = 'Great work! Keep it up!';
    } else if (percentage >= 70) {
        emoji = '😊';
        message = 'Good effort! You\'re getting there!';
    } else if (percentage >= 50) {
        emoji = '💪';
        message = 'Keep practicing! You\'re improving!';
    } else {
        emoji = '📚';
        message = 'Don\'t give up! Practice makes perfect!';
    }
    
    document.getElementById('scoreEmoji').textContent = emoji;
    document.getElementById('scoreMessage').textContent = message;
    
    // Populate review table
    populateReviewTable();
    
    // Switch to summary screen
    switchScreen('summaryScreen');
}

function populateReviewTable() {
    const tbody = document.getElementById('reviewTableBody');
    tbody.innerHTML = '';
    
    userAnswers.forEach(answer => {
        const row = document.createElement('tr');
        row.className = answer.isCorrect ? 'correct' : 'wrong';
        row.setAttribute('data-result', answer.isCorrect ? 'correct' : 'wrong');
        
        row.innerHTML = `
            <td>${answer.questionNum}</td>
            <td><strong>${answer.question} = ?</strong></td>
            <td>${answer.userAnswer}</td>
            <td>${answer.correctAnswer}</td>
            <td class="result-icon">${answer.isCorrect ? '✓' : '✗'}</td>
        `;
        
        tbody.appendChild(row);
    });
}

function filterReview(filter) {
    const rows = document.querySelectorAll('#reviewTableBody tr');
    const buttons = document.querySelectorAll('.btn-filter');
    
    // Update button states
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    // Filter rows
    rows.forEach(row => {
        const result = row.getAttribute('data-result');
        
        if (filter === 'all') {
            row.classList.remove('hidden');
        } else if (filter === 'correct' && result === 'correct') {
            row.classList.remove('hidden');
        } else if (filter === 'wrong' && result === 'wrong') {
            row.classList.remove('hidden');
        } else {
            row.classList.add('hidden');
        }
    });
}

function playAgain() {
    // Clear confetti
    document.getElementById('confettiContainer').innerHTML = '';
    
    // Switch back to setup screen
    switchScreen('setupScreen');
}

// ==================== Screen Management ====================

function switchScreen(screenId) {
    const screens = document.querySelectorAll('.screen');
    screens.forEach(screen => screen.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
}

// ==================== Visual Effects ====================

function initializeBackgroundStars() {
    const starsContainer = document.querySelector('.background-stars');
    const colors = ['#fff', '#f093fb', '#667eea', '#764ba2'];
    
    for (let i = 0; i < 50; i++) {
        const star = document.createElement('div');
        star.style.position = 'absolute';
        star.style.width = Math.random() * 3 + 1 + 'px';
        star.style.height = star.style.width;
        star.style.background = colors[Math.floor(Math.random() * colors.length)];
        star.style.borderRadius = '50%';
        star.style.left = Math.random() * 100 + '%';
        star.style.top = Math.random() * 100 + '%';
        star.style.opacity = Math.random() * 0.5 + 0.2;
        star.style.animation = `twinkle ${Math.random() * 3 + 2}s infinite`;
        starsContainer.appendChild(star);
    }
    
    // Add twinkle animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes twinkle {
            0%, 100% { opacity: 0.2; transform: scale(1); }
            50% { opacity: 0.8; transform: scale(1.2); }
        }
    `;
    document.head.appendChild(style);
}

function createConfetti() {
    const container = document.getElementById('confettiContainer');
    const colors = ['#667eea', '#764ba2', '#f093fb', '#4ade80', '#fbbf24', '#f87171'];
    
    for (let i = 0; i < 50; i++) {
        setTimeout(() => {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';
            confetti.style.left = Math.random() * 100 + '%';
            confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.animationDelay = Math.random() * 0.5 + 's';
            confetti.style.animationDuration = Math.random() * 2 + 2 + 's';
            container.appendChild(confetti);
            
            // Remove confetti after animation
            setTimeout(() => {
                confetti.remove();
            }, 3000);
        }, i * 30);
    }
}



