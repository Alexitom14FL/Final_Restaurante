<?php
// API simple para iniciar sesión en el panel administrativo
require_once __DIR__ . '/cors.php';

$pdo = conectar();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Método no permitido']);
    exit();
}

$datos = json_decode(file_get_contents('php://input'), true);
$email = trim($datos['email'] ?? '');
$password = (string) ($datos['password'] ?? '');

if ($email === '' || $password === '') {
    http_response_code(422);
    echo json_encode(['success' => false, 'message' => 'Ingresa tu correo y contraseña.']);
    exit();
}

// Buscar usuario en la tabla usuarios
$stmt = $pdo->prepare('SELECT id, email, password, nombre, rol FROM usuarios WHERE email = ?');
$stmt->execute([$email]);
$usuario = $stmt->fetch();

if (!$usuario || $usuario['password'] !== $password) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Credenciales incorrectas.']);
    exit();
}

echo json_encode([
    'success' => true,
    'message' => 'Bienvenido ' . $usuario['nombre'],
    'usuario' => [
        'id' => (int) $usuario['id'],
        'email' => $usuario['email'],
        'nombre' => $usuario['nombre'],
        'rol' => $usuario['rol'],
    ],
]);
?>
