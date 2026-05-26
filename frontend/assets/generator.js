// Generator page — password generation + Security Analysis panel

let passwordHistory = [];

function getGeneratorOptions() {
    return {
        length: parseInt(document.getElementById('passwordLength').value, 10),
        use_uppercase: document.getElementById('uppercase').checked,
        use_lowercase: document.getElementById('lowercase').checked,
        use_digits: document.getElementById('numbers').checked,
        use_symbols: document.getElementById('symbols').checked,
        exclude_ambiguous: document.getElementById('ambiguous').checked
    };
}

function mapOptionsToApi(opts) {
    return {
        length: opts.length,
        use_uppercase: opts.use_uppercase,
        use_lowercase: opts.use_lowercase,
        use_digits: opts.use_digits,
        use_symbols: opts.use_symbols,
        exclude_ambiguous: opts.exclude_ambiguous
    };
}

function generateLocalPassword(opts) {
    let chars = '';
    if (opts.use_uppercase) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (opts.use_lowercase) chars += 'abcdefghijklmnopqrstuvwxyz';
    if (opts.use_digits) chars += '0123456789';
    if (opts.use_symbols) chars += '!@#$%^&*()_+-=[]{}|;:,.<>?';

    if (opts.exclude_ambiguous) {
        chars = chars.replace(/[il1Lo0]/g, '');
    }

    if (!chars) return null;

    let password = '';
    for (let i = 0; i < opts.length; i++) {
        password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
}

function analyzePasswordLocally(password) {
    let charSetSize = 0;
    const hasLower = /[a-z]/.test(password);
    const hasUpper = /[A-Z]/.test(password);
    const hasDigits = /[0-9]/.test(password);
    const hasSymbols = /[^a-zA-Z0-9]/.test(password);

    if (hasLower) charSetSize += 26;
    if (hasUpper) charSetSize += 26;
    if (hasDigits) charSetSize += 10;
    if (hasSymbols) charSetSize += 32;

    const entropy = charSetSize > 0
        ? Math.round(password.length * Math.log2(charSetSize) * 100) / 100
        : 0;

    let score = 0;
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (hasLower && hasUpper) score++;
    if (hasDigits) score++;
    if (hasSymbols) score++;
    score = Math.min(5, score);

    const strengthNames = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];
    const strength = strengthNames[Math.min(score, 5)];

    return {
        password,
        strength,
        score,
        entropy,
        strength_percentage: (score / 5) * 100,
        has_lowercase: hasLower,
        has_uppercase: hasUpper,
        has_digits: hasDigits,
        has_symbols: hasSymbols
    };
}

const STRENGTH_COLORS = {
    'Very Weak': '#EF4444',
    'Weak': '#F59E0B',
    'Fair': '#FBBF24',
    'Good': '#3B82F6',
    'Strong': '#10B981',
    'Very Strong': '#06B6D4'
};

function displaySecurityAnalysis(data, password, opts) {
    const score = typeof data.score === 'number' ? data.score : 0;
    const strength = data.strength || 'Unknown';
    const entropy = data.entropy ?? 0;
    const percent = data.strength_percentage != null
        ? data.strength_percentage
        : (score / 5) * 100;

    const color = STRENGTH_COLORS[strength] || '#3B82F6';

    // Score circle (0–5 scale shown as percent)
    const scoreEl = document.getElementById('scoreNumber');
    if (scoreEl) {
        scoreEl.textContent = Math.round(percent);
        scoreEl.style.color = color;
        scoreEl.style.webkitTextFillColor = color;
    }

    const circle = document.querySelector('.score-circle');
    if (circle) {
        circle.style.background = `conic-gradient(${color} ${percent}%, rgba(255,255,255,0.08) ${percent}%)`;
    }

    // Strength bar
    const fill = document.getElementById('strengthFill');
    if (fill) {
        fill.style.width = `${Math.min(100, Math.max(0, percent))}%`;
        fill.style.background = `linear-gradient(90deg, ${color}, ${color}cc)`;
    }

    const strengthText = document.getElementById('strengthText');
    if (strengthText) {
        strengthText.textContent = strength;
        strengthText.style.color = color;
        strengthText.style.background = `${color}22`;
    }

    // Checklist
    document.getElementById('checklistUpper')?.classList.toggle(
        'active', opts.use_uppercase && /[A-Z]/.test(password)
    );
    document.getElementById('checklistLower')?.classList.toggle(
        'active', opts.use_lowercase && /[a-z]/.test(password)
    );
    document.getElementById('checklistNumbers')?.classList.toggle(
        'active', opts.use_digits && /[0-9]/.test(password)
    );
    document.getElementById('checklistSymbols')?.classList.toggle(
        'active', opts.use_symbols && /[^a-zA-Z0-9]/.test(password)
    );

    updateLengthChecklist(opts.length);

    // Entropy & combinations
    let charSetSize = 0;
    if (/[a-z]/.test(password)) charSetSize += 26;
    if (/[A-Z]/.test(password)) charSetSize += 26;
    if (/[0-9]/.test(password)) charSetSize += 10;
    if (/[^a-zA-Z0-9]/.test(password)) charSetSize += 32;

    const entropyEl = document.getElementById('entropyValue');
    if (entropyEl) entropyEl.textContent = Math.round(entropy);

    const combEl = document.getElementById('combinationsValue');
    if (combEl && charSetSize > 0) {
        const combinations = Math.pow(charSetSize, password.length);
        combEl.textContent = combinations > 1e15
            ? '10^15+'
            : combinations.toExponential(1);
    } else if (combEl) {
        combEl.textContent = '0';
    }
}

