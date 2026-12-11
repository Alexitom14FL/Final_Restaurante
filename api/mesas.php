<?php
// API CRUD para Mesas (GET, POST, PUT, DELETE)
require_once __DIR__ . '/cors.php';

$pdo = conectar();
$metodo = $_SERVER['REQUEST_METHOD'];

// 1. LISTAR MESAS
if ($metodo === 'GET') {
    $stmt = $pdo->query('SELECT id, nombre, capacidad, tipo, zona, estado FROM mesas ORDER BY id ASC');
    $mesas = $stmt->fetchAll();

    foreach ($mesas as &$m) {
        $m['id'] = (int) $m['id'];
        $m['capacidad'] = (int) $m['capacidad'];
    }

    echo json_encode($mesas);
    exit();
}

$datos = json_decode(file_get_contents('php://input'), true);
if (!is_array($datos)) {
    $datos = [];
}

// 2. CREAR MESA
if ($metodo === 'POST') {
    $nombre = trim($datos['nombre'] ?? '');
    $capacidad = (int) ($datos['capacidad'] ?? 0);
    $tipo = trim($datos['tipo'] ?? 'cuadrada');
    $zona = trim($datos['zona'] ?? 'Interior');
    $estado = trim($datos['estado'] ?? 'disponible');

    if ($nombre === '' || $capacidad <= 0) {
        http_response_code(422);
        echo json_encode(['success' => false, 'message' => 'El nombre y la capacidad son obligatorios.']);
        exit();
    }

    $check = $pdo->prepare('SELECT id FROM mesas WHERE nombre = ?');
    $check->execute([$nombre]);
    if ($check->fetch()) {
        http_response_code(422);
        echo json_encode(['success' => false, 'message' => 'Ya existe una mesa con ese nombre.']);
        exit();
    }

    $stmt = $pdo->prepare('INSERT INTO mesas (nombre, capacidad, tipo, zona, estado) VALUES (?, ?, ?, ?, ?)');
    $stmt->execute([$nombre, $capacidad, $tipo, $zona, $estado]);

    $nuevoId = (int) $pdo->lastInsertId();
    $stmt2 = $pdo->prepare('SELECT id, nombre, capacidad, tipo, zona, estado FROM mesas WHERE id = ?');
    $stmt2->execute([$nuevoId]);
    $creada = $stmt2->fetch();
    $creada['id'] = (int) $creada['id'];
    $creada['capacidad'] = (int) $creada['capacidad'];

    http_response_code(201);
    echo json_encode(['success' => true, 'message' => 'Mesa registrada correctamente', 'data' => $creada]);
    exit();
}

// 3. ACTUALIZAR MESA O CAMBIAR ESTADO DE MANTENIMIENTO
if ($metodo === 'PUT') {
    $id = (int) ($_GET['id'] ?? ($datos['id'] ?? 0));
    $nombreParam = trim($_GET['nombre'] ?? '');

    if ($id > 0) {
        $stmtActual = $pdo->prepare('SELECT * FROM mesas WHERE id = ?');
        $stmtActual->execute([$id]);
    } else {
        $stmtActual = $pdo->prepare('SELECT * FROM mesas WHERE nombre = ?');
        $stmtActual->execute([$nombreParam]);
    }

    $actual = $stmtActual->fetch();
    if (!$actual) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Mesa no encontrada']);
        exit();
    }

    $nombre = trim($datos['nombre'] ?? $actual['nombre']);
    $capacidad = (int) ($datos['capacidad'] ?? $actual['capacidad']);
    $tipo = trim($datos['tipo'] ?? $actual['tipo']);
    $zona = trim($datos['zona'] ?? $actual['zona']);
    $estado = trim($datos['estado'] ?? $actual['estado']);

    $stmt = $pdo->prepare('UPDATE mesas SET nombre = ?, capacidad = ?, tipo = ?, zona = ?, estado = ? WHERE id = ?');
    $stmt->execute([$nombre, $capacidad, $tipo, $zona, $estado, $actual['id']]);

    $stmt2 = $pdo->prepare('SELECT id, nombre, capacidad, tipo, zona, estado FROM mesas WHERE id = ?');
    $stmt2->execute([$actual['id']]);
    $actualizada = $stmt2->fetch();
    $actualizada['id'] = (int) $actualizada['id'];
    $actualizada['capacidad'] = (int) $actualizada['capacidad'];

    echo json_encode(['success' => true, 'message' => 'Mesa actualizada correctamente', 'data' => $actualizada]);
    exit();
}

// 4. ELIMINAR MESA
if ($metodo === 'DELETE') {
    $id = (int) ($_GET['id'] ?? ($datos['id'] ?? 0));
    $stmt = $pdo->prepare('DELETE FROM mesas WHERE id = ?');
    $stmt->execute([$id]);

    if ($stmt->rowCount() === 0) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Mesa no encontrada']);
        exit();
    }

    echo json_encode(['success' => true, 'message' => 'Mesa eliminada correctamente']);
    exit();
}
?>
