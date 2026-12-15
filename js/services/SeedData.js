/**
 * SeedData.js
 * ------------------------------------------------------------------
 * Data awal (initial state) READMATE yang selaras dengan struktur tabel database SQL.
 * Memuat akun demo (admin & member1), katalog 10 buku lengkap dengan isi bacaan digital,
 * reading mission, achievement badge, dan riwayat awal.
 */
(function (global) {
    'use strict';

    const ReadMate = (global.ReadMate = global.ReadMate || {});
    ReadMate.Services = ReadMate.Services || {};

    function createInitialDatabase() {
        return {
            users: [
                {
                    id: 1,
                    nama: 'Admin READMATE',
                    username: 'admin',
                    password: 'admin123',
                    role: 'admin',
                    created_at: '2026-11-16 09:43:18',
                    updated_at: '2026-11-16 09:43:18'
                },
                {
                    id: 2,
                    nama: 'Ari Member',
                    username: 'member1',
                    password: 'member123',
                    role: 'member',
                    created_at: '2026-11-16 09:43:18',
                    updated_at: '2026-11-16 09:43:18'
                }
            ],
            books: [
                {
                    id: 1,
                    judul: 'Laskar Pelangi',
                    penulis: 'Andrea Hirata',
                    kategori: 'Fiksi',
                    stok: 3,
                    cover_url: 'assets/images/covers/laskar-pelangi.svg',
                    deskripsi: 'Kisah inspiratif tentang semangat belajar anak-anak Belitung yang tak pernah padam meski dalam keterbatasan.',
                    reading_content: [
                        'Pagi itu langit Belitung memantulkan warna keemasan di atas atap seng SD Muhammadiyah yang miring. Sepuluh anak berdiri rapi di halaman berpasir, menunggu satu murid lagi agar sekolah mereka tidak jadi ditutup.',
                        'Bu Muslimah tersenyum lembut sambil merapikan daftar absen di tangannya. Bagi anak-anak Laskar Pelangi, ruang kelas sederhana itu bukan sekadar bangunan tua, melainkan gerbang menuju mimpi-mimpi besar yang melampaui pulau kecil mereka.',
                        'Di sela pelajaran berhitung dan membaca puisi, Ikal, Lintang, dan Mahar belajar bahwa ilmu pengetahuan selalu menemukan jalan bagi siapa saja yang mau menjaga rasa ingin tahu dan persahabatan.'
                    ].join('\n\n'),
                    preview_url: '',
                    created_at: '2026-11-16 09:43:19',
                    updated_at: '2026-11-16 09:43:19'
                },
                {
                    id: 2,
                    judul: 'Atomic Habits',
                    penulis: 'James Clear',
                    kategori: 'Self Development',
                    stok: 2,
                    cover_url: 'assets/images/covers/atomic-habits.svg',
                    deskripsi: 'Cara membangun kebiasaan baik yang konsisten melalui perubahan kecil sebesar 1% setiap hari.',
                    reading_content: [
                        'Perubahan besar sering kali bukan berasal dari satu keputusan dramatis, melainkan dari ratusan kebiasaan kecil yang diulang dengan sabar setiap hari. Jika Anda menjadi 1 persen lebih baik setiap hari selama setahun, hasilnya berlipat ganda secara luar biasa.',
                        'Alih-alih hanya terpaku pada target akhir, fokuslah pada sistem yang membentuk rutinitas harian Anda. Jadikan kebiasaan baik terlihat jelas, menarik, mudah dilakukan, dan memuaskan.',
                        'Mulailah membaca cukup lima halaman sebelum tidur atau menyiapkan buku di atas meja belajar. Identitas baru sebagai seorang pembelajar terbentuk dari bukti-bukti kecil yang Anda kumpulkan hari ini.'
                    ].join('\n\n'),
                    preview_url: '',
                    created_at: '2026-11-16 09:43:19',
                    updated_at: '2026-11-16 09:43:19'
                },
                {
                    id: 3,
                    judul: 'Sapiens',
                    penulis: 'Yuval Noah Harari',
                    kategori: 'Sejarah',
                    stok: 4,
                    cover_url: 'assets/images/covers/sapiens.svg',
                    deskripsi: 'Perjalanan panjang umat manusia dari era pemburu-pengumpul hingga revolusi sains dan teknologi modern.',
                    reading_content: [
                        'Sekitar tujuh puluh ribu tahun lalu, Homo sapiens masih menjadi salah satu spesies biasa di sudut Afrika Timur. Namun sebuah lonjakan kemampuan berbahasa mengubah segalanya melalui Revolusi Kognitif.',
                        'Kemampuan bekerja sama secara fleksibel dalam jumlah besar memungkinkan manusia membangun kota, sistem perdagangan, ilmu pengetahuan, hingga peradaban digital yang saling terhubung hari ini.',
                        'Memahami sejarah panjang tersebut membantu kita melihat masa depan teknologi dengan lebih bijaksana dan kritis.'
                    ].join('\n\n'),
                    preview_url: '',
                    created_at: '2026-11-16 09:43:19',
                    updated_at: '2026-11-16 09:43:19'
                },
                {
                    id: 4,
                    judul: 'Clean Code',
                    penulis: 'Robert C. Martin',
                    kategori: 'Teknologi',
                    stok: 1,
                    cover_url: 'assets/images/covers/clean-code.svg',
                    deskripsi: 'Panduan menulis kode berorientasi objek yang rapi, modular, mudah dipahami, dan mudah dirawat.',
                    reading_content: [
                        'Kode dibaca jauh lebih sering daripada ditulis. Penamaan kelas, metode, dan variabel yang bermakna membuat anggota tim lain memahami maksud program hanya dalam hitungan detik tanpa menebak-nebak.',
                        'Dalam Pemrograman Berorientasi Objek, pisahkan tanggung jawab tiap kelas secara jelas: model menjaga enkapsulasi data, service mengatur logika bisnis, dan view menangani tampilan antarmuka.',
                        'Fungsi yang baik sebaiknya ringkas, melakukan satu tugas dengan tuntas, dan bebas dari duplikasi logika yang tidak perlu.'
                    ].join('\n\n'),
                    preview_url: '',
                    created_at: '2026-11-16 09:43:19',
                    updated_at: '2026-11-16 09:43:19'
                },
                {
                    id: 5,
                    judul: 'Surat dari Hutan Awan',
                    penulis: 'Nadia Prameswari',
                    kategori: 'Fantasi',
                    stok: 5,
                    cover_url: 'assets/images/covers/hutan-awan.svg',
                    deskripsi: 'Petualangan magis seorang kurir muda yang mengantarkan surat-surat rahasia melintasi hutan berkabut di atas awan.',
                    reading_content: [
                        'Kabut pagi selalu turun tepat ketika lonceng pos di Lembah Cemara berdentang enam kali. Kirana menaruh tas kulit berisi amplop berlilin biru ke bahunya, lalu melangkah ke jembatan kayu yang menghubungkan bukit dengan Hutan Awan.',
                        'Konon, pepohonan di Hutan Awan hanya mengizinkan orang yang jujur membaca arah angin. Setiap daun menyimpan gema suara dari pengirim surat yang merindukan balasan.',
                        'Ketika sebuah surat tanpa nama pengirim terjatuh di akarnya, Kirana menyadari perjalanan kali ini akan menuntunnya pada sejarah desanya sendiri.'
                    ].join('\n\n'),
                    preview_url: '',
                    created_at: '2026-11-16 09:43:19',
                    updated_at: '2026-11-16 09:43:19'
                },
                {
                    id: 6,
                    judul: 'Kedai Waktu Pukul Lima',
                    penulis: 'Raka Mahendra',
                    kategori: 'Fiksi Petualangan',
                    stok: 3,
                    cover_url: 'assets/images/covers/kedai-waktu.svg',
                    deskripsi: 'Sebuah kedai kopi tua di ujung stasiun yang hanya terbuka tepat pukul lima sore bagi para pencari kesempatan kedua.',
                    reading_content: [
                        'Jarum jam stasiun bergetar pelan menuju angka lima ketika lampu kuning hangat di balik jendela kayu itu menyala. Aroma kayu manis dan kopi tubruk menyapa siapa saja yang kelelahan mengejar kereta terakhir.',
                        'Di meja pojok, sebuah buku catatan bersampul kulit menunggu untuk ditulisi satu kenangan yang ingin dipahami ulang.',
                        'Bima duduk dan mulai menuliskan penyesalannya, tanpa menyangka pelayan kedai itu akan menyerahkan secangkir teh beserta peta menuju masa lalunya.'
                    ].join('\n\n'),
                    preview_url: '',
                    created_at: '2026-11-16 09:43:19',
                    updated_at: '2026-11-16 09:43:19'
                },
                {
                    id: 7,
                    judul: 'Peta Bintang Nara',
                    penulis: 'Dimas Adikara',
                    kategori: 'Fiksi Ilmiah',
                    stok: 3,
                    cover_url: 'assets/images/covers/peta-bintang-nara.svg',
                    deskripsi: 'Nara menemukan peta langit tua di loteng observatorium kakeknya, lengkap dengan satu rasi bintang yang tidak pernah tercatat.',
                    reading_content: [
                        'Nara menemukan gulungan peta di loteng observatorium kakeknya. Titik-titik di sana membentuk rasi yang tak ada dalam buku astronomi. Kakek hanya berpesan agar Nara mengamati langit pada malam paling cerah. Bersama Sita dan Jo, ia merakit teleskop dari lensa bekas dan menunggu bintang pertama muncul.',
                        'Mereka mencatat posisi cahaya selama beberapa malam. Rasi itu selalu bergeser sedikit, seolah sedang menunjukkan arah. Dari puncak bukit, ketiganya menemukan bahwa titik terakhir sejajar dengan kubah observatorium lama. Di sana tersimpan catatan kakek tentang hujan meteor yang pernah ia saksikan bersama Nara kecil.',
                        'Nara menyadari kakeknya tak lagi kuat naik ke bukit, jadi ia membawa teleskop ke halaman rumah. Mereka mengundang tetangga untuk melihat hujan meteor bersama. Ketika garis-garis cahaya melintas, kakek menceritakan nama rasi buatannya: Penjaga Harapan.'
                    ].join('\n\n'),
                    preview_url: '',
                    created_at: '2026-11-16 09:43:19',
                    updated_at: '2026-11-16 09:43:19'
                },
                {
                    id: 8,
                    judul: 'Rahasia Perpustakaan Senja',
                    penulis: 'Alya Wening',
                    kategori: 'Misteri',
                    stok: 2,
                    cover_url: 'assets/images/covers/perpustakaan-senja.svg',
                    deskripsi: 'Di perpustakaan tua yang hanya buka saat matahari terbenam, Aruna menemukan buku-buku yang menyimpan pesan rahasia di sela halamannya.',
                    reading_content: [
                        'Aruna membantu Pak Seno merapikan perpustakaan tua setiap sore. Suatu hari sebuah buku jatuh dari rak dan terbuka pada halaman berisi teka-teki: Aku menyimpan suara, tetapi tak pernah berbicara. Petunjuk berikutnya tersembunyi pada buku-buku yang dipinjam puluhan tahun lalu.',
                        'Setiap buku menyimpan secarik pesan dari pembaca lama. Pesan-pesan itu membentuk petunjuk menuju dinding di belakang rak cerita perjalanan. Pak Seno menekan sebuah ukiran kecil, lalu rak bergeser perlahan. Di baliknya ada ruang baca mungil dengan jendela menghadap matahari terbenam.',
                        'Aruna membaca surat terakhir dengan suara lantang. Isinya meminta siapa pun yang menemukan ruang itu untuk menjaga perpustakaan tetap terbuka bagi semua orang. Ketika senja tiba, ruang tersembunyi itu penuh tawa dan cerita baru.'
                    ].join('\n\n'),
                    preview_url: '',
                    created_at: '2026-11-16 09:43:19',
                    updated_at: '2026-11-16 09:43:19'
                },
                {
                    id: 9,
                    judul: 'Belajar Informatika',
                    penulis: 'Tim Dosen MI',
                    kategori: 'Informatic',
                    stok: 1,
                    cover_url: '',
                    deskripsi: 'Pengantar algoritma, struktur data Tree & List, serta Pemrograman Berorientasi Objek untuk mahasiswa Manajemen Informatika.',
                    reading_content: [
                        'Pemrograman Berorientasi Objek (OOP) memodelkan sistem dunia nyata menjadi objek-objek yang memiliki atribut dan perilaku. Tiga pilar utama yang wajib dikuasai adalah Encapsulation, Inheritance, dan Polymorphism.',
                        'Encapsulation membungkus data sensitif dengan akses private/protected serta menyediakan getter dan setter untuk menjaga integritas nilai atribut.',
                        'Struktur data seperti Linked List dan Tree membantu pengelolaan koleksi data menjadi terstruktur, efisien untuk pencarian hierarkis, serta mudah diurutkan dengan algoritma seperti QuickSort.'
                    ].join('\n\n'),
                    preview_url: '',
                    created_at: '2026-11-16 10:18:27',
                    updated_at: '2026-11-16 10:18:27'
                },
                {
                    id: 10,
                    judul: 'Cinderella',
                    penulis: 'Perrault Classic',
                    kategori: 'romance',
                    stok: 1,
                    cover_url: '',
                    deskripsi: 'Kisah klasik tentang ketulusan hati Cinderella, sepatu kaca, dan pesta dansa istana kerajaan.',
                    reading_content: [
                        'Di sebuah rumah megah yang sunyi, Cinderella tetap menjaga kebaikan hatinya meski setiap hari harus menyelesaikan pekerjaan rumah dari pagi hingga larut malam.',
                        'Ketika undangan pesta dansa kerajaan tiba, bantuan tak terduga datang mengubah malam yang sunyi menjadi kenangan penuh keajaiban hingga dentang jam kedua belas.'
                    ].join('\n\n'),
                    preview_url: '',
                    created_at: '2026-11-16 14:39:35',
                    updated_at: '2026-11-16 14:39:35'
                }
            ],
            loans: [],
            missions: [
                {
                    id: 1,
                    nama_misi: 'One Book Challenge',
                    jenis_target: 'Penyelesaian buku',
                    nilai_target: 1,
                    poin: 50,
                    batas_waktu: '2027-06-30',
                    deskripsi: 'Tandai selesai satu buku dari pembaca digital dalam periode tantangan.',
                    is_active: true,
                    created_at: '2026-11-16 09:43:19',
                    updated_at: '2026-11-16 09:43:19'
                },
                {
                    id: 2,
                    nama_misi: 'Explore Different Categories',
                    jenis_target: 'Jumlah buku kategori berbeda',
                    nilai_target: 3,
                    poin: 100,
                    batas_waktu: '2027-06-30',
                    deskripsi: 'Tandai selesai tiga buku dari kategori berbeda melalui pembaca digital.',
                    is_active: true,
                    created_at: '2026-11-16 09:43:19',
                    updated_at: '2026-11-16 09:43:19'
                },
                {
                    id: 3,
                    nama_misi: 'Page Hunter',
                    jenis_target: 'Jumlah halaman',
                    nilai_target: 500,
                    poin: 75,
                    batas_waktu: '2027-06-30',
                    deskripsi: 'Catat aktivitas membaca hingga mencapai akumulasi 500 halaman.',
                    is_active: true,
                    created_at: '2026-11-16 09:43:19',
                    updated_at: '2026-11-16 09:43:19'
                }
            ],
            member_missions: [
                {
                    id: 1,
                    user_id: 2,
                    mission_id: 1,
                    status: 'selesai',
                    progress: 1,
                    joined_at: '2026-11-16 10:20:00',
                    completed_at: '2026-11-16 10:27:43'
                }
            ],
            completed_books: [
                {
                    id: 1,
                    user_id: 2,
                    book_id: 1,
                    completed_at: '2026-11-16 10:27:43'
                }
            ],
            reading_logs: [],
            achievements: [
                {
                    id: 1,
                    code: 'first_mission',
                    title: 'First Mission',
                    description: 'Selesaikan minimal satu misi membaca.',
                    icon: 'bi-award-fill',
                    criteria_type: 'missions_completed',
                    threshold: 1
                },
                {
                    id: 2,
                    code: 'book_explorer',
                    title: 'Book Explorer',
                    description: 'Tandai selesai minimal lima buku dari pembaca digital.',
                    icon: 'bi-compass-fill',
                    criteria_type: 'books_completed',
                    threshold: 5
                },
                {
                    id: 3,
                    code: 'reading_enthusiast',
                    title: 'Reading Enthusiast',
                    description: 'Selesaikan minimal sepuluh misi membaca.',
                    icon: 'bi-fire',
                    criteria_type: 'missions_completed',
                    threshold: 10
                },
                {
                    id: 4,
                    code: 'page_master',
                    title: 'Page Master',
                    description: 'Catat minimal 500 halaman membaca.',
                    icon: 'bi-journal-check',
                    criteria_type: 'pages_read',
                    threshold: 500
                }
            ],
            user_achievements: [
                {
                    id: 1,
                    user_id: 2,
                    achievement_id: 1,
                    earned_at: '2026-11-16 10:27:43'
                }
            ]
        };
    }

    ReadMate.Services.createInitialDatabase = createInitialDatabase;
})(window);
