// Dashboard functionality

function generateLocalPassword(length, useUpper, useLower, useDigits, useSymbols) {
    let chars = '';
    if (useUpper) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (useLower) chars += 'abcdefghijklmnopqrstuvwxyz';
    if (useDigits) chars += '0123456789';
    if (useSymbols) chars += '!@#$%^&*()_+-=[]{}|;:,.<>?';
    if (!chars) return null;
    let password = '';
    for (let i = 0; i < length; i++) {
        password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
}

function localEntropy(password) {
    let charSetSize = 0;
    if (/[a-z]/.test(password)) charSetSize += 26;
    if (/[A-Z]/.test(password)) charSetSize += 26;
    if (/[0-9]/.test(password)) charSetSize += 10;
    if (/[^a-zA-Z0-9]/.test(password)) charSetSize += 32;
    return password.length * Math.log2(charSetSize || 1);
}

function localStrength(entropy) {
    if (entropy < 30) return 'Very Weak';
    if (entropy < 60) return 'Weak';
    if (entropy < 80) return 'Fair';
    if (entropy < 100) return 'Good';
    if (entropy < 120) return 'Strong';
    return 'Very Strong';
}

function applyQuickResult(password, strength, entropy) {
    document.getElementById('quickPassword').value = password;
    document.getElementById('quickResult').style.display = 'flex';
    PasswordHistory.add(password, strength, entropy, []);
    updateRecentPasswords();
    updateDashboardStats();
    updateStrengthMeterUI(strength, entropy);
    showSuccess(`Password generated — ${strength}`);
}

function quickGenerate() {
    const length = parseInt(document.getElementById('quickLength').value);
    const data = {
        length,
        use_uppercase: document.getElementById('quickUpper').checked,
        use_lowercase: document.getElementById('quickLower').checked,
        use_digits: document.getElementById('quickDigits').checked,
        use_symbols: document.getElementById('quickSymbols').checked
    };

    if (!data.use_uppercase && !data.use_lowercase && !data.use_digits && !data.use_symbols) {
        showError('Select at least one character type');
        return;
    }

    apiCall('/generate', 'POST', data)
        .then(response => applyQuickResult(response.password, response.strength, response.entropy))
        .catch(() => {
            const password = generateLocalPassword(length, data.use_uppercase, data.use_lowercase, data.use_digits, data.use_symbols);
            if (!password) {
                showError('Select at least one character type');
                return;
            }
            const entropy = localEntropy(password);
            applyQuickResult(password, localStrength(entropy), entropy);
        });
}

document.getElementById('quickLength')?.addEventListener('input', function () {
    document.getElementById('lengthDisplay').textContent = this.value;
});

function updateRecentPasswords() {
    const history = PasswordHistory.get().slice(0, 5);
    const list = document.getElementById('recentList');
    if (!list) return;

    if (history.length === 0) {
        list.innerHTML = '<p class="empty-message">No passwords generated yet</p>';
        return;
    }

    list.innerHTML = history.map(item => `
        <div class="recent-item ${getStrengthClass(item.strength)}">
            <span style="font-family: monospace;">${item.password.substring(0, 20)}…</span>
            <span class="strength-label">${item.strength}</span>
        </div>
    `).join('');
}

function updateDashboardStats() {
    const history = PasswordHistory.get();
    const countEl = document.getElementById('statCount');
    const bestEl = document.getElementById('statBest');
    const emptyEl = document.getElementById('statsEmpty');

    if (countEl) countEl.textContent = history.length;

    if (history.length === 0) {
        if (bestEl) bestEl.textContent = '—';
        if (emptyEl) emptyEl.style.display = 'block';
        return;
    }

    if (emptyEl) emptyEl.style.display = 'none';
    const scores = { 'Very Weak': 0, 'Weak': 1, 'Fair': 2, 'Good': 3, 'Strong': 4, 'Very Strong': 5 };
    const best = history.reduce((max, item) => {
        const s = scores[item.strength] ?? 0;
        return s > max.score ? { score: s, name: item.strength } : max;
    }, { score: -1, name: '—' });
    if (bestEl) bestEl.textContent = best.name;

    const recentEl = document.getElementById('statRecent');
    if (recentEl && history.length > 0) {
        const d = new Date(history[0].timestamp);
        recentEl.textContent = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    } else if (recentEl) {
        recentEl.textContent = '—';
    }
}

function updateStrengthMeterUI(strength, entropy) {
    const meter = document.getElementById('strengthMeter');
    const label = document.getElementById('strengthLabel');
    if (!meter || !label) return;

    const pct = Math.min((entropy / 128) * 100, 100);
    const colors = {
        'Very Weak': '#EF4444',
        'Weak': '#F59E0B',
        'Fair': '#6366F1',
        'Good': '#3B82F6',
        'Strong': '#10B981',
        'Very Strong': '#06B6D4'
    };
    const color = colors[strength] || '#3B82F6';
    meter.innerHTML = `<div class="strength-fill" style="width:${pct}%;background:linear-gradient(90deg,${color},${color}cc);height:100%;border-radius:8px;"></div>`;
    label.textContent = strength;
}

updateRecentPasswords();
updateDashboardStats();
