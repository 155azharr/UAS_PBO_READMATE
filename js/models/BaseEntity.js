/**
 * BaseEntity.js
 * ------------------------------------------------------------------
 * Kelas induk (Parent Class) untuk seluruh entitas domain READMATE.
 * Menerapkan:
 * 1. Encapsulation: menggunakan private fields (#id, #createdAt) dan getter.
 * 2. Inheritance: diwarisi oleh User, Book, Loan, Mission, ReadingLog, Achievement.
 * 3. Polymorphism: metode matchesQuery() dan toJSON() di-override oleh kelas turunan.
 */
(function (global) {
    'use strict';

    const ReadMate = (global.ReadMate = global.ReadMate || {});
    ReadMate.Models = ReadMate.Models || {};

    class BaseEntity {
        #id;
        #createdAt;
        _updatedAt; // Konvensi protected: dapat diakses kelas turunan

        /**
         * @param {number|string} id
         * @param {string|null} createdAt
         * @param {string|null} updatedAt
         */
        constructor(id, createdAt = null, updatedAt = null) {
            if (new.target === BaseEntity) {
                throw new Error('BaseEntity adalah kelas abstrak dan tidak dapat diinstansiasi langsung.');
            }
            this.#id = Number(id);
            const now = BaseEntity.formatTimestamp(new Date());
            this.#createdAt = createdAt || now;
            this._updatedAt = updatedAt || this.#createdAt;
        }

        get id() {
            return this.#id;
        }

        get createdAt() {
            return this.#createdAt;
        }

        get updatedAt() {
            return this._updatedAt;
        }

        /** Memperbarui timestamp perubahan entitas */
        touch() {
            this._updatedAt = BaseEntity.formatTimestamp(new Date());
        }

        /**
         * Metode polimorfik: dapat di-override kelas anak untuk pencarian spesifik.
         * @param {string} keyword
         * @returns {boolean}
         */
        matchesQuery(keyword) {
            if (!keyword) return true;
            return String(this.#id).includes(String(keyword).trim().toLowerCase());
        }

        /**
         * Serialisasi ke objek JSON biasa agar mudah disimpan ke localStorage / REST API.
         * @returns {Object}
         */
        toJSON() {
            return {
                id: this.#id,
                created_at: this.#createdAt,
                updated_at: this._updatedAt
            };
        }

        /**
         * Helper statis format tanggal YYYY-MM-DD HH:mm:ss (sesuai format database SQL).
         * @param {Date} date
         * @returns {string}
         */
        static formatTimestamp(date = new Date()) {
            const pad = (n) => String(n).padStart(2, '0');
            return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
                   `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
        }

        /**
         * Helper statis format tanggal YYYY-MM-DD.
         * @param {Date} date
         * @returns {string}
         */
        static formatDate(date = new Date()) {
            const pad = (n) => String(n).padStart(2, '0');
            return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
        }
    }

    ReadMate.Models.BaseEntity = BaseEntity;
})(window);
