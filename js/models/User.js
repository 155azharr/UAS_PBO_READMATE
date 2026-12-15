/**
 * User.js
 * ------------------------------------------------------------------
 * Hierarki kelas Pengguna:
 *   BaseEntity -> User -> MemberUser / AdminUser
 *
 * Menerapkan:
 * - Encapsulation: #nama, #username, #password, #role dilindungi validasi setter.
 * - Inheritance: MemberUser & AdminUser mewarisi atribut dan metode dari User.
 * - Polymorphism (Method Overriding): getRoleLabel(), canManageLibrary(),
 *   getNavigationGroups(), dan getShellClass() memiliki perilaku berbeda
 *   antara MemberUser dan AdminUser.
 */
(function (global) {
    'use strict';

    const ReadMate = (global.ReadMate = global.ReadMate || {});
    const BaseEntity = ReadMate.Models.BaseEntity;

    class User extends BaseEntity {
        #nama;
        #username;
        #password;
        #role;

        constructor({ id, nama, username, password, role = 'member', created_at = null, updated_at = null }) {
            super(id, created_at, updated_at);
            this.nama = nama;
            this.username = username;
            this.#password = String(password || '');
            this.#role = role === 'admin' ? 'admin' : 'member';
        }

        get nama() {
            return this.#nama;
        }

        set nama(value) {
            const clean = String(value || '').trim();
            if (clean.length < 2 || clean.length > 100) {
                throw new Error('Nama lengkap harus terdiri dari 2 hingga 100 karakter.');
            }
            this.#nama = clean;
            this.touch();
        }

        get username() {
            return this.#username;
        }

        set username(value) {
            const clean = String(value || '').trim();
            if (!/^[a-zA-Z0-9._-]{3,80}$/.test(clean)) {
                throw new Error('Username minimal 3 karakter dan hanya boleh huruf, angka, titik, garis bawah, atau strip.');
            }
            this.#username = clean;
            this.touch();
        }

        get role() {
            return this.#role;
        }

        /** Inisial huruf pertama untuk avatar */
        get avatarInitial() {
            return (this.#nama || 'U').charAt(0).toUpperCase();
        }

        /** Verifikasi password tanpa mengekspos nilai #password langsung */
        verifyPassword(inputPassword) {
            return this.#password === String(inputPassword || '');
        }

        /**
         * Mengubah password dengan validasi password lama.
         * @param {string} currentPassword
         * @param {string} newPassword
         */
        changePassword(currentPassword, newPassword) {
            if (!this.verifyPassword(currentPassword)) {
                throw new Error('Password saat ini tidak sesuai.');
            }
            if (String(newPassword || '').length < 8) {
                throw new Error('Password baru minimal harus 8 karakter.');
            }
            this.#password = String(newPassword);
            this.touch();
        }

        /** Override: pencarian berdasarkan nama atau username */
        matchesQuery(keyword) {
            if (!keyword) return true;
            const q = String(keyword).trim().toLowerCase();
            return this.#nama.toLowerCase().includes(q) || this.#username.toLowerCase().includes(q);
        }

        /** Metode Polimorfik: label peran */
        getRoleLabel() {
            return 'Pengguna';
        }

        /** Metode Polimorfik: hak kelola perpustakaan */
        canManageLibrary() {
            return false;
        }

        /** Metode Polimorfik: kelas CSS shell */
        getShellClass() {
            return 'member-shell';
        }

        /** Metode Polimorfik: struktur menu navigasi sidebar */
        getNavigationGroups() {
            return [];
        }

        toJSON() {
            return {
                ...super.toJSON(),
                nama: this.#nama,
                username: this.#username,
                password: this.#password,
                role: this.#role
            };
        }

        /**
         * Factory method polimorfik: membuat instansiasi MemberUser atau AdminUser
         * sesuai field role dari database/storage.
         * @param {Object} record
         * @returns {MemberUser|AdminUser}
         */
        static fromRecord(record) {
            if (record.role === 'admin') {
                return new AdminUser(record);
            }
            return new MemberUser(record);
        }
    }

    /**
     * Kelas turunan MemberUser (Anggota Perpustakaan)
     */
    class MemberUser extends User {
        constructor(data) {
            super({ ...data, role: 'member' });
        }

        getRoleLabel() {
            return 'Anggota';
        }

        canManageLibrary() {
            return false;
        }

        getShellClass() {
            return 'member-shell';
        }

        getNavigationGroups() {
            return [
                {
                    heading: null,
                    items: [
                        { route: 'dashboard', label: 'Dashboard', icon: 'bi-house-door' },
                        { route: 'catalog', label: 'Katalog Buku', icon: 'bi-bookshelf' },
                        { route: 'loans', label: 'Peminjaman Saya', icon: 'bi-journal-bookmark' },
                        { route: 'missions', label: 'Reading Mission', icon: 'bi-bullseye' },
                        { route: 'achievements', label: 'Pencapaian', icon: 'bi-trophy' },
                        { route: 'stats', label: 'Statistik Membaca', icon: 'bi-bar-chart' },
                        { route: 'profile', label: 'Profil & Akun', icon: 'bi-person' }
                    ]
                }
            ];
        }
    }

    /**
     * Kelas turunan AdminUser (Administrator Perpustakaan)
     */
    class AdminUser extends User {
        constructor(data) {
            super({ ...data, role: 'admin' });
        }

        getRoleLabel() {
            return 'Admin';
        }

        canManageLibrary() {
            return true;
        }

        getShellClass() {
            return 'admin-shell';
        }

        getNavigationGroups() {
            return [
                {
                    heading: 'Overview',
                    items: [
                        { route: 'dashboard', label: 'Dashboard', icon: 'bi-house-door' }
                    ]
                },
                {
                    heading: 'Manajemen perpustakaan',
                    items: [
                        { route: 'admin/books', label: 'Manajemen Buku', icon: 'bi-book' },
                        { route: 'admin/members', label: 'Data Anggota', icon: 'bi-people' },
                        { route: 'admin/loans', label: 'Peminjaman', icon: 'bi-arrow-left-right' }
                    ]
                },
                {
                    heading: 'Program membaca',
                    items: [
                        { route: 'admin/missions', label: 'Reading Mission', icon: 'bi-flag' },
                        { route: 'admin/achievements', label: 'Pencapaian Anggota', icon: 'bi-trophy' }
                    ]
                },
                {
                    heading: 'Analitik & laporan',
                    items: [
                        { route: 'admin/reports', label: 'Laporan', icon: 'bi-graph-up' }
                    ]
                },
                {
                    heading: 'Akun',
                    items: [
                        { route: 'profile', label: 'Profil Admin', icon: 'bi-person-gear' }
                    ]
                }
            ];
        }
    }

    ReadMate.Models.User = User;
    ReadMate.Models.MemberUser = MemberUser;
    ReadMate.Models.AdminUser = AdminUser;
})(window);
