/**
 * CategoryTree.js
 * ------------------------------------------------------------------
 * Struktur Data TREE (Pohon Hierarki Kategori Buku).
 * Memenuhi persyaratan UAS: "Penggunaan struktur data atau algoritma pendukung
 * seperti list, tree, atau graph, sesuai kebutuhan aplikasi."
 *
 * Struktur pohon:
 *   Root ("Semua Koleksi")
 *     ├── "Fiksi & Sastra"
 *     │     ├── Fiksi, Fantasi, Fiksi Ilmiah, Fiksi Petualangan, Misteri, romance
 *     ├── "Pengembangan & Pengetahuan"
 *     │     ├── Self Development, Sejarah
 *     └── "Teknologi & Informatika"
 *           ├── Informatic, Teknologi
 * (Kategori baru yang dibuat admin otomatis ditempatkan di node pohon yang sesuai)
 */
(function (global) {
    'use strict';

    const ReadMate = (global.ReadMate = global.ReadMate || {});
    ReadMate.Structures = ReadMate.Structures || {};

    class CategoryNode {
        #name;
        #children;

        constructor(name) {
            this.#name = String(name);
            this.#children = [];
        }

        get name() { return this.#name; }
        get children() { return [...this.#children]; }

        isLeaf() {
            return this.#children.length === 0;
        }

        addChild(node) {
            if (!this.#children.some((c) => c.name.toLowerCase() === node.name.toLowerCase())) {
                this.#children.push(node);
            }
            return node;
        }
    }

    class CategoryTree {
        #root;
        #defaultGroups;

        constructor(books = []) {
            this.#root = new CategoryNode('Semua Koleksi');
            this.#defaultGroups = {
                'Fiksi & Sastra': ['Fiksi', 'Fantasi', 'Fiksi Ilmiah', 'Fiksi Petualangan', 'Misteri', 'romance'],
                'Pengembangan & Pengetahuan': ['Self Development', 'Sejarah'],
                'Teknologi & Informatika': ['Informatic', 'Teknologi']
            };
            this.buildFromBooks(books);
        }

        get root() {
            return this.#root;
        }

        /** Membangun pohon kategori dari kelompok default + kategori aktual buku */
        buildFromBooks(books = []) {
            this.#root = new CategoryNode('Semua Koleksi');
            const groupNodes = {};

            Object.keys(this.#defaultGroups).forEach((groupName) => {
                groupNodes[groupName] = this.#root.addChild(new CategoryNode(groupName));
            });

            const uniqueCategories = new Set();
            books.forEach((b) => {
                if (b.kategori) uniqueCategories.add(b.kategori.trim());
            });

            // Masukkan kategori yang ada pada buku ke cabang pohon yang tepat
            uniqueCategories.forEach((cat) => {
                let placed = false;
                for (const [groupName, members] of Object.entries(this.#defaultGroups)) {
                    if (members.some((m) => m.toLowerCase() === cat.toLowerCase())) {
                        groupNodes[groupName].addChild(new CategoryNode(cat));
                        placed = true;
                        break;
                    }
                }
                if (!placed) {
                    if (!groupNodes['Lainnya']) {
                        groupNodes['Lainnya'] = this.#root.addChild(new CategoryNode('Lainnya'));
                    }
                    groupNodes['Lainnya'].addChild(new CategoryNode(cat));
                }
            });
        }

        /** Pencarian node secara rekursif (DFS) */
        findNode(targetName, current = this.#root) {
            if (!targetName) return this.#root;
            if (current.name.toLowerCase() === targetName.toLowerCase()) {
                return current;
            }
            for (const child of current.children) {
                const found = this.findNode(targetName, child);
                if (found) return found;
            }
            return null;
        }

        /** Mengambil seluruh nama kategori daun (leaf) di bawah node tertentu */
        getLeafNames(nodeName = 'Semua Koleksi') {
            const start = this.findNode(nodeName);
            if (!start) return [];
            const leaves = [];
            const dfs = (node) => {
                if (node.isLeaf() && node !== this.#root) {
                    leaves.push(node.name);
                } else {
                    node.children.forEach(dfs);
                }
            };
            dfs(start);
            return leaves;
        }

        /** Traversal DFS untuk menampilkan seluruh hierarki kategori beserta level kedalaman */
        traverseDFS() {
            const result = [];
            const walk = (node, depth) => {
                result.push({ name: node.name, depth, isLeaf: node.isLeaf() });
                node.children.forEach((child) => walk(child, depth + 1));
            };
            walk(this.#root, 0);
            return result;
        }

        /** Menghitung jumlah buku per grup induk dalam pohon */
        getGroupCounts(books = []) {
            return this.#root.children.map((groupNode) => {
                const leafNames = this.getLeafNames(groupNode.name).map((n) => n.toLowerCase());
                const count = books.filter((b) => leafNames.includes(b.kategori.toLowerCase())).length;
                return {
                    group: groupNode.name,
                    categories: leafNames,
                    count
                };
            });
        }
    }

    ReadMate.Structures.CategoryNode = CategoryNode;
    ReadMate.Structures.CategoryTree = CategoryTree;
})(window);
