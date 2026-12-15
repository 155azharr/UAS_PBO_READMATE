/**
 * StorageAdapter.js
 * ------------------------------------------------------------------
 * Pola Adapter (Design Pattern) untuk abstraksi penyimpanan data.
 * Menerapkan:
 * - Inheritance: LocalStorageAdapter dan RestApiAdapter mewarisi StorageAdapter.
 * - Polymorphism: loadAll(), saveAll(), loadSession(), saveSession() di-override.
 *
 * CATATAN INTEGRASI DATABASE MASA DEPAN:
 * Saat aplikasi siap dihubungkan ke database (MySQL/PostgreSQL/Laravel/PHP/Node),
 * cukup lengkapi kelas RestApiAdapter di bawah dan ganti instansiasi di app.js
 * dari `new LocalStorageAdapter()` menjadi `new RestApiAdapter('https://api.domainanda.id')`.
 */
(function (global) {
    'use strict';

    const ReadMate = (global.ReadMate = global.ReadMate || {});
    ReadMate.Services = ReadMate.Services || {};

    /** Kelas Induk Abstrak StorageAdapter */
    class StorageAdapter {
        #namespace;

        constructor(namespace = 'readmate_oop') {
            if (new.target === StorageAdapter) {
                throw new Error('StorageAdapter adalah kelas abstrak.');
            }
            this.#namespace = namespace;
        }

        get namespace() {
            return this.#namespace;
        }

        /** Memuat seluruh tabel/koleksi data */
        loadAll() {
            throw new Error('Metode loadAll() harus diimplementasikan oleh subclass.');
        }

        /** Menyimpan seluruh tabel/koleksi data */
        saveAll(databaseObject) {
            throw new Error('Metode saveAll() harus diimplementasikan oleh subclass.');
        }

        /** Memuat sesi login aktif */
        loadSession() {
            throw new Error('Metode loadSession() harus diimplementasikan oleh subclass.');
        }

        /** Menyimpan sesi login aktif */
        saveSession(sessionData) {
            throw new Error('Metode saveSession() harus diimplementasikan oleh subclass.');
        }

        /** Menghapus seluruh data untuk kembali ke kondisi awal */
        clearAll() {
            throw new Error('Metode clearAll() harus diimplementasikan oleh subclass.');
        }
    }

    /**
     * Implementasi aktif: menyimpan data secara lokal di browser menggunakan localStorage.
     */
    class LocalStorageAdapter extends StorageAdapter {
        #dataKey;
        #sessionKey;

        constructor(namespace = 'readmate_oop_v1') {
            super(namespace);
            this.#dataKey = `${namespace}_db`;
            this.#sessionKey = `${namespace}_session`;
        }

        loadAll() {
            try {
                const raw = global.localStorage.getItem(this.#dataKey);
                return raw ? JSON.parse(raw) : null;
            } catch (err) {
                console.warn('Gagal membaca localStorage:', err);
                return null;
            }
        }

        saveAll(databaseObject) {
            try {
                global.localStorage.setItem(this.#dataKey, JSON.stringify(databaseObject));
                return true;
            } catch (err) {
                console.error('Gagal menyimpan ke localStorage:', err);
                return false;
            }
        }

        loadSession() {
            try {
                const raw = global.localStorage.getItem(this.#sessionKey);
                return raw ? JSON.parse(raw) : null;
            } catch (err) {
                return null;
            }
        }

        saveSession(sessionData) {
            try {
                if (!sessionData) {
                    global.localStorage.removeItem(this.#sessionKey);
                } else {
                    global.localStorage.setItem(this.#sessionKey, JSON.stringify(sessionData));
                }
                return true;
            } catch (err) {
                return false;
            }
        }

        clearAll() {
            global.localStorage.removeItem(this.#dataKey);
            global.localStorage.removeItem(this.#sessionKey);
        }
    }

    /**
     * Kerangka Adapter untuk integrasi Database / REST API di masa mendatang.
     * Siap diisi dengan endpoint backend PHP / Laravel / Node.js / MySQL.
     */
    class RestApiAdapter extends StorageAdapter {
        #baseUrl;

        constructor(baseUrl = '/api') {
            super('readmate_api');
            this.#baseUrl = baseUrl.replace(/\/$/, '');
        }

        get baseUrl() {
            return this.#baseUrl;
        }

        /**
         * Contoh integrasi async ke backend API di masa depan:
         * const res = await fetch(`${this.#baseUrl}/bootstrap`);
         * return await res.json();
         */
        async fetchBootstrap() {
            const response = await fetch(`${this.#baseUrl}/bootstrap`, {
                headers: { Accept: 'application/json' }
            });
            if (!response.ok) {
                throw new Error(`HTTP ${response.status} saat mengambil data dari server.`);
            }
            return response.json();
        }

        async postAction(endpoint, payload) {
            const response = await fetch(`${this.#baseUrl}${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                body: JSON.stringify(payload)
            });
            if (!response.ok) {
                throw new Error(`HTTP ${response.status} pada ${endpoint}`);
            }
            return response.json();
        }

        loadAll() {
            throw new Error('Gunakan metode async fetchBootstrap() saat beralih ke RestApiAdapter.');
        }

        saveAll() {
            throw new Error('Gunakan endpoint POST/PUT spesifik pada RestApiAdapter.');
        }

        loadSession() {
            return null;
        }

        saveSession() {
            return false;
        }

        clearAll() {
            // Dikelola oleh server database
        }
    }

    ReadMate.Services.StorageAdapter = StorageAdapter;
    ReadMate.Services.LocalStorageAdapter = LocalStorageAdapter;
    ReadMate.Services.RestApiAdapter = RestApiAdapter;
})(window);
