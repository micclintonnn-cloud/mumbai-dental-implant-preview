<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PATCH, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$dsn = 'mysql:host=127.0.0.1;dbname=mumbai_dental_clinic;charset=utf8mb4';
$pdo = new PDO($dsn, 'root', '', [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
]);

$method = $_SERVER['REQUEST_METHOD'];
$id = $_GET['id'] ?? null;
$body = json_decode(file_get_contents('php://input') ?: '{}', true) ?? [];

if ($method === 'GET') {
    $stmt = $pdo->query('SELECT * FROM appointments ORDER BY created_at DESC');
    echo json_encode(['appointments' => $stmt->fetchAll()]);
    exit;
}

if ($method === 'POST') {
    $name = trim((string)($body['name'] ?? ''));
    $phone = trim((string)($body['phone'] ?? ''));
    if (strlen($name) < 2 || strlen(preg_replace('/\D/', '', $phone)) < 10) {
        http_response_code(400);
        echo json_encode(['error' => 'Valid name and 10-digit mobile number are required.']);
        exit;
    }

    $stmt = $pdo->prepare(
        'INSERT INTO appointments (name, phone, treatment, preferred_date, time_slot, notes, status, source)
         VALUES (:name, :phone, :treatment, :preferred_date, :time_slot, :notes, :status, :source)'
    );
    $stmt->execute([
        ':name' => $name,
        ':phone' => $phone,
        ':treatment' => $body['treatment'] ?? 'Dental Implants',
        ':preferred_date' => $body['preferredDate'] ?? date('Y-m-d'),
        ':time_slot' => $body['timeSlot'] ?? '11:00 AM',
        ':notes' => trim((string)($body['notes'] ?? '')),
        ':status' => $body['status'] ?? 'Pending',
        ':source' => $body['source'] ?? 'Website Form',
    ]);

    $newId = $pdo->lastInsertId();
    $created = $pdo->query("SELECT * FROM appointments WHERE id = " . (int)$newId)->fetch();
    http_response_code(201);
    echo json_encode(['appointment' => $created]);
    exit;
}

if ($method === 'PATCH' && $id) {
    $stmt = $pdo->prepare('UPDATE appointments SET status = :status WHERE id = :id');
    $stmt->execute([':status' => $body['status'] ?? 'Confirmed', ':id' => (int)$id]);
    $updated = $pdo->prepare('SELECT * FROM appointments WHERE id = :id');
    $updated->execute([':id' => (int)$id]);
    echo json_encode(['appointment' => $updated->fetch()]);
    exit;
}

if ($method === 'DELETE' && $id) {
    $stmt = $pdo->prepare('DELETE FROM appointments WHERE id = :id');
    $stmt->execute([':id' => (int)$id]);
    echo json_encode(['deletedId' => $id]);
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Method not allowed']);
