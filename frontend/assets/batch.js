// Batch generation functionality

document.getElementById('batchLength')?.addEventListener('input', function() {
    document.getElementById('batchLenDisplay').textContent = this.value;
});

function batchGenerate() {
    const count = parseInt(document.getElementById('batchCount').value);
    const length = parseInt(document.getElementById('batchLength').value);
    const useUpper = document.getElementById('batchUpper').checked;
    const useLower = document.getElementById('batchLower').checked;
    const useDigits = document.getElementById('batchDigits').checked;
    const useSymbols = document.getElementById('batchSymbols').checked;
    const excludeAmbiguous = document.getElementById('batchAmbiguous').checked;

    if (count < 1 || count > 100) {
        showError('Count must be between 1 and 100');
        return;
    }

    const data = {
        count,
        length,
        use_uppercase: useUpper,
        use_lowercase: useLower,
        use_digits: useDigits,
        use_symbols: useSymbols,
        exclude_ambiguous: excludeAmbiguous
    };

    apiCall('/batch-generate', 'POST', data)
        .then(response => {
            displayBatchResults(response);
            response.passwords.forEach(pwd => {
                PasswordHistory.add(pwd.password, pwd.strength, pwd.entropy);
            });
            updateStats();
            showSuccess(`Generated ${count} passwords successfully!`);
        })
        .catch(error => showError(`Batch generation failed: ${error.message}`));
}

function displayBatchResults(response) {
    const resultsDiv = document.getElementById('batchResults');
    const list = document.getElementById('batchList');

    resultsDiv.style.display = 'block';

    list.innerHTML = response.passwords.map((pwd, idx) => `
        <div class="password-item ${getStrengthClass(pwd.strength)}">
            <input type="text" value="${pwd.password}" readonly style="font-family: monospace;">
            <span class="strength-label ${getStrengthClass(pwd.strength)}">
                ${pwd.strength}
            </span>
            <button class="btn btn-copy" onclick="copyPassword(this.previousElementSibling.previousElementSibling)">
                <i class="fas fa-copy"></i>
            </button>
        </div>
    `).join('');
}
