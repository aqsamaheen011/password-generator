// Analyzer page functionality

function analyzePassword() {
    const password = document.getElementById('analyzePassword').value;

    if (!password) {
        showError('Please enter a password to analyze');
        return;
    }

    const data = { password };

    apiCall('/analyze', 'POST', data)
        .then(response => {
            displayAnalysisResults(response);
            PasswordHistory.add(password, response.strength, response.entropy, response.recommendations || []);
            updateStats();
        })
        .catch(() => displayAnalysisResults(analyzePasswordLocally(password)));
}

function analyzePasswordLocally(password) {
    let score = 0;
    const has_lower = /[a-z]/.test(password);
    const has_upper = /[A-Z]/.test(password);
    const has_digits = /[0-9]/.test(password);
    const has_symbols = /[^a-zA-Z0-9]/.test(password);
    let charSet = 0;
    if (has_lower) charSet += 26;
    if (has_upper) charSet += 26;
    if (has_digits) charSet += 10;
    if (has_symbols) charSet += 32;
    const entropy = password.length * Math.log2(charSet || 1);
    if (password.length >= 12) score++;
    if (password.length >= 16) score++;
    if (has_lower && has_upper) score++;
    if (has_digits) score++;
    if (has_symbols) score++;
    score = Math.min(score, 5);
    const strengths = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];
    const strength = strengths[Math.min(Math.floor(entropy / 25), 5)];
    const issues = [];
    if (password.length < 12) issues.push('Password is shorter than 12 characters');
    if (!has_upper) issues.push('Add uppercase letters');
    if (!has_lower) issues.push('Add lowercase letters');
    if (!has_digits) issues.push('Add numbers');
    const recommendations = [];
    if (!has_symbols) recommendations.push('Add special characters for stronger entropy');
    if (password.length < 16) recommendations.push('Use at least 16 characters');
    return {
        strength,
        score,
        entropy,
        length: password.length,
        strength_percentage: (score / 5) * 100,
        has_lowercase: has_lower,
        has_uppercase: has_upper,
        has_digits,
        has_symbols,
        issues,
        recommendations
    };
}

function analyzePasswordOnInput() {
    // Real-time analysis on input
    const password = document.getElementById('analyzePassword').value;
    if (password.length >= 4) {
        analyzePassword();
    }
}

function displayAnalysisResults(response) {
    const resultsDiv = document.getElementById('analysisResults');
    resultsDiv.style.display = 'block';

    // Update strength
    document.getElementById('analyzeStrengthLabel').textContent = response.strength;
    document.getElementById('analyzeStrengthLabel').className = `strength-label large ${getStrengthClass(response.strength)}`;
    
    const percentage = (response.score / 5) * 100;
    const colors = {
        'Very Weak': '#ef4444',
        'Weak': '#f59e0b',
        'Fair': '#6366f1',
        'Good': '#3b82f6',
        'Strong': '#10b981',
        'Very Strong': '#06b6d4'
    };
    const color = colors[response.strength] || '#6b7280';
    const meter = document.getElementById('analyzeStrengthMeter');
    meter.innerHTML = `<div class="strength-fill" style="width:${percentage}%;height:100%;background:linear-gradient(90deg,${color},${color}cc);border-radius:8px;transition:width 0.4s ease;"></div>`;
    
    // Update percentage
    document.getElementById('analyzeStrengthPercent').textContent = 
        Math.round(response.strength_percentage) + '%';

    // Update details
    document.getElementById('analyzeLength').textContent = response.length;
    document.getElementById('analyzeEntropy').textContent = response.entropy.toFixed(2);
    document.getElementById('analyzeScore').textContent = response.score;

    // Update character types
    updateCharacterTypes(response);

    // Update issues
    const issuesSection = document.getElementById('issuesSection');
    if (response.issues.length > 0) {
        issuesSection.style.display = 'block';
        const issuesList = document.getElementById('issuesList');
        issuesList.innerHTML = response.issues
            .map(issue => `<li>${issue}</li>`)
            .join('');
    } else {
        issuesSection.style.display = 'none';
    }

    // Update recommendations
    const recsSection = document.getElementById('recommendationsSection');
    const recsList = document.getElementById('recommendationsList');
    recsList.innerHTML = response.recommendations
        .map(rec => `<li>${rec}</li>`)
        .join('');
    recsSection.style.display = response.recommendations.length > 0 ? 'block' : 'none';
}

function updateCharacterTypes(response) {
    const charTypes = [
        { id: 'hasLower', has: response.has_lowercase, label: 'Lowercase (a-z)' },
        { id: 'hasUpper', has: response.has_uppercase, label: 'Uppercase (A-Z)' },
        { id: 'hasDigits', has: response.has_digits, label: 'Digits (0-9)' },
        { id: 'hasSymbols', has: response.has_symbols, label: 'Symbols (!@#$)' }
    ];

    charTypes.forEach(type => {
        const elem = document.getElementById(type.id);
        if (type.has) {
            elem.classList.add('present');
            elem.querySelector('i').style.color = '#10b981';
        } else {
            elem.classList.remove('present');
            elem.querySelector('i').style.color = '#d1d5db';
        }
    });
}
