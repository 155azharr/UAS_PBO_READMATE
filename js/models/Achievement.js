/**
 * Achievement.js
 * ------------------------------------------------------------------
 * Entitas Badge / Pencapaian READMATE.
 * Menerapkan Encapsulation, Inheritance, dan Polymorphism (checkUnlocked).
 */
(function (global) {
    'use strict';

    const ReadMate = (global.ReadMate = global.ReadMate || {});
    const BaseEntity = ReadMate.Models.BaseEntity;

    class Achievement extends BaseEntity {
        #code;
        #title;
        #description;
        #icon;
        #criteriaType;
        #threshold;

        constructor({
            id,
            code,
            title,
            description,
            icon = 'bi-award-fill',
            criteria_type,
            threshold = 1,
            created_at = null,
            updated_at = null
        }) {
            super(id, created_at, updated_at);
            this.#code = String(code || '');
            this.#title = String(title || '');
            this.#description = String(description || '');
            this.#icon = String(icon || 'bi-award-fill');
            this.#criteriaType = String(criteria_type || 'missions_completed');
            this.#threshold = Number(threshold || 1);
        }

        get code() { return this.#code; }
        get title() { return this.#title; }
        get description() { return this.#description; }
        get icon() { return this.#icon; }
        get criteriaType() { return this.#criteriaType; }
        get threshold() { return this.#threshold; }

        /**
         * Mengevaluasi apakah badge sudah terbuka berdasarkan statistik anggota.
         * @param {Object} stats { missionsCompleted, booksCompleted, totalPages }
         * @returns {boolean}
         */
        checkUnlocked(stats) {
            switch (this.#criteriaType) {
                case 'missions_completed':
                    return Number(stats.missionsCompleted || 0) >= this.#threshold;
                case 'books_completed':
                    return Number(stats.booksCompleted || 0) >= this.#threshold;
                case 'pages_read':
                    return Number(stats.totalPages || 0) >= this.#threshold;
                default:
                    return false;
            }
        }

        toJSON() {
            return {
                ...super.toJSON(),
                code: this.#code,
                title: this.#title,
                description: this.#description,
                icon: this.#icon,
                criteria_type: this.#criteriaType,
                threshold: this.#threshold
            };
        }
    }

    ReadMate.Models.Achievement = Achievement;
})(window);
