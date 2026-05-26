// Settings tab switching (Default/History/Security/Help)

function showSettingsTab(tabKey) {
    const allPanels = document.querySelectorAll('.settings-tab-panel');
    const allTabs = document.querySelectorAll('.settings-tab');

    allPanels.forEach((p) => {
        const panelKey = p.getAttribute('data-panel');
        p.classList.toggle('active', panelKey === tabKey);
    });

    allTabs.forEach((t) => {
        t.classList.toggle('active', t.getAttribute('data-tab') === tabKey);
    });
}

window.addEventListener('DOMContentLoaded', () => {
    const tabs = document.querySelectorAll('.settings-tab');
    if (!tabs.length) return;

    // Default tab
    const urlHash = window.location.hash ? window.location.hash.replace('#', '') : '';
    const initialKey = urlHash || 'defaults';

    showSettingsTab(initialKey);

    tabs.forEach((tab) => {
        tab.addEventListener('click', (e) => {
            e.preventDefault();
            const key = tab.getAttribute('data-tab');
            if (!key) return;
            history.replaceState(null, '', `#${key}`);
            showSettingsTab(key);
        });
    });

    window.addEventListener('hashchange', () => {
        const key = window.location.hash ? window.location.hash.replace('#', '') : '';
        if (key) showSettingsTab(key);
    });
});

