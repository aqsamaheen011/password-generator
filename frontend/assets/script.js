// API Configuration
const API_BASE = 'http://localhost:5000/api';

// Local Storage Management
const Storage = {
    get: (key) => localStorage.getItem(key),
    set: (key, value) => localStorage.setItem(key, value),
    remove: (key) => localStorage.removeItem(key),
    getJSON: (key) => {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    },
    setJSON: (key, value) => localStorage.setItem(key, JSON.stringify(value))
};

// Password History Management
const PasswordHistory = {
    add: (password, strength, entropy, recommendations = []) => {
        let history = Storage.getJSON('passwordHistory') || [];
        history.unshift({
            password,
            strength,
            entropy,
            recommendations: recommendations || [],
            timestamp: new Date().toISOString()
        });
        history = history.slice(0, 100); // Keep last 100
        Storage.setJSON('passwordHistory', history);
        return history;
    },
    get: () => Storage.getJSON('passwordHistory') || [],
    clear: () => Storage.remove('passwordHistory'),
    search: (query) => {
        const history = PasswordHistory.get();
        return history.filter(item => 
            item.password.includes(query) || 
            item.strength.toLowerCase().includes(query.toLowerCase())
        );
    }
};

// Copy to Clipboard
async function copyPassword(elementId) {
    const element = document.getElementById(elementId);
    if (!element) return;

    try {
        await navigator.clipboard.writeText(element.value);
        
        // Show feedback
        const btn = event.target.closest('.btn-copy, .btn-copy-large');
        if (btn) {
            const originalText = btn.innerHTML;
            btn.innerHTML = '<i class="fas fa-check"></i> Copied!';
            setTimeout(() => {
                btn.innerHTML = originalText;
            }, 2000);
        }
    } catch (err) {
        alert('Failed to copy password');
    }
}

// Copy All Passwords
async function copyAllPasswords() {
    const passwords = Array.from(document.querySelectorAll('.password-item input'))
        .map(input => input.value)
        .join('\n');
    
    try {
        await navigator.clipboard.writeText(passwords);
        alert('All passwords copied to clipboard!');
    } catch (err) {
        alert('Failed to copy passwords');
    }
}

// Download File
function downloadFile(content, filename, mimeType = 'text/plain') {
    const element = document.createElement('a');
    element.setAttribute('href', `data:${mimeType};charset=utf-8,${encodeURIComponent(content)}`);
    element.setAttribute('download', filename);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
}

// Download Password
function downloadPassword() {
    const password = document.getElementById('genPassword')?.value;
    if (!password) {
        alert('Please generate a password first');
        return;
    }
    downloadFile(password, 'password.txt');
}

// Download Batch
function downloadBatch() {
    const passwords = Array.from(document.querySelectorAll('.password-item input'))
        .map(input => input.value)
        .join('\n');
    
    if (!passwords) {
        alert('Please generate passwords first');
        return;
    }
    downloadFile(passwords, 'passwords.txt');
}

// Export CSV
function exportCSV() {
    const passwords = Array.from(document.querySelectorAll('.password-item input'))
        .map(input => input.value)
        .join(',');
    
    if (!passwords) {
        alert('Please generate passwords first');
        return;
    }
    
    const csv = `Password\n${passwords.split(',').join('\n')}`;
    downloadFile(csv, 'passwords.csv', 'text/csv');
}

// Toggle Password Visibility
function togglePasswordVisibility(inputId) {
    const input = document.getElementById(inputId);
    const btn = event?.target?.closest('.toggle-visibility');
    const icon = btn?.querySelector('i');
    if (!input || !icon) return;
    
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

// Dark theme only (light theme removed)
function initializeTheme() {
    document.body.classList.add('theme-dark');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', '#0F172A');
}

// Mobile Menu Toggle
function initializeMobileMenu() {
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    
    if (!navToggle || !navMenu) return;
    
    navToggle.addEventListener('click', function() {
        navMenu.classList.toggle('active');
        const bars = document.querySelectorAll('.bar');
        bars[0].classList.toggle('toggle-bar-1');
        bars[1].classList.toggle('toggle-bar-2');
        bars[2].classList.toggle('toggle-bar-3');
    });
    
    // Close menu on link click
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            navMenu.classList.remove('active');
            bars.forEach(bar => {
                bar.classList.remove('toggle-bar-1', 'toggle-bar-2', 'toggle-bar-3');
            });
        });
    });
}

// Prevent zoom on double-tap for buttons
document.addEventListener('touchstart', function() {}, false);

// API Calls
async function apiCall(endpoint, method = 'GET', data = null) {
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json',
        }
    };

    if (data) {
        options.body = JSON.stringify(data);
    }

    try {
        const response = await fetch(`${API_BASE}${endpoint}`, options);
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'API Error');
        }
        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// Show Error Message
function showError(message) {
    const alertDiv = document.createElement('div');
    alertDiv.className = 'alert-toast error';
    alertDiv.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${message}`;
    document.body.appendChild(alertDiv);
    setTimeout(() => alertDiv.remove(), 4000);
}

function showSuccess(message) {
    const alertDiv = document.createElement('div');
    alertDiv.className = 'alert-toast success';
    alertDiv.innerHTML = `<i class="fas fa-check-circle"></i> ${message}`;
    document.body.appendChild(alertDiv);
    setTimeout(() => alertDiv.remove(), 3000);
}

// Clear All History
function clearAllHistory() {
    if (confirm('Are you sure you want to clear all password history? This cannot be undone.')) {
        PasswordHistory.clear();
        location.reload();
    }
}

// Update Statistics
function updateStats() {
    const history = PasswordHistory.get();
    const generatedCount = history.length;
    
    document.getElementById('stat-generated').textContent = generatedCount;
    
    if (generatedCount > 0) {
        const strengths = history.map(item => {
            const scores = { 'Very Weak': 0, 'Weak': 1, 'Fair': 2, 'Good': 3, 'Strong': 4, 'Very Strong': 5 };
            return scores[item.strength] || 0;
        });
        const avgScore = (strengths.reduce((a, b) => a + b) / strengths.length).toFixed(1);
        const strengthNames = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];
        document.getElementById('stat-strength').textContent = strengthNames[Math.round(avgScore)] || 'N/A';
    }
}

// Get Strength Color
function getStrengthColor(strength) {
    const colors = {
        'Very Weak': '#ef4444',
        'Weak': '#f59e0b',
        'Fair': '#3b82f6',
        'Good': '#3b82f6',
        'Strong': '#10b981',
        'Very Strong': '#10b981'
    };
    return colors[strength] || '#6b7280';
}

// Get Strength Class
function getStrengthClass(strength) {
    return strength.toLowerCase().replace(' ', '-');
}

// Initialize on Page Load
document.addEventListener('DOMContentLoaded', function() {
    initializeTheme();
    initializeMobileMenu();
    updateStats();

});
