/**
 * LibraryService.js
 * ------------------------------------------------------------------
 * Lapisan Layanan (Business Logic / Controller Service) untuk READMATE.
 * Menghubungkan Model OOP (User, Book, Loan, Mission, ReadingLog, Achievement),
 * Struktur Data (CategoryTree, LinkedList, QuickSort), dan StorageAdapter.
 */
(function (global) {
    'use strict';

    const ReadMate = (global.ReadMate = global.ReadMate || {});
    const {
        BaseEntity,
        User,
        Book,
        Loan,
        Mission,
        ReadingLog,
        Achievement
    } = ReadMate.Models;
    const { CategoryTree, CatalogFilter } = ReadMate.Structures;

    class LibraryService {
        #adapter;
        #db;
        #currentUserId;

        constructor(adapter) {
            this.#adapter = adapter;
            this.#db = null;
            this.#currentUserId = null;
            this.init();
        }

        /** Memuat database dari adapter atau membuat seed data awal */
        init() {
            const existing = this.#adapter.loadAll();
            if (existing && Array.isArray(existing.users) && Array.isArray(existing.books)) {
                this.#db = existing;
            } else {
                this.#db = ReadMate.Services.createInitialDatabase();
                this.#adapter.saveAll(this.#db);
            }
            const session = this.#adapter.loadSession();
            this.#currentUserId = session && session.userId ? Number(session.userId) : null;
        }

        #persist() {
            this.#adapter.saveAll(this.#db);
        }

        #nextId(tableName) {
            const rows = this.#db[tableName] || [];
            if (rows.length === 0) return 1;
            return Math.max(...rows.map((r) => Number(r.id) || 0)) + 1;
        }

        /* ==============================================================
         * AUTENTIKASI & PROFIL
         * ============================================================== */
        login(username, password) {
            const cleanUser = String(username || '').trim();
            const raw = this.#db.users.find((u) => u.username === cleanUser);
            if (!raw) {
                throw new Error('Username atau password tidak valid.');
            }
            const userObj = User.fromRecord(raw);
            if (!userObj.verifyPassword(password)) {
                throw new Error('Username atau password tidak valid.');
            }
            this.#currentUserId = userObj.id;
            this.#adapter.saveSession({ userId: userObj.id });
            return userObj;
        }

        logout() {
            this.#currentUserId = null;
            this.#adapter.saveSession(null);
        }

        getCurrentUser() {
            if (!this.#currentUserId) return null;
            const raw = this.#db.users.find((u) => Number(u.id) === this.#currentUserId);
            return raw ? User.fromRecord(raw) : null;
        }

        getUserById(userId) {
            const raw = this.#db.users.find((u) => Number(u.id) === Number(userId));
            return raw ? User.fromRecord(raw) : null;
        }

        updateProfile(userId, { nama, username, password_lama, password_baru, password_konfirmasi }) {
            const idx = this.#db.users.findIndex((u) => Number(u.id) === Number(userId));
            if (idx === -1) throw new Error('Akun tidak ditemukan.');

            const duplicate = this.#db.users.find(
                (u) => u.username.toLowerCase() === String(username || '').trim().toLowerCase() && Number(u.id) !== Number(userId)
            );
            if (duplicate) {
                throw new Error('Username sudah digunakan oleh akun lain.');
            }

            const userObj = User.fromRecord(this.#db.users[idx]);
            userObj.nama = nama;
            userObj.username = username;

            if (password_baru || password_lama || password_konfirmasi) {
                if (password_baru !== password_konfirmasi) {
                    throw new Error('Konfirmasi password baru tidak cocok.');
                }
                userObj.changePassword(password_lama, password_baru);
            }

            this.#db.users[idx] = userObj.toJSON();
            this.#persist();
            return userObj;
        }

        /* ==============================================================
         * KATALOG BUKU & POHON KATEGORI
         * ============================================================== */
        getAllBooks() {
            return this.#db.books.map((b) => new Book(b));
        }

        getCategoryTree() {
            return new CategoryTree(this.getAllBooks());
        }

        getCategories() {
            const set = new Set(this.#db.books.map((b) => b.kategori));
            return Array.from(set).sort((a, b) => a.localeCompare(b, 'id'));
        }

        searchBooks(filterOpts = {}) {
            const books = this.getAllBooks();
            const tree = this.getCategoryTree();
            return CatalogFilter.search(books, { ...filterOpts, categoryTree: tree });
        }

        getBookById(id) {
            const raw = this.#db.books.find((b) => Number(b.id) === Number(id));
            return raw ? new Book(raw) : null;
        }

        createBook(data) {
            const book = new Book({
                id: this.#nextId('books'),
                ...data
            });
            this.#db.books.push(book.toJSON());
            this.#persist();
            return book;
        }

        updateBook(id, data) {
            const idx = this.#db.books.findIndex((b) => Number(b.id) === Number(id));
            if (idx === -1) throw new Error('Buku tidak ditemukan.');

            const existing = this.#db.books[idx];
            const updated = new Book({
                ...existing,
                judul: data.judul,
                penulis: data.penulis,
                kategori: data.kategori,
                stok: data.stok,
                cover_url: data.cover_url !== undefined ? data.cover_url : existing.cover_url,
                deskripsi: data.deskripsi !== undefined ? data.deskripsi : existing.deskripsi,
                reading_content: data.reading_content !== undefined ? data.reading_content : existing.reading_content,
                preview_url: data.remove_preview ? '' : (data.preview_url || existing.preview_url)
            });

            this.#db.books[idx] = updated.toJSON();
            this.#persist();
            return updated;
        }

        deleteBook(id) {
            const bookId = Number(id);
            const hasLoans = this.#db.loans.some((l) => Number(l.book_id) === bookId);
            if (hasLoans) {
                throw new Error('Buku tidak dapat dihapus karena memiliki riwayat peminjaman.');
            }
            const before = this.#db.books.length;
            this.#db.books = this.#db.books.filter((b) => Number(b.id) !== bookId);
            if (this.#db.books.length === before) {
                throw new Error('Buku tidak ditemukan.');
            }
            this.#db.completed_books = this.#db.completed_books.filter((c) => Number(c.book_id) !== bookId);
            this.#db.reading_logs = this.#db.reading_logs.filter((r) => Number(r.book_id) !== bookId);
            this.#persist();
        }

        /* ==============================================================
         * PEMINJAMAN & PENGEMBALIAN
         * ============================================================== */
        borrowBook(userId, bookId) {
            const uId = Number(userId);
            const bId = Number(bookId);
            const bookIdx = this.#db.books.findIndex((b) => Number(b.id) === bId);
            if (bookIdx === -1) throw new Error('Buku tidak ditemukan.');

            const alreadyActive = this.#db.loans.some(
                (l) => Number(l.user_id) === uId && Number(l.book_id) === bId && l.status === 'Dipinjam'
            );
            if (alreadyActive) {
                throw new Error('Kamu sedang meminjam buku ini.');
            }

            const book = new Book(this.#db.books[bookIdx]);
            book.updateStock(-1); // Memanggil Method Overloading (angka delta)

            const loan = new Loan({
                id: this.#nextId('loans'),
                user_id: uId,
                book_id: bId,
                status: 'Dipinjam'
            });

            this.#db.books[bookIdx] = book.toJSON();
            this.#db.loans.push(loan.toJSON());
            this.#persist();
            return loan;
        }

        returnLoan(loanId) {
            const idx = this.#db.loans.findIndex((l) => Number(l.id) === Number(loanId));
            if (idx === -1) throw new Error('Transaksi peminjaman tidak ditemukan.');

            const loan = new Loan(this.#db.loans[idx]);
            loan.markReturned();

            const bookIdx = this.#db.books.findIndex((b) => Number(b.id) === loan.bookId);
            if (bookIdx !== -1) {
                const book = new Book(this.#db.books[bookIdx]);
                book.updateStock(1);
                this.#db.books[bookIdx] = book.toJSON();
            }

            this.#db.loans[idx] = loan.toJSON();
            this.#persist();
            return loan;
        }

        getLoansForUser(userId) {
            return this.#db.loans
                .filter((l) => Number(l.user_id) === Number(userId))
                .map((l) => {
                    const loan = new Loan(l);
                    const book = this.getBookById(loan.bookId);
                    return { loan, book };
                })
                .sort((a, b) => b.loan.id - a.loan.id);
        }

        getAllLoans({ q = '', status = '' } = {}) {
            const query = String(q || '').trim().toLowerCase();
            return this.#db.loans
                .map((l) => {
                    const loan = new Loan(l);
                    const book = this.getBookById(loan.bookId);
                    const member = this.getUserById(loan.userId);
                    return { loan, book, member };
                })
                .filter(({ loan, book, member }) => {
                    if (status && loan.status !== status) return false;
                    if (query) {
                        const memberMatch = member && member.nama.toLowerCase().includes(query);
                        const bookMatch = book && book.judul.toLowerCase().includes(query);
                        if (!memberMatch && !bookMatch) return false;
                    }
                    return true;
                })
                .sort((a, b) => b.loan.id - a.loan.id);
        }

        isBookBorrowedByUser(userId, bookId) {
            return this.#db.loans.some(
                (l) => Number(l.user_id) === Number(userId) && Number(l.book_id) === Number(bookId) && l.status === 'Dipinjam'
            );
        }

        /* ==============================================================
         * PEMBACA DIGITAL, LOG MEMBACA, MISI & PENCAPAIAN
         * ============================================================== */
        isBookCompletedByUser(userId, bookId) {
            return this.#db.completed_books.some(
                (c) => Number(c.user_id) === Number(userId) && Number(c.book_id) === Number(bookId)
            );
        }

        completeBookReading(userId, bookId) {
            const uId = Number(userId);
            const bId = Number(bookId);
            const book = this.getBookById(bId);
            if (!book) throw new Error('Buku tidak ditemukan.');

            if (this.isBookCompletedByUser(uId, bId)) {
                return { alreadyCompleted: true, newlyCompletedMissions: [], newlyUnlockedBadges: [] };
            }

            this.#db.completed_books.push({
                id: this.#nextId('completed_books'),
                user_id: uId,
                book_id: bId,
                completed_at: BaseEntity.formatTimestamp(new Date())
            });

            const syncResult = this.#syncMemberProgress(uId);
            this.#persist();
            return { alreadyCompleted: false, ...syncResult };
        }

        addReadingLog(userId, bookId, pages, note = '') {
            const uId = Number(userId);
            const bId = Number(bookId);
            const book = this.getBookById(bId);
            if (!book) throw new Error('Pilih buku yang valid.');

            const log = new ReadingLog({
                id: this.#nextId('reading_logs'),
                user_id: uId,
                book_id: bId,
                pages,
                note
            });
            this.#db.reading_logs.push(log.toJSON());

            const syncResult = this.#syncMemberProgress(uId);
            this.#persist();
            return { log, ...syncResult };
        }

        getReadingLogsForUser(userId) {
            return this.#db.reading_logs
                .filter((r) => Number(r.user_id) === Number(userId))
                .map((r) => ({
                    log: new ReadingLog(r),
                    book: this.getBookById(r.book_id)
                }))
                .sort((a, b) => b.log.id - a.log.id);
        }

        /** Mengambil konteks statistik untuk perhitungan misi polimorfik */
        getMemberActivityContext(userId) {
            const uId = Number(userId);
            const completedRecords = this.#db.completed_books.filter((c) => Number(c.user_id) === uId);
            const distinctCategories = new Set();
            completedRecords.forEach((rec) => {
                const book = this.getBookById(rec.book_id);
                if (book) distinctCategories.add(book.kategori.toLowerCase());
            });

            const logs = this.#db.reading_logs.filter((r) => Number(r.user_id) === uId);
            const totalPagesRead = logs.reduce((sum, r) => sum + Number(r.pages || 0), 0);

            return {
                completedBooksCount: completedRecords.length,
                distinctCategoriesCount: distinctCategories.size,
                totalPagesRead,
                readingSessionsCount: logs.length
            };
        }

        joinMission(userId, missionId) {
            const uId = Number(userId);
            const mId = Number(missionId);
            const missionRaw = this.#db.missions.find((m) => Number(m.id) === mId);
            if (!missionRaw) throw new Error('Misi tidak ditemukan.');

            const mission = Mission.fromRecord(missionRaw);
            if (mission.isExpired()) {
                throw new Error('Misi sudah berakhir atau dinonaktifkan.');
            }

            const existing = this.#db.member_missions.find(
                (mm) => Number(mm.user_id) === uId && Number(mm.mission_id) === mId
            );
            if (existing) {
                throw new Error('Kamu sudah mengikuti misi ini.');
            }

            const context = this.getMemberActivityContext(uId);
            const progress = mission.calculateProgress(context); // Polimorfisme!
            const done = progress >= mission.nilaiTarget;
            const now = BaseEntity.formatTimestamp(new Date());

            this.#db.member_missions.push({
                id: this.#nextId('member_missions'),
                user_id: uId,
                mission_id: mId,
                status: done ? 'selesai' : 'berjalan',
                progress: Math.min(progress, mission.nilaiTarget),
                joined_at: now,
                completed_at: done ? now : null
            });

            const badgeUpdates = this.#evaluateBadges(uId);
            this.#persist();
            return { completedImmediately: done, newlyUnlockedBadges: badgeUpdates };
        }

        /** Sinkronisasi otomatis progres seluruh misi berjalan milik anggota */
        #syncMemberProgress(userId) {
            const uId = Number(userId);
            const context = this.getMemberActivityContext(uId);
            const now = BaseEntity.formatTimestamp(new Date());
            const newlyCompletedMissions = [];

            this.#db.member_missions.forEach((mm) => {
                if (Number(mm.user_id) !== uId || mm.status === 'selesai') return;
                const missionRaw = this.#db.missions.find((m) => Number(m.id) === Number(mm.mission_id));
                if (!missionRaw) return;

                const mission = Mission.fromRecord(missionRaw);
                if (mission.isExpired()) return;

                const currentVal = mission.calculateProgress(context);
                mm.progress = Math.min(currentVal, mission.nilaiTarget);
                if (currentVal >= mission.nilaiTarget) {
                    mm.status = 'selesai';
                    mm.completed_at = now;
                    newlyCompletedMissions.push(mission);
                }
            });

            const newlyUnlockedBadges = this.#evaluateBadges(uId);
            return { newlyCompletedMissions, newlyUnlockedBadges };
        }

        #evaluateBadges(userId) {
            const uId = Number(userId);
            const context = this.getMemberActivityContext(uId);
            const missionsCompleted = this.#db.member_missions.filter(
                (mm) => Number(mm.user_id) === uId && mm.status === 'selesai'
            ).length;

            const stats = {
                missionsCompleted,
                booksCompleted: context.completedBooksCount,
                totalPages: context.totalPagesRead
            };

            const newlyUnlocked = [];
            const now = BaseEntity.formatTimestamp(new Date());

            this.#db.achievements.forEach((achRaw) => {
                const already = this.#db.user_achievements.some(
                    (ua) => Number(ua.user_id) === uId && Number(ua.achievement_id) === Number(achRaw.id)
                );
                if (already) return;

                const ach = new Achievement(achRaw);
                if (ach.checkUnlocked(stats)) {
                    this.#db.user_achievements.push({
                        id: this.#nextId('user_achievements'),
                        user_id: uId,
                        achievement_id: ach.id,
                        earned_at: now
                    });
                    newlyUnlocked.push(ach);
                }
            });

            return newlyUnlocked;
        }

        getMissionBoardForUser(userId) {
            const uId = Number(userId);
            const context = this.getMemberActivityContext(uId);
            const ongoing = [];
            const available = [];
            const completed = [];
            const expired = [];

            this.#db.missions.forEach((mRaw) => {
                const mission = Mission.fromRecord(mRaw);
                const joined = this.#db.member_missions.find(
                    (mm) => Number(mm.user_id) === uId && Number(mm.mission_id) === mission.id
                );

                if (joined && joined.status === 'selesai') {
                    completed.push({ mission, progress: mission.nilaiTarget, percent: 100, record: joined });
                } else if (mission.isExpired()) {
                    const prog = joined ? Math.min(mission.calculateProgress(context), mission.nilaiTarget) : 0;
                    expired.push({ mission, progress: prog, percent: Math.round((prog / mission.nilaiTarget) * 100), record: joined });
                } else if (joined) {
                    const prog = Math.min(mission.calculateProgress(context), mission.nilaiTarget);
                    ongoing.push({ mission, progress: prog, percent: Math.round((prog / mission.nilaiTarget) * 100), record: joined });
                } else {
                    available.push({ mission, progress: 0, percent: 0, record: null });
                }
            });

            return { ongoing, available, completed, expired };
        }

        getMemberAchievementSummary(userId) {
            const uId = Number(userId);
            const context = this.getMemberActivityContext(uId);
            const completedMissions = this.#db.member_missions
                .filter((mm) => Number(mm.user_id) === uId && mm.status === 'selesai')
                .map((mm) => {
                    const mRaw = this.#db.missions.find((m) => Number(m.id) === Number(mm.mission_id));
                    return mRaw ? { mission: Mission.fromRecord(mRaw), completedAt: mm.completed_at } : null;
                })
                .filter(Boolean)
                .sort((a, b) => String(b.completedAt).localeCompare(String(a.completedAt)));

            const totalPoints = completedMissions.reduce((sum, item) => sum + item.mission.poin, 0);

            const badges = this.#db.achievements.map((achRaw) => {
                const achievement = new Achievement(achRaw);
                const earned = this.#db.user_achievements.find(
                    (ua) => Number(ua.user_id) === uId && Number(ua.achievement_id) === achievement.id
                );
                return {
                    achievement,
                    earned: Boolean(earned),
                    earnedAt: earned ? earned.earned_at : null
                };
            });

            return {
                totalPoints,
                earnedCount: badges.filter((b) => b.earned).length,
                totalBadges: badges.length,
                missionsCompletedCount: completedMissions.length,
                booksCompletedCount: context.completedBooksCount,
                totalPagesRead: context.totalPagesRead,
                readingSessionsCount: context.readingSessionsCount,
                badges,
                pointHistory: completedMissions
            };
        }

        /** Data 7 hari terakhir untuk grafik halaman dibaca */
        getReadingChartSeries(userId, days = 7) {
            const uId = Number(userId);
            const logs = this.#db.reading_logs.filter((r) => Number(r.user_id) === uId);
            const map = {};
            const today = new Date();
            for (let i = days - 1; i >= 0; i -= 1) {
                const d = new Date(today);
                d.setDate(today.getDate() - i);
                map[BaseEntity.formatDate(d)] = 0;
            }
            logs.forEach((l) => {
                if (Object.prototype.hasOwnProperty.call(map, l.activity_date)) {
                    map[l.activity_date] += Number(l.pages || 0);
                }
            });
            return Object.entries(map).map(([activity_date, pages]) => ({ activity_date, pages }));
        }

        /* ==============================================================
         * ADMIN: KELOLA MISI & ANGGOTA
         * ============================================================== */
        getAllMissions(query = '') {
            const q = String(query || '').trim();
            return this.#db.missions
                .map((m) => Mission.fromRecord(m))
                .filter((m) => m.matchesQuery(q))
                .sort((a, b) => b.id - a.id);
        }

        createMission(data) {
            const mission = Mission.fromRecord({
                id: this.#nextId('missions'),
                ...data,
                is_active: true
            });
            this.#db.missions.push(mission.toJSON());
            this.#persist();
            return mission;
        }

        updateMission(id, data) {
            const idx = this.#db.missions.findIndex((m) => Number(m.id) === Number(id));
            if (idx === -1) throw new Error('Misi tidak ditemukan.');
            const existing = this.#db.missions[idx];
            const updated = Mission.fromRecord({
                ...existing,
                ...data
            });
            this.#db.missions[idx] = updated.toJSON();
            this.#persist();
            return updated;
        }

        toggleMissionActive(id) {
            const idx = this.#db.missions.findIndex((m) => Number(m.id) === Number(id));
            if (idx === -1) throw new Error('Misi tidak ditemukan.');
            const mission = Mission.fromRecord(this.#db.missions[idx]);
            if (mission.isActive) mission.deactivate();
            else mission.activate();
            this.#db.missions[idx] = mission.toJSON();
            this.#persist();
            return mission;
        }

        getAllMembers(query = '') {
            const q = String(query || '').trim();
            return this.#db.users
                .filter((u) => u.role === 'member')
                .map((u) => User.fromRecord(u))
                .filter((u) => u.matchesQuery(q))
                .sort((a, b) => a.id - b.id);
        }

        createMember({ nama, username, password }) {
            if (String(password || '').length < 8) {
                throw new Error('Password sementara minimal 8 karakter.');
            }
            const cleanUser = String(username || '').trim().toLowerCase();
            if (this.#db.users.some((u) => u.username.toLowerCase() === cleanUser)) {
                throw new Error('Username sudah terdaftar.');
            }
            const member = User.fromRecord({
                id: this.#nextId('users'),
                nama,
                username,
                password,
                role: 'member'
            });
            this.#db.users.push(member.toJSON());
            this.#persist();
            return member;
        }

        updateMember(id, { nama, username, password = '' }) {
            const idx = this.#db.users.findIndex((u) => Number(u.id) === Number(id) && u.role === 'member');
            if (idx === -1) throw new Error('Anggota tidak ditemukan.');
            const cleanUser = String(username || '').trim().toLowerCase();
            const duplicate = this.#db.users.some(
                (u) => u.username.toLowerCase() === cleanUser && Number(u.id) !== Number(id)
            );
            if (duplicate) throw new Error('Username sudah dipakai akun lain.');

            const newPassword = String(password || '');
            if (newPassword && newPassword.length < 8) {
                throw new Error('Password baru minimal harus 8 karakter.');
            }

            const member = User.fromRecord({
                ...this.#db.users[idx],
                nama,
                username,
                password: newPassword || this.#db.users[idx].password
            });
            this.#db.users[idx] = member.toJSON();
            this.#persist();
            return member;
        }

        /* ==============================================================
         * ADMIN DASHBOARD & LAPORAN REKAP
         * ============================================================== */
        getAdminDashboardData(period = '7') {
            const books = this.getAllBooks();
            const members = this.getAllMembers();
            const loans = this.#db.loans.map((l) => new Loan(l));
            const activeMissions = this.#db.missions
                .map((m) => Mission.fromRecord(m))
                .filter((m) => !m.isExpired());

            const categoryCounts = {};
            books.forEach((b) => {
                categoryCounts[b.kategori] = (categoryCounts[b.kategori] || 0) + 1;
            });

            const daysMap = { '7': 7, '30': 30, '3m': 90, '1y': 365 };
            const numDays = daysMap[String(period)] || 7;
            const today = new Date();
            const todayStr = BaseEntity.formatDate(today);
            const startDate = new Date(today);
            startDate.setDate(startDate.getDate() - numDays + 1);
            const startDateStr = BaseEntity.formatDate(startDate);

            const loanTrendMap = {};
            for (let offset = 0; offset < numDays; offset += 1) {
                const date = new Date(startDate);
                date.setDate(startDate.getDate() + offset);
                loanTrendMap[BaseEntity.formatDate(date)] = 0;
            }

            loans.forEach((l) => {
                const datePart = l.borrowedAt.slice(0, 10);
                if (datePart >= startDateStr && datePart <= todayStr && loanTrendMap[datePart] !== undefined) {
                    loanTrendMap[datePart] = (loanTrendMap[datePart] || 0) + 1;
                }
            });

            const timeline = this.#buildTimeline();

            return {
                totalBooks: books.length,
                availableBooks: books.filter((b) => b.isAvailable()).length,
                totalMembers: members.length,
                totalLoans: loans.length,
                activeLoans: loans.filter((l) => l.isActive()).length,
                activeMissionsCount: activeMissions.length,
                categoryDistribution: Object.entries(categoryCounts)
                    .map(([category, count]) => ({ category, count }))
                    .sort((a, b) => a.category.localeCompare(b.category, 'id')),
                loanTrend: Object.entries(loanTrendMap)
                    .map(([date, count]) => ({ date, count }))
                    .sort((a, b) => a.date.localeCompare(b.date)),
                lowStockBooks: books.filter((b) => b.isLowStock()).sort((a, b) => a.stok - b.stok),
                recentActivities: timeline.slice(0, 6)
            };
        }

        #buildTimeline() {
            const events = [];
            this.#db.loans.forEach((l) => {
                const member = this.getUserById(l.user_id);
                const book = this.getBookById(l.book_id);
                events.push({
                    time: l.borrowed_at,
                    type: 'Peminjaman',
                    memberName: member ? member.nama : 'Anggota',
                    detail: `Meminjam buku "${book ? book.judul : '-'}"`,
                    status: l.status
                });
                if (l.returned_at) {
                    events.push({
                        time: l.returned_at,
                        type: 'Pengembalian',
                        memberName: member ? member.nama : 'Anggota',
                        detail: `Mengembalikan buku "${book ? book.judul : '-'}"`,
                        status: 'Dikembalikan'
                    });
                }
            });

            this.#db.reading_logs.forEach((r) => {
                const member = this.getUserById(r.user_id);
                const book = this.getBookById(r.book_id);
                events.push({
                    time: r.created_at || `${r.activity_date} 00:00:00`,
                    type: 'Membaca',
                    memberName: member ? member.nama : 'Anggota',
                    detail: `Membaca ${r.pages} halaman "${book ? book.judul : '-'}"`,
                    status: 'tercatat'
                });
            });

            this.#db.member_missions.forEach((mm) => {
                const member = this.getUserById(mm.user_id);
                const mRaw = this.#db.missions.find((m) => Number(m.id) === Number(mm.mission_id));
                events.push({
                    time: mm.completed_at || mm.joined_at,
                    type: 'Reading Mission',
                    memberName: member ? member.nama : 'Anggota',
                    detail: `Memperbarui misi ${mRaw ? mRaw.nama_misi : ''}`,
                    status: mm.status
                });
            });

            return events.sort((a, b) => String(b.time).localeCompare(String(a.time)));
        }

        generateReport(fromDate, toDate) {
            const inPeriod = (ts) => {
                if (!ts) return false;
                const d = String(ts).slice(0, 10);
                return d >= fromDate && d <= toDate;
            };

            const books = this.getAllBooks();
            const members = this.getAllMembers();

            const loansInPeriod = this.#db.loans.filter((l) => inPeriod(l.borrowed_at) || inPeriod(l.returned_at));
            const newLoansCount = this.#db.loans.filter((l) => inPeriod(l.borrowed_at)).length;
            const returnsCount = this.#db.loans.filter((l) => inPeriod(l.returned_at)).length;
            const newMembersCount = members.filter((m) => inPeriod(m.created_at)).length;
            const logsInPeriod = this.#db.reading_logs.filter((r) => inPeriod(r.activity_date));
            const pagesInPeriod = logsInPeriod.reduce((s, r) => s + Number(r.pages || 0), 0);
            const missionsDoneInPeriod = this.#db.member_missions.filter((mm) => mm.status === 'selesai' && inPeriod(mm.completed_at)).length;

            // Peminjaman per kategori & top books
            const catMap = {};
            const bookLoanMap = {};
            this.#db.loans.filter((l) => inPeriod(l.borrowed_at)).forEach((l) => {
                const book = this.getBookById(l.book_id);
                if (!book) return;
                if (!catMap[book.kategori]) catMap[book.kategori] = { category: book.kategori, total: 0, borrowed: 0, returned: 0 };
                catMap[book.kategori].total += 1;
                if (l.status === 'Dipinjam') catMap[book.kategori].borrowed += 1;
                else catMap[book.kategori].returned += 1;

                if (!bookLoanMap[book.id]) bookLoanMap[book.id] = { book, count: 0 };
                bookLoanMap[book.id].count += 1;
            });

            // Aktivitas anggota
            const memberStats = members.map((m) => {
                const pinjaman = this.#db.loans.filter((l) => Number(l.user_id) === m.id && inPeriod(l.borrowed_at)).length;
                const userLogs = logsInPeriod.filter((r) => Number(r.user_id) === m.id);
                const halaman = userLogs.reduce((s, r) => s + Number(r.pages || 0), 0);
                const misiSelesai = this.#db.member_missions.filter(
                    (mm) => Number(mm.user_id) === m.id && mm.status === 'selesai' && inPeriod(mm.completed_at)
                ).length;
                return { member: m, pinjaman, sesiBaca: userLogs.length, halaman, misiSelesai };
            }).filter((row) => row.pinjaman + row.sesiBaca + row.misiSelesai > 0);

            // Rekap misi
            const missionRows = this.#db.missions.map((mRaw) => {
                const mission = Mission.fromRecord(mRaw);
                const participants = this.#db.member_missions.filter((mm) => Number(mm.mission_id) === mission.id);
                const done = participants.filter((mm) => mm.status === 'selesai' && inPeriod(mm.completed_at)).length;
                return {
                    mission,
                    participantsCount: participants.length,
                    completedCount: done,
                    statusLabel: mission.isExpired() ? 'Berakhir' : 'Aktif'
                };
            });

            return {
                fromDate,
                toDate,
                generatedAt: BaseEntity.formatTimestamp(new Date()),
                kpis: {
                    newLoansCount,
                    returnsCount,
                    currentlyBorrowed: this.#db.loans.filter((l) => l.status === 'Dipinjam').length,
                    newMembersCount,
                    sessionsCount: logsInPeriod.length,
                    pagesInPeriod,
                    missionsDoneInPeriod
                },
                inventory: {
                    totalTitles: books.length,
                    totalCopies: books.reduce((s, b) => s + b.stok, 0),
                    lowStockCount: books.filter((b) => b.isLowStock()).length,
                    activeMissionsCount: this.#db.missions.filter((m) => !Mission.fromRecord(m).isExpired()).length
                },
                byCategory: Object.values(catMap),
                topBooks: Object.values(bookLoanMap).sort((a, b) => b.count - a.count).slice(0, 10),
                memberActivities: memberStats,
                missionRows,
                loanDetails: loansInPeriod.map((l) => ({
                    loan: new Loan(l),
                    book: this.getBookById(l.book_id),
                    member: this.getUserById(l.user_id)
                })),
                readingLogDetails: logsInPeriod.map((r) => ({
                    log: new ReadingLog(r),
                    book: this.getBookById(r.book_id),
                    member: this.getUserById(r.user_id)
                })),
                timeline: this.#buildTimeline().filter((ev) => inPeriod(ev.time))
            };
        }

        /* ==============================================================
         * UTILITAS EKSPOR & RESET DATABASE LOKAL
         * ============================================================== */
        exportDatabaseJSON() {
            return JSON.stringify(this.#db, null, 2);
        }

        resetToDefault() {
            this.#adapter.clearAll();
            this.init();
        }
    }

    ReadMate.Services.LibraryService = LibraryService;
})(window);
