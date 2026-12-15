/**
 * ReadingLog.js
 * ------------------------------------------------------------------
 * Entitas Catatan Aktivitas Membaca (halaman & catatan pribadi).
 * Menerapkan Encapsulation & Inheritance dari BaseEntity.
 */
(function (global) {
    'use strict';

    const ReadMate = (global.ReadMate = global.ReadMate || {});
    const BaseEntity = ReadMate.Models.BaseEntity;

    class ReadingLog extends BaseEntity {
        #userId;
        #bookId;
        #pages;
        #note;
        #activityDate;

        constructor({
            id,
            user_id,
            book_id,
            pages,
            note = '',
            activity_date = null,
            created_at = null,
            updated_at = null
        }) {
            super(id, created_at, updated_at);
            this.#userId = Number(user_id);
            this.#bookId = Number(book_id);
            this.pages = pages;
            this.note = note;
            this.#activityDate = activity_date || BaseEntity.formatDate(new Date());
        }

        get userId() { return this.#userId; }
        get bookId() { return this.#bookId; }
        get activityDate() { return this.#activityDate; }

        get pages() { return this.#pages; }
        set pages(val) {
            const num = Number(val);
            if (!Number.isInteger(num) || num < 1 || num > 10000) {
                throw new Error('Jumlah halaman harus antara 1 sampai 10.000.');
            }
            this.#pages = num;
            this.touch();
        }

        get note() { return this.#note; }
        set note(val) {
            this.#note = String(val || '').trim().slice(0, 1000);
            this.touch();
        }

        toJSON() {
            return {
                ...super.toJSON(),
                user_id: this.#userId,
                book_id: this.#bookId,
                pages: this.#pages,
                note: this.#note,
                activity_date: this.#activityDate
            };
        }
    }

    ReadMate.Models.ReadingLog = ReadingLog;
})(window);
