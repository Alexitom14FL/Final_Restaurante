<?php
// API CRUD para Platos (GET, POST, PUT, DELETE)
require_once __DIR__ . '/cors.php';

$pdo = conectar();
$metodo = $_SERVER['REQUEST_METHOD'];

// 1. LISTAR PLATOS O BUSCAR UNO POR ID
if ($metodo === 'GET') {
    if (isset($_GET['id'])) {
        $stmt = $pdo->prepare('SELECT id, nombre, descripcion AS `desc`, precio, categoria, img, popular, estado FROM platos WHERE id = ?');
        $stmt->execute([$_GET['id']]);
        $plato = $stmt->fetch();

        if (!$plato) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Plato no encontrado']);
            exit();
        }

        $plato['id'] = (int) $plato['id'];
        $plato['precio'] = (float) $plato['precio'];
        $plato['popular'] = (bool) $plato['popular'];
        echo json_encode($plato);
        exit();
    }

    // Traer todos los platos activos ordenados por id
    $stmt = $pdo->query('SELECT id, nombre, descripcion AS `desc`, precio, categoria, img, popular, estado FROM platos WHERE estado = 1 ORDER BY id ASC');
    $lista = $stmt->fetchAll();

    foreach ($lista as &$p) {
        $p['id'] = (int) $p['id'];
        $p['precio'] = (float) $p['precio'];
        $p['popular'] = (bool) $p['popular'];
    }

    echo json_encode($lista);
    exit();
}

// Leer datos JSON enviados desde React
$datos = json_decode(file_get_contents('php://input'), true);
if (!is_array($datos)) {
    $datos = [];
}

