/**
 * Shared navbar + sidebar for all app pages.
 */
(function () {
    const NAV_ITEMS = [
        { id: 'dashboard', href: 'dashboard.html', icon: 'fa-gauge-high', label: 'Dashboard' },
        { id: 'generator', href: 'generator.html', icon: 'fa-wand-magic-sparkles', label: 'Generator' },
        { id: 'analyzer', href: 'analyzer.html', icon: 'fa-chart-line', label: 'Analyzer' },
        { id: 'batch', href: 'batch.html', icon: 'fa-layer-group', label: 'Batch' },
        { id: 'history', href: 'history.html', icon: 'fa-clock-rotate-left', label: 'History' },
        { id: 'security-tips', href: 'security-tips.html', icon: 'fa-shield-halved', label: 'Security Tips' },
        { id: 'settings', href: 'settings.html', icon: 'fa-gear', label: 'Settings' }
    ];

    function getCurrentPage() {
        const fromBody = document.body.dataset.page;
        if (fromBody) return fromBody;
        const file = window.location.pathname.split('/').pop() || 'index.html';
        return file.replace('.html', '');
    }

    function renderNavbar(currentPage) {
        const nav = document.getElementById('navbar');
        if (!nav || !document.body.dataset.page) return;

        const dashActive = currentPage === 'dashboard' ? ' active' : '';

        nav.innerHTML = `
            <div class="nav-container">
                <a href="index.html" class="nav-logo">
                    <i class="fas fa-shield-alt"></i>
                    <span>SecurePass</span>
                </a>
                <ul class="nav-menu" id="navMenu">
                    <li><a href="index.html" class="nav-link">Home</a></li>
                    <li><a href="dashboard.html" class="nav-link${dashActive}">Dashboard</a></li>
                </ul>
                <div class="nav-actions">
                    <a href="generator.html" class="btn btn-nav">
                        <i class="fas fa-wand-magic-sparkles"></i>
                        <span>Generate</span>
                    </a>
                </div>
                <button type="button" class="sidebar-toggle-btn" id="sidebarToggle" aria-label="Open sidebar menu">
                    <i class="fas fa-bars"></i>
                </button>
                <button type="button" class="nav-toggle" id="navToggle" aria-label="Open navigation">
                    <span class="bar"></span>
                    <span class="bar"></span>
                    <span class="bar"></span>
                </button>
            </div>
        `;
    }

    function renderSidebar(sidebarEl, currentPage) {
        const links = NAV_ITEMS.map(item => {
            const active = item.id === currentPage ? ' active' : '';
            return `<a class="app-sidebar-link${active}" href="${item.href}">
                <span class="app-sidebar-icon"><i class="fas ${item.icon}"></i></span>
                <span class="app-sidebar-text">${item.label}</span>
            </a>`;
        }).join('');

        sidebarEl.innerHTML = `
            <div class="app-sidebar-inner">
                <a href="dashboard.html" class="app-sidebar-brand">
                    <span class="app-sidebar-icon"><i class="fas fa-shield-alt"></i></span>
                    <span class="app-sidebar-text">SecurePass</span>
                </a>
                <p class="app-sidebar-label">Main Menu</p>
                <nav class="app-sidebar-nav" aria-label="Main navigation">
                    ${links}
                </nav>
                <div class="app-sidebar-spacer"></div>
                <div class="app-sidebar-foot">
                    <span class="app-sidebar-icon"><i class="fas fa-user-shield"></i></span>
                    <span class="app-sidebar-text">Secure by default</span>
                </div>
            </div>
        `;
    }

    function initTopNav() {
        const navToggle = document.getElementById('navToggle');
        const navMenu = document.getElementById('navMenu');

        if (navToggle && navMenu) {
            navToggle.addEventListener('click', () => navMenu.classList.toggle('active'));
            navMenu.querySelectorAll('.nav-link').forEach(link => {
                link.addEventListener('click', () => navMenu.classList.remove('active'));
            });
        }

        window.addEventListener('scroll', () => {
            const navbar = document.getElementById('navbar');
            if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 50);
        });
    }

    function initSidebarToggle() {
        const sidebar = document.querySelector('.app-sidebar');
        const toggleBtn = document.getElementById('sidebarToggle');
        if (!sidebar || !toggleBtn) return;

        toggleBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            sidebar.classList.toggle('open');
        });

        sidebar.querySelectorAll('.app-sidebar-link').forEach(link => {
            link.addEventListener('click', () => sidebar.classList.remove('open'));
        });

        document.addEventListener('click', (e) => {
            if (sidebar.classList.contains('open') &&
                !sidebar.contains(e.target) &&
                !toggleBtn.contains(e.target)) {
                sidebar.classList.remove('open');
            }
        });
    }

    function initSettingsNav() {
        const settingsNav = document.querySelector('.settings-nav');
        if (!settingsNav) return;

        const sectionLinks = settingsNav.querySelectorAll('a[href^="#"]');
        sectionLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(link.getAttribute('href'));
                if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                sectionLinks.forEach(l => l.classList.remove('active'));
                link.classList.add('active');
            });
        });

        if (sectionLinks.length) sectionLinks[0].classList.add('active');
    }

    document.addEventListener('DOMContentLoaded', () => {
        document.body.classList.add('app-page', 'theme-dark');
        const currentPage = getCurrentPage();

        renderNavbar(currentPage);

        const sidebar = document.querySelector('.app-sidebar');
        if (sidebar) renderSidebar(sidebar, currentPage);

        initTopNav();
        initSidebarToggle();
        initSettingsNav();
    });
})();
