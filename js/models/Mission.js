/**
 * Mission.js
 * ------------------------------------------------------------------
 * Hierarki kelas Reading Mission:
 *   BaseEntity -> Mission -> BookCompletionMission
 *                         -> DistinctCategoryMission
 *                         -> PageTargetMission
 *
 * Menerapkan:
 * - Encapsulation: #namaMisi, #jenisTarget, #nilaiTarget, #poin, #batasWaktu, #deskripsi, #isActive.
 * - Inheritance: 3 subclass misi mewarisi kelas induk Mission.
 * - Polymorphism (Method Overriding):
 *   calculateProgress(context) dan getTargetLabel() memiliki implementasi berbeda
 *   pada setiap jenis misi!
 */
(function (global) {
    'use strict';

    const ReadMate = (global.ReadMate = global.ReadMate || {});
    const BaseEntity = ReadMate.Models.BaseEntity;

    class Mission extends BaseEntity {
        #namaMisi;
        #jenisTarget;
        #nilaiTarget;
        #poin;
        #batasWaktu;
        #deskripsi;
        #isActive;

        constructor({
            id,
            nama_misi,
            jenis_target,
            nilai_target,
            poin = 0,
            batas_waktu = '',
            deskripsi = '',
            is_active = true,
            created_at = null,
            updated_at = null
        }) {
            super(id, created_at, updated_at);
            this.namaMisi = nama_misi;
            this.#jenisTarget = String(jenis_target || 'Penyelesaian buku');
            this.nilaiTarget = nilai_target;
            this.poin = poin;
            this.batasWaktu = batas_waktu;
            this.deskripsi = deskripsi;
            this.#isActive = Boolean(is_active);
        }

        get namaMisi() { return this.#namaMisi; }
        set namaMisi(val) {
            const clean = String(val || '').trim();
            if (!clean || clean.length > 150) {
                throw new Error('Nama misi wajib diisi (maksimal 150 karakter).');
            }
            this.#namaMisi = clean;
            this.touch();
        }

        get jenisTarget() { return this.#jenisTarget; }

        get nilaiTarget() { return this.#nilaiTarget; }
        set nilaiTarget(val) {
            const num = Number(val);
            if (!Number.isInteger(num) || num < 1) {
                throw new Error('Nilai target misi minimal 1.');
            }
            this.#nilaiTarget = num;
            this.touch();
        }

        get poin() { return this.#poin; }
        set poin(val) {
            const num = Number(val);
            if (!Number.isInteger(num) || num < 0) {
                throw new Error('Poin reward tidak boleh negatif.');
            }
            this.#poin = num;
            this.touch();
        }

        get batasWaktu() { return this.#batasWaktu; }
        set batasWaktu(val) {
            this.#batasWaktu = String(val || '').trim();
            this.touch();
        }

        get deskripsi() { return this.#deskripsi; }
        set deskripsi(val) {
            this.#deskripsi = String(val || '').trim();
            this.touch();
        }

        get isActive() { return this.#isActive; }

        deactivate() {
            this.#isActive = false;
            this.touch();
        }

        activate() {
            this.#isActive = true;
            this.touch();
        }

        /** Apakah misi sudah melewati tanggal batas waktu */
        isExpired(todayStr = BaseEntity.formatDate(new Date())) {
            if (!this.#isActive) return true;
            if (!this.#batasWaktu) return false;
            return this.#batasWaktu < todayStr;
        }

        /**
         * Metode Polimorfik (di-override oleh subclass):
         * Menghitung progres pengguna untuk misi ini berdasarkan konteks aktivitas.
         * @param {Object} context { completedBooksCount, distinctCategoriesCount, totalPagesRead }
         * @returns {number}
         */
        calculateProgress(context) {
            return 0;
        }

        /** Metode Polimorfik: label ringkas target */
        getTargetLabel() {
            return `${this.#nilaiTarget} ${this.#jenisTarget}`;
        }

        /** Menghitung persentase progres 0..100 */
        getProgressPercent(context) {
            const value = Math.min(this.calculateProgress(context), this.#nilaiTarget);
            return Math.round((value / this.#nilaiTarget) * 100);
        }

        matchesQuery(keyword) {
            if (!keyword) return true;
            const q = String(keyword).trim().toLowerCase();
            return this.#namaMisi.toLowerCase().includes(q) || this.#deskripsi.toLowerCase().includes(q);
        }

        toJSON() {
            return {
                ...super.toJSON(),
                nama_misi: this.#namaMisi,
                jenis_target: this.#jenisTarget,
                nilai_target: this.#nilaiTarget,
                poin: this.#poin,
                batas_waktu: this.#batasWaktu,
                deskripsi: this.#deskripsi,
                is_active: this.#isActive
            };
        }

        /**
         * Factory Polimorfik: mengembalikan instansiasi subclass Mission yang sesuai.
         */
        static fromRecord(record) {
            switch (record.jenis_target) {
                case 'Jumlah buku kategori berbeda':
                    return new DistinctCategoryMission(record);
                case 'Jumlah halaman':
                    return new PageTargetMission(record);
                case 'Penyelesaian buku':
                default:
                    return new BookCompletionMission(record);
            }
        }
    }

    /** Subclass 1: Misi penyelesaian jumlah buku dari pembaca digital */
    class BookCompletionMission extends Mission {
        constructor(data) {
            super({ ...data, jenis_target: 'Penyelesaian buku' });
        }

        calculateProgress(context) {
            return Number(context.completedBooksCount || 0);
        }

        getTargetLabel() {
            return `${this.nilaiTarget} buku selesai`;
        }
    }

    /** Subclass 2: Misi membaca buku dari kategori berbeda */
    class DistinctCategoryMission extends Mission {
        constructor(data) {
            super({ ...data, jenis_target: 'Jumlah buku kategori berbeda' });
        }

        calculateProgress(context) {
            return Number(context.distinctCategoriesCount || 0);
        }

        getTargetLabel() {
            return `${this.nilaiTarget} kategori berbeda`;
        }
    }

    /** Subclass 3: Misi target akumulasi halaman membaca */
    class PageTargetMission extends Mission {
        constructor(data) {
            super({ ...data, jenis_target: 'Jumlah halaman' });
        }

        calculateProgress(context) {
            return Number(context.totalPagesRead || 0);
        }

        getTargetLabel() {
            return `${this.nilaiTarget} halaman`;
        }
    }

    ReadMate.Models.Mission = Mission;
    ReadMate.Models.BookCompletionMission = BookCompletionMission;
    ReadMate.Models.DistinctCategoryMission = DistinctCategoryMission;
    ReadMate.Models.PageTargetMission = PageTargetMission;
})(window);
