/**
 * MemberViews.js
 * ------------------------------------------------------------------
 * Kumpulan View untuk Anggota Perpustakaan (MemberUser):
 * - MemberDashboardView
 * - CatalogView (dilengkapi filter Pohon Kategori & QuickSort)
 * - BookDetailView
 * - BookReaderView (Pembaca Digital per halaman + Zoom + PDF support)
 * - LoansView
 * - MissionsView
 * - AchievementsView
 * - StatsView (Grafik Chart.js / Canvas fallback + Log Membaca)
 * - ProfileView
 */
(function (global) {
    'use strict';

    const ReadMate = (global.ReadMate = global.ReadMate || {});
    const BaseView = ReadMate.Views.BaseView;

    /* ==================================================================
     * 1. DASHBOARD ANGGOTA
     * ================================================================== */
    class MemberDashboardView extends BaseView {
        getTitle() { return 'Dashboard Anggota'; }

        render() {
            const user = this.app.currentUser;
            const summary = this.service.getMemberAchievementSummary(user.id);
            const loans = this.service.getLoansForUser(user.id);
            const activeLoans = loans.filter((l) => l.loan.isActive());
            const board = this.service.getMissionBoardForUser(user.id);
            const logs = this.service.getReadingLogsForUser(user.id);
            const featuredBooks = this.service.searchBooks({ sortBy: 'newest' }).slice(0, 4);
            const earnedBadges = summary.badges.filter((b) => b.earned);

            return `
            <section class="welcome-banner mb-4">
                <div class="member-welcome-copy">
                    <span class="eyebrow text-white-50">Perpustakaan digitalmu</span>
                    <h2>Halo, ${this.esc(user.nama)} 👋</h2>
                    <p>Teruskan perjalanan membaca dan rayakan setiap pencapaian.</p>
                    <div class="welcome-actions">
                        <a href="#catalog" class="btn btn-light text-primary">Jelajahi buku <i class="bi bi-arrow-right ms-1"></i></a>
                        <a href="#missions" class="btn btn-outline-light">Lihat misi</a>
                    </div>
                </div>
                <div class="member-welcome-points">
                    <span><i class="bi bi-stars"></i> Total poin</span>
                    <strong>${summary.totalPoints}</strong>
                    <a href="#achievements">Lihat pencapaian <i class="bi bi-arrow-up-right"></i></a>
                </div>
                <div class="welcome-art" aria-hidden="true"><i class="bi bi-book-half"></i></div>
            </section>

            <div class="row g-3 mb-4">
                <div class="col-6 col-md-4">
                    <div class="stat-box dashboard-stat stat-blue">
                        <span class="dashboard-stat-icon"><i class="bi bi-bookmark-check"></i></span>
                        <span>Peminjaman aktif</span>
                        <strong>${activeLoans.length}</strong>
                        <small>Buku yang sedang kamu baca</small>
                    </div>
                </div>
                <div class="col-6 col-md-4">
                    <div class="stat-box dashboard-stat stat-green">
                        <span class="dashboard-stat-icon"><i class="bi bi-flag"></i></span>
                        <span>Misi selesai</span>
                        <strong>${summary.missionsCompletedCount}</strong>
                        <small>Pencapaian tercatat</small>
                    </div>
                </div>
                <div class="col-6 col-md-4">
                    <div class="stat-box dashboard-stat stat-purple">
                        <span class="dashboard-stat-icon"><i class="bi bi-journal-text"></i></span>
                        <span>Halaman dibaca</span>
                        <strong>${summary.totalPagesRead}</strong>
                        <small>${summary.readingSessionsCount} sesi membaca</small>
                    </div>
                </div>
            </div>

            <div class="row g-4">
                <div class="col-xl-7">
                    <section class="card h-100">
                        <div class="card-body">
                            <div class="section-heading">
                                <div><h3>Misi membaca</h3><p>Progres misi yang kamu ikuti</p></div>
                                <a href="#missions" class="text-link">Lihat semua <i class="bi bi-arrow-right"></i></a>
                            </div>
                            ${board.ongoing.length > 0 ? `
                                <div class="d-grid gap-3">
                                    ${board.ongoing.slice(0, 3).map(({ mission, progress, percent }) => `
                                        <div class="p-3 rounded-3 border bg-light-subtle">
                                            <div class="d-flex justify-content-between align-items-center mb-1">
                                                <strong>${this.esc(mission.namaMisi)}</strong>
                                                <span class="points-pill"><i class="bi bi-stars"></i> ${mission.poin} poin</span>
                                            </div>
                                            <small class="text-secondary d-block mb-2">${progress} / ${mission.nilaiTarget} (${this.esc(mission.getTargetLabel())})</small>
                                            <div class="progress" style="height:8px">
                                                <div class="progress-bar" style="width:${percent}%"></div>
                                            </div>
                                        </div>
                                    `).join('')}
                                </div>
                            ` : `
                                <div class="empty-state">
                                    <i class="bi bi-flag"></i>
                                    <strong>Belum ada misi aktif</strong>
                                    <span>Pilih misi untuk mulai mengumpulkan progres.</span>
                                    <a href="#missions" class="btn btn-primary btn-sm">Temukan misi</a>
                                </div>
                            `}
                        </div>
                    </section>
                </div>

                <div class="col-xl-5">
                    <section class="card h-100">
                        <div class="card-body">
                            <div class="section-heading">
                                <div><h3>Buku yang dipinjam</h3><p>Jangan lupa dikembalikan tepat waktu</p></div>
                                <a href="#loans" class="text-link">Riwayat</a>
                            </div>
                            ${activeLoans.length > 0 ? `
                                <div class="activity-list">
                                    ${activeLoans.slice(0, 4).map(({ loan, book }) => `
                                        <a href="#book-detail?id=${book ? book.id : ''}" class="activity-row text-decoration-none text-dark">
                                            <span class="activity-dot"></span>
                                            <div>
                                                <strong>${this.esc(book ? book.judul : 'Buku')}</strong>
                                                <small>Dipinjam ${this.esc(loan.borrowedAt)}</small>
                                            </div>
                                            <span class="status-badge status-warning">Dipinjam</span>
                                        </a>
                                    `).join('')}
                                </div>
                            ` : `
                                <div class="empty-state compact">
                                    <i class="bi bi-journal"></i>
                                    <strong>Tidak ada buku dipinjam</strong>
                                    <a href="#catalog" class="text-link">Cari buku untuk dibaca</a>
                                </div>
                            `}
                        </div>
                    </section>
                </div>

                <div class="col-xl-5">
                    <section class="card h-100">
                        <div class="card-body">
                            <div class="section-heading">
                                <div><h3>Badge terbaru</h3><p>Penghargaan yang sudah kamu dapatkan</p></div>
                                <a href="#achievements" class="text-link">Koleksi</a>
                            </div>
                            ${earnedBadges.length > 0 ? `
                                <div class="badge-strip">
                                    ${earnedBadges.map(({ achievement }) => `
                                        <div class="badge-item">
                                            <div class="achievement-icon"><i class="bi ${this.esc(achievement.icon)}"></i></div>
                                            <strong>${this.esc(achievement.title)}</strong>
                                            <small>${this.esc(achievement.description)}</small>
                                        </div>
                                    `).join('')}
                                </div>
                            ` : `
                                <div class="empty-state compact">
                                    <i class="bi bi-trophy"></i>
                                    <strong>Belum ada badge</strong>
                                    <a href="#missions" class="text-link">Selesaikan misi pertamamu</a>
                                </div>
                            `}
                        </div>
                    </section>
                </div>

                <div class="col-xl-7">
                    <section class="card h-100">
                        <div class="card-body">
                            <div class="section-heading">
                                <div><h3>Aktivitas membaca terbaru</h3><p>Catatan membaca milikmu</p></div>
                                <a href="#stats" class="text-link">Statistik</a>
                            </div>
                            ${logs.length > 0 ? `
                                <div class="activity-list">
                                    ${logs.slice(0, 4).map(({ log, book }) => `
                                        <div class="activity-row">
                                            <span class="activity-dot activity-dot-orange"></span>
                                            <div>
                                                <strong>${this.esc(book ? book.judul : 'Buku')}</strong>
                                                <small>${this.esc(log.activityDate)}${log.note ? ' · ' + this.esc(log.note) : ''}</small>
                                            </div>
                                            <span class="points-pill">+${log.pages} hal</span>
                                        </div>
                                    `).join('')}
                                </div>
                            ` : `
                                <div class="empty-state compact">
                                    <i class="bi bi-journal-text"></i>
                                    <strong>Belum ada catatan membaca</strong>
                                    <span>Catat halaman yang sudah kamu baca di sini.</span>
                                    <a href="#stats" class="btn btn-primary btn-sm">Catat aktivitas</a>
                                </div>
                            `}
                        </div>
                    </section>
                </div>
            </div>

            <section class="card dashboard-featured-books mt-4">
                <div class="card-body">
                    <div class="section-heading">
                        <div><h3>Jelajahi koleksi terbaru</h3><p>Pilihan dari katalog yang tersedia saat ini.</p></div>
                        <a href="#catalog" class="text-link">Lihat katalog <i class="bi bi-arrow-right"></i></a>
                    </div>
                    <div class="row g-3">
                        ${featuredBooks.map((book) => `
                            <div class="col-6 col-md-3">
                                <a class="featured-book" href="#book-detail?id=${book.id}">
                                    <img src="${this.esc(book.getResolvedCover())}" alt="Sampul ${this.esc(book.judul)}" loading="lazy" onerror="this.src='assets/images/book-placeholder.svg'">
                                    <span class="featured-book-info">
                                        <strong>${this.esc(book.judul)}</strong>
                                        <small>${this.esc(book.penulis)}</small>
                                        <span class="status-badge ${book.isAvailable() ? 'status-success' : 'status-danger'}">
                                            ${book.isAvailable() ? `Tersedia · ${book.stok}` : 'Stok habis'}
                                        </span>
                                    </span>
                                </a>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </section>`;
        }
    }

    /* ==================================================================
     * 2. KATALOG BUKU (MENGGUNAKAN CATEGORY TREE + LINKED LIST + QUICKSORT)
     * ================================================================== */
    class CatalogView extends BaseView {
        getTitle() { return 'Katalog Buku'; }

        render(params = {}) {
            const allBooks = this.service.getAllBooks();
            const tree = this.service.getCategoryTree();
            const groups = tree.getGroupCounts(allBooks);
            const categories = this.service.getCategories();

            const keyword = params.keyword || '';
            const category = params.kategori || '';
            const group = params.grup || '';
            const availability = params.availability || '';
            const sortBy = params.sort || 'newest';

            const filtered = this.service.searchBooks({
                keyword,
                category,
                group,
                availability,
                sortBy
            });

            return `
            <section class="catalog-hero mb-4">
                <div class="catalog-hero-copy">
                    <span class="eyebrow text-white-50">Perpustakaan digital READMATE</span>
                    <h2>Temukan cerita<br>favoritmu hari ini.</h2>
                    <p>Jelajahi rak pilihan, temukan pengetahuan baru, dan mulai petualangan membaca hari ini.</p>
                    <a href="#koleksi-buku" id="scrollToCollectionBtn" class="btn btn-light text-primary">Jelajahi koleksi <i class="bi bi-arrow-down ms-1"></i></a>
                </div>
                <div class="catalog-hero-art" aria-hidden="true">
                    <span class="catalog-book catalog-book-one"><i class="bi bi-stars"></i></span>
                    <span class="catalog-book catalog-book-two"><i class="bi bi-book-half"></i></span>
                    <span class="catalog-book catalog-book-three"><i class="bi bi-moon-stars"></i></span>
                    <span class="catalog-hero-orbit"></span>
                </div>
                <div class="catalog-hero-count"><i class="bi bi-bookshelf"></i><span><strong>${allBooks.length}</strong> buku siap dijelajahi</span></div>
            </section>

            <div class="section-heading catalog-section-heading mb-3">
                <div><h3>Ruang temukan buku</h3><p>Pencarian &amp; penyaringan berbasis struktur data Tree, Linked List, dan QuickSort.</p></div>
            </div>

            <div class="mb-3 tree-filter-bar" aria-label="Pohon kelompok kategori">
                <button type="button" class="tree-pill ${!group ? 'active' : ''}" data-group="">
                    <i class="bi bi-diagram-3 me-1"></i>Semua Rumpun <small>(${allBooks.length})</small>
                </button>
                ${groups.map((g) => `
                    <button type="button" class="tree-pill ${group === g.group ? 'active' : ''}" data-group="${this.esc(g.group)}">
                        ${this.esc(g.group)} <small>(${g.count})</small>
                    </button>
                `).join('')}
            </div>

            <form id="catalogFilterForm" class="card catalog-filter mb-4">
                <div class="card-body">
                    <div class="row g-2 align-items-center">
                        <div class="col-lg-4">
                            <label for="keyword" class="visually-hidden">Cari judul</label>
                            <div class="search-input"><i class="bi bi-search"></i><input id="keyword" type="search" class="form-control" name="keyword" value="${this.esc(keyword)}" placeholder="Cari judul atau penulis..."></div>
                        </div>
                        <div class="col-sm-4 col-lg-3">
                            <select id="kategori" class="form-select" name="kategori" aria-label="Kategori">
                                <option value="">Semua kategori</option>
                                ${categories.map((cat) => `<option value="${this.esc(cat)}" ${category === cat ? 'selected' : ''}>${this.esc(cat)}</option>`).join('')}
                            </select>
                        </div>
                        <div class="col-sm-4 col-lg-2">
                            <select id="availability" class="form-select" name="availability" aria-label="Ketersediaan">
                                <option value="">Semua status</option>
                                <option value="available" ${availability === 'available' ? 'selected' : ''}>Tersedia</option>
                                <option value="unavailable" ${availability === 'unavailable' ? 'selected' : ''}>Stok habis</option>
                            </select>
                        </div>
                        <div class="col-sm-4 col-lg-2">
                            <select id="sort" class="form-select" name="sort" aria-label="Urutkan">
                                <option value="newest" ${sortBy === 'newest' ? 'selected' : ''}>Terbaru</option>
                                <option value="title_asc" ${sortBy === 'title_asc' ? 'selected' : ''}>Judul A - Z</option>
                                <option value="title_desc" ${sortBy === 'title_desc' ? 'selected' : ''}>Judul Z - A</option>
                                <option value="stock_desc" ${sortBy === 'stock_desc' ? 'selected' : ''}>Stok Terbanyak</option>
                            </select>
                        </div>
                        <div class="col-lg-1"><button class="btn btn-primary w-100" type="submit">Cari</button></div>
                    </div>
                </div>
            </form>

            <div id="koleksi-buku" class="section-heading mb-3">
                <div><span class="eyebrow">Dikurasi untukmu</span><h3>Koleksi READMATE</h3><p>${filtered.length} buku ditemukan</p></div>
                <span class="catalog-shelf-label"><i class="bi bi-bookmark-heart"></i> Rak bacaan</span>
            </div>

            ${filtered.length > 0 ? `
                <div class="row g-4 catalog-book-grid">
                    ${filtered.map((book) => {
                        const readable = book.getPreviewType() !== 'none';
                        const borrowed = this.service.isBookBorrowedByUser(this.app.currentUser.id, book.id);
                        return `
                        <div class="col-6 col-lg-4 col-xxl-3">
                            <article class="card book-card catalog-book-card h-100">
                                <a href="#book-detail?id=${book.id}" class="book-cover-wrap">
                                    <img src="${this.esc(book.getResolvedCover())}" class="book-cover" alt="Sampul ${this.esc(book.judul)}" loading="lazy" onerror="this.src='assets/images/book-placeholder.svg'">
                                    <span class="status-badge ${book.isAvailable() ? 'status-success' : 'status-danger'}">
                                        ${book.isAvailable() ? `Tersedia · ${book.stok}` : 'Stok habis'}
                                    </span>
                                </a>
                                <div class="card-body d-flex flex-column catalog-book-body">
                                    <div class="d-flex justify-content-between align-items-center gap-2">
                                        <span class="book-category">${this.esc(book.kategori)}</span>
                                        <i class="bi bi-bookmark-plus catalog-card-mark" aria-hidden="true"></i>
                                    </div>
                                    <h3 class="book-title">${this.esc(book.judul)}</h3>
                                    <p class="book-author">oleh ${this.esc(book.penulis)}</p>
                                    <p class="book-description">${this.esc(book.deskripsi || 'Ringkasan buku belum tersedia.')}</p>
                                    <div class="mt-auto d-flex gap-2 flex-wrap">
                                        <a class="btn btn-outline-primary flex-fill" href="#book-detail?id=${book.id}">Lihat cerita</a>
                                        ${readable ? `<a class="btn btn-outline-secondary flex-fill" href="#book-read?id=${book.id}"><i class="bi bi-book-half me-1"></i>Baca buku</a>` : ''}
                                        ${borrowed ? `
                                            <button type="button" class="btn btn-light flex-fill" disabled>Sedang dipinjam</button>
                                        ` : `
                                            <button type="button" class="btn btn-primary flex-fill borrow-book-btn" data-book-id="${book.id}" data-book-title="${this.esc(book.judul)}" ${!book.isAvailable() ? 'disabled' : ''}>
                                                Pinjam
                                            </button>
                                        `}
                                    </div>
                                </div>
                            </article>
                        </div>`;
                    }).join('')}
                </div>
            ` : `
                <div class="card"><div class="card-body"><div class="empty-state">
                    <i class="bi bi-search"></i>
                    <strong>Buku tidak ditemukan</strong>
                    <span>Coba ubah kata kunci atau pilih rumpun kategori lain.</span>
                    <a href="#catalog" class="btn btn-primary btn-sm">Reset filter</a>
                </div></div></div>
            `}`;
        }

        bindEvents(container, params) {
            const scrollBtn = container.querySelector('#scrollToCollectionBtn');
            if (scrollBtn) {
                scrollBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    const target = container.querySelector('#koleksi-buku');
                    if (target) target.scrollIntoView({ behavior: 'smooth' });
                });
            }

            const form = container.querySelector('#catalogFilterForm');
            const applyFilter = (extraGroup) => {
                const q = new URLSearchParams();
                const kw = form.keyword.value.trim();
                const kat = form.kategori.value;
                const avail = form.availability.value;
                const sort = form.sort.value;
                const grp = extraGroup !== undefined ? extraGroup : (params.grup || '');
                if (kw) q.set('keyword', kw);
                if (kat) q.set('kategori', kat);
                if (grp) q.set('grup', grp);
                if (avail) q.set('availability', avail);
                if (sort && sort !== 'newest') q.set('sort', sort);
                const qs = q.toString();
                this.app.navigate(qs ? `catalog?${qs}` : 'catalog');
            };

            if (form) {
                form.addEventListener('submit', (e) => {
                    e.preventDefault();
                    applyFilter();
                });
                ['kategori', 'availability', 'sort'].forEach((id) => {
                    const el = form.querySelector(`#${id}`);
                    if (el) el.addEventListener('change', () => applyFilter());
                });
            }

            container.querySelectorAll('.tree-pill').forEach((pill) => {
                pill.addEventListener('click', () => {
                    applyFilter(pill.dataset.group || '');
                });
            });

            container.querySelectorAll('.borrow-book-btn').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const bookId = Number(btn.dataset.bookId);
                    const title = btn.dataset.bookTitle;
                    this.confirmAction(`Pinjam buku ${title}?`, () => {
                        try {
                            this.service.borrowBook(this.app.currentUser.id, bookId);
                            this.showToast(`Berhasil meminjam "${title}".`, 'success');
                            this.app.refresh();
                        } catch (err) {
                            this.showToast(err.message, 'danger');
                        }
                    });
                });
            });
        }
    }

    /* ==================================================================
     * 3. DETAIL BUKU
     * ================================================================== */
    class BookDetailView extends BaseView {
        getTitle() { return 'Detail Buku'; }

        render(params = {}) {
            const book = this.service.getBookById(params.id);
            if (!book) {
                return `<div class="card"><div class="card-body"><div class="empty-state">
                    <i class="bi bi-book"></i><strong>Buku tidak ditemukan</strong>
                    <a href="#catalog" class="btn btn-primary btn-sm">Kembali ke katalog</a>
                </div></div></div>`;
            }

            const user = this.app.currentUser;
            const isMember = !user.canManageLibrary();
            const borrowed = isMember && this.service.isBookBorrowedByUser(user.id, book.id);
            const completed = isMember && this.service.isBookCompletedByUser(user.id, book.id);
            const readable = book.getPreviewType() !== 'none';

            return `
            <a href="#catalog" class="back-link"><i class="bi bi-arrow-left"></i> Kembali ke katalog</a>
            <article class="card book-detail-card mt-3">
                <div class="row g-0">
                    <div class="col-md-4 book-detail-cover">
                        <img src="${this.esc(book.getResolvedCover())}" class="img-fluid" alt="Sampul ${this.esc(book.judul)}" onerror="this.src='assets/images/book-placeholder.svg'">
                    </div>
                    <div class="col-md-8">
                        <div class="card-body book-detail-body">
                            <span class="book-category">${this.esc(book.kategori)}</span>
                            <h2>${this.esc(book.judul)}</h2>
                            <p class="book-author">oleh ${this.esc(book.penulis)}</p>
                            <p class="book-detail-description">${this.esc(book.deskripsi || 'Belum ada deskripsi untuk buku ini.')}</p>
                            <div class="book-availability">
                                <span class="status-badge ${book.isAvailable() ? 'status-success' : 'status-danger'}">
                                    ${book.isAvailable() ? 'Tersedia untuk dipinjam' : 'Stok fisik sedang habis'}
                                </span>
                                <span>${book.stok} eksemplar tersedia</span>
                                ${completed ? `<span class="status-badge status-success"><i class="bi bi-check-circle me-1"></i>Sudah selesai dibaca</span>` : ''}
                            </div>
                            <div class="book-detail-actions mt-4">
                                ${readable ? `<a class="btn btn-outline-primary" href="#book-read?id=${book.id}"><i class="bi bi-book-half me-2"></i>Baca buku</a>` : ''}
                                ${isMember ? (
                                    borrowed
                                        ? `<button class="btn btn-light" type="button" disabled><i class="bi bi-check2 me-2"></i>Sedang kamu pinjam</button>`
                                        : `<button class="btn btn-primary" id="borrowDetailBtn" type="button" ${!book.isAvailable() ? 'disabled' : ''}><i class="bi bi-bookmark-plus me-2"></i>Pinjam buku</button>`
                                ) : ''}
                            </div>
                        </div>
                    </div>
                </div>
            </article>`;
        }

        bindEvents(container, params = {}) {
            const btn = container.querySelector('#borrowDetailBtn');
            if (btn) {
                btn.addEventListener('click', () => {
                    const book = this.service.getBookById(params.id);
                    if (!book) return;
                    this.confirmAction(`Kamu akan meminjam "${book.judul}". Lanjutkan?`, () => {
                        try {
                            this.service.borrowBook(this.app.currentUser.id, book.id);
                            this.showToast(`Buku "${book.judul}" berhasil dipinjam.`, 'success');
                            this.app.refresh();
                        } catch (err) {
                            this.showToast(err.message, 'danger');
                        }
                    });
                });
            }
        }
    }

    /* ==================================================================
     * 4. PEMBACA DIGITAL (DIGITAL BOOK READER)
     * ================================================================== */
    class BookReaderView extends BaseView {
        #currentPage = 1;
        #zoomPercent = 100;
        #keyHandler = null;

        getTitle() { return 'Ruang Baca Digital'; }

        render(params = {}) {
            const book = this.service.getBookById(params.id);
            if (!book) {
                return `<div class="card"><div class="card-body"><div class="empty-state">
                    <i class="bi bi-book"></i><strong>Buku tidak ditemukan</strong>
                    <a href="#catalog" class="btn btn-primary btn-sm">Kembali ke katalog</a>
                </div></div></div>`;
            }

            this.#currentPage = 1;
            this.#zoomPercent = 100;
            const user = this.app.currentUser;
            const isMember = !user.canManageLibrary();
            const completed = isMember && this.service.isBookCompletedByUser(user.id, book.id);
            const previewType = book.getPreviewType();
            const pages = book.getPages();
            const backHref = user.canManageLibrary() ? '#admin/books' : `#book-detail?id=${book.id}`;

            return `
            <div id="bookReader" class="digital-reader">
                <header class="reader-header">
                    <a href="${backHref}" class="reader-back-link"><i class="bi bi-arrow-left"></i><span>${user.canManageLibrary() ? 'Kembali ke manajemen buku' : 'Kembali ke detail buku'}</span></a>
                    <div class="reader-book-heading">
                        <img src="${this.esc(book.getResolvedCover())}" alt="Sampul ${this.esc(book.judul)}" onerror="this.src='assets/images/book-placeholder.svg'">
                        <div class="reader-book-title">
                            <span class="eyebrow">Ruang baca digital</span>
                            <h2>${this.esc(book.judul)}</h2>
                            <p>${this.esc(book.penulis)} <span aria-hidden="true">·</span> ${this.esc(book.kategori)}</p>
                        </div>
                    </div>
                </header>

                ${previewType === 'none' ? `
                    <div class="card"><div class="card-body"><div class="empty-state">
                        <i class="bi bi-journal-x"></i>
                        <strong>Isi bacaan digital belum tersedia</strong>
                        <span>Admin dapat menambahkan teks bacaan atau tautan PDF dari menu Manajemen Buku.</span>
                    </div></div></div>
                ` : previewType === 'pdf' ? `
                    <section class="reader-shell">
                        <div class="reader-status">Menampilkan dokumen PDF: ${this.esc(book.previewUrl)}</div>
                        <div class="reader-viewport p-0">
                            <iframe class="reader-pdf-fallback" src="${this.esc(book.previewUrl)}" title="Pembaca PDF ${this.esc(book.judul)}"></iframe>
                        </div>
                    </section>
                ` : `
                    <section class="reader-shell" aria-label="Pembaca buku">
                        <div class="reader-controls">
                            <div class="reader-page-navigation">
                                <button class="btn btn-light reader-control-button" id="readerPrevious" type="button" aria-label="Halaman sebelumnya"><i class="bi bi-chevron-left"></i></button>
                                <label class="reader-page-counter" for="readerPageNumber">
                                    <span>Halaman</span>
                                    <input id="readerPageNumber" type="number" min="1" max="${pages.length}" value="1" inputmode="numeric">
                                    <span>dari <strong id="readerPageCount">${pages.length}</strong></span>
                                </label>
                                <button class="btn btn-light reader-control-button" id="readerNext" type="button" aria-label="Halaman berikutnya"><i class="bi bi-chevron-right"></i></button>
                            </div>
                            <div class="reader-zoom-controls">
                                <button class="btn btn-light reader-control-button" id="readerZoomOut" type="button" aria-label="Perkecil halaman"><i class="bi bi-dash-lg"></i></button>
                                <span id="readerZoomLabel" class="reader-zoom-label">100%</span>
                                <button class="btn btn-light reader-control-button" id="readerZoomIn" type="button" aria-label="Perbesar halaman"><i class="bi bi-plus-lg"></i></button>
                                <button class="btn btn-light reader-fit-button" id="readerFit" type="button">Pas lebar</button>
                            </div>
                        </div>

                        <div class="reader-progress" aria-hidden="true"><span id="readerProgressBar" style="width:${Math.round((1 / pages.length) * 100)}%"></span></div>
                        <div class="reader-status" id="readerStatus" role="status">Halaman 1 dari ${pages.length}</div>
                        <div class="reader-viewport" id="readerViewport">
                            <div class="reader-text-pages" id="readerTextPages">
                                ${pages.map((text, idx) => `
                                    <article class="reading-paper" data-text-page="${idx + 1}" data-active-page="${idx === 0 ? 'true' : 'false'}">
                                        <span class="reading-paper-kicker">READMATE <span>·</span> ${this.esc(book.kategori)}</span>
                                        <div class="reading-paper-content">${this.esc(text)}</div>
                                        <footer class="reading-paper-footer"><span>${this.esc(book.judul)}</span><span>${idx + 1}</span></footer>
                                    </article>
                                `).join('')}
                            </div>
                        </div>
                    </section>
                `}

                ${isMember ? `
                    <div class="reader-completion-area">
                        ${completed ? `
                            <span class="status-badge status-success"><i class="bi bi-check-circle me-1"></i>Buku selesai tercatat</span>
                        ` : `
                            <button type="button" id="markBookCompleteBtn" class="btn btn-success">
                                <i class="bi bi-check2-circle me-2"></i>Tandai selesai membaca
                            </button>
                        `}
                    </div>
                ` : ''}

                <footer class="reader-footer"><i class="bi bi-book-half"></i><span>Gunakan tombol halaman atau tombol panah kiri dan kanan untuk berpindah.</span></footer>
            </div>`;
        }

        bindEvents(container, params = {}) {
            const book = this.service.getBookById(params.id);
            if (!book) return;
            const pages = book.getPages();
            const total = pages.length;

            const syncPage = (nextPage) => {
                if (total === 0) return;
                this.#currentPage = Math.max(1, Math.min(total, Number(nextPage) || 1));
                const articles = container.querySelectorAll('.reading-paper');
                articles.forEach((art) => {
                    art.dataset.activePage = Number(art.dataset.textPage) === this.#currentPage ? 'true' : 'false';
                });
                const input = container.querySelector('#readerPageNumber');
                const prevBtn = container.querySelector('#readerPrevious');
                const nextBtn = container.querySelector('#readerNext');
                const bar = container.querySelector('#readerProgressBar');
                const status = container.querySelector('#readerStatus');
                if (input) input.value = String(this.#currentPage);
                if (prevBtn) prevBtn.disabled = this.#currentPage <= 1;
                if (nextBtn) nextBtn.disabled = this.#currentPage >= total;
                if (bar) bar.style.width = `${Math.round((this.#currentPage / total) * 100)}%`;
                if (status) status.textContent = `Halaman ${this.#currentPage} dari ${total}`;
            };

            const syncZoom = () => {
                const wrap = container.querySelector('#readerTextPages');
                const label = container.querySelector('#readerZoomLabel');
                if (wrap) wrap.style.fontSize = `${this.#zoomPercent}%`;
                if (label) label.textContent = this.#zoomPercent === 100 ? 'Pas lebar' : `${this.#zoomPercent}%`;
            };

            if (total > 0) {
                syncPage(1);
                container.querySelector('#readerPrevious')?.addEventListener('click', () => syncPage(this.#currentPage - 1));
                container.querySelector('#readerNext')?.addEventListener('click', () => syncPage(this.#currentPage + 1));
                container.querySelector('#readerPageNumber')?.addEventListener('change', (e) => syncPage(e.target.value));
                container.querySelector('#readerZoomIn')?.addEventListener('click', () => {
                    this.#zoomPercent = Math.min(160, this.#zoomPercent + 15);
                    syncZoom();
                });
                container.querySelector('#readerZoomOut')?.addEventListener('click', () => {
                    this.#zoomPercent = Math.max(75, this.#zoomPercent - 15);
                    syncZoom();
                });
                container.querySelector('#readerFit')?.addEventListener('click', () => {
                    this.#zoomPercent = 100;
                    syncZoom();
                });

                this.#keyHandler = (e) => {
                    if (!document.getElementById('bookReader')) {
                        document.removeEventListener('keydown', this.#keyHandler);
                        return;
                    }
                    if (e.key === 'ArrowLeft') syncPage(this.#currentPage - 1);
                    if (e.key === 'ArrowRight') syncPage(this.#currentPage + 1);
                };
                document.addEventListener('keydown', this.#keyHandler);
            }

            const completeBtn = container.querySelector('#markBookCompleteBtn');
            if (completeBtn) {
                completeBtn.addEventListener('click', () => {
                    const res = this.service.completeBookReading(this.app.currentUser.id, book.id);
                    let msg = `Buku "${book.judul}" ditandai selesai!`;
                    if (res.newlyCompletedMissions.length > 0) {
                        msg += ` Misi selesai: ${res.newlyCompletedMissions.map((m) => m.namaMisi).join(', ')}.`;
                    }
                    if (res.newlyUnlockedBadges.length > 0) {
                        msg += ` Badge baru terbuka: ${res.newlyUnlockedBadges.map((b) => b.title).join(', ')}!`;
                    }
                    this.showToast(msg, 'success');
                    this.app.refresh();
                });
            }
        }
    }

    /* ==================================================================
     * 5. PEMINJAMAN SAYA
     * ================================================================== */
    class LoansView extends BaseView {
        getTitle() { return 'Riwayat Peminjaman'; }

        render() {
            const loans = this.service.getLoansForUser(this.app.currentUser.id);
            const activeCount = loans.filter((l) => l.loan.isActive()).length;
            const returnedCount = loans.length - activeCount;

            return `
            <div class="page-intro"><span class="eyebrow">Aktivitas perpustakaanmu</span><h2>Peminjaman Saya</h2><p>Lihat status buku pinjaman dan catatan pengembaliannya.</p></div>
            <div class="row g-3 mb-4">
                <div class="col-md-4"><div class="stat-box"><span>Sedang dipinjam</span><strong>${activeCount}</strong><small>transaksi aktif</small></div></div>
                <div class="col-md-4"><div class="stat-box"><span>Total riwayat</span><strong>${loans.length}</strong><small>transaksi tercatat</small></div></div>
                <div class="col-md-4"><div class="stat-box"><span>Dikembalikan</span><strong>${returnedCount}</strong><small>transaksi selesai</small></div></div>
            </div>
            <section class="card"><div class="card-body">
                <div class="section-heading">
                    <div><h3>Riwayat transaksi</h3><p>Pengembalian dicatat saat buku diserahkan ke admin.</p></div>
                    <a href="#catalog" class="btn btn-primary btn-sm">Cari buku</a>
                </div>
                ${loans.length > 0 ? `
                    <div class="table-responsive">
                        <table class="table align-middle data-table">
                            <thead><tr><th>Buku</th><th>Kategori</th><th>Tanggal pinjam</th><th>Tanggal kembali</th><th>Status</th></tr></thead>
                            <tbody>
                                ${loans.map(({ loan, book }) => `
                                    <tr>
                                        <td>
                                            <a href="#book-detail?id=${book ? book.id : ''}" class="text-decoration-none text-dark">
                                                <strong>${this.esc(book ? book.judul : 'Buku dihapus')}</strong>
                                                <small class="d-block text-secondary">${this.esc(book ? book.penulis : '-')}</small>
                                            </a>
                                        </td>
                                        <td><span class="category-pill">${this.esc(book ? book.kategori : '-')}</span></td>
                                        <td>${this.esc(loan.borrowedAt)}</td>
                                        <td>${this.esc(loan.returnedAt || '—')}</td>
                                        <td><span class="status-badge ${loan.isActive() ? 'status-warning' : 'status-success'}">${this.esc(loan.status)}</span></td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                ` : `
                    <div class="empty-state">
                        <i class="bi bi-journal-bookmark"></i>
                        <strong>Belum ada peminjaman</strong>
                        <span>Buku yang kamu pinjam akan muncul di sini.</span>
                        <a href="#catalog" class="btn btn-primary btn-sm">Jelajahi katalog</a>
                    </div>
                `}
            </div></section>`;
        }
    }

    /* ==================================================================
     * 6. READING MISSION (MENAMPILKAN POLIMORFISME JENIS MISI)
     * ================================================================== */
    class MissionsView extends BaseView {
        getTitle() { return 'Reading Mission'; }

        render() {
            const board = this.service.getMissionBoardForUser(this.app.currentUser.id);
            const renderGroup = (title, desc, icon, list, mode) => `
                <section class="mission-section mb-4">
                    <div class="section-heading">
                        <div><h3><i class="bi ${icon} me-2 text-primary"></i>${title}</h3><p>${desc}</p></div>
                        <span class="count-pill">${list.length}</span>
                    </div>
                    ${list.length > 0 ? `
                        <div class="row g-3">
                            ${list.map(({ mission, progress, percent }) => `
                                <div class="col-md-6 col-xxl-4">
                                    <article class="card mission-card h-100">
                                        <div class="card-body d-flex flex-column">
                                            <div class="d-flex justify-content-between align-items-start mb-3">
                                                <div class="mission-icon"><i class="bi bi-book-half"></i></div>
                                                <span class="status-badge ${mode === 'completed' ? 'status-success' : mode === 'ongoing' ? 'status-warning' : mode === 'available' ? 'status-info' : 'status-neutral'}">
                                                    ${mode === 'completed' ? 'Selesai' : mode === 'ongoing' ? 'Berjalan' : mode === 'available' ? 'Tersedia' : 'Berakhir'}
                                                </span>
                                            </div>
                                            <h3 class="mission-title">${this.esc(mission.namaMisi)}</h3>
                                            <p class="mission-description">${this.esc(mission.deskripsi)}</p>
                                            <div class="mission-meta">
                                                <span><i class="bi bi-bullseye"></i>${this.esc(mission.getTargetLabel())}</span>
                                                <span><i class="bi bi-calendar3"></i>${this.esc(mission.batasWaktu || 'Tanpa batas')}</span>
                                            </div>
                                            <div class="d-flex justify-content-between align-items-center mt-3">
                                                <span class="points-pill"><i class="bi bi-stars"></i>${mission.poin} poin</span>
                                                <small class="text-secondary">${progress} / ${mission.nilaiTarget}</small>
                                            </div>
                                            <div class="progress mt-2 mb-3" role="progressbar" aria-valuenow="${percent}" aria-valuemin="0" aria-valuemax="100">
                                                <div class="progress-bar ${mode === 'completed' ? 'bg-success' : ''}" style="width: ${percent}%"></div>
                                            </div>
                                            ${mode === 'available' ? `
                                                <button class="btn btn-primary w-100 mt-auto join-mission-btn" data-mission-id="${mission.id}" type="button">
                                                    <i class="bi bi-play-fill me-1"></i>Ikuti misi
                                                </button>
                                            ` : mode === 'ongoing' ? `
                                                <a class="btn btn-outline-primary w-100 mt-auto" href="${mission.jenisTarget === 'Jumlah halaman' ? '#stats' : '#catalog'}">
                                                    Lanjutkan progres
                                                </a>
                                            ` : mode === 'completed' ? `
                                                <button class="btn btn-light w-100 mt-auto" type="button" disabled><i class="bi bi-check2 me-1"></i>Misi selesai</button>
                                            ` : `
                                                <button class="btn btn-light w-100 mt-auto" type="button" disabled>Misi berakhir</button>
                                            `}
                                        </div>
                                    </article>
                                </div>
                            `).join('')}
                        </div>
                    ` : `
                        <div class="card"><div class="card-body"><div class="empty-state compact">
                            <i class="bi ${icon}"></i>
                            <strong>Belum ada data di bagian ini</strong>
                            <span>Aktivitas misi akan tampil di sini.</span>
                        </div></div></div>
                    `}
                </section>`;

            return `
            <div class="page-intro mission-intro">
                <div><span class="eyebrow">Jadikan membaca kebiasaan</span><h2>Reading Mission</h2><p>Ikuti tantangan, catat progres, dan raih poin dari aktivitas membacamu.</p></div>
                <div class="mission-intro-icon"><i class="bi bi-flag"></i></div>
            </div>
            ${renderGroup('Misi sedang berjalan', 'Lanjutkan progres yang sudah dimulai.', 'bi-hourglass-split', board.ongoing, 'ongoing')}
            ${renderGroup('Misi tersedia', 'Pilih tantangan baru untuk memulai.', 'bi-compass', board.available, 'available')}
            ${renderGroup('Misi selesai', 'Pencapaianmu yang sudah tersimpan.', 'bi-check-circle', board.completed, 'completed')}
            ${renderGroup('Misi berakhir', 'Misi yang sudah dinonaktifkan atau melewati batas waktu.', 'bi-calendar-x', board.expired, 'expired')}`;
        }

        bindEvents(container) {
            container.querySelectorAll('.join-mission-btn').forEach((btn) => {
                btn.addEventListener('click', () => {
                    try {
                        const res = this.service.joinMission(this.app.currentUser.id, Number(btn.dataset.missionId));
                        let msg = res.completedImmediately
                            ? 'Misi diikuti dan langsung selesai berdasarkan riwayatmu!'
                            : 'Berhasil mengikuti misi! Ayo selesaikan targetnya.';
                        if (res.newlyUnlockedBadges.length > 0) {
                            msg += ` Badge baru: ${res.newlyUnlockedBadges.map((b) => b.title).join(', ')}`;
                        }
                        this.showToast(msg, 'success');
                        this.app.refresh();
                    } catch (err) {
                        this.showToast(err.message, 'danger');
                    }
                });
            });
        }
    }

    /* ==================================================================
     * 7. PENCAPAIAN & BADGE
     * ================================================================== */
    class AchievementsView extends BaseView {
        getTitle() { return 'Pencapaian'; }

        render() {
            const summary = this.service.getMemberAchievementSummary(this.app.currentUser.id);
            return `
            <section class="achievement-hero mb-4">
                <div><span class="eyebrow text-white-50">Koleksi pencapaian</span><h2>Terus kumpulkan cerita suksesmu</h2><p>Setiap misi yang selesai membawa kamu lebih dekat ke badge berikutnya.</p></div>
                <div class="achievement-total"><i class="bi bi-stars"></i><strong>${summary.totalPoints}</strong><span>Total poin</span></div>
            </section>

            <div class="row g-3 mb-4">
                <div class="col-6 col-xl"><div class="stat-box"><span>Total poin</span><strong>${summary.totalPoints}</strong><small>poin dari semua misi</small></div></div>
                <div class="col-6 col-xl"><div class="stat-box"><span>Badge diperoleh</span><strong>${summary.earnedCount}</strong><small>dari ${summary.totalBadges} badge</small></div></div>
                <div class="col-6 col-xl"><div class="stat-box"><span>Misi selesai</span><strong>${summary.missionsCompletedCount}</strong><small>tercatat di akunmu</small></div></div>
                <div class="col-6 col-xl"><div class="stat-box"><span>Buku selesai</span><strong>${summary.booksCompletedCount}</strong><small>ditandai dari pembaca digital</small></div></div>
                <div class="col-6 col-xl"><div class="stat-box"><span>Halaman dibaca</span><strong>${summary.totalPagesRead}</strong><small>tercatat di log membaca</small></div></div>
            </div>

            <div class="row g-4">
                <div class="col-xl-7">
                    <section class="card h-100">
                        <div class="card-body">
                            <div class="section-heading"><div><h3>Koleksi badge</h3><p>Badge hanya aktif setelah syaratnya tercatat.</p></div></div>
                            <div class="row g-3">
                                ${summary.badges.map(({ achievement, earned, earnedAt }) => `
                                    <div class="col-6 col-md-4">
                                        <article class="badge-card ${earned ? 'earned' : 'locked'}">
                                            <div class="achievement-icon"><i class="bi ${earned ? this.esc(achievement.icon) : 'bi-lock-fill'}"></i></div>
                                            <strong>${this.esc(achievement.title)}</strong>
                                            <small>${this.esc(achievement.description)}</small>
                                            <span class="badge-state">${earned ? `Diperoleh ${this.esc(earnedAt)}` : 'Belum diperoleh'}</span>
                                        </article>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </section>
                </div>
                <div class="col-xl-5">
                    <section class="card h-100">
                        <div class="card-body">
                            <div class="section-heading"><div><h3>Riwayat poin</h3><p>Poin hanya diberikan ketika misi selesai.</p></div></div>
                            ${summary.pointHistory.length > 0 ? `
                                <div class="activity-list">
                                    ${summary.pointHistory.map(({ mission, completedAt }) => `
                                        <div class="activity-row">
                                            <span class="activity-dot activity-dot-orange"></span>
                                            <div><strong>Penyelesaian misi: ${this.esc(mission.namaMisi)}</strong><small>${this.esc(completedAt)}</small></div>
                                            <span class="points-pill">+${mission.poin}</span>
                                        </div>
                                    `).join('')}
                                </div>
                            ` : `
                                <div class="empty-state compact"><i class="bi bi-stars"></i><strong>Belum ada riwayat poin</strong><span>Selesaikan misimu untuk meraih poin.</span></div>
                            `}
                        </div>
                    </section>
                </div>
            </div>
            <div class="d-flex flex-wrap gap-2 mt-4">
                <a class="btn btn-primary" href="#missions"><i class="bi bi-flag me-2"></i>Lihat misi</a>
                <a class="btn btn-outline-primary" href="#stats"><i class="bi bi-journal-plus me-2"></i>Catat aktivitas membaca</a>
            </div>`;
        }
    }

    /* ==================================================================
     * 8. STATISTIK MEMBACA & FORM CATAT AKTIVITAS
     * ================================================================== */
    class StatsView extends BaseView {
        #chartInstance = null;

        getTitle() { return 'Statistik Membaca'; }

        render() {
            const user = this.app.currentUser;
            const summary = this.service.getMemberAchievementSummary(user.id);
            const activeLoans = this.service.getLoansForUser(user.id).filter((l) => l.loan.isActive());
            const books = this.service.getAllBooks();
            const logs = this.service.getReadingLogsForUser(user.id);

            return `
            <div class="page-intro"><div><span class="eyebrow">Kebiasaan membacamu</span><h2>Statistik Membaca</h2><p>Semua ringkasan dihitung dari aktivitas yang tercatat di akunmu.</p></div></div>

            <div class="row g-3 mb-4">
                <div class="col-6 col-xl-3"><div class="stat-box"><span>Halaman dibaca</span><strong>${summary.totalPagesRead}</strong><small>halaman tercatat</small></div></div>
                <div class="col-6 col-xl-3"><div class="stat-box"><span>Sesi membaca</span><strong>${summary.readingSessionsCount}</strong><small>aktivitas dicatat</small></div></div>
                <div class="col-6 col-xl-3"><div class="stat-box"><span>Misi selesai</span><strong>${summary.missionsCompletedCount}</strong><small>dari target yang diikuti</small></div></div>
                <div class="col-6 col-xl-3"><div class="stat-box"><span>Total poin</span><strong>${summary.totalPoints}</strong><small>diperoleh dari misi</small></div></div>
            </div>

            <div class="row g-4 mb-4">
                <div class="col-xl-7">
                    <section class="card">
                        <div class="card-body">
                            <div class="section-heading"><div><h3>Halaman dibaca</h3><p>Aktivitas harian selama 7 hari terakhir</p></div></div>
                            <div class="chart-container"><canvas id="readingChart" aria-label="Grafik halaman yang dibaca"></canvas></div>
                        </div>
                    </section>
                </div>
                <div class="col-xl-5">
                    <section class="card h-100">
                        <div class="card-body">
                            <div class="section-heading"><div><h3>Peminjaman aktif</h3><p>Buku yang sedang kamu pinjam</p></div><a href="#loans" class="text-link">Lihat riwayat</a></div>
                            ${activeLoans.length > 0 ? `
                                <div class="activity-list">
                                    ${activeLoans.map(({ loan, book }) => `
                                        <div class="activity-row">
                                            <span class="activity-dot"></span>
                                            <div><strong>${this.esc(book ? book.judul : '-')}</strong><small>Dipinjam ${this.esc(loan.borrowedAt)}</small></div>
                                            <span class="status-badge status-warning">Dipinjam</span>
                                        </div>
                                    `).join('')}
                                </div>
                            ` : `<div class="empty-state compact"><i class="bi bi-journal"></i><strong>Tidak ada pinjaman aktif</strong></div>`}
                        </div>
                    </section>
                </div>
            </div>

            <div class="row g-4">
                <div class="col-xl-5" id="catat-membaca">
                    <section class="card">
                        <div class="card-body">
                            <div class="section-heading"><div><h3>Catat aktivitas membaca</h3><p>Progres misi target halaman mengikuti jumlah halaman yang tercatat di sini.</p></div></div>
                            <form id="readingLogForm">
                                <div class="mb-3">
                                    <label for="bookId" class="form-label">Buku</label>
                                    <select class="form-select" name="book_id" id="bookId" required>
                                        <option value="">Pilih buku</option>
                                        ${books.map((b) => `<option value="${b.id}">${this.esc(b.judul)} — ${this.esc(b.penulis)}</option>`).join('')}
                                    </select>
                                </div>
                                <div class="mb-3"><label for="pages" class="form-label">Halaman yang dibaca</label><input class="form-control" type="number" id="pages" name="pages" min="1" max="10000" required></div>
                                <div class="mb-3"><label for="note" class="form-label">Catatan <span class="text-secondary">(opsional)</span></label><textarea class="form-control" name="note" id="note" rows="3" maxlength="1000"></textarea></div>
                                <button class="btn btn-primary w-100" type="submit"><i class="bi bi-plus-circle me-2"></i>Simpan catatan</button>
                            </form>
                        </div>
                    </section>
                </div>
                <div class="col-xl-7">
                    <section class="card">
                        <div class="card-body">
                            <div class="section-heading"><div><h3>Riwayat aktivitas</h3><p>Catatan membaca terbaru</p></div></div>
                            ${logs.length > 0 ? `
                                <div class="activity-list">
                                    ${logs.map(({ log, book }) => `
                                        <div class="activity-row">
                                            <span class="activity-dot activity-dot-orange"></span>
                                            <div>
                                                <strong>${this.esc(book ? book.judul : '-')}</strong>
                                                <small>${this.esc(log.activityDate)}${log.note ? ' · ' + this.esc(log.note) : ''}</small>
                                            </div>
                                            <span class="points-pill">+${log.pages} hal</span>
                                        </div>
                                    `).join('')}
                                </div>
                            ` : `
                                <div class="empty-state compact"><i class="bi bi-journal-text"></i><strong>Belum ada aktivitas membaca</strong><span>Catat sesi pertama menggunakan formulir di sebelah kiri.</span></div>
                            `}
                        </div>
                    </section>
                </div>
            </div>`;
        }

        bindEvents(container) {
            const canvas = container.querySelector('#readingChart');
            const rows = this.service.getReadingChartSeries(this.app.currentUser.id, 7);

            if (canvas && typeof global.Chart !== 'undefined') {
                if (this.#chartInstance) this.#chartInstance.destroy();
                this.#chartInstance = new global.Chart(canvas, {
                    type: 'line',
                    data: {
                        labels: rows.map((r) => r.activity_date.slice(5)),
                        datasets: [{
                            label: 'Halaman',
                            data: rows.map((r) => r.pages),
                            borderColor: '#2563EB',
                            backgroundColor: 'rgba(37,99,235,0.12)',
                            fill: true,
                            tension: 0.35
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { legend: { display: false } },
                        scales: { y: { beginAtZero: true, ticks: { precision: 0 } }, x: { grid: { display: false } } }
                    }
                });
            }

            const form = container.querySelector('#readingLogForm');
            if (form) {
                form.addEventListener('submit', (e) => {
                    e.preventDefault();
                    try {
                        const res = this.service.addReadingLog(
                            this.app.currentUser.id,
                            form.book_id.value,
                            form.pages.value,
                            form.note.value
                        );
                        let msg = `Catatan membaca ${res.log.pages} halaman tersimpan.`;
                        if (res.newlyCompletedMissions.length > 0) {
                            msg += ` Misi selesai: ${res.newlyCompletedMissions.map((m) => m.namaMisi).join(', ')}.`;
                        }
                        if (res.newlyUnlockedBadges.length > 0) {
                            msg += ` Badge baru: ${res.newlyUnlockedBadges.map((b) => b.title).join(', ')}!`;
                        }
                        this.showToast(msg, 'success');
                        this.app.refresh();
                    } catch (err) {
                        this.showToast(err.message, 'danger');
                    }
                });
            }
        }
    }

    /* ==================================================================
     * 9. PROFIL & PENGATURAN AKUN (MEMBER & ADMIN)
     * ================================================================== */
    class ProfileView extends BaseView {
        getTitle() { return 'Profil & Pengaturan'; }
        getBreadcrumb() { return 'Akun / Profil'; }
        getSubtitle() { return 'Kelola informasi akun dan keamanan password'; }

        render() {
            const user = this.app.currentUser;
            return `
            <div class="page-intro"><span class="eyebrow">Akun READMATE</span><h2>Profil &amp; Pengaturan</h2><p>Perbarui informasi akun dan jaga keamanan password Anda.</p></div>
            <div class="row g-4">
                <div class="col-xl-4">
                    <section class="card profile-summary"><div class="card-body">
                        <div class="profile-avatar">${this.esc(user.avatarInitial)}</div>
                        <h3>${this.esc(user.nama)}</h3>
                        <span class="status-badge status-neutral">${this.esc(user.getRoleLabel())}</span>
                        <div class="profile-details">
                            <div><small>Username</small><strong>${this.esc(user.username)}</strong></div>
                            <div><small>Account ID</small><strong>#${user.id}</strong></div>
                        </div>
                    </div></section>
                </div>
                <div class="col-xl-8">
                    <section class="card"><div class="card-body">
                        <div class="section-heading"><div><h3>Informasi akun</h3><p>Gunakan username yang belum dipakai akun lain.</p></div></div>
                        <form id="profileUpdateForm">
                            <div class="row g-3">
                                <div class="col-md-6"><label class="form-label" for="profileName">Nama lengkap</label><input id="profileName" class="form-control" name="nama" value="${this.esc(user.nama)}" required maxlength="100"></div>
                                <div class="col-md-6"><label class="form-label" for="profileUsername">Username</label><input id="profileUsername" class="form-control" name="username" value="${this.esc(user.username)}" required minlength="3" maxlength="80"></div>
                            </div>
                            <hr class="my-4">
                            <h4 class="h6 fw-bold">Ubah password <span class="text-secondary fw-normal">(opsional)</span></h4>
                            <p class="form-text">Isi password lama untuk mengatur password baru. Password minimal 8 karakter.</p>
                            <div class="row g-3">
                                <div class="col-md-4"><label class="form-label" for="currentPassword">Password saat ini</label><input id="currentPassword" class="form-control" type="password" name="password_lama"></div>
                                <div class="col-md-4"><label class="form-label" for="newPassword">Password baru</label><input id="newPassword" class="form-control" type="password" name="password_baru" minlength="8"></div>
                                <div class="col-md-4"><label class="form-label" for="confirmPassword">Konfirmasi password</label><input id="confirmPassword" class="form-control" type="password" name="password_konfirmasi" minlength="8"></div>
                            </div>
                            <button class="btn btn-primary mt-4" type="submit"><i class="bi bi-check2 me-2"></i>Simpan perubahan</button>
                        </form>
                    </div></section>
                </div>
            </div>`;
        }

        bindEvents(container) {
            const form = container.querySelector('#profileUpdateForm');
            if (form) {
                form.addEventListener('submit', (e) => {
                    e.preventDefault();
                    try {
                        this.service.updateProfile(this.app.currentUser.id, {
                            nama: form.nama.value,
                            username: form.username.value,
                            password_lama: form.password_lama.value,
                            password_baru: form.password_baru.value,
                            password_konfirmasi: form.password_konfirmasi.value
                        });
                        this.showToast('Profil berhasil diperbarui.', 'success');
                        this.app.refresh();
                    } catch (err) {
                        this.showToast(err.message, 'danger');
                    }
                });
            }
        }
    }

    ReadMate.Views.MemberDashboardView = MemberDashboardView;
    ReadMate.Views.CatalogView = CatalogView;
    ReadMate.Views.BookDetailView = BookDetailView;
    ReadMate.Views.BookReaderView = BookReaderView;
    ReadMate.Views.LoansView = LoansView;
    ReadMate.Views.MissionsView = MissionsView;
    ReadMate.Views.AchievementsView = AchievementsView;
    ReadMate.Views.StatsView = StatsView;
    ReadMate.Views.ProfileView = ProfileView;
})(window);
