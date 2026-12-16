-- =====================================================================
-- READMATE — Skema Database Relasional (MySQL / MariaDB)
-- Skema READMATE untuk MySQL / MariaDB lokal (XAMPP).
-- =====================================================================

CREATE DATABASE IF NOT EXISTS readmate_app_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE readmate_app_db;

-- 1. Tabel Pengguna (Admin & Anggota)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    username VARCHAR(80) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'member') NOT NULL DEFAULT 'member',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. Tabel Buku
CREATE TABLE IF NOT EXISTS books (
    id INT AUTO_INCREMENT PRIMARY KEY,
    judul VARCHAR(150) NOT NULL,
    penulis VARCHAR(100) NOT NULL,
    kategori VARCHAR(80) NOT NULL,
    stok INT NOT NULL DEFAULT 1,
    cover_url VARCHAR(255) DEFAULT '',
    deskripsi TEXT,
    reading_content LONGTEXT,
    preview_url VARCHAR(255) DEFAULT '',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 3. Tabel Peminjaman (Sirkulasi)
CREATE TABLE IF NOT EXISTS loans (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    book_id INT NOT NULL,
    status ENUM('Dipinjam', 'Dikembalikan') NOT NULL DEFAULT 'Dipinjam',
    borrowed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    returned_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_loans_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT fk_loans_book FOREIGN KEY (book_id) REFERENCES books(id)
);

-- 4. Tabel Reading Mission
CREATE TABLE IF NOT EXISTS missions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama_misi VARCHAR(150) NOT NULL,
    jenis_target ENUM('Penyelesaian buku', 'Jumlah buku kategori berbeda', 'Jumlah halaman') NOT NULL,
    nilai_target INT NOT NULL,
    poin INT NOT NULL DEFAULT 0,
    batas_waktu DATE NULL,
    deskripsi TEXT,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 5. Tabel Partisipasi Misi Anggota
CREATE TABLE IF NOT EXISTS member_missions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    mission_id INT NOT NULL,
    status ENUM('berjalan', 'selesai') NOT NULL DEFAULT 'berjalan',
    progress INT NOT NULL DEFAULT 0,
    joined_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completed_at DATETIME NULL,
    UNIQUE KEY uq_member_mission (user_id, mission_id),
    CONSTRAINT fk_mm_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT fk_mm_mission FOREIGN KEY (mission_id) REFERENCES missions(id)
);

-- 6. Tabel Buku Selesai Dibaca (Digital Reader)
CREATE TABLE IF NOT EXISTS completed_books (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    book_id INT NOT NULL,
    completed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_completed_book (user_id, book_id),
    CONSTRAINT fk_cb_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT fk_cb_book FOREIGN KEY (book_id) REFERENCES books(id)
);

-- 7. Tabel Log Aktivitas Membaca
CREATE TABLE IF NOT EXISTS reading_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    book_id INT NOT NULL,
    pages INT NOT NULL,
    note TEXT,
    activity_date DATE NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_rl_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT fk_rl_book FOREIGN KEY (book_id) REFERENCES books(id)
);

-- 8. Tabel Master Achievement / Badge
CREATE TABLE IF NOT EXISTS achievements (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(60) NOT NULL UNIQUE,
    title VARCHAR(100) NOT NULL,
    description VARCHAR(255) NOT NULL,
    icon VARCHAR(60) NOT NULL DEFAULT 'bi-award-fill',
    criteria_type ENUM('missions_completed', 'books_completed', 'pages_read') NOT NULL,
    threshold INT NOT NULL DEFAULT 1
);

-- 9. Tabel Badge yang Diperoleh Anggota
CREATE TABLE IF NOT EXISTS user_achievements (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    achievement_id INT NOT NULL,
    earned_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_user_achievement (user_id, achievement_id),
    CONSTRAINT fk_ua_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT fk_ua_ach FOREIGN KEY (achievement_id) REFERENCES achievements(id)
);
