<?php
// Configuración de conexión a la base de datos MySQL en XAMPP
$host = '127.0.0.1';
$puerto = '3306';
$bd = 'restaurante_peruano';
$usuario = 'root';
$clave = '';

// Función para conectar con PDO
function conectar()
{
    global $host, $puerto, $bd, $usuario, $clave;

    try {
        $pdo = new PDO(
            "mysql:host=$host;port=$puerto;dbname=$bd;charset=utf8mb4",
            $usuario,
            $clave
        );
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
        return $pdo;
    } catch (PDOException $e) {
        http_response_code(500);
        header('Content-Type: application/json; charset=UTF-8');
        echo json_encode([
            'success' => false,
            'message' => 'No se pudo conectar a MySQL. Verifica XAMPP.',
            'error' => $e->getMessage(),
        ]);
        exit();
    }
}
?>
