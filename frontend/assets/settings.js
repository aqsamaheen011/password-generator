// Settings page functionality

function saveDefaults() {
    const defaults = {
        length: parseInt(document.getElementById('defaultLength').value),
        use_uppercase: document.getElementById('defaultUpper').checked,
        use_lowercase: document.getElementById('defaultLower').checked,
        use_digits: document.getElementById('defaultDigits').checked,
        use_symbols: document.getElementById('defaultSymbols').checked
    };

    Storage.setJSON('passwordDefaults', defaults);
    showSuccess('Default settings saved!');
}

function saveSettings() {
    const settings = {
        theme: 'dark',
        defaultLength: parseInt(document.getElementById('defaultLength').value),
        historyRetention: document.getElementById('historyRetention').value,
        autoSaveHistory: document.getElementById('autoSaveHistory').checked,
        clipboardClear: document.getElementById('clipboardClear').checked,
        hidePasswords: document.getElementById('hidePasswords').checked,
        sessionTimeout: parseInt(document.getElementById('sessionTimeout').value)
    };

    Storage.setJSON('appSettings', settings);
    showSuccess('All settings saved!');
}

function resetSettings() {
    if (confirm('Are you sure? This will reset all settings to defaults.')) {
        localStorage.clear();
        location.reload();
    }
}

function clearAllHistory() {
    if (confirm('Are you sure you want to delete all password history? This cannot be undone.')) {
        PasswordHistory.clear();
        showSuccess('History cleared');
    }
}

// Initialize settings display
window.addEventListener('DOMContentLoaded', function () {
    const defaults = Storage.getJSON('passwordDefaults') || {};
    const settings = Storage.getJSON('appSettings') || {};

    if (defaults.length) {
        document.getElementById('defaultLength').value = defaults.length;
    }
    if (defaults.use_uppercase !== undefined) {
        document.getElementById('defaultUpper').checked = defaults.use_uppercase;
    }
    if (defaults.use_lowercase !== undefined) {
        document.getElementById('defaultLower').checked = defaults.use_lowercase;
    }
    if (defaults.use_digits !== undefined) {
        document.getElementById('defaultDigits').checked = defaults.use_digits;
    }
    if (defaults.use_symbols !== undefined) {
        document.getElementById('defaultSymbols').checked = defaults.use_symbols;
    }

    if (settings.historyRetention) {
        document.getElementById('historyRetention').value = settings.historyRetention;
    }
    if (settings.autoSaveHistory !== undefined) {
        document.getElementById('autoSaveHistory').checked = settings.autoSaveHistory;
    }
    if (settings.clipboardClear !== undefined) {
        document.getElementById('clipboardClear').checked = settings.clipboardClear;
    }
    if (settings.hidePasswords !== undefined) {
        document.getElementById('hidePasswords').checked = settings.hidePasswords;
    }
    if (settings.sessionTimeout) {
        document.getElementById('sessionTimeout').value = settings.sessionTimeout;
    }
});
