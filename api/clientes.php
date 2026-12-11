<?php
// API CRUD para Clientes (GET, POST, PUT, DELETE)
require_once __DIR__ . '/cors.php';

$pdo = conectar();
$metodo = $_SERVER['REQUEST_METHOD'];

// 1. LISTAR CLIENTES
if ($metodo === 'GET') {
    $stmt = $pdo->query('SELECT id, dni, nombres, telefono, correo, fechaRegistro, estado FROM clientes ORDER BY id ASC');
    $clientes = $stmt->fetchAll();

    foreach ($clientes as &$c) {
        $c['id'] = (int) $c['id'];
        $c['estado'] = (int) $c['estado'];
    }

    echo json_encode($clientes);
    exit();
}

$datos = json_decode(file_get_contents('php://input'), true);
if (!is_array($datos)) {
    $datos = [];
}

// 2. REGISTRAR CLIENTE
if ($metodo === 'POST') {
    try {
        $dni = trim($datos['dni'] ?? '');
        $nombres = trim($datos['nombres'] ?? '');
        $telefono = trim($datos['telefono'] ?? '');
        $correo = trim($datos['correo'] ?? '');
        $estado = isset($datos['estado']) ? (int) $datos['estado'] : 1;

        // Validar campos obligatorios y únicos (como en ClienteController.php)
        $errores = [];
        if ($dni === '' || !preg_match('/^\d{8}$/', $dni)) {
            $errores['dni'][] = 'El DNI debe tener 8 dígitos numéricos.';
        } else {
            $check = $pdo->prepare('SELECT id FROM clientes WHERE dni = ?');
            $check->execute([$dni]);
            if ($check->fetch()) $errores['dni'][] = 'Ya existe un cliente con ese DNI.';
        }

        if ($nombres === '') {
            $errores['nombres'][] = 'El nombre es obligatorio.';
        }

        if ($telefono === '') {
            $errores['telefono'][] = 'El teléfono es obligatorio.';
        } else {
            $check = $pdo->prepare('SELECT id FROM clientes WHERE telefono = ?');
            $check->execute([$telefono]);
            if ($check->fetch()) $errores['telefono'][] = 'Ya existe un cliente con ese teléfono.';
        }

        if ($correo === '' || !filter_var($correo, FILTER_VALIDATE_EMAIL)) {
            $errores['correo'][] = 'Ingresa un correo electrónico válido.';
        } else {
            $check = $pdo->prepare('SELECT id FROM clientes WHERE correo = ?');
            $check->execute([$correo]);
            if ($check->fetch()) $errores['correo'][] = 'Ya existe un cliente con ese correo.';
        }

        if (!empty($errores)) {
            http_response_code(422);
            echo json_encode(['success' => false, 'message' => 'Errores de validación', 'errors' => $errores]);
            exit();
        }

        $stmt = $pdo->prepare('INSERT INTO clientes (dni, nombres, telefono, correo, fechaRegistro, estado) VALUES (?, ?, ?, ?, CURDATE(), ?)');
        $stmt->execute([$dni, $nombres, $telefono, $correo, $estado]);

        $nuevoId = (int) $pdo->lastInsertId();
        $stmt2 = $pdo->prepare('SELECT id, dni, nombres, telefono, correo, fechaRegistro, estado FROM clientes WHERE id = ?');
        $stmt2->execute([$nuevoId]);
        $creado = $stmt2->fetch();
        $creado['id'] = (int) $creado['id'];
        $creado['estado'] = (int) $creado['estado'];

        http_response_code(201);
        echo json_encode(['success' => true, 'message' => 'Cliente registrado correctamente', 'data' => $creado]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Error al registrar cliente', 'error' => $e->getMessage()]);
    }
    exit();
}

// 3. ACTUALIZAR CLIENTE
if ($metodo === 'PUT') {
    $id = (int) ($_GET['id'] ?? ($datos['id'] ?? 0));

    $stmtActual = $pdo->prepare('SELECT * FROM clientes WHERE id = ?');
    $stmtActual->execute([$id]);
    $actual = $stmtActual->fetch();

    if (!$actual) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Cliente no encontrado']);
        exit();
    }

    $dni = trim($datos['dni'] ?? $actual['dni']);
    $nombres = trim($datos['nombres'] ?? $actual['nombres']);
    $telefono = trim($datos['telefono'] ?? $actual['telefono']);
    $correo = trim($datos['correo'] ?? $actual['correo']);
    $estado = isset($datos['estado']) ? (int) $datos['estado'] : (int) $actual['estado'];

    $errores = [];
    if (!preg_match('/^\d{8}$/', $dni)) {
        $errores['dni'][] = 'El DNI debe tener 8 dígitos.';
    } else {
        $c1 = $pdo->prepare('SELECT id FROM clientes WHERE dni = ? AND id <> ?');
        $c1->execute([$dni, $id]);
        if ($c1->fetch()) $errores['dni'][] = 'Ese DNI ya pertenece a otro cliente.';
    }

    if ($nombres === '') $errores['nombres'][] = 'El nombre es obligatorio.';

    $c2 = $pdo->prepare('SELECT id FROM clientes WHERE telefono = ? AND id <> ?');
    $c2->execute([$telefono, $id]);
    if ($c2->fetch()) $errores['telefono'][] = 'Ese teléfono ya pertenece a otro cliente.';

    if (!filter_var($correo, FILTER_VALIDATE_EMAIL)) {
        $errores['correo'][] = 'Correo no válido.';
    } else {
        $c3 = $pdo->prepare('SELECT id FROM clientes WHERE correo = ? AND id <> ?');
        $c3->execute([$correo, $id]);
        if ($c3->fetch()) $errores['correo'][] = 'Ese correo ya pertenece a otro cliente.';
    }

    if (!empty($errores)) {
        http_response_code(422);
        echo json_encode(['success' => false, 'message' => 'Errores de validación', 'errors' => $errores]);
        exit();
    }

    $stmt = $pdo->prepare('UPDATE clientes SET dni = ?, nombres = ?, telefono = ?, correo = ?, estado = ? WHERE id = ?');
    $stmt->execute([$dni, $nombres, $telefono, $correo, $estado, $id]);

    $stmt2 = $pdo->prepare('SELECT id, dni, nombres, telefono, correo, fechaRegistro, estado FROM clientes WHERE id = ?');
    $stmt2->execute([$id]);
    $actualizado = $stmt2->fetch();
    $actualizado['id'] = (int) $actualizado['id'];
    $actualizado['estado'] = (int) $actualizado['estado'];

    echo json_encode(['success' => true, 'message' => 'Cliente actualizado correctamente', 'data' => $actualizado]);
    exit();
}

// 4. ELIMINAR CLIENTE
if ($metodo === 'DELETE') {
    $id = (int) ($_GET['id'] ?? ($datos['id'] ?? 0));
    $stmt = $pdo->prepare('DELETE FROM clientes WHERE id = ?');
    $stmt->execute([$id]);

    if ($stmt->rowCount() === 0) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Cliente no encontrado']);
        exit();
    }

    echo json_encode(['success' => true, 'message' => 'Cliente eliminado correctamente']);
    exit();
}
?>
