// Simple sentiment analysis keywords
const positiveWords = ['happy', 'good', 'great', 'well', 'fine', 'joy', 'love', 'excited', 'calm', 'relaxed'];
const negativeWords = ['sad', 'bad', 'angry', 'upset', 'depressed', 'anxious', 'stressed', 'tired', 'worried', 'frustrated'];

const form = document.getElementById('checkin-form');
const moodInput = document.getElementById('mood-input');
const recommendationsDiv = document.getElementById('recommendations');

let moodData = JSON.parse(localStorage.getItem('moodData')) || [];

function analyzeSentiment(text) {
    const textLower = text.toLowerCase();
    let score = 0;
    positiveWords.forEach(word => {
        if (textLower.includes(word)) score++;
    });
    negativeWords.forEach(word => {
        if (textLower.includes(word)) score--;
    });
    return score;
}

function getRecommendation(score) {
    if (score > 0) {
        return "You seem to be feeling positive. Keep up the good work! Remember to maintain your wellness habits.";
    } else if (score < 0) {
        return "It seems you might be feeling down. Consider taking a break, talking to someone you trust, or trying relaxation techniques.";
    } else {
        return "Thanks for sharing. Remember to check in regularly and take care of your mental health.";
    }
}

function updateDashboard() {
    const ctx = document.getElementById('moodChart').getContext('2d');
    const labels = moodData.map(entry => entry.date);
    const data = moodData.map(entry => entry.score);

    if (window.moodChartInstance) {
        window.moodChartInstance.data.labels = labels;
        window.moodChartInstance.data.datasets[0].data = data;
        window.moodChartInstance.update();
    } else {
        window.moodChartInstance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Mood Score Over Time',
                    data: data,
                    fill: false,
                    borderColor: 'rgb(75, 192, 192)',
                    tension: 0.1
                }]
            },
            options: {
                scales: {
                    y: {
                        suggestedMin: -5,
                        suggestedMax: 5
                    }
                }
            }
        });
    }
}

form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = moodInput.value.trim();
    if (!text) {
        alert('Please enter your mood and feelings.');
        return;
    }
    const score = analyzeSentiment(text);
    const today = new Date().toISOString().split('T')[0];

    // Check if entry for today exists, update if so
    const existingIndex = moodData.findIndex(entry => entry.date === today);
    if (existingIndex >= 0) {
        moodData[existingIndex].score = score;
        moodData[existingIndex].text = text;
    } else {
        moodData.push({ date: today, score, text });
    }

    localStorage.setItem('moodData', JSON.stringify(moodData));
    recommendationsDiv.textContent = getRecommendation(score);
    moodInput.value = '';
    updateDashboard();
});

// Initialize dashboard on page load
updateDashboard();
