/**
 * Loan.js
 * ------------------------------------------------------------------
 * Entitas Peminjaman Buku (Sirkulasi).
 * Menerapkan Encapsulation (#userId, #bookId, #status, #borrowedAt, #returnedAt)
 * dan Inheritance dari BaseEntity.
 */
(function (global) {
    'use strict';

    const ReadMate = (global.ReadMate = global.ReadMate || {});
    const BaseEntity = ReadMate.Models.BaseEntity;

    class Loan extends BaseEntity {
        #userId;
        #bookId;
        #status;
        #borrowedAt;
        #returnedAt;

        constructor({
            id,
            user_id,
            book_id,
            status = 'Dipinjam',
            borrowed_at = null,
            returned_at = null,
            created_at = null,
            updated_at = null
        }) {
            super(id, created_at, updated_at);
            this.#userId = Number(user_id);
            this.#bookId = Number(book_id);
            this.#status = status === 'Dikembalikan' ? 'Dikembalikan' : 'Dipinjam';
            this.#borrowedAt = borrowed_at || BaseEntity.formatTimestamp(new Date());
            this.#returnedAt = returned_at || null;
        }

        get userId() { return this.#userId; }
        get bookId() { return this.#bookId; }
        get status() { return this.#status; }
        get borrowedAt() { return this.#borrowedAt; }
        get returnedAt() { return this.#returnedAt; }

        isActive() {
            return this.#status === 'Dipinjam';
        }

        /** Menandai peminjaman telah dikembalikan */
        markReturned() {
            if (!this.isActive()) {
                throw new Error('Transaksi ini sudah berstatus Dikembalikan.');
            }
            this.#status = 'Dikembalikan';
            this.#returnedAt = BaseEntity.formatTimestamp(new Date());
            this.touch();
        }

        toJSON() {
            return {
                ...super.toJSON(),
                user_id: this.#userId,
                book_id: this.#bookId,
                status: this.#status,
                borrowed_at: this.#borrowedAt,
                returned_at: this.#returnedAt
            };
        }
    }

    ReadMate.Models.Loan = Loan;
})(window);
