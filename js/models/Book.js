/**
 * Book.js
 * ------------------------------------------------------------------
 * Entitas Buku dalam katalog READMATE.
 * Menerapkan:
 * - Encapsulation: field #judul, #penulis, #kategori, #stok, #readingContent, #previewUrl.
 * - Inheritance: mewarisi BaseEntity.
 * - Polymorphism:
 *   - Method Overriding: matchesQuery() & toJSON().
 *   - Method Overloading (simulasi JS): updateStock(deltaOrConfig) menerima angka delta
 *     ATAU objek { mode: 'set', value }.
 */
(function (global) {
    'use strict';

    const ReadMate = (global.ReadMate = global.ReadMate || {});
    const BaseEntity = ReadMate.Models.BaseEntity;

    class Book extends BaseEntity {
        #judul;
        #penulis;
        #kategori;
        #stok;
        #coverUrl;
        #deskripsi;
        #readingContent;
        #previewUrl;

        constructor({
            id,
            judul,
            penulis,
            kategori,
            stok = 1,
            cover_url = '',
            deskripsi = '',
            reading_content = '',
            preview_url = '',
            created_at = null,
            updated_at = null
        }) {
            super(id, created_at, updated_at);
            this.judul = judul;
            this.penulis = penulis;
            this.kategori = kategori;
            this.stok = stok;
            this.coverUrl = cover_url;
            this.deskripsi = deskripsi;
            this.readingContent = reading_content;
            this.previewUrl = preview_url;
        }

        get judul() { return this.#judul; }
        set judul(val) {
            const clean = String(val || '').trim();
            if (!clean || clean.length > 150) {
                throw new Error('Judul buku wajib diisi (maksimal 150 karakter).');
            }
            this.#judul = clean;
            this.touch();
        }

        get penulis() { return this.#penulis; }
        set penulis(val) {
            const clean = String(val || '').trim();
            if (!clean || clean.length > 100) {
                throw new Error('Nama penulis wajib diisi (maksimal 100 karakter).');
            }
            this.#penulis = clean;
            this.touch();
        }

        get kategori() { return this.#kategori; }
        set kategori(val) {
            const clean = String(val || '').trim();
            if (!clean || clean.length > 80) {
                throw new Error('Kategori buku wajib diisi.');
            }
            this.#kategori = clean;
            this.touch();
        }

        get stok() { return this.#stok; }
        set stok(val) {
            const num = Number(val);
            if (!Number.isInteger(num) || num < 0) {
                throw new Error('Stok buku harus berupa bilangan bulat non-negatif.');
            }
            this.#stok = num;
            this.touch();
        }

        get coverUrl() { return this.#coverUrl; }
        set coverUrl(val) {
            this.#coverUrl = String(val || '').trim();
            this.touch();
        }

        get deskripsi() { return this.#deskripsi; }
        set deskripsi(val) {
            this.#deskripsi = String(val || '').trim();
            this.touch();
        }

        get readingContent() { return this.#readingContent; }
        set readingContent(val) {
            this.#readingContent = String(val || '');
            this.touch();
        }

        get previewUrl() { return this.#previewUrl; }
        set previewUrl(val) {
            this.#previewUrl = String(val || '').trim();
            this.touch();
        }

        /** Apakah buku tersedia untuk dipinjam */
        isAvailable() {
            return this.#stok > 0;
        }

        /** Apakah stok termasuk terbatas (<= 2) */
        isLowStock() {
            return this.#stok <= 2;
        }

        /**
         * Contoh Method Overloading berdasarkan tipe parameter:
         * - updateStock(number): menambah/mengurangi stok sebesar delta (mis. -1 saat dipinjam)
         * - updateStock({ mode: 'set', value: number }): mengatur stok secara langsung
         * @param {number|{mode: string, value: number}} deltaOrConfig
         */
        updateStock(deltaOrConfig) {
            if (typeof deltaOrConfig === 'number') {
                const next = this.#stok + deltaOrConfig;
                if (next < 0) {
                    throw new Error(`Stok buku "${this.#judul}" tidak mencukupi.`);
                }
                this.stok = next;
                return this.#stok;
            }
            if (deltaOrConfig && typeof deltaOrConfig === 'object' && deltaOrConfig.mode === 'set') {
                this.stok = Number(deltaOrConfig.value);
                return this.#stok;
            }
            throw new Error('Parameter updateStock tidak valid.');
        }

        /** Mengembalikan jenis bacaan digital: 'pdf' | 'text' | 'none' */
        getPreviewType() {
            if (this.#previewUrl) return 'pdf';
            if (this.#readingContent.trim().length > 0) return 'text';
            return 'none';
        }

        /** Memecah isi bacaan digital per paragraf/halaman (dipisah baris kosong) */
        getPages() {
            const raw = this.#readingContent.trim();
            if (!raw) return [];
            return raw.split(/\r?\n\s*\r?\n/).map((p) => p.trim()).filter(Boolean);
        }

        /** URL sampul dengan fallback SVG lokal */
        getResolvedCover() {
            return this.#coverUrl || 'assets/images/book-placeholder.svg';
        }

        /** Override: mencocokkan kata kunci pada judul, penulis, atau kategori */
        matchesQuery(keyword) {
            if (!keyword) return true;
            const q = String(keyword).trim().toLowerCase();
            return (
                this.#judul.toLowerCase().includes(q) ||
                this.#penulis.toLowerCase().includes(q) ||
                this.#kategori.toLowerCase().includes(q)
            );
        }

        toJSON() {
            return {
                ...super.toJSON(),
                judul: this.#judul,
                penulis: this.#penulis,
                kategori: this.#kategori,
                stok: this.#stok,
                cover_url: this.#coverUrl,
                deskripsi: this.#deskripsi,
                reading_content: this.#readingContent,
                preview_url: this.#previewUrl
            };
        }
    }

    ReadMate.Models.Book = Book;
})(window);
