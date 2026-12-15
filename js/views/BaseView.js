/**
 * BaseView.js
 * ------------------------------------------------------------------
 * Kelas Induk (Parent Class) untuk seluruh komponen tampilan (View).
 * Menerapkan Inheritance & Polymorphism: setiap view turunan meng-override
 * getTitle(), render(params), dan bindEvents(container, params).
 */
(function (global) {
    'use strict';

    const ReadMate = (global.ReadMate = global.ReadMate || {});
    ReadMate.Views = ReadMate.Views || {};

    class BaseView {
        #service;
        #app;

        constructor(service, app) {
            if (new.target === BaseView) {
                throw new Error('BaseView adalah kelas abstrak.');
            }
            this.#service = service;
            this.#app = app;
        }

        get service() {
            return this.#service;
        }

        get app() {
            return this.#app;
        }

        getTitle() {
            return 'READMATE';
        }

        getBreadcrumb() {
            return '';
        }

        getSubtitle() {
            return '';
        }

        render() {
            return '';
        }

        bindEvents() {
            // Di-override oleh subclass bila memerlukan event listener khusus
        }

        /** Mencegah XSS saat menyisipkan teks pengguna ke HTML */
        esc(str) {
            return String(str ?? '')
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#039;');
        }

        showToast(message, type = 'success') {
            this.app.showToast(message, type);
        }

        confirmAction(message, onConfirm) {
            this.app.confirmAction(message, onConfirm);
        }
    }

    ReadMate.Views.BaseView = BaseView;
})(window);
