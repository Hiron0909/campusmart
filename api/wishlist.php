<?php
// =====================================================
//  CampusMart — api/wishlist.php
//  GET  ?user=name          → get wishlist ids
//  POST { user, productId } → toggle wishlist item
// =====================================================
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];
$db = getDB();

// ---- GET: fetch wishlist for a user ----
if ($method === 'GET') {
    $user = isset($_GET['user']) ? trim($_GET['user']) : '';
    if (!$user) {
        $db->close();
        jsonResponse([]);
    }

    $stmt = $db->prepare("SELECT product_id FROM wishlist WHERE username = ?");
    $stmt->bind_param('s', $user);
    $stmt->execute();
    $result = $stmt->get_result();
    $ids = [];
    while ($row = $result->fetch_assoc()) {
        $ids[] = $row['product_id'];
    }
    $stmt->close();
    $db->close();
    jsonResponse($ids);
}

// ---- POST: toggle wishlist item ----
if ($method === 'POST') {
    $body      = json_decode(file_get_contents('php://input'), true);
    $user      = isset($body['user'])      ? trim($body['user'])      : '';
    $productId = isset($body['productId']) ? trim($body['productId']) : '';

    if (!$user || !$productId) {
        $db->close();
        jsonResponse(['error' => 'user and productId required'], 400);
    }

    // Check if already wishlisted
    $stmt = $db->prepare("SELECT id FROM wishlist WHERE username = ? AND product_id = ?");
    $stmt->bind_param('ss', $user, $productId);
    $stmt->execute();
    $stmt->store_result();
    $exists = $stmt->num_rows > 0;
    $stmt->close();

    if ($exists) {
        // Remove
        $stmt = $db->prepare("DELETE FROM wishlist WHERE username = ? AND product_id = ?");
        $stmt->bind_param('ss', $user, $productId);
        $stmt->execute();
        $stmt->close();
        $db->close();
        jsonResponse(['action' => 'removed']);
    } else {
        // Add
        $stmt = $db->prepare("INSERT IGNORE INTO wishlist (username, product_id) VALUES (?, ?)");
        $stmt->bind_param('ss', $user, $productId);
        $stmt->execute();
        $stmt->close();
        $db->close();
        jsonResponse(['action' => 'added']);
    }
}

$db->close();
jsonResponse(['error' => 'Method not allowed'], 405);
