// History page functionality

function renderRecommendations(recommendations) {
    if (!recommendations || recommendations.length === 0) return '';

    // Keep UI compact; show a short preview of improvement tips
    const safe = recommendations.map(r => String(r));

    const preview = safe.slice(0, 3).join('<br>');
    const extraCount = safe.length - safe.slice(0, 3).length;
    const suffix = extraCount > 0 ? `<div style="margin-top: 0.25rem; color: var(--text-light); font-size: 0.8rem;">+${extraCount} more</div>` : '';

    return `
        <div style="margin-top: 0.5rem; padding: 0.6rem 0.75rem; background: #fef3c7; border-left: 3px solid var(--warning-color); border-radius: 4px;">
            <div style="font-weight: 700; margin-bottom: 0.25rem;">Improvement suggestions</div>
            <div style="font-size: 0.85rem; line-height: 1.4; color: var(--text-dark);">${preview}</div>
            ${suffix}
        </div>
    `;
}

function displayHistory(history = null) {

    const list = document.getElementById('historyList');
    const data = history || PasswordHistory.get();

    if (data.length === 0) {
        list.innerHTML = '<p class="empty-message">No passwords generated yet</p>';
        return;
    }

    list.innerHTML = data.map(item => `
        <div class="history-item ${getStrengthClass(item.strength)}">
            <div style="flex: 1;">
                <div style="font-family: monospace; font-size: 0.95rem; margin-bottom: 0.25rem;">
                    ${item.password}
                </div>
                <div style="font-size: 0.85rem; color: var(--text-light);">
                    ${new Date(item.timestamp).toLocaleString()}
                </div>
                ${renderRecommendations(item.recommendations)}
            </div>
            <span class="strength-label ${getStrengthClass(item.strength)}">
                ${item.strength}
            </span>
            <button class="btn btn-copy" onclick="copyToClipboard('${item.password}')">
                <i class="fas fa-copy"></i>
            </button>
            <button class="btn btn-secondary" onclick="deleteHistoryItem(this)">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `).join('');
}

function deleteHistoryItem(btn) {
    if (confirm('Delete this password from history?')) {
        btn.closest('.history-item').remove();
        // Note: In a real app, update the history array
        showSuccess('Password removed from history');
    }
}

function copyToClipboard(text) {
    navigator.clipboard.writeText(text)
        .then(() => showSuccess('Password copied!'))
        .catch(() => showError('Failed to copy'));
}

function clearHistory() {
    if (confirm('Are you sure? This will clear all password history.')) {
        PasswordHistory.clear();
        displayHistory();
        updateStats();
        showSuccess('History cleared');
    }
}

// Search functionality
document.getElementById('searchHistory')?.addEventListener('input', function() {
    const results = PasswordHistory.search(this.value);
    displayHistory(results);
});

// Filter by strength
document.getElementById('filterStrength')?.addEventListener('change', function() {
    let filtered = PasswordHistory.get();
    if (this.value) {
        filtered = filtered.filter(item => item.strength === this.value);
    }
    displayHistory(filtered);
});

// Initial display
displayHistory();
