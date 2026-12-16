<?php
declare(strict_types=1);

const READMATE_DB_HOST = '127.0.0.1';
const READMATE_DB_PORT = '3306';
const READMATE_DB_NAME = 'readmate_app_db';
const READMATE_DB_USER = 'root';
const READMATE_DB_PASSWORD = '';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function respond(int $status, bool $success, $data = null, ?string $error = null): void
{
    http_response_code($status);
    echo json_encode(
        ['success' => $success, 'data' => $data, 'error' => $error],
        JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE
    );
    exit;
}

if (!in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true)) {
    respond(403, false, null, 'API READMATE hanya dapat digunakan dari komputer lokal.');
}

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '') {
    $originHost = parse_url($origin, PHP_URL_HOST);
    $requestHost = preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? '');
    if (!$originHost || strcasecmp($originHost, $requestHost) !== 0) {
        respond(403, false, null, 'Permintaan lintas situs tidak diizinkan.');
    }
}

$tableColumns = [
    'users' => ['id', 'nama', 'username', 'password', 'role', 'created_at', 'updated_at'],
    'books' => ['id', 'judul', 'penulis', 'kategori', 'stok', 'cover_url', 'deskripsi', 'reading_content', 'preview_url', 'created_at', 'updated_at'],
    'loans' => ['id', 'user_id', 'book_id', 'status', 'borrowed_at', 'returned_at', 'created_at', 'updated_at'],
    'missions' => ['id', 'nama_misi', 'jenis_target', 'nilai_target', 'poin', 'batas_waktu', 'deskripsi', 'is_active', 'created_at', 'updated_at'],
    'member_missions' => ['id', 'user_id', 'mission_id', 'status', 'progress', 'joined_at', 'completed_at'],
    'completed_books' => ['id', 'user_id', 'book_id', 'completed_at'],
    'reading_logs' => ['id', 'user_id', 'book_id', 'pages', 'note', 'activity_date', 'created_at', 'updated_at'],
    'achievements' => ['id', 'code', 'title', 'description', 'icon', 'criteria_type', 'threshold'],
    'user_achievements' => ['id', 'user_id', 'achievement_id', 'earned_at']
];

$deleteOrder = [
    'user_achievements', 'completed_books', 'reading_logs', 'member_missions',
    'loans', 'achievements', 'missions', 'books', 'users'
];
$insertOrder = [
    'users', 'books', 'missions', 'achievements', 'loans',
    'member_missions', 'completed_books', 'reading_logs', 'user_achievements'
];

function connectDatabase(): PDO
{
    $host = getenv('READMATE_DB_HOST') ?: READMATE_DB_HOST;
    $port = getenv('READMATE_DB_PORT') ?: READMATE_DB_PORT;
    $name = getenv('READMATE_DB_NAME') ?: READMATE_DB_NAME;
    $user = getenv('READMATE_DB_USER') ?: READMATE_DB_USER;
    $password = getenv('READMATE_DB_PASSWORD');
    if ($password === false) {
        $password = READMATE_DB_PASSWORD;
    }

    return new PDO(
        "mysql:host={$host};port={$port};dbname={$name};charset=utf8mb4",
        $user,
        $password,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false
        ]
    );
}

function loadDatabase(PDO $pdo, array $tableColumns): ?array
{
    $database = [];
    foreach ($tableColumns as $table => $_columns) {
        $database[$table] = $pdo->query("SELECT * FROM `{$table}` ORDER BY id")->fetchAll();
    }

    if (!$database['users'] || !$database['books']) {
        return null;
    }

    foreach ($database['missions'] as &$mission) {
        $mission['is_active'] = (bool) $mission['is_active'];
    }
    unset($mission);

    return $database;
}