// 2. REGISTRAR PLATO O RESTAURAR CARTA ORIGINAL
if ($metodo === 'POST') {
    // Opción para restaurar la carta desde data/platos.json
    if (isset($datos['action']) && $datos['action'] === 'restaurar') {
        $archivo = __DIR__ . '/data/platos.json';
        $semilla = json_decode(file_get_contents($archivo), true);

        $pdo->exec('DELETE FROM platos');
        $insert = $pdo->prepare('INSERT INTO platos (id, nombre, descripcion, precio, categoria, img, popular, estado, fechaRegistro) VALUES (?, ?, ?, ?, ?, ?, ?, 1, CURDATE())');
        foreach ($semilla as $item) {
            $insert->execute([
                $item['id'],
                $item['nombre'],
                $item['desc'],
                $item['precio'],
                $item['categoria'],
                $item['img'],
                !empty($item['popular']) ? 1 : 0,
            ]);
        }

        $stmt = $pdo->query('SELECT id, nombre, descripcion AS `desc`, precio, categoria, img, popular, estado FROM platos ORDER BY id ASC');
        $lista = $stmt->fetchAll();
        foreach ($lista as &$p) {
            $p['id'] = (int) $p['id'];
            $p['precio'] = (float) $p['precio'];
            $p['popular'] = (bool) $p['popular'];
        }
        echo json_encode(['success' => true, 'message' => 'Carta restaurada correctamente', 'data' => $lista]);
        exit();
    }

    try {
        $nombre = trim($datos['nombre'] ?? '');
        $desc = trim($datos['desc'] ?? '');
        $precio = $datos['precio'] ?? '';
        $categoria = trim($datos['categoria'] ?? '');
        $img = trim($datos['img'] ?? '');
        $popular = !empty($datos['popular']) ? 1 : 0;

        // Validaciones básicas tipo Laravel (422)
        $errores = [];
        if ($nombre === '') $errores['nombre'][] = 'El nombre del plato es obligatorio.';
        if ($desc === '') $errores['desc'][] = 'La descripción es obligatoria.';
        if ($precio === '' || !is_numeric($precio) || $precio <= 0) $errores['precio'][] = 'El precio debe ser mayor a 0.';
        if ($categoria === '') $errores['categoria'][] = 'La categoría es obligatoria.';

        // Verificar que no se repita el nombre
        if ($nombre !== '') {
            $check = $pdo->prepare('SELECT id FROM platos WHERE nombre = ?');
            $check->execute([$nombre]);
            if ($check->fetch()) {
                $errores['nombre'][] = 'Ya existe un plato con ese nombre.';
            }
        }

        if (!empty($errores)) {
            http_response_code(422);
            echo json_encode(['success' => false, 'message' => 'Errores de validación', 'errors' => $errores]);
            exit();
        }

        // Guardar el nuevo plato
        $stmt = $pdo->prepare('INSERT INTO platos (nombre, descripcion, precio, categoria, img, popular, estado, fechaRegistro) VALUES (?, ?, ?, ?, ?, ?, 1, CURDATE())');
        $stmt->execute([$nombre, $desc, (float) $precio, $categoria, $img, $popular]);

        $nuevoId = (int) $pdo->lastInsertId();
        $stmt2 = $pdo->prepare('SELECT id, nombre, descripcion AS `desc`, precio, categoria, img, popular, estado FROM platos WHERE id = ?');
        $stmt2->execute([$nuevoId]);
        $creado = $stmt2->fetch();
        $creado['id'] = (int) $creado['id'];
        $creado['precio'] = (float) $creado['precio'];
        $creado['popular'] = (bool) $creado['popular'];

        http_response_code(201);
        echo json_encode(['success' => true, 'message' => 'Plato registrado correctamente', 'data' => $creado]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Error al registrar el plato', 'error' => $e->getMessage()]);
    }
    exit();
}

// 3. ACTUALIZAR UN PLATO EXISTENTE
if ($metodo === 'PUT') {
    $id = (int) ($_GET['id'] ?? ($datos['id'] ?? 0));

    $stmtActual = $pdo->prepare('SELECT * FROM platos WHERE id = ?');
    $stmtActual->execute([$id]);
    $actual = $stmtActual->fetch();

    if (!$actual) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Plato no encontrado']);
        exit();
    }

    $nombre = trim($datos['nombre'] ?? $actual['nombre']);
    $desc = trim($datos['desc'] ?? $actual['descripcion']);
    $precio = $datos['precio'] ?? $actual['precio'];
    $categoria = trim($datos['categoria'] ?? $actual['categoria']);
    $img = trim($datos['img'] ?? $actual['img']);
    $popular = isset($datos['popular']) ? ($datos['popular'] ? 1 : 0) : $actual['popular'];

    $errores = [];
    if ($nombre === '') $errores['nombre'][] = 'El nombre del plato es obligatorio.';
    if ($desc === '') $errores['desc'][] = 'La descripción es obligatoria.';
    if (!is_numeric($precio) || $precio <= 0) $errores['precio'][] = 'El precio debe ser mayor a 0.';

    $check = $pdo->prepare('SELECT id FROM platos WHERE nombre = ? AND id <> ?');
    $check->execute([$nombre, $id]);
    if ($check->fetch()) {
        $errores['nombre'][] = 'Ya existe otro plato con ese nombre.';
    }

    if (!empty($errores)) {
        http_response_code(422);
        echo json_encode(['success' => false, 'message' => 'Errores de validación', 'errors' => $errores]);
        exit();
    }

    $stmt = $pdo->prepare('UPDATE platos SET nombre = ?, descripcion = ?, precio = ?, categoria = ?, img = ?, popular = ? WHERE id = ?');
    $stmt->execute([$nombre, $desc, (float) $precio, $categoria, $img, $popular, $id]);

    $stmt2 = $pdo->prepare('SELECT id, nombre, descripcion AS `desc`, precio, categoria, img, popular, estado FROM platos WHERE id = ?');
    $stmt2->execute([$id]);
    $actualizado = $stmt2->fetch();
    $actualizado['id'] = (int) $actualizado['id'];
    $actualizado['precio'] = (float) $actualizado['precio'];
    $actualizado['popular'] = (bool) $actualizado['popular'];

    echo json_encode(['success' => true, 'message' => 'Plato actualizado correctamente', 'data' => $actualizado]);
    exit();
}

// 4. ELIMINAR UN PLATO
if ($metodo === 'DELETE') {
    $id = (int) ($_GET['id'] ?? ($datos['id'] ?? 0));

    $stmt = $pdo->prepare('DELETE FROM platos WHERE id = ?');
    $stmt->execute([$id]);

    if ($stmt->rowCount() === 0) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Plato no encontrado']);
        exit();
    }

    echo json_encode(['success' => true, 'message' => 'Plato eliminado correctamente']);
    exit();
}
?>
