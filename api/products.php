<?php
// =====================================================
//  CampusMart — api/products.php
//  GET              → list all products
//  POST             → add a product
//  DELETE ?id=xxx   → delete a product (seller only)
// =====================================================
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];
$db = getDB();

// ---- GET: fetch all products ----
if ($method === 'GET') {
    $result = $db->query("SELECT * FROM products ORDER BY created_at DESC");
    $products = [];
    while ($row = $result->fetch_assoc()) {
        $row['price'] = (float)$row['price'];
        $row['created_at'] = (int)$row['created_at'];
        $products[] = $row;
    }
    $db->close();
    jsonResponse($products);
}

// ---- POST: add a product ----
if ($method === 'POST') {
    $body = json_decode(file_get_contents('php://input'), true);

    $id          = 'p' . time() . rand(100, 999);
    $name        = isset($body['name'])        ? trim($body['name'])        : '';
    $price       = isset($body['price'])       ? (float)$body['price']      : 0;
    $category    = isset($body['category'])    ? trim($body['category'])    : '';
    $condition   = isset($body['condition'])   ? trim($body['condition'])   : 'Good';
    $image       = isset($body['image'])       ? trim($body['image'])       : '';
    $description = isset($body['description']) ? trim($body['description']) : '';
    $seller      = isset($body['seller'])      ? trim($body['seller'])      : '';
    $contact     = isset($body['contact'])     ? trim($body['contact'])     : '';
    $created_at  = round(microtime(true) * 1000);

    if (!$name || !$category || !$description || !$seller || $price <= 0) {
        $db->close();
        jsonResponse(['error' => 'Missing required fields'], 400);
    }

    $valid_cats = ['books','electronics','furniture','gadgets','other'];
    if (!in_array($category, $valid_cats)) {
        $db->close();
        jsonResponse(['error' => 'Invalid category'], 400);
    }

    $stmt = $db->prepare("INSERT INTO products (id, name, price, category, `condition`, image, description, seller, contact, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)");
    $stmt->bind_param('ssdssssssi', $id, $name, $price, $category, $condition, $image, $description, $seller, $contact, $created_at);

    if ($stmt->execute()) {
        $stmt->close();
        $db->close();
        jsonResponse([
            'id' => $id, 'name' => $name, 'price' => $price,
            'category' => $category, 'condition' => $condition,
            'image' => $image, 'description' => $description,
            'seller' => $seller, 'contact' => $contact,
            'created_at' => $created_at
        ], 201);
    } else {
        $stmt->close();
        $db->close();
        jsonResponse(['error' => 'Failed to save product'], 500);
    }
}

// ---- DELETE: remove a product ----
if ($method === 'DELETE') {
    $id     = isset($_GET['id'])     ? $_GET['id']               : '';
    $seller = isset($_GET['seller']) ? trim($_GET['seller'])      : '';

    if (!$id || !$seller) {
        $db->close();
        jsonResponse(['error' => 'Product id and seller required'], 400);
    }

    // Only the original seller can delete
    $stmt = $db->prepare("DELETE FROM products WHERE id = ? AND seller = ?");
    $stmt->bind_param('ss', $id, $seller);
    $stmt->execute();
    $affected = $stmt->affected_rows;
    $stmt->close();
    $db->close();

    if ($affected > 0) {
        jsonResponse(['success' => true]);
    } else {
        jsonResponse(['error' => 'Not found or not your listing'], 403);
    }
}

$db->close();
jsonResponse(['error' => 'Method not allowed'], 405);