function updateLength() {
    const length = document.getElementById('passwordLength').value;
    document.getElementById('lengthDisplay').textContent = length;
    document.getElementById('lengthNumber').value = length;
    updateLengthChecklist(parseInt(length, 10));
}

function updateFromNumber() {
    const length = document.getElementById('lengthNumber').value;
    document.getElementById('passwordLength').value = length;
    updateLength();
}

function updateLengthChecklist(length) {
    const item = document.getElementById('checklistLength');
    const text = document.getElementById('lengthCheckText');
    if (!item || !text) return;

    if (length >= 16) {
        item.classList.add('active');
        text.textContent = `Length: ${length} chars (Excellent)`;
    } else if (length >= 12) {
        item.classList.add('active');
        text.textContent = `Length: ${length} chars (Good)`;
    } else {
        item.classList.remove('active');
        text.textContent = `Length: ${length} chars (Weak — recommend 12+)`;
    }
}

function toggleCheckbox(id) {
    const el = document.getElementById(id);
    if (el) el.checked = !el.checked;
}

function generatePassword() {
    const opts = getGeneratorOptions();

    if (!opts.use_uppercase && !opts.use_lowercase && !opts.use_digits && !opts.use_symbols) {
        showError('Please select at least one character type');
        return;
    }

    const btn = document.querySelector('.generate-btn');
    if (btn) btn.classList.add('spinning');

    const applyResult = (data) => {
        const password = data.password;
        const input = document.getElementById('generatedPassword');
        if (input) {
            input.value = password;
            input.type = 'password';
        }
        displaySecurityAnalysis(data, password, opts);
        addToHistory(password);
        if (typeof PasswordHistory !== 'undefined') {
            PasswordHistory.add(password, data.strength, data.entropy, []);
        }
        showSuccess(`Password generated — ${data.strength}`);
    };

    apiCall('/generate', 'POST', mapOptionsToApi(opts))
        .then(applyResult)
        .catch(() => {
            const password = generateLocalPassword(opts);
            if (!password) {
                showError('Please select at least one character type');
                return;
            }
            applyResult(analyzePasswordLocally(password));
        })
        .finally(() => {
            if (btn) setTimeout(() => btn.classList.remove('spinning'), 600);
        });
}

function togglePasswordVisibility() {
    const input = document.getElementById('generatedPassword');
    const btn = event?.target?.closest('.password-action-btn');
    if (!input) return;

    if (input.type === 'password') {
        input.type = 'text';
        if (btn) btn.innerHTML = '<i class="fas fa-eye-slash"></i>';
    } else {
        input.type = 'password';
        if (btn) btn.innerHTML = '<i class="fas fa-eye"></i>';
    }
}

function copyPassword() {
    const password = document.getElementById('generatedPassword')?.value;
    if (!password) {
        showError('Please generate a password first');
        return;
    }

    navigator.clipboard.writeText(password).then(() => {
        const btn = event?.target?.closest('.password-action-btn');
        if (btn) {
            btn.classList.add('copied');
            btn.innerHTML = '<i class="fas fa-check"></i>';
            setTimeout(() => {
                btn.classList.remove('copied');
                btn.innerHTML = '<i class="fas fa-copy"></i>';
            }, 2000);
        }
    }).catch(() => showError('Failed to copy password'));
}

function regeneratePassword() {
    generatePassword();
}

function addToHistory(password) {
    const timeStr = new Date().toLocaleTimeString();
    passwordHistory.unshift({ password, time: timeStr });
    if (passwordHistory.length > 10) passwordHistory.pop();
    updateHistoryDisplay();
}

function updateHistoryDisplay() {
    const historyList = document.getElementById('historyList');
    if (!historyList) return;

    historyList.innerHTML = '';
    const toggle = document.querySelector('.history-toggle');
    if (toggle) {
        toggle.innerHTML = `<i class="fas fa-history"></i> Recent Passwords (${passwordHistory.length})`;
    }

    passwordHistory.forEach(item => {
        const li = document.createElement('li');
        li.className = 'history-item';
        const safePwd = item.password.replace(/'/g, "\\'");
        li.innerHTML = `
            <span class="history-pwd">${item.password.substring(0, 20)}${item.password.length > 20 ? '…' : ''}</span>
            <div style="display:flex;gap:8px;align-items:center;">
                <span class="history-time">${item.time}</span>
                <button type="button" class="password-action-btn" style="width:30px;height:30px;font-size:0.8rem;"
                    onclick="navigator.clipboard.writeText('${safePwd}'); this.innerHTML='<i class=\\'fas fa-check\\'></i>'; setTimeout(()=>this.innerHTML='<i class=\\'fas fa-copy\\'></i>',1500);">
                    <i class="fas fa-copy"></i>
                </button>
            </div>
        `;
        historyList.appendChild(li);
    });
}

function toggleHistory() {
    document.getElementById('historyDrawer')?.classList.toggle('active');
}

document.addEventListener('DOMContentLoaded', () => {
    updateLengthChecklist(16);
});
