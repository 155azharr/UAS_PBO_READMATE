/**
 * AdminViews.js
 * ------------------------------------------------------------------
 * Kumpulan View untuk Administrator (AdminUser):
 * - AdminDashboardView
 * - AdminBooksView (CRUD Buku + Pembaca + PDF URL / FileReader)
 * - AdminMembersView (CRUD Anggota)
 * - AdminLoansView (Pantau Transaksi & Pengembalian)
 * - AdminMissionsView (CRUD Misi + Aktif/Nonaktif)
 * - AdminAchievementsView (Lihat Poin & Badge per Anggota)
 * - AdminReportsView (Rekap 7 Bagian + Cetak PDF + Export JSON)
 */
(function (global) {
    'use strict';

    const ReadMate = (global.ReadMate = global.ReadMate || {});
    const BaseView = ReadMate.Views.BaseView;
    const BaseEntity = ReadMate.Models.BaseEntity;

    /* ==================================================================
     * 1. DASHBOARD ADMIN
     * ================================================================== */
    class AdminDashboardView extends BaseView {
        #categoryChart = null;
        #trendChart = null;

        getTitle() { return 'Dashboard Admin'; }
        getBreadcrumb() { return 'Dashboard'; }
        getSubtitle() { return 'Ringkasan aktivitas perpustakaan'; }

        render(params = {}) {
            const user = this.app.currentUser;
            const period = params.periode || '7';
            const data = this.service.getAdminDashboardData(period);
            const today = new Date().toLocaleDateString('id-ID');
            const palette = ['#2563EB', '#F4A340', '#16A34A', '#8B5CF6', '#EC4899', '#06B6D4', '#EAB308', '#64748B', '#F97316', '#0EA5E9'];

            return `
            <section class="welcome-banner admin-banner mb-4">
                <div class="admin-welcome-copy">
                    <span class="eyebrow text-white-50">Ruang kerja admin</span>
                    <h2>Selamat datang, ${this.esc(user.nama)}!</h2>
                    <p>Ringkasan operasional perpustakaan dan aktivitas anggota hari ini.</p>
                    <span class="admin-welcome-date"><i class="bi bi-calendar3"></i>${today}</span>
                </div>
                <div class="welcome-art" aria-hidden="true"><i class="bi bi-bookshelf"></i></div>
            </section>

            <nav class="dashboard-quick-actions mb-4" aria-label="Aksi cepat">
                <a class="quick-action" href="#admin/books?buat=buku"><span class="quick-action-icon quick-blue"><i class="bi bi-plus-lg"></i></span><span>Tambah buku</span><i class="bi bi-arrow-right"></i></a>
                <a class="quick-action" href="#admin/members?buat=anggota"><span class="quick-action-icon quick-green"><i class="bi bi-person-plus"></i></span><span>Tambah anggota</span><i class="bi bi-arrow-right"></i></a>
                <a class="quick-action" href="#admin/missions?buat=misi"><span class="quick-action-icon quick-orange"><i class="bi bi-flag"></i></span><span>Buat misi</span><i class="bi bi-arrow-right"></i></a>
                <a class="quick-action" href="#admin/loans"><span class="quick-action-icon quick-purple"><i class="bi bi-arrow-left-right"></i></span><span>Transaksi</span><i class="bi bi-arrow-right"></i></a>
                <a class="quick-action" href="#admin/loans?status=Dipinjam"><span class="quick-action-icon quick-blue"><i class="bi bi-box-arrow-in-down"></i></span><span>Pengembalian</span><i class="bi bi-arrow-right"></i></a>
            </nav>

            <div class="row g-3 mb-4">
                <div class="col-6 col-xl-4 col-xxl"><div class="stat-box dashboard-stat stat-blue"><span class="dashboard-stat-icon"><i class="bi bi-book"></i></span><span>Total buku</span><strong>${data.totalBooks}</strong><small>Judul dalam katalog</small></div></div>
                <div class="col-6 col-xl-4 col-xxl"><div class="stat-box dashboard-stat stat-green"><span class="dashboard-stat-icon"><i class="bi bi-bookmark-check"></i></span><span>Buku tersedia</span><strong>${data.availableBooks}</strong><small>Judul dengan stok</small></div></div>
                <div class="col-6 col-xl-4 col-xxl"><div class="stat-box dashboard-stat stat-green"><span class="dashboard-stat-icon"><i class="bi bi-people"></i></span><span>Total anggota</span><strong>${data.totalMembers}</strong><small>Akun terdaftar</small></div></div>
                <div class="col-6 col-xl-4 col-xxl"><div class="stat-box dashboard-stat stat-purple"><span class="dashboard-stat-icon"><i class="bi bi-arrow-left-right"></i></span><span>Total transaksi</span><strong>${data.totalLoans}</strong><small>Seluruh peminjaman</small></div></div>
                <div class="col-6 col-xl-4 col-xxl"><div class="stat-box dashboard-stat stat-orange"><span class="dashboard-stat-icon"><i class="bi bi-book-half"></i></span><span>Sedang dipinjam</span><strong>${data.activeLoans}</strong><small>Transaksi aktif</small></div></div>
                <div class="col-6 col-xl-4 col-xxl"><div class="stat-box dashboard-stat stat-cyan"><span class="dashboard-stat-icon"><i class="bi bi-bullseye"></i></span><span>Misi aktif</span><strong>${data.activeMissionsCount}</strong><small>Tantangan tersedia</small></div></div>
            </div>

            <div class="row g-4 admin-dashboard-content">
                <div class="col-xl-7">
                    <section class="card h-100">
                        <div class="card-body">
                            <div class="section-heading">
                                <div><h3>Tren peminjaman</h3><p>Jumlah transaksi berdasarkan tanggal</p></div>
                                <select id="loanChartPeriod" class="form-select form-select-sm w-auto" aria-label="Periode grafik">
                                    <option value="7" ${period === '7' ? 'selected' : ''}>7 hari</option>
                                    <option value="30" ${period === '30' ? 'selected' : ''}>30 hari</option>
                                    <option value="3m" ${period === '3m' ? 'selected' : ''}>3 bulan</option>
                                    <option value="1y" ${period === '1y' ? 'selected' : ''}>1 tahun</option>
                                </select>
                            </div>
                            ${data.loanTrend.length > 0 ? `
                                <div class="chart-container"><canvas id="loanTrendChart"></canvas></div>
                            ` : `
                                <div class="empty-state compact chart-empty"><i class="bi bi-bar-chart-line"></i><strong>Belum ada transaksi pada periode ini</strong><span>Grafik akan tampil setelah aktivitas peminjaman tercatat.</span></div>
                            `}
                        </div>
                    </section>
                </div>

                <div class="col-xl-5">
                    <section class="card h-100">
                        <div class="card-body">
                            <div class="section-heading"><div><h3>Distribusi koleksi</h3><p>Jumlah judul berdasarkan kategori</p></div></div>
                            <div class="category-chart-wrap">
                                <div class="category-chart-container"><canvas id="categoryChart"></canvas></div>
                                <ul class="category-chart-legend">
                                    ${data.categoryDistribution.map((row, idx) => `
                                        <li>
                                            <span class="category-legend-name"><i style="background:${palette[idx % palette.length]}"></i>${this.esc(row.category)}</span>
                                            <strong>${row.count}</strong>
                                        </li>
                                    `).join('')}
                                </ul>
                            </div>
                        </div>
                    </section>
                </div>

                <div class="col-xl-5">
                    <section class="card h-100">
                        <div class="card-body">
                            <div class="section-heading"><div><h3>Aktivitas terbaru</h3><p>Aktivitas anggota dari penyimpanan sistem</p></div><a href="#admin/reports" class="text-link">Laporan</a></div>
                            ${data.recentActivities.length > 0 ? `
                                <div class="activity-list">
                                    ${data.recentActivities.map((ev) => `
                                        <div class="activity-row admin-timeline-row">
                                            <span class="activity-avatar">${this.esc(ev.memberName.charAt(0).toUpperCase())}</span>
                                            <div class="admin-activity-copy">
                                                <strong>${this.esc(ev.memberName)}</strong>
                                                <small>${this.esc(ev.detail)}</small>
                                                <time>${this.esc(ev.time)}</time>
                                            </div>
                                            <span class="status-badge ${ev.status === 'selesai' || ev.status === 'Dikembalikan' ? 'status-success' : 'status-neutral'}">${this.esc(ev.status)}</span>
                                        </div>
                                    `).join('')}
                                </div>
                            ` : `<div class="empty-state compact"><i class="bi bi-clock-history"></i><strong>Belum ada aktivitas</strong></div>`}
                        </div>
                    </section>
                </div>

                <div class="col-xl-7">
                    <section class="card">
                        <div class="card-body">
                            <div class="section-heading"><div><h3>Stok buku terbatas</h3><p>Buku dengan stok paling banyak dua eksemplar.</p></div><a href="#admin/books" class="text-link">Kelola buku</a></div>
                            ${data.lowStockBooks.length > 0 ? `
                                <div class="low-stock-list">
                                    ${data.lowStockBooks.map((book) => `
                                        <a class="low-stock-item" href="#admin/books?q=${encodeURIComponent(book.judul)}">
                                            <span class="low-stock-icon"><i class="bi bi-book"></i></span>
                                            <span class="low-stock-title"><strong>${this.esc(book.judul)}</strong><small>${this.esc(book.penulis)}</small></span>
                                            <span class="status-badge ${book.stok === 0 ? 'status-danger' : 'status-warning'}">${book.stok} tersisa</span>
                                        </a>
                                    `).join('')}
                                </div>
                            ` : `<div class="empty-state compact"><i class="bi bi-check-circle"></i><strong>Semua stok aman</strong></div>`}
                        </div>
                    </section>
                </div>
            </div>`;
        }

        bindEvents(container, params = {}) {
            const periodSelect = container.querySelector('#loanChartPeriod');
            if (periodSelect) {
                periodSelect.addEventListener('change', () => {
                    this.app.navigate(`dashboard?periode=${encodeURIComponent(periodSelect.value)}`);
                });
            }

            const data = this.service.getAdminDashboardData(params.periode || '7');
            const palette = ['#2563EB', '#F4A340', '#16A34A', '#8B5CF6', '#EC4899', '#06B6D4', '#EAB308', '#64748B', '#F97316', '#0EA5E9'];

            if (typeof global.Chart !== 'undefined') {
                const catCanvas = container.querySelector('#categoryChart');
                if (catCanvas && data.categoryDistribution.length > 0) {
                    if (this.#categoryChart) this.#categoryChart.destroy();
                    this.#categoryChart = new global.Chart(catCanvas, {
                        type: 'doughnut',
                        data: {
                            labels: data.categoryDistribution.map((r) => r.category),
                            datasets: [{
                                data: data.categoryDistribution.map((r) => r.count),
                                backgroundColor: data.categoryDistribution.map((_, i) => palette[i % palette.length]),
                                borderWidth: 0
                            }]
                        },
                        options: {
                            responsive: true,
                            maintainAspectRatio: false,
                            cutout: '66%',
                            plugins: { legend: { display: false } }
                        }
                    });
                }

                const trendCanvas = container.querySelector('#loanTrendChart');
                if (trendCanvas && data.loanTrend.length > 0) {
                    if (this.#trendChart) this.#trendChart.destroy();
                    this.#trendChart = new global.Chart(trendCanvas, {
                        type: 'line',
                        data: {
                            labels: data.loanTrend.map((r) => r.date),
                            datasets: [{
                                label: 'Transaksi',
                                data: data.loanTrend.map((r) => r.count),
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
                            scales: { y: { beginAtZero: true, ticks: { precision: 0 } } }
                        }
                    });
                }
            }
        }
    }

    /* ==================================================================
     * 2. MANAJEMEN BUKU
     * ================================================================== */
    class AdminBooksView extends BaseView {
        getTitle() { return 'Manajemen Buku'; }
        getBreadcrumb() { return 'Manajemen perpustakaan / Buku'; }
        getSubtitle() { return 'Kelola katalog, stok fisik, dan bacaan digital'; }

        render(params = {}) {
            const q = params.q || '';
            const books = this.service.searchBooks({ keyword: q, sortBy: 'newest' });

            return `
            <div class="page-intro page-intro-inline">
                <div><span class="eyebrow">Kelola koleksi perpustakaan</span><h2>Manajemen Buku</h2><p>Tambah, perbarui, dan pantau ketersediaan buku.</p></div>
                <button class="btn btn-primary" type="button" data-bs-toggle="modal" data-bs-target="#createBookModal"><i class="bi bi-plus-lg me-2"></i>Tambah buku</button>
            </div>

            <form id="adminBookSearchForm" class="card admin-toolbar mb-3"><div class="card-body d-flex gap-2">
                <div class="search-input flex-grow-1"><i class="bi bi-search"></i><input type="search" class="form-control" name="q" value="${this.esc(q)}" placeholder="Cari judul, penulis, atau kategori"></div>
                <button type="submit" class="btn btn-primary">Cari</button>
                ${q ? `<a href="#admin/books" class="btn btn-light">Reset</a>` : ''}
            </div></form>

            <section class="card"><div class="card-body">
                <div class="section-heading"><div><h3>Koleksi buku</h3><p>${books.length} judul</p></div></div>
                <div class="table-responsive"><table class="table align-middle data-table">
                    <thead><tr><th>Buku</th><th>Kategori</th><th>Stok</th><th>Preview baca</th><th>Ditambahkan</th><th class="text-end">Aksi</th></tr></thead>
                    <tbody>
                        ${books.length > 0 ? books.map((book) => {
                            const pType = book.getPreviewType();
                            return `
                            <tr>
                                <td><div class="table-book">
                                    <img class="admin-book-cover" src="${this.esc(book.getResolvedCover())}" alt="" onerror="this.src='assets/images/book-placeholder.svg'">
                                    <div><strong>${this.esc(book.judul)}</strong><small>${this.esc(book.penulis)}</small></div>
                                </div></td>
                                <td><span class="category-pill">${this.esc(book.kategori)}</span></td>
                                <td><span class="status-badge ${book.isAvailable() ? 'status-success' : 'status-danger'}">${book.stok} tersedia</span></td>
                                <td>
                                    ${pType === 'pdf'
                                        ? `<span class="preview-status has-preview"><i class="bi bi-file-earmark-pdf"></i>PDF siap dibaca</span>`
                                        : pType === 'text'
                                            ? `<span class="preview-status has-preview"><i class="bi bi-book-half"></i>Cerita siap dibaca</span>`
                                            : `<span class="preview-status"><i class="bi bi-dash-circle"></i>Belum ada bacaan</span>`}
                                </td>
                                <td>${this.esc(book.createdAt)}</td>
                                <td class="text-end text-nowrap">
                                    ${pType !== 'none' ? `<a class="btn btn-sm btn-outline-success" href="#book-read?id=${book.id}" title="Baca buku"><i class="bi bi-book-half"></i></a>` : ''}
                                    <button class="btn btn-sm btn-outline-primary edit-book-btn" type="button" data-book-id="${book.id}" title="Edit"><i class="bi bi-pencil"></i></button>
                                    <button class="btn btn-sm btn-outline-danger delete-book-btn" type="button" data-book-id="${book.id}" data-book-title="${this.esc(book.judul)}" title="Hapus"><i class="bi bi-trash"></i></button>
                                </td>
                            </tr>`;
                        }).join('') : `
                            <tr><td colspan="6"><div class="empty-state compact"><i class="bi bi-book"></i><strong>Buku tidak ditemukan</strong></div></td></tr>
                        `}
                    </tbody>
                </table></div>
            </div></section>

            <!-- Modal Tambah Buku -->
            <div class="modal fade" id="createBookModal" tabindex="-1" aria-hidden="true"><div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
                <form id="createBookForm" class="modal-content modal-card">
                    <div class="modal-header border-0"><h2 class="modal-title fs-5">Tambah buku</h2><button class="btn-close" type="button" data-bs-dismiss="modal" aria-label="Tutup"></button></div>
                    <div class="modal-body"><div class="row g-3">
                        <div class="col-md-6"><label class="form-label">Judul buku <span class="text-danger">*</span></label><input class="form-control" name="judul" required maxlength="150" placeholder="Contoh: Laskar Pelangi"></div>
                        <div class="col-md-6"><label class="form-label">Penulis <span class="text-danger">*</span></label><input class="form-control" name="penulis" required maxlength="100" placeholder="Nama penulis"></div>
                        <div class="col-md-6"><label class="form-label">Kategori <span class="text-danger">*</span></label><input class="form-control" name="kategori" required maxlength="80" placeholder="Contoh: Fiksi"></div>
                        <div class="col-md-6"><label class="form-label">Stok fisik</label><input class="form-control" name="stok" type="number" min="0" value="1" required></div>
                        <div class="col-12"><label class="form-label">URL atau path sampul <span class="text-muted fw-normal">(opsional)</span></label><input class="form-control" name="cover_url" type="text" placeholder="assets/images/covers/... atau https://..."></div>
                        <div class="col-12"><label class="form-label">Deskripsi</label><textarea class="form-control" name="deskripsi" rows="3"></textarea></div>
                        <div class="col-12"><label class="form-label">Isi bacaan digital <span class="text-muted fw-normal">(opsional)</span></label><textarea class="form-control" name="reading_content" rows="6" placeholder="Pisahkan setiap halaman dengan satu baris kosong."></textarea></div>
                        <div class="col-12"><div class="preview-upload-panel">
                            <div class="preview-upload-heading"><span class="preview-upload-icon"><i class="bi bi-file-earmark-pdf"></i></span><div><strong>Tambahkan preview PDF</strong><small>Opsional: masukkan tautan PDF atau unggah PDF kecil (&lt; 1.5 MB).</small></div></div>
                            <div class="row g-3 mt-1">
                                <div class="col-md-6"><label class="form-label">Tautan PDF</label><input class="form-control" name="preview_url" type="url" placeholder="https://contoh.com/buku.pdf"></div>
                                <div class="col-md-6"><label class="form-label">Unggah PDF</label><input class="form-control" name="preview_file" type="file" accept="application/pdf,.pdf"></div>
                            </div>
                        </div></div>
                    </div></div>
                    <div class="modal-footer border-0"><button class="btn btn-light" type="button" data-bs-dismiss="modal">Batal</button><button class="btn btn-primary" type="submit">Tambah buku</button></div>
                </form>
            </div></div>

            <!-- Modal Edit Buku -->
            <div class="modal fade" id="editBookModal" tabindex="-1" aria-hidden="true"><div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
                <form id="editBookForm" class="modal-content modal-card">
                    <div class="modal-header border-0"><h2 class="modal-title fs-5">Ubah data buku</h2><button class="btn-close" type="button" data-bs-dismiss="modal" aria-label="Tutup"></button></div>
                    <div class="modal-body"><input type="hidden" name="id"><div class="row g-3">
                        <div class="col-md-6"><label class="form-label">Judul buku <span class="text-danger">*</span></label><input class="form-control" name="judul" required maxlength="150"></div>
                        <div class="col-md-6"><label class="form-label">Penulis <span class="text-danger">*</span></label><input class="form-control" name="penulis" required maxlength="100"></div>
                        <div class="col-md-6"><label class="form-label">Kategori <span class="text-danger">*</span></label><input class="form-control" name="kategori" required maxlength="80"></div>
                        <div class="col-md-6"><label class="form-label">Stok fisik</label><input class="form-control" name="stok" type="number" min="0" required></div>
                        <div class="col-12"><label class="form-label">URL atau path sampul</label><input class="form-control" name="cover_url" type="text"></div>
                        <div class="col-12"><label class="form-label">Deskripsi</label><textarea class="form-control" name="deskripsi" rows="3"></textarea></div>
                        <div class="col-12"><label class="form-label">Isi bacaan digital</label><textarea class="form-control" name="reading_content" rows="6"></textarea></div>
                        <div class="col-12"><div class="preview-upload-panel">
                            <div class="preview-upload-heading"><span class="preview-upload-icon"><i class="bi bi-file-earmark-pdf"></i></span><div><strong>Preview PDF</strong><small id="editBookPreviewStatus">Belum ada file preview.</small></div></div>
                            <div class="row g-3 mt-1">
                                <div class="col-md-6"><label class="form-label">Tautan PDF baru</label><input class="form-control" name="preview_url" type="url"></div>
                                <div class="col-md-6"><label class="form-label">Unggah PDF baru</label><input class="form-control" name="preview_file" type="file" accept="application/pdf,.pdf"></div>
                                <div class="col-12"><label class="form-check"><input class="form-check-input" type="checkbox" name="remove_preview" value="1"><span class="form-check-label">Hapus preview PDF buku ini</span></label></div>
                            </div>
                        </div></div>
                    </div></div>
                    <div class="modal-footer border-0"><button class="btn btn-light" type="button" data-bs-dismiss="modal">Batal</button><button class="btn btn-primary" type="submit">Simpan perubahan</button></div>
                </form>
            </div></div>`;
        }

        #readPdfFile(file) {
            return new Promise((resolve, reject) => {
                if (!file) return resolve('');
                if (file.size > 1.5 * 1024 * 1024) {
                    return reject(new Error('Untuk penyimpanan lokal browser, ukuran PDF maksimal 1.5 MB. Gunakan Tautan PDF untuk file lebih besar.'));
                }
                const reader = new FileReader();
                reader.onload = () => resolve(String(reader.result || ''));
                reader.onerror = () => reject(new Error('Gagal membaca file PDF.'));
                reader.readAsDataURL(file);
            });
        }

        bindEvents(container, params = {}) {
            if (params.buat === 'buku' && global.bootstrap) {
                const modalEl = container.querySelector('#createBookModal');
                if (modalEl) new global.bootstrap.Modal(modalEl).show();
            }

            const searchForm = container.querySelector('#adminBookSearchForm');
            if (searchForm) {
                searchForm.addEventListener('submit', (e) => {
                    e.preventDefault();
                    const q = searchForm.q.value.trim();
                    this.app.navigate(q ? `admin/books?q=${encodeURIComponent(q)}` : 'admin/books');
                });
            }

            const createForm = container.querySelector('#createBookForm');
            if (createForm) {
                createForm.addEventListener('submit', async (e) => {
                    e.preventDefault();
                    try {
                        const file = createForm.preview_file.files[0];
                        const fileDataUrl = await this.#readPdfFile(file);
                        this.service.createBook({
                            judul: createForm.judul.value,
                            penulis: createForm.penulis.value,
                            kategori: createForm.kategori.value,
                            stok: createForm.stok.value,
                            cover_url: createForm.cover_url.value,
                            deskripsi: createForm.deskripsi.value,
                            reading_content: createForm.reading_content.value,
                            preview_url: fileDataUrl || createForm.preview_url.value
                        });
                        global.bootstrap.Modal.getInstance(container.querySelector('#createBookModal'))?.hide();
                        this.showToast('Buku baru berhasil ditambahkan.', 'success');
                        this.app.refresh();
                    } catch (err) {
                        this.showToast(err.message, 'danger');
                    }
                });
            }

            const editModalEl = container.querySelector('#editBookModal');
            const editForm = container.querySelector('#editBookForm');
            container.querySelectorAll('.edit-book-btn').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const book = this.service.getBookById(btn.dataset.bookId);
                    if (!book || !editForm) return;
                    editForm.id.value = book.id;
                    editForm.judul.value = book.judul;
                    editForm.penulis.value = book.penulis;
                    editForm.kategori.value = book.kategori;
                    editForm.stok.value = book.stok;
                    editForm.cover_url.value = book.coverUrl;
                    editForm.deskripsi.value = book.deskripsi;
                    editForm.reading_content.value = book.readingContent;
                    editForm.preview_url.value = '';
                    editForm.preview_file.value = '';
                    editForm.remove_preview.checked = false;
                    const st = container.querySelector('#editBookPreviewStatus');
                    if (st) st.textContent = book.previewUrl ? 'PDF tersimpan. Kosongkan input baru untuk mempertahankannya.' : 'Belum ada file PDF.';
                    new global.bootstrap.Modal(editModalEl).show();
                });
            });

            if (editForm) {
                editForm.addEventListener('submit', async (e) => {
                    e.preventDefault();
                    try {
                        const file = editForm.preview_file.files[0];
                        const fileDataUrl = await this.#readPdfFile(file);
                        this.service.updateBook(editForm.id.value, {
                            judul: editForm.judul.value,
                            penulis: editForm.penulis.value,
                            kategori: editForm.kategori.value,
                            stok: editForm.stok.value,
                            cover_url: editForm.cover_url.value,
                            deskripsi: editForm.deskripsi.value,
                            reading_content: editForm.reading_content.value,
                            preview_url: fileDataUrl || editForm.preview_url.value,
                            remove_preview: editForm.remove_preview.checked
                        });
                        global.bootstrap.Modal.getInstance(editModalEl)?.hide();
                        this.showToast('Data buku berhasil diperbarui.', 'success');
                        this.app.refresh();
                    } catch (err) {
                        this.showToast(err.message, 'danger');
                    }
                });
            }

            container.querySelectorAll('.delete-book-btn').forEach((btn) => {
                btn.addEventListener('click', () => {
                    this.confirmAction(`Hapus buku "${btn.dataset.bookTitle}"?`, () => {
                        try {
                            this.service.deleteBook(btn.dataset.bookId);
                            this.showToast('Buku berhasil dihapus.', 'success');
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
     * 3. DATA ANGGOTA
     * ================================================================== */
    class AdminMembersView extends BaseView {
        getTitle() { return 'Data Anggota'; }
        getBreadcrumb() { return 'Manajemen perpustakaan / Anggota'; }
        getSubtitle() { return 'Kelola akun anggota perpustakaan'; }

        render(params = {}) {
            const q = params.q || '';
            const members = this.service.getAllMembers(q);

            return `
            <div class="page-intro page-intro-inline">
                <div><span class="eyebrow">Akun perpustakaan</span><h2>Data Anggota</h2><p>Kelola akun anggota tanpa menghapus riwayat transaksinya.</p></div>
                <button class="btn btn-primary" type="button" data-bs-toggle="modal" data-bs-target="#createMemberModal"><i class="bi bi-person-plus me-2"></i>Tambah anggota</button>
            </div>

            <form id="adminMemberSearchForm" class="card admin-toolbar mb-3"><div class="card-body d-flex gap-2">
                <div class="search-input flex-grow-1"><i class="bi bi-search"></i><input class="form-control" name="q" value="${this.esc(q)}" placeholder="Cari nama atau username"></div>
                <button class="btn btn-primary" type="submit">Cari</button>
            </div></form>

            <section class="card"><div class="card-body">
                <div class="section-heading"><div><h3>Daftar anggota</h3><p>${members.length} anggota</p></div></div>
                <div class="table-responsive"><table class="table align-middle data-table">
                    <thead><tr><th>Nama anggota</th><th>Username</th><th>Bergabung</th><th class="text-end">Aksi</th></tr></thead>
                    <tbody>
                        ${members.length > 0 ? members.map((m) => `
                            <tr>
                                <td><div class="table-book"><div class="avatar avatar-light">${this.esc(m.avatarInitial)}</div><strong>${this.esc(m.nama)}</strong></div></td>
                                <td><code>${this.esc(m.username)}</code></td>
                                <td>${this.esc(m.createdAt)}</td>
                                <td class="text-end">
                                    <button class="btn btn-sm btn-outline-primary edit-member-btn" type="button" data-id="${m.id}" data-name="${this.esc(m.nama)}" data-username="${this.esc(m.username)}"><i class="bi bi-pencil"></i></button>
                                </td>
                            </tr>
                        `).join('') : `<tr><td colspan="4"><div class="empty-state compact"><i class="bi bi-people"></i><strong>Anggota tidak ditemukan</strong></div></td></tr>`}
                    </tbody>
                </table></div>
                <p class="form-text mb-0">Penghapusan akun tidak disediakan agar riwayat peminjaman dan aktivitas tetap aman.</p>
            </div></section>

            <div class="modal fade" id="createMemberModal" tabindex="-1" aria-hidden="true"><div class="modal-dialog modal-dialog-centered"><div class="modal-content modal-card">
                <form id="createMemberForm">
                    <div class="modal-header border-0"><h2 class="modal-title fs-5">Tambah anggota</h2><button class="btn-close" type="button" data-bs-dismiss="modal" aria-label="Tutup"></button></div>
                    <div class="modal-body">
                        <div class="mb-3"><label class="form-label">Nama</label><input class="form-control" name="nama" required maxlength="100"></div>
                        <div class="mb-3"><label class="form-label">Username</label><input class="form-control" name="username" required minlength="3" maxlength="80"></div>
                        <div><label class="form-label">Password sementara</label><input class="form-control" type="password" name="password" required minlength="8"></div>
                    </div>
                    <div class="modal-footer border-0"><button class="btn btn-light" type="button" data-bs-dismiss="modal">Batal</button><button class="btn btn-primary" type="submit">Buat akun</button></div>
                </form>
            </div></div></div>

            <div class="modal fade" id="editMemberModal" tabindex="-1" aria-hidden="true"><div class="modal-dialog modal-dialog-centered"><div class="modal-content modal-card">
                <form id="editMemberForm">
                    <div class="modal-header border-0"><h2 class="modal-title fs-5">Ubah anggota</h2><button class="btn-close" type="button" data-bs-dismiss="modal" aria-label="Tutup"></button></div>
                    <div class="modal-body">
                        <input type="hidden" name="id">
                        <div class="mb-3"><label class="form-label">Nama</label><input class="form-control" name="nama" required maxlength="100"></div>
                        <div class="mb-3"><label class="form-label">Username</label><input class="form-control" name="username" required minlength="3" maxlength="80"></div>
                        <div><label class="form-label">Password baru <span class="text-secondary fw-normal">(opsional)</span></label><input class="form-control" type="password" name="password" minlength="8" autocomplete="new-password"><small class="form-text">Kosongkan jika tidak ingin mengubah password. Minimal 8 karakter.</small></div>
                    </div>
                    <div class="modal-footer border-0"><button class="btn btn-light" type="button" data-bs-dismiss="modal">Batal</button><button class="btn btn-primary" type="submit">Simpan</button></div>
                </form>
            </div></div></div>`;
        }

        bindEvents(container, params = {}) {
            if (params.buat === 'anggota' && global.bootstrap) {
                new global.bootstrap.Modal(container.querySelector('#createMemberModal')).show();
            }

            const sForm = container.querySelector('#adminMemberSearchForm');
            if (sForm) {
                sForm.addEventListener('submit', (e) => {
                    e.preventDefault();
                    const q = sForm.q.value.trim();
                    this.app.navigate(q ? `admin/members?q=${encodeURIComponent(q)}` : 'admin/members');
                });
            }

            const createForm = container.querySelector('#createMemberForm');
            if (createForm) {
                createForm.addEventListener('submit', (e) => {
                    e.preventDefault();
                    try {
                        this.service.createMember({
                            nama: createForm.nama.value,
                            username: createForm.username.value,
                            password: createForm.password.value
                        });
                        global.bootstrap.Modal.getInstance(container.querySelector('#createMemberModal'))?.hide();
                        this.showToast('Akun anggota baru berhasil dibuat.', 'success');
                        this.app.navigate('admin/members');
                    } catch (err) {
                        this.showToast(err.message, 'danger');
                    }
                });
            }

            const editModalEl = container.querySelector('#editMemberModal');
            const editForm = container.querySelector('#editMemberForm');
            container.querySelectorAll('.edit-member-btn').forEach((btn) => {
                btn.addEventListener('click', () => {
                    editForm.id.value = btn.dataset.id;
                    editForm.nama.value = btn.dataset.name;
                    editForm.username.value = btn.dataset.username;
                    editForm.password.value = '';
                    new global.bootstrap.Modal(editModalEl).show();
                });
            });

            if (editForm) {
                editForm.addEventListener('submit', (e) => {
                    e.preventDefault();
                    try {
                        this.service.updateMember(editForm.id.value, {
                            nama: editForm.nama.value,
                            username: editForm.username.value,
                            password: editForm.password.value
                        });
                        global.bootstrap.Modal.getInstance(editModalEl)?.hide();
                        this.showToast('Data anggota diperbarui.', 'success');
                        this.app.refresh();
                    } catch (err) {
                        this.showToast(err.message, 'danger');
                    }
                });
            }
        }
    }

    /* ==================================================================
     * 4. MANAJEMEN PEMINJAMAN
     * ================================================================== */
    class AdminLoansView extends BaseView {
        getTitle() { return 'Manajemen Peminjaman'; }
        getBreadcrumb() { return 'Manajemen perpustakaan / Peminjaman'; }
        getSubtitle() { return 'Pantau sirkulasi dan catat pengembalian buku'; }

        render(params = {}) {
            const q = params.q || '';
            const status = params.status || '';
            const loans = this.service.getAllLoans({ q, status });

            return `
            <div class="page-intro"><span class="eyebrow">Sirkulasi perpustakaan</span><h2>Manajemen Peminjaman</h2><p>Pantau transaksi aktif dan catat pengembalian buku.</p></div>
            <form id="adminLoanFilterForm" class="card admin-toolbar mb-3"><div class="card-body row g-2 align-items-center">
                <div class="col-md"><div class="search-input"><i class="bi bi-search"></i><input class="form-control" name="q" value="${this.esc(q)}" placeholder="Cari nama anggota atau judul buku"></div></div>
                <div class="col-sm-6 col-md-3"><select class="form-select" name="status">
                    <option value="">Semua status</option>
                    <option value="Dipinjam" ${status === 'Dipinjam' ? 'selected' : ''}>Dipinjam</option>
                    <option value="Dikembalikan" ${status === 'Dikembalikan' ? 'selected' : ''}>Dikembalikan</option>
                </select></div>
                <div class="col-sm-6 col-md-auto"><button class="btn btn-primary" type="submit">Terapkan</button></div>
            </div></form>
            <section class="card"><div class="card-body">
                <div class="section-heading"><div><h3>Transaksi</h3><p>${loans.length} transaksi tercatat</p></div></div>
                <div class="table-responsive"><table class="table align-middle data-table">
                    <thead><tr><th>Anggota</th><th>Buku</th><th>Dipinjam</th><th>Dikembalikan</th><th>Status</th><th class="text-end">Aksi</th></tr></thead>
                    <tbody>
                        ${loans.length > 0 ? loans.map(({ loan, book, member }) => `
                            <tr>
                                <td><strong>${this.esc(member ? member.nama : 'Anggota')}</strong><small class="d-block text-secondary">${this.esc(member ? member.username : '')}</small></td>
                                <td><strong>${this.esc(book ? book.judul : '-')}</strong><small class="d-block text-secondary">${this.esc(book ? book.kategori : '')}</small></td>
                                <td>${this.esc(loan.borrowedAt)}</td>
                                <td>${this.esc(loan.returnedAt || '—')}</td>
                                <td><span class="status-badge ${loan.isActive() ? 'status-warning' : 'status-success'}">${this.esc(loan.status)}</span></td>
                                <td class="text-end">
                                    ${loan.isActive() ? `
                                        <button type="button" class="btn btn-sm btn-outline-success return-loan-btn" data-loan-id="${loan.id}" data-book-title="${this.esc(book ? book.judul : '')}">
                                            <i class="bi bi-box-arrow-in-down me-1"></i>Kembalikan
                                        </button>
                                    ` : '<span class="text-muted small">Selesai</span>'}
                                </td>
                            </tr>
                        `).join('') : `
                            <tr><td colspan="6"><div class="empty-state compact"><i class="bi bi-arrow-left-right"></i><strong>Transaksi tidak ditemukan</strong><span>Belum ada transaksi yang sesuai filter.</span></div></td></tr>
                        `}
                    </tbody>
                </table></div>
            </div></section>`;
        }

        bindEvents(container) {
            const form = container.querySelector('#adminLoanFilterForm');
            if (form) {
                form.addEventListener('submit', (e) => {
                    e.preventDefault();
                    const p = new URLSearchParams();
                    if (form.q.value.trim()) p.set('q', form.q.value.trim());
                    if (form.status.value) p.set('status', form.status.value);
                    const qs = p.toString();
                    this.app.navigate(qs ? `admin/loans?${qs}` : 'admin/loans');
                });
            }

            container.querySelectorAll('.return-loan-btn').forEach((btn) => {
                btn.addEventListener('click', () => {
                    this.confirmAction(`Tandai buku "${btn.dataset.bookTitle}" sudah dikembalikan?`, () => {
                        try {
                            this.service.returnLoan(btn.dataset.loanId);
                            this.showToast('Pengembalian buku berhasil dicatat.', 'success');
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
     * 5. KELOLA READING MISSION
     * ================================================================== */
    class AdminMissionsView extends BaseView {
        getTitle() { return 'Kelola Reading Mission'; }
        getBreadcrumb() { return 'Program membaca / Reading Mission'; }
        getSubtitle() { return 'Atur tantangan membaca dan reward poin'; }

        render(params = {}) {
            const q = params.q || '';
            const missions = this.service.getAllMissions(q);

            return `
            <div class="page-intro page-intro-inline">
                <div><span class="eyebrow">Tantangan komunitas membaca</span><h2>Kelola Reading Mission</h2><p>Buat target yang jelas dan tetapkan reward poin.</p></div>
                <button class="btn btn-primary" type="button" data-bs-toggle="modal" data-bs-target="#createMissionModal"><i class="bi bi-plus-lg me-2"></i>Tambah misi</button>
            </div>

            <form id="adminMissionSearchForm" class="card admin-toolbar mb-3"><div class="card-body d-flex gap-2">
                <div class="search-input flex-grow-1"><i class="bi bi-search"></i><input class="form-control" name="q" value="${this.esc(q)}" placeholder="Cari nama misi"></div>
                <button class="btn btn-primary" type="submit">Cari</button>
            </div></form>

            <section class="card"><div class="card-body">
                <div class="section-heading"><div><h3>Daftar misi</h3><p>${missions.length} misi tercatat</p></div></div>
                <div class="table-responsive"><table class="table align-middle data-table">
                    <thead><tr><th>Mission</th><th>Target</th><th>Reward</th><th>Status</th><th class="text-end">Aksi</th></tr></thead>
                    <tbody>
                        ${missions.map((m) => {
                            const expired = m.isExpired();
                            return `
                            <tr>
                                <td><strong>${this.esc(m.namaMisi)}</strong><small class="d-block text-secondary">${this.esc(m.deskripsi)}</small></td>
                                <td>${m.nilaiTarget} ${this.esc(m.jenisTarget)}</td>
                                <td><span class="points-pill">${m.poin} poin</span></td>
                                <td><span class="status-badge ${expired ? 'status-neutral' : 'status-success'}">${expired ? 'Berakhir' : 'Aktif'}</span></td>
                                <td class="text-end text-nowrap">
                                    <button class="btn btn-sm btn-outline-primary edit-mission-btn" type="button"
                                        data-id="${m.id}" data-name="${this.esc(m.namaMisi)}" data-type="${this.esc(m.jenisTarget)}"
                                        data-target="${m.nilaiTarget}" data-points="${m.poin}" data-deadline="${this.esc(m.batasWaktu)}"
                                        data-description="${this.esc(m.deskripsi)}"><i class="bi bi-pencil"></i></button>
                                    <button class="btn btn-sm ${m.isActive ? 'btn-outline-danger' : 'btn-outline-success'} toggle-mission-btn" type="button"
                                        data-id="${m.id}" data-name="${this.esc(m.namaMisi)}" data-active="${m.isActive}">
                                        <i class="bi ${m.isActive ? 'bi-pause' : 'bi-play'}"></i>
                                    </button>
                                </td>
                            </tr>`;
                        }).join('')}
                    </tbody>
                </table></div>
            </div></section>

            <div class="modal fade" id="createMissionModal" tabindex="-1" aria-hidden="true"><div class="modal-dialog modal-lg modal-dialog-centered"><div class="modal-content modal-card">
                <form id="createMissionForm">
                    <div class="modal-header border-0"><h2 class="modal-title fs-5">Tambah mission</h2><button class="btn-close" type="button" data-bs-dismiss="modal" aria-label="Tutup"></button></div>
                    <div class="modal-body"><div class="row g-3">
                        <div class="col-md-6"><label class="form-label">Nama misi</label><input class="form-control" name="nama_misi" required maxlength="150"></div>
                        <div class="col-md-6"><label class="form-label">Jenis target</label><select class="form-select" name="jenis_target" required><option value="">Pilih jenis</option><option value="Penyelesaian buku">Penyelesaian buku</option><option value="Jumlah buku kategori berbeda">Jumlah buku kategori berbeda</option><option value="Jumlah halaman">Jumlah halaman</option></select></div>
                        <div class="col-md-4"><label class="form-label">Nilai target</label><input class="form-control" type="number" min="1" name="nilai_target" required></div>
                        <div class="col-md-4"><label class="form-label">Poin reward</label><input class="form-control" type="number" min="0" name="poin" required></div>
                        <div class="col-md-4"><label class="form-label">Batas waktu</label><input class="form-control" type="date" name="batas_waktu"></div>
                        <div class="col-12"><label class="form-label">Deskripsi</label><textarea class="form-control" name="deskripsi" rows="3"></textarea></div>
                    </div></div>
                    <div class="modal-footer border-0"><button class="btn btn-light" type="button" data-bs-dismiss="modal">Batal</button><button class="btn btn-primary" type="submit">Simpan misi</button></div>
                </form>
            </div></div></div>

            <div class="modal fade" id="editMissionModal" tabindex="-1" aria-hidden="true"><div class="modal-dialog modal-lg modal-dialog-centered"><div class="modal-content modal-card">
                <form id="editMissionForm">
                    <div class="modal-header border-0"><h2 class="modal-title fs-5">Ubah misi</h2><button class="btn-close" type="button" data-bs-dismiss="modal" aria-label="Tutup"></button></div>
                    <div class="modal-body"><input type="hidden" name="id"><div class="row g-3">
                        <div class="col-md-6"><label class="form-label">Nama misi</label><input class="form-control" name="nama_misi" required maxlength="150"></div>
                        <div class="col-md-6"><label class="form-label">Jenis target</label><select class="form-select" name="jenis_target" required><option value="Penyelesaian buku">Penyelesaian buku</option><option value="Jumlah buku kategori berbeda">Jumlah buku kategori berbeda</option><option value="Jumlah halaman">Jumlah halaman</option></select></div>
                        <div class="col-md-4"><label class="form-label">Nilai target</label><input class="form-control" type="number" min="1" name="nilai_target" required></div>
                        <div class="col-md-4"><label class="form-label">Poin</label><input class="form-control" type="number" min="0" name="poin" required></div>
                        <div class="col-md-4"><label class="form-label">Batas waktu</label><input class="form-control" type="date" name="batas_waktu"></div>
                        <div class="col-12"><label class="form-label">Deskripsi</label><textarea class="form-control" name="deskripsi" rows="3"></textarea></div>
                    </div></div>
                    <div class="modal-footer border-0"><button class="btn btn-light" type="button" data-bs-dismiss="modal">Batal</button><button class="btn btn-primary" type="submit">Simpan perubahan</button></div>
                </form>
            </div></div></div>`;
        }

        bindEvents(container, params = {}) {
            if (params.buat === 'misi' && global.bootstrap) {
                new global.bootstrap.Modal(container.querySelector('#createMissionModal')).show();
            }

            const sForm = container.querySelector('#adminMissionSearchForm');
            if (sForm) {
                sForm.addEventListener('submit', (e) => {
                    e.preventDefault();
                    const q = sForm.q.value.trim();
                    this.app.navigate(q ? `admin/missions?q=${encodeURIComponent(q)}` : 'admin/missions');
                });
            }

            const createForm = container.querySelector('#createMissionForm');
            if (createForm) {
                createForm.addEventListener('submit', (e) => {
                    e.preventDefault();
                    try {
                        this.service.createMission({
                            nama_misi: createForm.nama_misi.value,
                            jenis_target: createForm.jenis_target.value,
                            nilai_target: createForm.nilai_target.value,
                            poin: createForm.poin.value,
                            batas_waktu: createForm.batas_waktu.value,
                            deskripsi: createForm.deskripsi.value
                        });
                        global.bootstrap.Modal.getInstance(container.querySelector('#createMissionModal'))?.hide();
                        this.showToast('Misi baru berhasil dibuat.', 'success');
                        this.app.refresh();
                    } catch (err) {
                        this.showToast(err.message, 'danger');
                    }
                });
            }

            const editModalEl = container.querySelector('#editMissionModal');
            const editForm = container.querySelector('#editMissionForm');
            container.querySelectorAll('.edit-mission-btn').forEach((btn) => {
                btn.addEventListener('click', () => {
                    editForm.id.value = btn.dataset.id;
                    editForm.nama_misi.value = btn.dataset.name;
                    editForm.jenis_target.value = btn.dataset.type;
                    editForm.nilai_target.value = btn.dataset.target;
                    editForm.poin.value = btn.dataset.points;
                    editForm.batas_waktu.value = btn.dataset.deadline;
                    editForm.deskripsi.value = btn.dataset.description;
                    new global.bootstrap.Modal(editModalEl).show();
                });
            });

            if (editForm) {
                editForm.addEventListener('submit', (e) => {
                    e.preventDefault();
                    try {
                        this.service.updateMission(editForm.id.value, {
                            nama_misi: editForm.nama_misi.value,
                            jenis_target: editForm.jenis_target.value,
                            nilai_target: editForm.nilai_target.value,
                            poin: editForm.poin.value,
                            batas_waktu: editForm.batas_waktu.value,
                            deskripsi: editForm.deskripsi.value
                        });
                        global.bootstrap.Modal.getInstance(editModalEl)?.hide();
                        this.showToast('Misi berhasil diperbarui.', 'success');
                        this.app.refresh();
                    } catch (err) {
                        this.showToast(err.message, 'danger');
                    }
                });
            }

            container.querySelectorAll('.toggle-mission-btn').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const isActive = btn.dataset.active === 'true';
                    this.confirmAction(`${isActive ? 'Nonaktifkan' : 'Aktifkan kembali'} misi "${btn.dataset.name}"?`, () => {
                        this.service.toggleMissionActive(btn.dataset.id);
                        this.showToast('Status misi diperbarui.', 'success');
                        this.app.refresh();
                    });
                });
            });
        }
    }

    /* ==================================================================
     * 6. PENCAPAIAN ANGGOTA (ADMIN)
     * ================================================================== */
    class AdminAchievementsView extends BaseView {
        getTitle() { return 'Pencapaian Anggota'; }
        getBreadcrumb() { return 'Program membaca / Pencapaian'; }
        getSubtitle() { return 'Tinjau poin dan badge yang diraih anggota'; }

        render(params = {}) {
            const members = this.service.getAllMembers();
            const selectedId = params.member_id ? Number(params.member_id) : (members[0] ? members[0].id : null);
            const selectedMember = selectedId ? this.service.getUserById(selectedId) : null;
            const summary = selectedMember ? this.service.getMemberAchievementSummary(selectedMember.id) : null;

            return `
            <div class="page-intro"><span class="eyebrow">Gamifikasi membaca</span><h2>Pencapaian Anggota</h2><p>Pilih anggota untuk melihat poin dan badge yang tercatat.</p></div>
            <form id="adminAchSelectForm" class="card mb-4"><div class="card-body row g-2 align-items-end">
                <div class="col-md-8"><label for="memberId" class="form-label">Anggota</label><select class="form-select" id="memberId" name="member_id" required>
                    ${members.map((m) => `<option value="${m.id}" ${selectedId === m.id ? 'selected' : ''}>${this.esc(m.nama)} (${this.esc(m.username)})</option>`).join('')}
                </select></div>
                <div class="col-md-4"><button class="btn btn-primary w-100" type="submit">Lihat pencapaian</button></div>
            </div></form>
            ${summary ? `
                <div class="row g-3 mb-4">
                    <div class="col-6 col-md-3"><div class="stat-box"><span>Total poin</span><strong>${summary.totalPoints}</strong></div></div>
                    <div class="col-6 col-md-3"><div class="stat-box"><span>Badge diperoleh</span><strong>${summary.earnedCount} / ${summary.totalBadges}</strong></div></div>
                    <div class="col-6 col-md-3"><div class="stat-box"><span>Misi selesai</span><strong>${summary.missionsCompletedCount}</strong></div></div>
                    <div class="col-6 col-md-3"><div class="stat-box"><span>Buku selesai</span><strong>${summary.booksCompletedCount}</strong></div></div>
                </div>
                <section class="card"><div class="card-body">
                    <div class="section-heading"><div><h3>Koleksi Badge — ${this.esc(selectedMember.nama)}</h3></div></div>
                    <div class="row g-3">
                        ${summary.badges.map(({ achievement, earned, earnedAt }) => `
                            <div class="col-6 col-md-3">
                                <article class="badge-card ${earned ? 'earned' : 'locked'}">
                                    <div class="achievement-icon"><i class="bi ${earned ? this.esc(achievement.icon) : 'bi-lock-fill'}"></i></div>
                                    <strong>${this.esc(achievement.title)}</strong>
                                    <small>${this.esc(achievement.description)}</small>
                                    <span class="badge-state">${earned ? `Diperoleh ${this.esc(earnedAt)}` : 'Belum diperoleh'}</span>
                                </article>
                            </div>
                        `).join('')}
                    </div>
                </div></section>
            ` : ''}`;
        }

        bindEvents(container) {
            const form = container.querySelector('#adminAchSelectForm');
            if (form) {
                form.addEventListener('submit', (e) => {
                    e.preventDefault();
                    this.app.navigate(`admin/achievements?member_id=${encodeURIComponent(form.member_id.value)}`);
                });
            }
        }
    }

    /* ==================================================================
     * 7. LAPORAN & REKAP (7 BAGIAN + CETAK PDF + EXPORT JSON)
     * ================================================================== */
    class AdminReportsView extends BaseView {
        getTitle() { return 'Laporan & Rekap'; }
        getBreadcrumb() { return 'Analitik & laporan / Laporan'; }
        getSubtitle() { return 'Rekap operasional yang dapat dicetak atau diekspor'; }

        render(params = {}) {
            const today = BaseEntity.formatDate(new Date());
            const firstOfMonth = `${today.slice(0, 8)}01`;
            const fromDate = params.dari || firstOfMonth;
            const toDate = params.sampai || today;
            const r = this.service.generateReport(fromDate, toDate);

            return `
            <div class="page-intro report-screen-only">
                <span class="eyebrow">Analitik perpustakaan</span>
                <h2>Laporan &amp; Rekap</h2>
                <p>Laporan operasional READMATE yang dapat difilter, dicetak sebagai PDF, atau diekspor sebagai cadangan JSON.</p>
            </div>

            <section class="card report-filter-card report-screen-only mb-4">
                <div class="card-body">
                    <form id="reportFilterForm" class="report-filter-form">
                        <div><label for="reportFrom" class="form-label">Tanggal mulai</label><input id="reportFrom" class="form-control" type="date" name="dari" value="${this.esc(fromDate)}" required></div>
                        <div><label for="reportTo" class="form-label">Tanggal akhir</label><input id="reportTo" class="form-control" type="date" name="sampai" value="${this.esc(toDate)}" required></div>
                        <button type="submit" class="btn btn-primary"><i class="bi bi-funnel me-1"></i> Tampilkan rekap</button>
                        <button type="button" class="btn btn-outline-primary" id="printReportBtn"><i class="bi bi-printer me-1"></i> Cetak / Simpan PDF</button>
                        <button type="button" class="btn btn-outline-success" id="exportJsonBtn"><i class="bi bi-download me-1"></i> Ekspor JSON DB</button>
                    </form>
                </div>
            </section>

            <article class="report-document">
                <header class="report-document-header">
                    <div class="report-brand">
                        <img src="assets/images/readmate-logo.svg" alt="" width="44" height="44">
                        <div><strong>READMATE</strong><span>Learning Library</span></div>
                    </div>
                    <div class="report-heading">
                        <span class="eyebrow">Laporan operasional perpustakaan</span>
                        <h1>Rekap Aktivitas &amp; Koleksi</h1>
                        <p>Periode <strong>${this.esc(fromDate)}</strong> sampai <strong>${this.esc(toDate)}</strong></p>
                        <small>Dibuat pada ${this.esc(r.generatedAt)}</small>
                    </div>
                </header>

                <section class="report-section">
                    <div class="report-section-heading"><span class="report-section-number">01</span><div><h2>Ringkasan eksekutif</h2><p>Ikhtisar aktivitas selama periode laporan dan kondisi perpustakaan terkini.</p></div></div>
                    <div class="report-kpi-grid">
                        <div class="report-kpi"><span>Peminjaman baru</span><strong>${r.kpis.newLoansCount}</strong><small>transaksi pada periode</small></div>
                        <div class="report-kpi"><span>Pengembalian</span><strong>${r.kpis.returnsCount}</strong><small>dikembalikan pada periode</small></div>
                        <div class="report-kpi"><span>Masih dipinjam</span><strong>${r.kpis.currentlyBorrowed}</strong><small>kondisi saat ini</small></div>
                        <div class="report-kpi"><span>Anggota baru</span><strong>${r.kpis.newMembersCount}</strong><small>bergabung pada periode</small></div>
                        <div class="report-kpi"><span>Sesi membaca</span><strong>${r.kpis.sessionsCount}</strong><small>${r.kpis.pagesInPeriod} halaman tercatat</small></div>
                        <div class="report-kpi"><span>Misi selesai</span><strong>${r.kpis.missionsDoneInPeriod}</strong><small>diperbarui pada periode</small></div>
                    </div>
                    <div class="report-inventory">
                        <div><span>Judul dalam katalog</span><strong>${r.inventory.totalTitles}</strong></div>
                        <div><span>Eksemplar tersedia</span><strong>${r.inventory.totalCopies}</strong></div>
                        <div><span>Judul dengan stok &le; 2</span><strong>${r.inventory.lowStockCount}</strong></div>
                        <div><span>Misi sedang aktif</span><strong>${r.inventory.activeMissionsCount}</strong></div>
                    </div>
                </section>

                <section class="report-section">
                    <div class="report-section-heading"><span class="report-section-number">02</span><div><h2>Analisis peminjaman</h2><p>Distribusi peminjaman baru berdasarkan kategori dan buku terpopuler.</p></div></div>
                    <div class="row g-4 report-split">
                        <div class="col-md-6">
                            <h3 class="report-subheading">Peminjaman per kategori</h3>
                            <div class="table-responsive"><table class="table report-table">
                                <thead><tr><th>Kategori</th><th class="text-end">Transaksi</th><th class="text-end">Dipinjam</th><th class="text-end">Kembali</th></tr></thead>
                                <tbody>${r.byCategory.length ? r.byCategory.map((c) => `<tr><td>${this.esc(c.category)}</td><td class="text-end">${c.total}</td><td class="text-end">${c.borrowed}</td><td class="text-end">${c.returned}</td></tr>`).join('') : `<tr><td colspan="4" class="report-empty-row">Tidak ada transaksi dalam periode ini.</td></tr>`}</tbody>
                            </table></div>
                        </div>
                        <div class="col-md-6">
                            <h3 class="report-subheading">10 buku paling banyak dipinjam</h3>
                            <div class="table-responsive"><table class="table report-table">
                                <thead><tr><th>Judul / penulis</th><th>Kategori</th><th class="text-end">Transaksi</th></tr></thead>
                                <tbody>${r.topBooks.length ? r.topBooks.map((b) => `<tr><td><strong>${this.esc(b.book.judul)}</strong><small class="d-block text-secondary">${this.esc(b.book.penulis)}</small></td><td>${this.esc(b.book.kategori)}</td><td class="text-end">${b.count}</td></tr>`).join('') : `<tr><td colspan="3" class="report-empty-row">Belum ada buku dipinjam dalam periode ini.</td></tr>`}</tbody>
                            </table></div>
                        </div>
                    </div>
                </section>

                <section class="report-section">
                    <div class="report-section-heading"><span class="report-section-number">03</span><div><h2>Aktivitas anggota</h2><p>Anggota dengan aktivitas peminjaman, membaca, atau penyelesaian misi.</p></div></div>
                    <div class="table-responsive"><table class="table report-table">
                        <thead><tr><th>#</th><th>Nama anggota</th><th class="text-end">Pinjaman</th><th class="text-end">Sesi baca</th><th class="text-end">Halaman</th><th class="text-end">Misi selesai</th></tr></thead>
                        <tbody>${r.memberActivities.length ? r.memberActivities.map((m, i) => `<tr><td>${i + 1}</td><td>${this.esc(m.member.nama)}</td><td class="text-end">${m.pinjaman}</td><td class="text-end">${m.sesiBaca}</td><td class="text-end">${m.halaman}</td><td class="text-end">${m.misiSelesai}</td></tr>`).join('') : `<tr><td colspan="6" class="report-empty-row">Belum ada aktivitas anggota dalam periode ini.</td></tr>`}</tbody>
                    </table></div>
                </section>

                <section class="report-section">
                    <div class="report-section-heading"><span class="report-section-number">04</span><div><h2>Rekap Reading Mission</h2><p>Partisipasi dan penyelesaian misi selama periode laporan.</p></div></div>
                    <div class="table-responsive"><table class="table report-table">
                        <thead><tr><th>Nama misi</th><th>Jenis target</th><th class="text-end">Target</th><th class="text-end">Poin</th><th class="text-end">Peserta</th><th class="text-end">Selesai</th><th>Status</th></tr></thead>
                        <tbody>${r.missionRows.map((m) => `<tr><td><strong>${this.esc(m.mission.namaMisi)}</strong></td><td>${this.esc(m.mission.jenisTarget)}</td><td class="text-end">${m.mission.nilaiTarget}</td><td class="text-end">${m.mission.poin}</td><td class="text-end">${m.participantsCount}</td><td class="text-end">${m.completedCount}</td><td>${m.statusLabel}</td></tr>`).join('')}</tbody>
                    </table></div>
                </section>

                <section class="report-section">
                    <div class="report-section-heading"><span class="report-section-number">05</span><div><h2>Rincian transaksi peminjaman</h2><p>${r.loanDetails.length} transaksi dalam periode laporan.</p></div></div>
                    <div class="table-responsive"><table class="table report-table">
                        <thead><tr><th>No.</th><th>Anggota</th><th>Judul</th><th>Kategori</th><th>Tgl pinjam</th><th>Tgl kembali</th><th>Status</th></tr></thead>
                        <tbody>${r.loanDetails.length ? r.loanDetails.map((row, i) => `<tr><td>${i + 1}</td><td>${this.esc(row.member ? row.member.nama : '-')}</td><td>${this.esc(row.book ? row.book.judul : '-')}</td><td>${this.esc(row.book ? row.book.kategori : '-')}</td><td>${this.esc(row.loan.borrowedAt)}</td><td>${this.esc(row.loan.returnedAt || '—')}</td><td>${this.esc(row.loan.status)}</td></tr>`).join('') : `<tr><td colspan="7" class="report-empty-row">Tidak ada transaksi peminjaman dalam periode ini.</td></tr>`}</tbody>
                    </table></div>
                </section>

                <section class="report-section">
                    <div class="report-section-heading"><span class="report-section-number">06</span><div><h2>Log aktivitas membaca</h2><p>Catatan sesi dan halaman yang dibaca anggota.</p></div></div>
                    <div class="table-responsive"><table class="table report-table">
                        <thead><tr><th>No.</th><th>Tanggal</th><th>Anggota</th><th>Judul buku</th><th>Kategori</th><th class="text-end">Halaman</th><th>Catatan</th></tr></thead>
                        <tbody>${r.readingLogDetails.length ? r.readingLogDetails.map((row, i) => `<tr><td>${i + 1}</td><td>${this.esc(row.log.activityDate)}</td><td>${this.esc(row.member ? row.member.nama : '-')}</td><td>${this.esc(row.book ? row.book.judul : '-')}</td><td>${this.esc(row.book ? row.book.kategori : '-')}</td><td class="text-end">${row.log.pages}</td><td>${this.esc(row.log.note || '—')}</td></tr>`).join('') : `<tr><td colspan="7" class="report-empty-row">Tidak ada log membaca dalam periode ini.</td></tr>`}</tbody>
                    </table></div>
                </section>

                <section class="report-section">
                    <div class="report-section-heading"><span class="report-section-number">07</span><div><h2>Linimasa aktivitas</h2><p>Gabungan aktivitas dalam periode laporan.</p></div></div>
                    <div class="table-responsive"><table class="table report-table">
                        <thead><tr><th>Waktu</th><th>Jenis</th><th>Anggota</th><th>Rincian</th><th>Status</th></tr></thead>
                        <tbody>${r.timeline.length ? r.timeline.map((ev) => `<tr><td>${this.esc(ev.time)}</td><td>${this.esc(ev.type)}</td><td>${this.esc(ev.memberName)}</td><td>${this.esc(ev.detail)}</td><td>${this.esc(ev.status)}</td></tr>`).join('') : `<tr><td colspan="5" class="report-empty-row">Tidak ada aktivitas dalam periode ini.</td></tr>`}</tbody>
                    </table></div>
                </section>

                <footer class="report-signoff">
                    <p>Laporan ini dibuat otomatis oleh READMATE (OOP JS) berdasarkan data yang tersimpan di sistem.</p>
                    <div><span>Mengetahui,</span><strong>Administrator READMATE</strong><i></i><small>Admin READMATE</small></div>
                </footer>
            </article>`;
        }

        bindEvents(container) {
            const form = container.querySelector('#reportFilterForm');
            if (form) {
                form.addEventListener('submit', (e) => {
                    e.preventDefault();
                    this.app.navigate(`admin/reports?dari=${encodeURIComponent(form.dari.value)}&sampai=${encodeURIComponent(form.sampai.value)}`);
                });
            }
            container.querySelector('#printReportBtn')?.addEventListener('click', () => global.print());
            container.querySelector('#exportJsonBtn')?.addEventListener('click', () => {
                const json = this.service.exportDatabaseJSON();
                const blob = new Blob([json], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `readmate-backup-${BaseEntity.formatDate(new Date())}.json`;
                a.click();
                URL.revokeObjectURL(url);
                this.showToast('Backup JSON database berhasil diunduh.', 'success');
            });
        }
    }

    ReadMate.Views.AdminDashboardView = AdminDashboardView;
    ReadMate.Views.AdminBooksView = AdminBooksView;
    ReadMate.Views.AdminMembersView = AdminMembersView;
    ReadMate.Views.AdminLoansView = AdminLoansView;
    ReadMate.Views.AdminMissionsView = AdminMissionsView;
    ReadMate.Views.AdminAchievementsView = AdminAchievementsView;
    ReadMate.Views.AdminReportsView = AdminReportsView;
})(window);
