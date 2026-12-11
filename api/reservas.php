<?php
// API CRUD para Reservas (GET, POST, PUT, DELETE)
require_once __DIR__ . '/cors.php';

$pdo = conectar();
$metodo = $_SERVER['REQUEST_METHOD'];

// Convierte una hora "HH:MM" a minutos para comparar choques de turno
function pasarAMinutos($hora)
{
    $partes = explode(':', $hora);
    return ((int) ($partes[0] ?? 0)) * 60 + (int) ($partes[1] ?? 0);
}

// Revisa si ya existe otra reserva en la misma mesa y fecha a menos de 60 minutos
function existeChoque($pdo, $mesa, $fecha, $hora, $excluirCodigo = '')
{
    $sql = "SELECT idReserva, hora FROM reservas WHERE mesa = ? AND fecha = ? AND estado <> 'Cancelada'";
    $params = [$mesa, $fecha];

    if ($excluirCodigo !== '') {
        $sql .= ' AND idReserva <> ?';
        $params[] = $excluirCodigo;
    }

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);

    foreach ($stmt->fetchAll() as $fila) {
        if (abs(pasarAMinutos($fila['hora']) - pasarAMinutos($hora)) < 60) {
            return true;
        }
    }
    return false;
}

// 1. LISTAR RESERVAS
if ($metodo === 'GET') {
    $stmt = $pdo->query('SELECT * FROM reservas ORDER BY id DESC');
    $reservas = $stmt->fetchAll();

    foreach ($reservas as &$r) {
        $r['id'] = (int) $r['id'];
        $r['personas'] = (int) $r['personas'];
        $r['adelanto'] = (float) $r['adelanto'];
    }

    echo json_encode($reservas);
    exit();
}

$datos = json_decode(file_get_contents('php://input'), true);
if (!is_array($datos)) {
    $datos = [];
}

// 2. CREAR RESERVA
if ($metodo === 'POST') {
    $nombre = trim($datos['nombre'] ?? '');
    $telefono = trim($datos['telefono'] ?? '');
    $fecha = trim($datos['fecha'] ?? '');
    $hora = trim($datos['hora'] ?? '');
    $mesa = trim($datos['mesa'] ?? '');
    $personas = (int) ($datos['personas'] ?? 0);

    if ($nombre === '' || $telefono === '' || $fecha === '' || $hora === '' || $mesa === '' || $personas <= 0) {
        http_response_code(422);
        echo json_encode(['success' => false, 'message' => 'Completa todos los datos de la reserva.']);
        exit();
    }

    // Verificar si la mesa está bloqueada por mantenimiento
    $stmtMesa = $pdo->prepare('SELECT estado FROM mesas WHERE nombre = ?');
    $stmtMesa->execute([$mesa]);
    $infoMesa = $stmtMesa->fetch();
    if ($infoMesa && $infoMesa['estado'] === 'ocupada') {
        http_response_code(409);
        echo json_encode(['success' => false, 'message' => "La mesa $mesa está en mantenimiento."]);
        exit();
    }

    if (existeChoque($pdo, $mesa, $fecha, $hora)) {
        http_response_code(409);
        echo json_encode(['success' => false, 'message' => "La mesa $mesa ya está reservada cerca de esa hora."]);
        exit();
    }

    $codigo = trim($datos['idReserva'] ?? '');
    if ($codigo === '') {
        $codigo = 'RES-' . rand(1000, 9999);
    }

    $stmt = $pdo->prepare(
        'INSERT INTO reservas (idReserva, nombre, telefono, fecha, hora, mesa, zona, personas, estado, adelanto, tarjeta, titularTarjeta, fechaCreacion, notas)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    $stmt->execute([
        $codigo,
        $nombre,
        $telefono,
        $fecha,
        $hora,
        $mesa,
        trim($datos['zona'] ?? 'Interior'),
        $personas,
        trim($datos['estado'] ?? 'Confirmada'),
        (float) ($datos['adelanto'] ?? 100),
        substr(trim($datos['tarjeta'] ?? ''), -4),
        trim($datos['titularTarjeta'] ?? ''),
        trim($datos['fechaCreacion'] ?? date('d/m/Y')),
        trim($datos['notas'] ?? ''),
    ]);

    $stmt2 = $pdo->prepare('SELECT * FROM reservas WHERE idReserva = ?');
    $stmt2->execute([$codigo]);
    $creada = $stmt2->fetch();
    $creada['id'] = (int) $creada['id'];
    $creada['personas'] = (int) $creada['personas'];
    $creada['adelanto'] = (float) $creada['adelanto'];

    http_response_code(201);
    echo json_encode(['success' => true, 'message' => 'Reserva registrada correctamente', 'data' => $creada]);
    exit();
}

// 3. ACTUALIZAR O CANCELAR RESERVA
if ($metodo === 'PUT') {
    $codigo = trim($_GET['idReserva'] ?? ($datos['idReserva'] ?? ''));

    $stmtActual = $pdo->prepare('SELECT * FROM reservas WHERE idReserva = ?');
    $stmtActual->execute([$codigo]);
    $actual = $stmtActual->fetch();

    if (!$actual) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Reserva no encontrada']);
        exit();
    }

    $nombre = trim($datos['nombre'] ?? $actual['nombre']);
    $telefono = trim($datos['telefono'] ?? $actual['telefono']);
    $fecha = trim($datos['fecha'] ?? $actual['fecha']);
    $hora = trim($datos['hora'] ?? $actual['hora']);
    $mesa = trim($datos['mesa'] ?? $actual['mesa']);
    $zona = trim($datos['zona'] ?? $actual['zona']);
    $personas = (int) ($datos['personas'] ?? $actual['personas']);
    $estado = trim($datos['estado'] ?? $actual['estado']);
    $notas = trim($datos['notas'] ?? $actual['notas']);

    if ($estado !== 'Cancelada' && existeChoque($pdo, $mesa, $fecha, $hora, $codigo)) {
        http_response_code(409);
        echo json_encode(['success' => false, 'message' => "La mesa $mesa ya tiene otra reserva en ese horario."]);
        exit();
    }

    $stmt = $pdo->prepare('UPDATE reservas SET nombre = ?, telefono = ?, fecha = ?, hora = ?, mesa = ?, zona = ?, personas = ?, estado = ?, notas = ? WHERE idReserva = ?');
    $stmt->execute([$nombre, $telefono, $fecha, $hora, $mesa, $zona, $personas, $estado, $notas, $codigo]);

    $stmt2 = $pdo->prepare('SELECT * FROM reservas WHERE idReserva = ?');
    $stmt2->execute([$codigo]);
    $actualizada = $stmt2->fetch();
    $actualizada['id'] = (int) $actualizada['id'];
    $actualizada['personas'] = (int) $actualizada['personas'];
    $actualizada['adelanto'] = (float) $actualizada['adelanto'];

    echo json_encode(['success' => true, 'message' => 'Reserva actualizada correctamente', 'data' => $actualizada]);
    exit();
}

// 4. ELIMINAR RESERVA
if ($metodo === 'DELETE') {
    $codigo = trim($_GET['idReserva'] ?? ($datos['idReserva'] ?? ''));
    $stmt = $pdo->prepare('DELETE FROM reservas WHERE idReserva = ?');
    $stmt->execute([$codigo]);

    if ($stmt->rowCount() === 0) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Reserva no encontrada']);
        exit();
    }

    echo json_encode(['success' => true, 'message' => 'Reserva eliminada correctamente']);
    exit();
}
?>
