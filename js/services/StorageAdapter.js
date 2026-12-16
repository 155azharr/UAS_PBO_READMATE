/**
 * StorageAdapter.js
 * ------------------------------------------------------------------
 * Pola Adapter (Design Pattern) untuk abstraksi penyimpanan data.
 * Menerapkan:
 * - Inheritance: LocalStorageAdapter dan RestApiAdapter mewarisi StorageAdapter.
 * - Polymorphism: loadAll(), saveAll(), loadSession(), saveSession() di-override.
 *
 * RestApiAdapter menyimpan snapshot data ke backend PHP/MySQL XAMPP.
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

    /** Adapter sinkron untuk mempertahankan kontrak LibraryService yang ada. */
    class RestApiAdapter extends StorageAdapter {
        #baseUrl;
        #sessionKey;
        #legacyDataKey = 'readmate_oop_v1_db';
        #legacySessionKey = 'readmate_oop_v1_session';

        constructor(baseUrl = 'config.php') {
            super('readmate_api');
            this.#baseUrl = baseUrl.replace(/\/$/, '');
            this.#sessionKey = `${this.namespace}_session`;
        }

        get baseUrl() {
            return this.#baseUrl;
        }

        #request(method, action, payload = null) {
            const request = new XMLHttpRequest();
            const separator = this.#baseUrl.includes('?') ? '&' : '?';
            request.open(method, `${this.#baseUrl}${separator}action=${encodeURIComponent(action)}`, false);
            request.setRequestHeader('Accept', 'application/json');
            if (payload !== null) {
                request.setRequestHeader('Content-Type', 'application/json');
            }

            try {
                request.send(payload === null ? null : JSON.stringify(payload));
            } catch (error) {
                throw new Error(`Tidak dapat menghubungi API READMATE: ${error.message}`);
            }

            let result;
            try {
                result = JSON.parse(request.responseText);
            } catch (error) {
                throw new Error(
                    request.status
                        ? `API READMATE mengembalikan respons yang tidak valid (HTTP ${request.status}).`
                        : 'API READMATE tidak dapat dihubungi. Jalankan aplikasi melalui Apache XAMPP.'
                );
            }

            if (request.status < 200 || request.status >= 300 || !result.success) {
                throw new Error(result.error || `Permintaan API READMATE gagal (HTTP ${request.status}).`);
            }
            return result.data;
        }

        loadAll() {
            const database = this.#request('GET', 'bootstrap');
            if (database) return database;

            const legacyJson = global.localStorage.getItem(this.#legacyDataKey);
            if (!legacyJson) return null;

            let legacyDatabase;
            try {
                legacyDatabase = JSON.parse(legacyJson);
            } catch (error) {
                throw new Error('Data READMATE lama di browser rusak dan tidak dapat dimigrasikan.');
            }
            if (!legacyDatabase || !Array.isArray(legacyDatabase.users) || !Array.isArray(legacyDatabase.books)) {
                throw new Error('Format data READMATE lama di browser tidak valid.');
            }

            if (legacyDatabase.users.length && legacyDatabase.books.length) {
                this.saveAll(legacyDatabase);
                const legacySession = global.localStorage.getItem(this.#legacySessionKey);
                if (legacySession && !global.localStorage.getItem(this.#sessionKey)) {
                    global.localStorage.setItem(this.#sessionKey, legacySession);
                }
                global.localStorage.removeItem(this.#legacyDataKey);
            }
            return legacyDatabase.users.length && legacyDatabase.books.length ? legacyDatabase : null;
        }

        saveAll(databaseObject) {
            this.#request('POST', 'saveAll', databaseObject);
            return true;
        }

        loadSession() {
            const raw = global.localStorage.getItem(this.#sessionKey);
            return raw ? JSON.parse(raw) : null;
        }

        saveSession(sessionData) {
            if (!sessionData) {
                global.localStorage.removeItem(this.#sessionKey);
            } else {
                global.localStorage.setItem(this.#sessionKey, JSON.stringify(sessionData));
            }
            return true;
        }

        clearAll() {
            this.#request('POST', 'clear');
            global.localStorage.removeItem(this.#sessionKey);
            global.localStorage.removeItem(this.#legacyDataKey);
            global.localStorage.removeItem(this.#legacySessionKey);
        }
    }

    ReadMate.Services.StorageAdapter = StorageAdapter;
    ReadMate.Services.LocalStorageAdapter = LocalStorageAdapter;
    ReadMate.Services.RestApiAdapter = RestApiAdapter;
})(window);
