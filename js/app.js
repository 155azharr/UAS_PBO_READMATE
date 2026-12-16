/**
 * app.js
 * ------------------------------------------------------------------
 * Controller utama & Router SPA READMATE (OOP JavaScript).
 * Menghubungkan StorageAdapter -> LibraryService -> Views -> DOM.
 */
(function (global) {
    'use strict';

    const ReadMate = (global.ReadMate = global.ReadMate || {});

    class ReadMateApp {
        #adapter;
        #service;
        #rootEl;
        #sidebarCollapsed = false;

        constructor(rootId = 'appRoot') {
            this.#rootEl = document.getElementById(rootId);
            this.#adapter = new ReadMate.Services.RestApiAdapter('config.php');
            this.#service = new ReadMate.Services.LibraryService(this.#adapter);
        }

        get service() {
            return this.#service;
        }

        get currentUser() {
            return this.#service.getCurrentUser();
        }

        start() {
            global.addEventListener('hashchange', () => this.renderCurrentRoute());
            this.renderCurrentRoute();
        }

        navigate(routeHash) {
            const clean = String(routeHash || 'dashboard').replace(/^#/, '');
            if (global.location.hash === `#${clean}`) {
                this.renderCurrentRoute();
            } else {
                global.location.hash = `#${clean}`;
            }
        }

        refresh() {
            this.renderCurrentRoute();
        }

        #parseRoute() {
            const raw = (global.location.hash || '#dashboard').replace(/^#/, '');
            const [pathPart, queryPart] = raw.split('?');
            const path = pathPart || 'dashboard';
            const params = {};
            if (queryPart) {
                new URLSearchParams(queryPart).forEach((v, k) => {
                    params[k] = v;
                });
            }
            return { path, params };
        }

        #resolveView(path, user) {
            const V = ReadMate.Views;
            if (!user) return new V.LoginView(this.#service, this);

            if (user.canManageLibrary()) {
                switch (path) {
                    case 'admin/books': return new V.AdminBooksView(this.#service, this);
                    case 'admin/members': return new V.AdminMembersView(this.#service, this);
                    case 'admin/loans': return new V.AdminLoansView(this.#service, this);
                    case 'admin/missions': return new V.AdminMissionsView(this.#service, this);
                    case 'admin/achievements': return new V.AdminAchievementsView(this.#service, this);
                    case 'admin/reports': return new V.AdminReportsView(this.#service, this);
                    case 'book-read': return new V.BookReaderView(this.#service, this);
                    case 'book-detail': return new V.BookDetailView(this.#service, this);
                    case 'profile': return new V.ProfileView(this.#service, this);
                    case 'dashboard':
                    default:
                        return new V.AdminDashboardView(this.#service, this);
                }
            }

            switch (path) {
                case 'catalog': return new V.CatalogView(this.#service, this);
                case 'book-detail': return new V.BookDetailView(this.#service, this);
                case 'book-read': return new V.BookReaderView(this.#service, this);
                case 'loans': return new V.LoansView(this.#service, this);
                case 'missions': return new V.MissionsView(this.#service, this);
                case 'achievements': return new V.AchievementsView(this.#service, this);
                case 'stats': return new V.StatsView(this.#service, this);
                case 'profile': return new V.ProfileView(this.#service, this);
                case 'dashboard':
                default:
                    return new V.MemberDashboardView(this.#service, this);
            }
        }

        renderCurrentRoute() {
            if (!this.#rootEl) return;
            const user = this.currentUser;
            const { path, params } = this.#parseRoute();
            const view = this.#resolveView(path, user);

            document.title = `${view.getTitle()} | READMATE`;

            if (!user) {
                this.#rootEl.innerHTML = view.render(params);
                view.bindEvents(this.#rootEl, params);
                return;
            }

            const isAdmin = user.canManageLibrary();
            const navGroups = user.getNavigationGroups(); // Polimorfisme: menu berbeda sesuai subclass User
            const shellClass = user.getShellClass();
            const today = new Date().toLocaleDateString('id-ID');

            this.#rootEl.innerHTML = `
            <div class="app-shell ${shellClass} ${isAdmin && this.#sidebarCollapsed ? 'admin-sidebar-collapsed' : ''}">
                <aside id="appSidebar" class="sidebar ${isAdmin ? 'admin-sidebar-transition' : ''}" aria-label="Navigasi utama">
                    <div class="brand-box">
                        <img src="assets/images/readmate-logo.svg" alt="READMATE logo" width="42">
                        <div>
                            <div class="brand-title">READMATE</div>
                            <small class="brand-subtitle">Learning Library</small>
                        </div>
                        ${isAdmin ? `
                            <button id="adminSidebarCollapse" class="admin-sidebar-collapse" type="button" aria-expanded="${!this.#sidebarCollapsed}" title="${this.#sidebarCollapsed ? 'Perluas navigasi' : 'Ciutkan navigasi'}">
                                <i class="bi ${this.#sidebarCollapsed ? 'bi-chevron-right' : 'bi-chevron-left'}"></i>
                            </button>
                        ` : ''}
                    </div>

                    ${isAdmin ? `<div class="admin-sidebar-label"><span class="admin-status-dot"></span> Ruang kerja admin</div>` : ''}

                    <nav class="sidebar-nav">
                        ${navGroups.map((grp) => `
                            ${grp.heading ? `<div class="admin-nav-group"><span class="admin-nav-heading">${this.#esc(grp.heading)}</span>` : ''}
                            ${grp.items.map((item, idx) => {
                                const isActive = path === item.route || (path.startsWith('book-') && item.route === 'catalog');
                                return `
                                <a href="#${item.route}" class="nav-item ${isActive ? 'active' : ''}" style="--nav-delay: ${idx * 35}ms" title="${this.#esc(item.label)}">
                                    <i class="bi ${item.icon}"></i>
                                    <span>${this.#esc(item.label)}</span>
                                    ${isActive && isAdmin ? `<span class="nav-current-indicator" aria-hidden="true"></span>` : ''}
                                </a>`;
                            }).join('')}
                            ${grp.heading ? `</div>` : ''}
                        `).join('')}
                    </nav>

                    <div class="sidebar-footer">
                        <div class="user-mini-card">
                            <div class="avatar">${this.#esc(user.avatarInitial)}</div>
                            <div>
                                <strong>${this.#esc(user.nama)}</strong>
                                <small>${this.#esc(user.getRoleLabel())}</small>
                            </div>
                        </div>
                        <button type="button" id="logoutBtn" class="logout-link logout-button">
                            <i class="bi bi-box-arrow-right"></i> Logout
                        </button>
                    </div>
                </aside>

                <button type="button" class="sidebar-backdrop" aria-label="Tutup navigasi" hidden></button>

                <div class="main-panel ${isAdmin ? 'admin-main-transition' : ''}">
                    <header class="topbar">
                        <div class="topbar-heading">
                            <button id="sidebarToggle" class="sidebar-toggle btn btn-light" type="button" aria-controls="appSidebar" aria-expanded="false" aria-label="Buka navigasi">
                                <i class="bi bi-list"></i>
                            </button>
                            <div class="topbar-page-title">
                                ${isAdmin && view.getBreadcrumb() ? `<nav class="admin-breadcrumb"><span>${this.#esc(view.getBreadcrumb())}</span></nav>` : `<p class="topbar-overline">READMATE</p>`}
                                <h1>${this.#esc(view.getTitle())}</h1>
                                ${isAdmin && view.getSubtitle() ? `<p class="topbar-subtitle">${this.#esc(view.getSubtitle())}</p>` : ''}
                            </div>
                        </div>
                        <div class="topbar-actions">
                            <button type="button" id="oopInspectorBtn" class="oop-inspector-pill" title="Lihat Struktur OOP, Tree & Status Database">
                                <i class="bi bi-diagram-3"></i><span>Arsitektur OOP</span>
                            </button>
                            ${isAdmin ? `
                                <form id="adminTopSearchForm" class="admin-global-search" role="search">
                                    <i class="bi bi-search" aria-hidden="true"></i>
                                    <input type="search" name="q" placeholder="Cari buku..." aria-label="Cari buku">
                                    <button type="submit" aria-label="Cari"><i class="bi bi-arrow-right"></i></button>
                                </form>
                                <span class="admin-header-date"><i class="bi bi-calendar3"></i>${today}</span>
                                <div class="header-user admin-header-user">
                                    <a href="#profile" class="text-decoration-none">
                                        <span class="avatar">${this.#esc(user.avatarInitial)}</span>
                                        <span class="admin-header-identity"><strong>${this.#esc(user.nama)}</strong><small>Administrator</small></span>
                                    </a>
                                </div>
                            ` : `
                                <a class="search-pill text-decoration-none" href="#catalog"><i class="bi bi-search"></i><span>Cari buku</span></a>
                                <div class="header-user">
                                    <a href="#profile" class="text-decoration-none text-dark">
                                        <span>${this.#esc(user.nama)}</span>
                                        <i class="bi bi-person-circle ms-2"></i>
                                    </a>
                                </div>
                            `}
                        </div>
                    </header>

                    <main id="viewContainer" class="content-area">
                        ${view.render(params)}
                    </main>
                </div>
            </div>`;

            const viewContainer = document.getElementById('viewContainer');
            this.#bindShellEvents();
            view.bindEvents(viewContainer, params);
        }

        #bindShellEvents() {
            const logoutBtn = document.getElementById('logoutBtn');
            if (logoutBtn) {
                logoutBtn.addEventListener('click', () => {
                    this.#service.logout();
                    this.showToast('Anda telah keluar dari READMATE.', 'info');
                    this.navigate('login');
                });
            }

            const sidebar = document.getElementById('appSidebar');
            const toggle = document.getElementById('sidebarToggle');
            const backdrop = document.querySelector('.sidebar-backdrop');
            if (sidebar && toggle && backdrop) {
                let open = false;
                const sync = () => {
                    const mobile = global.innerWidth <= 991.98;
                    sidebar.classList.toggle('is-open', open && mobile);
                    backdrop.hidden = !open || !mobile;
                    toggle.setAttribute('aria-expanded', String(open && mobile));
                };
                toggle.addEventListener('click', () => { open = !open; sync(); });
                backdrop.addEventListener('click', () => { open = false; sync(); });
                sidebar.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => { open = false; sync(); }));
                global.addEventListener('resize', sync);
                sync();
            }

            const collapseBtn = document.getElementById('adminSidebarCollapse');
            const appShell = document.querySelector('.admin-shell');
            if (collapseBtn && appShell) {
                collapseBtn.addEventListener('click', () => {
                    this.#sidebarCollapsed = appShell.classList.toggle('admin-sidebar-collapsed');
                    const icon = collapseBtn.querySelector('i');
                    if (icon) {
                        icon.classList.toggle('bi-chevron-left', !this.#sidebarCollapsed);
                        icon.classList.toggle('bi-chevron-right', this.#sidebarCollapsed);
                    }
                });
            }

            const adminTopSearch = document.getElementById('adminTopSearchForm');
            if (adminTopSearch) {
                adminTopSearch.addEventListener('submit', (e) => {
                    e.preventDefault();
                    const q = adminTopSearch.q.value.trim();
                    this.navigate(q ? `admin/books?q=${encodeURIComponent(q)}` : 'admin/books');
                });
            }

            document.getElementById('oopInspectorBtn')?.addEventListener('click', () => this.#openOopInspector());
        }

        #openOopInspector() {
            const tree = this.#service.getCategoryTree();
            const traversal = tree.traverseDFS();
            const modalEl = document.getElementById('oopInspectorModal');
            const bodyEl = document.getElementById('oopInspectorBody');
            if (!modalEl || !bodyEl) return;

            bodyEl.innerHTML = `
                <div class="mb-3">
                    <span class="db-badge-pill mb-2"><i class="bi bi-database-check"></i> Adapter Aktif: RestApiAdapter &middot; MySQL XAMPP</span>
                    <p class="small text-secondary mb-0">Aplikasi ini dibangun dengan HTML, CSS, dan OOP JavaScript murni untuk memenuhi standar UAS Pemrograman Berorientasi Objek.</p>
                </div>
                <div class="row g-3 mb-3">
                    <div class="col-md-4"><div class="p-3 border rounded-3 h-100">
                        <strong class="d-block text-primary mb-1"><i class="bi bi-shield-lock me-1"></i>Encapsulation</strong>
                        <small class="text-secondary">Atribut privat (<code>#id</code>, <code>#password</code>, <code>#stok</code>, <code>#nilaiTarget</code>) dengan getter/setter bervalidasi di setiap model.</small>
                    </div></div>
                    <div class="col-md-4"><div class="p-3 border rounded-3 h-100">
                        <strong class="d-block text-success mb-1"><i class="bi bi-diagram-2 me-1"></i>Inheritance</strong>
                        <small class="text-secondary"><code>BaseEntity</code> &rarr; <code>User</code> &rarr; <code>MemberUser</code>/<code>AdminUser</code>, serta <code>Mission</code> &rarr; 3 subclass misi.</small>
                    </div></div>
                    <div class="col-md-4"><div class="p-3 border rounded-3 h-100">
                        <strong class="d-block text-warning mb-1"><i class="bi bi-layers me-1"></i>Polymorphism</strong>
                        <small class="text-secondary">Overriding <code>calculateProgress()</code>, <code>getNavigationGroups()</code>, dan Overloading <code>updateStock()</code> &amp; <code>search()</code>.</small>
                    </div></div>
                </div>
                <div class="p-3 border rounded-3 bg-light">
                    <strong class="d-block mb-2"><i class="bi bi-diagram-3 me-1"></i>Hasil Traversal DFS CategoryTree (Struktur Data Tree)</strong>
                    <pre class="small mb-0" style="max-height:180px;overflow:auto;">${traversal.map((n) => `${'  '.repeat(n.depth)}${n.depth > 0 ? '└─ ' : ''}${n.name}`).join('\n')}</pre>
                </div>
                <div class="d-flex justify-content-between align-items-center mt-3 pt-2 border-top">
                    <small class="text-secondary">Ingin mengembalikan data demo awal?</small>
                    <button type="button" id="resetDemoDbBtn" class="btn btn-sm btn-outline-danger"><i class="bi bi-arrow-counterclockwise me-1"></i>Reset Data Demo</button>
                </div>`;

            const modal = new global.bootstrap.Modal(modalEl);
            modal.show();

            bodyEl.querySelector('#resetDemoDbBtn')?.addEventListener('click', () => {
                modal.hide();
                this.confirmAction('Reset seluruh data MySQL kembali ke data demo awal?', () => {
                    this.#service.resetToDefault();
                    this.showToast('Data demo berhasil direset.', 'info');
                    this.navigate('login');
                });
            });
        }

        confirmAction(message, onConfirm) {
            const modalEl = document.getElementById('confirmActionModal');
            const msgEl = document.getElementById('confirmActionMessage');
            const btnEl = document.getElementById('confirmActionSubmit');
            if (!modalEl || !msgEl || !btnEl || !global.bootstrap) {
                if (global.confirm(message)) onConfirm();
                return;
            }
            msgEl.textContent = message;
            const modal = global.bootstrap.Modal.getOrCreateInstance(modalEl);
            const newBtn = btnEl.cloneNode(true);
            btnEl.parentNode.replaceChild(newBtn, btnEl);
            newBtn.addEventListener('click', () => {
                modal.hide();
                onConfirm();
            });
            modal.show();
        }

        showToast(message, type = 'success') {
            const host = document.getElementById('toastHost');
            if (!host) return;
            const iconMap = {
                success: 'bi-check-circle-fill text-success',
                danger: 'bi-exclamation-triangle-fill text-danger',
                info: 'bi-info-circle-fill text-primary'
            };
            const el = document.createElement('div');
            el.className = 'toast show toast-card bg-white';
            el.setAttribute('role', 'alert');
            el.innerHTML = `
                <div class="toast-body d-flex align-items-start gap-2">
                    <i class="bi ${iconMap[type] || iconMap.info} fs-5"></i>
                    <div class="flex-grow-1 small fw-medium">${this.#esc(message)}</div>
                    <button type="button" class="btn-close btn-sm" aria-label="Tutup"></button>
                </div>`;
            el.querySelector('.btn-close').addEventListener('click', () => el.remove());
            host.appendChild(el);
            setTimeout(() => el.remove(), 4500);
        }

        #esc(str) {
            return String(str ?? '')
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;');
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        const root = document.getElementById('appRoot');
        try {
            const app = new ReadMateApp('appRoot');
            global.readmateApp = app;
            app.start();
        } catch (error) {
            console.error('READMATE gagal dimulai:', error);
            if (!root) throw error;

            const message = document.createElement('p');
            message.textContent = error instanceof Error ? error.message : String(error);
            const help = document.createElement('p');
            help.textContent = 'Pastikan Apache dan MySQL XAMPP aktif serta database READMATE sudah disiapkan.';
            root.replaceChildren();
            root.append(message, help);
        }
    });
})(window);
