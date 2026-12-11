<?php
// API para consultar y actualizar la configuración de horarios del restaurante
require_once __DIR__ . '/cors.php';

$pdo = conectar();
$metodo = $_SERVER['REQUEST_METHOD'];

// 1. OBTENER HORARIOS GUARDADOS
if ($metodo === 'GET') {
    $stmt = $pdo->query('SELECT * FROM horarios WHERE id = 1');
    $fila = $stmt->fetch();

    if (!$fila) {
        echo json_encode([
            'almuerzoInicio' => '12:00',
            'almuerzoFin' => '15:00',
            'cenaInicio' => '19:00',
            'cenaFin' => '23:00',
            'duracionTurno' => '2 horas',
            'toleranciaMinutos' => 15,
            'diasLaborables' => [],
        ]);
        exit();
    }

    $fila['diasLaborables'] = json_decode($fila['diasLaborables'], true) ?: [];
    $fila['toleranciaMinutos'] = (int) $fila['toleranciaMinutos'];
    echo json_encode($fila);
    exit();
}

// 2. GUARDAR NUEVA CONFIGURACIÓN DE HORARIOS
if ($metodo === 'PUT' || $metodo === 'POST') {
    $datos = json_decode(file_get_contents('php://input'), true);
    $config = isset($datos['config']) ? $datos['config'] : $datos;

    $almuerzoInicio = trim($config['almuerzoInicio'] ?? '12:00');
    $almuerzoFin = trim($config['almuerzoFin'] ?? '15:00');
    $cenaInicio = trim($config['cenaInicio'] ?? '19:00');
    $cenaFin = trim($config['cenaFin'] ?? '23:00');
    $duracionTurno = trim($config['duracionTurno'] ?? '2 horas');
    $toleranciaMinutos = (int) ($config['toleranciaMinutos'] ?? 15);
    $diasLaborables = json_encode($config['diasLaborables'] ?? [], JSON_UNESCAPED_UNICODE);

    if ($almuerzoFin <= $almuerzoInicio || $cenaFin <= $cenaInicio) {
        http_response_code(422);
        echo json_encode(['success' => false, 'message' => 'La hora de cierre debe ser mayor a la de apertura.']);
        exit();
    }

    $stmt = $pdo->prepare(
        'INSERT INTO horarios (id, diasLaborables, almuerzoInicio, almuerzoFin, cenaInicio, cenaFin, duracionTurno, toleranciaMinutos)
         VALUES (1, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE diasLaborables = VALUES(diasLaborables), almuerzoInicio = VALUES(almuerzoInicio),
         almuerzoFin = VALUES(almuerzoFin), cenaInicio = VALUES(cenaInicio), cenaFin = VALUES(cenaFin),
         duracionTurno = VALUES(duracionTurno), toleranciaMinutos = VALUES(toleranciaMinutos)'
    );
    $stmt->execute([$diasLaborables, $almuerzoInicio, $almuerzoFin, $cenaInicio, $cenaFin, $duracionTurno, $toleranciaMinutos]);

    echo json_encode(['success' => true, 'message' => 'Horarios actualizados correctamente']);
    exit();
}
?>
