<?php
header('Content-Type: text/html; charset=UTF-8');
?>
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>APIs REST - Restaurante Peruano</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
  <style>
    body { background-color: #f8f9fa; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
    .header-box { background: linear-gradient(135deg, #bd5d38, #d97745); color: white; border-radius: 1rem; padding: 2.5rem; }
    .card-api { border-radius: 1rem; border: none; }
  </style>
</head>
<body>
  <div class="container py-5">
    <div class="header-box mb-5 shadow">
      <div class="d-flex align-items-center justify-content-between flex-wrap gap-3">
        <div>
          <span class="badge bg-warning text-dark px-3 py-2 fw-bold mb-2">API REST + MySQL · Puerto 8000</span>
          <h1 class="fw-bold mb-2">APIs REST - Restaurante Peruano</h1>
          <p class="mb-0 opacity-90">Endpoints REST en PHP con PDO sobre la base de datos <strong>restaurante_peruano</strong> (XAMPP / phpMyAdmin).</p>
        </div>
        <span class="badge bg-success px-3 py-2">Estado: Activo</span>
      </div>
    </div>

    <div class="row g-4">
      <div class="col-md-6 col-lg-4">
        <div class="card card-api h-100 shadow-sm p-4 bg-white">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h5 class="fw-bold mb-0">Platos / Carta</h5>
            <span class="badge bg-primary">GET / POST / PUT / DELETE</span>
          </div>
          <p class="text-muted small">CRUD completo de platos con validación única y restauración desde semilla JSON.</p>
          <a href="platos.php" target="_blank" class="btn btn-outline-primary btn-sm rounded-pill mt-auto align-self-start">Probar /platos.php</a>
        </div>
      </div>

      <div class="col-md-6 col-lg-4">
        <div class="card card-api h-100 shadow-sm p-4 bg-white">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h5 class="fw-bold mb-0">Clientes</h5>
            <span class="badge bg-secondary">GET / POST / PUT / DELETE</span>
          </div>
          <p class="text-muted small">CRUD completo de clientes con DNI (8 dígitos), teléfono y correo únicos.</p>
          <a href="clientes.php" target="_blank" class="btn btn-outline-secondary btn-sm rounded-pill mt-auto align-self-start">Probar /clientes.php</a>
        </div>
      </div>

      <div class="col-md-6 col-lg-4">
        <div class="card card-api h-100 shadow-sm p-4 bg-white">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h5 class="fw-bold mb-0">Mesas</h5>
            <span class="badge bg-primary">GET / POST / PUT / DELETE</span>
          </div>
          <p class="text-muted small">CRUD completo de mesas, capacidad, zonas y bloqueo por mantenimiento.</p>
          <a href="mesas.php" target="_blank" class="btn btn-outline-primary btn-sm rounded-pill mt-auto align-self-start">Probar /mesas.php</a>
        </div>
      </div>

      <div class="col-md-6 col-lg-4">
        <div class="card card-api h-100 shadow-sm p-4 bg-white">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h5 class="fw-bold mb-0">Reservas</h5>
            <span class="badge bg-success">GET / POST / PUT / DELETE</span>
          </div>
          <p class="text-muted small">CRUD completo con validación de choques de turno y mantenimiento en servidor.</p>
          <a href="reservas.php" target="_blank" class="btn btn-outline-success btn-sm rounded-pill mt-auto align-self-start">Probar /reservas.php</a>
        </div>
      </div>

      <div class="col-md-6 col-lg-4">
        <div class="card card-api h-100 shadow-sm p-4 bg-white">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h5 class="fw-bold mb-0">Horarios</h5>
            <span class="badge bg-info text-dark">GET / PUT</span>
          </div>
          <p class="text-muted small">Días laborables y turnos de Almuerzo y Cena configurables.</p>
          <a href="horarios.php" target="_blank" class="btn btn-outline-info btn-sm rounded-pill mt-auto align-self-start">Probar /horarios.php</a>
        </div>
      </div>

      <div class="col-md-6 col-lg-4">
        <div class="card card-api h-100 shadow-sm p-4 bg-white">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h5 class="fw-bold mb-0">Autenticación</h5>
            <span class="badge bg-warning text-dark">POST</span>
          </div>
          <p class="text-muted small">Validación de credenciales administrativas contra tabla usuarios.</p>
          <span class="text-muted small mt-auto">POST /auth.php</span>
        </div>
      </div>
    </div>
  </div>
</body>
</html>
