<?php
// =====================================================
//  CampusMart — api/login.php
//  POST { name, password } → { success, user }
// =====================================================
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(['error' => 'POST required'], 405);
}

$body = json_decode(file_get_contents('php://input'), true);
$name = isset($body['name']) ? trim($body['name']) : '';
$pass = isset($body['password']) ? trim($body['password']) : '';

if (!$name || !$pass) {
    jsonResponse(['success' => false, 'message' => 'Name and password required'], 400);
}

// Simple password check against the fixed access code "admin123"
// All users share the same access code — just like the original JS version
if ($pass !== 'admin123') {
    jsonResponse(['success' => false, 'message' => 'Incorrect access code'], 401);
}

// Upsert user (create if first login)
$db = getDB();
$stmt = $db->prepare("INSERT IGNORE INTO users (name, password) VALUES (?, ?)");
$stmt->bind_param('ss', $name, $pass);
$stmt->execute();
$stmt->close();
$db->close();

jsonResponse([
    'success' => true,
    'user' => [
        'name'    => $name,
        'initial' => strtoupper($name[0])
    ]
]);