function saveDatabase(
    PDO $pdo,
    array $database,
    array $tableColumns,
    array $deleteOrder,
    array $insertOrder
): void {
    foreach ($tableColumns as $table => $_columns) {
        if (!isset($database[$table]) || !is_array($database[$table]) || !array_is_list($database[$table])) {
            throw new InvalidArgumentException("Data tabel {$table} tidak valid.");
        }
    }

    $pdo->beginTransaction();
    try {
        foreach ($deleteOrder as $table) {
            $pdo->exec("DELETE FROM `{$table}`");
        }

        foreach ($insertOrder as $table) {
            $columns = $tableColumns[$table];
            $quotedColumns = array_map(static fn(string $column): string => "`{$column}`", $columns);
            $placeholders = array_fill(0, count($columns), '?');
            $statement = $pdo->prepare(
                "INSERT INTO `{$table}` (" . implode(', ', $quotedColumns) . ') VALUES (' .
                implode(', ', $placeholders) . ')'
            );

            foreach ($database[$table] as $row) {
                if (!is_array($row) || !isset($row['id'])) {
                    throw new InvalidArgumentException("Baris tabel {$table} tidak memiliki ID yang valid.");
                }

                $values = [];
                foreach ($columns as $column) {
                    if ($column === 'is_active') {
                        $values[] = !empty($row[$column]) ? 1 : 0;
                    } elseif ($column === 'batas_waktu' && empty($row[$column])) {
                        $values[] = null;
                    } else {
                        $values[] = $row[$column] ?? null;
                    }
                }
                $statement->execute($values);
            }
        }

        $pdo->commit();
    } catch (Throwable $error) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $error;
    }
}

$action = $_GET['action'] ?? '';
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($action === 'bootstrap' && $method === 'GET') {
    try {
        respond(200, true, loadDatabase(connectDatabase(), $tableColumns));
    } catch (PDOException $error) {
        error_log('READMATE MySQL bootstrap error: ' . $error->getMessage());
        $message = $error->getCode() === '42S02'
            ? 'Tabel database READMATE belum tersedia. Impor database/schema.sql melalui phpMyAdmin.'
            : 'Koneksi MySQL gagal. Pastikan MySQL XAMPP aktif dan konfigurasi database sudah benar.';
        respond(503, false, null, $message);
    } catch (Throwable $error) {
        error_log('READMATE bootstrap error: ' . $error->getMessage());
        respond(500, false, null, 'Data database READMATE gagal dimuat.');
    }
}

if ($action === 'saveAll' && $method === 'POST') {
    try {
        $database = json_decode(file_get_contents('php://input'), true, 512, JSON_THROW_ON_ERROR);
        if (!is_array($database)) {
            throw new InvalidArgumentException('Format data database tidak valid.');
        }
        saveDatabase(connectDatabase(), $database, $tableColumns, $deleteOrder, $insertOrder);
        respond(200, true, true);
    } catch (JsonException | InvalidArgumentException $error) {
        respond(400, false, null, $error->getMessage());
    } catch (PDOException $error) {
        error_log('READMATE MySQL save error: ' . $error->getMessage());
        $message = $error->getCode() === '42S02'
            ? 'Tabel database READMATE belum tersedia. Impor database/schema.sql melalui phpMyAdmin.'
            : 'Data gagal disimpan ke MySQL. Perubahan tidak diterapkan.';
        respond(503, false, null, $message);
    } catch (Throwable $error) {
        error_log('READMATE save error: ' . $error->getMessage());
        respond(500, false, null, 'Data database READMATE gagal disimpan.');
    }
}

if ($action === 'clear' && $method === 'POST') {
    try {
        $pdo = connectDatabase();
        $pdo->beginTransaction();
        foreach ($deleteOrder as $table) {
            $pdo->exec("DELETE FROM `{$table}`");
        }
        $pdo->commit();
        respond(200, true, true);
    } catch (PDOException $error) {
        if (isset($pdo) && $pdo->inTransaction()) {
            $pdo->rollBack();
        }
        error_log('READMATE MySQL reset error: ' . $error->getMessage());
        respond(503, false, null, 'Data demo gagal direset. Tidak ada perubahan yang diterapkan.');
    }
}

respond(404, false, null, 'Endpoint API READMATE tidak ditemukan.');
