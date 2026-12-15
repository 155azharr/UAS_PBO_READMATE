/**
 * CatalogAlgorithms.js
 * ------------------------------------------------------------------
 * Implementasi Struktur Data LIST (Singly Linked List) & Algoritma
 * Pengurutan (QuickSort) + Pencarian/Filter Katalog.
 *
 * Juga mendemonstrasikan Method Overloading pada CatalogFilter.search():
 * - search("laskar") -> pencarian cepat berdasarkan string
 * - search({ keyword, category, group, availability, sortBy, categoryTree }) -> filter lengkap
 */
(function (global) {
    'use strict';

    const ReadMate = (global.ReadMate = global.ReadMate || {});
    ReadMate.Structures = ReadMate.Structures || {};

    /** Node untuk Singly Linked List */
    class ListNode {
        constructor(value, next = null) {
            this.value = value;
            this.next = next;
        }
    }

    /**
     * Struktur Data LinkedList untuk menyimpan dan menelusuri daftar buku/aktivitas.
     */
    class LinkedList {
        #head;
        #tail;
        #length;

        constructor(items = []) {
            this.#head = null;
            this.#tail = null;
            this.#length = 0;
            items.forEach((item) => this.append(item));
        }

        get length() {
            return this.#length;
        }

        append(value) {
            const node = new ListNode(value);
            if (!this.#head) {
                this.#head = node;
                this.#tail = node;
            } else {
                this.#tail.next = node;
                this.#tail = node;
            }
            this.#length += 1;
            return this;
        }

        toArray() {
            const out = [];
            let current = this.#head;
            while (current) {
                out.push(current.value);
                current = current.next;
            }
            return out;
        }

        filter(predicate) {
            const result = new LinkedList();
            let current = this.#head;
            while (current) {
                if (predicate(current.value)) {
                    result.append(current.value);
                }
                current = current.next;
            }
            return result;
        }
    }

    /**
     * Algoritma QuickSort untuk mengurutkan koleksi objek secara rekursif.
     */
    class CatalogSorter {
        /**
         * @param {Array} items
         * @param {Function} compareFn (a, b) => number (<0, 0, >0)
         * @returns {Array}
         */
        static quickSort(items, compareFn) {
            if (!Array.isArray(items) || items.length <= 1) {
                return items ? [...items] : [];
            }
            const pivot = items[Math.floor(items.length / 2)];
            const left = [];
            const middle = [];
            const right = [];

            for (const item of items) {
                const cmp = compareFn(item, pivot);
                if (cmp < 0) left.push(item);
                else if (cmp > 0) right.push(item);
                else middle.push(item);
            }

            return [
                ...CatalogSorter.quickSort(left, compareFn),
                ...middle,
                ...CatalogSorter.quickSort(right, compareFn)
            ];
        }

        static byMode(items, sortMode = 'newest') {
            switch (sortMode) {
                case 'title_asc':
                    return CatalogSorter.quickSort(items, (a, b) => a.judul.localeCompare(b.judul, 'id'));
                case 'title_desc':
                    return CatalogSorter.quickSort(items, (a, b) => b.judul.localeCompare(a.judul, 'id'));
                case 'stock_desc':
                    return CatalogSorter.quickSort(items, (a, b) => b.stok - a.stok);
                case 'newest':
                default:
                    return CatalogSorter.quickSort(items, (a, b) => b.id - a.id);
            }
        }
    }

    /**
     * Mesin pencarian dan penyaringan katalog buku berbasis LinkedList + CategoryTree + QuickSort.
     */
    class CatalogFilter {
        /**
         * Method Overloading:
         * 1. search(books, "kata kunci")
         * 2. search(books, { keyword, category, group, availability, sortBy, categoryTree })
         */
        static search(books, queryOrOptions) {
            const list = new LinkedList(books);

            if (typeof queryOrOptions === 'string') {
                const q = queryOrOptions.trim();
                return list.filter((book) => book.matchesQuery(q)).toArray();
            }

            const opts = queryOrOptions || {};
            const keyword = (opts.keyword || '').trim();
            const category = (opts.category || '').trim();
            const group = (opts.group || '').trim();
            const availability = (opts.availability || '').trim();
            const sortBy = opts.sortBy || 'newest';
            const categoryTree = opts.categoryTree || null;

            let groupLeaves = null;
            if (group && categoryTree) {
                groupLeaves = categoryTree.getLeafNames(group).map((n) => n.toLowerCase());
            }

            const filtered = list.filter((book) => {
                if (keyword && !book.matchesQuery(keyword)) return false;
                if (category && book.kategori.toLowerCase() !== category.toLowerCase()) return false;
                if (groupLeaves && !groupLeaves.includes(book.kategori.toLowerCase())) return false;
                if (availability === 'available' && !book.isAvailable()) return false;
                if (availability === 'unavailable' && book.isAvailable()) return false;
                return true;
            }).toArray();

            return CatalogSorter.byMode(filtered, sortBy);
        }
    }

    ReadMate.Structures.ListNode = ListNode;
    ReadMate.Structures.LinkedList = LinkedList;
    ReadMate.Structures.CatalogSorter = CatalogSorter;
    ReadMate.Structures.CatalogFilter = CatalogFilter;
})(window);
