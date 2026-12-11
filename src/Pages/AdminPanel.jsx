import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import Dashboard from './Admin/Dashboard';
import GestionReservas from './Admin/GestionReservas';
import GestionMesas from './Admin/GestionMesas';
import GestionCarta from './Admin/GestionCarta';
import GestionClientes from './Admin/GestionClientes';
import GestionHorarios from './Admin/GestionHorarios';

export default function AdminPanel() {
  const navigate = useNavigate();
  const location = useLocation();

  const [seccionActiva, setSeccionActiva] = useState(
    () => (location.state && location.state.seccion) || 'dashboard'
  );

  useEffect(() => {
    if (localStorage.getItem('adminAutenticado') !== 'true') {
      navigate('/login');
    }
  }, [navigate]);

  useEffect(() => {
    if (location.state && location.state.seccion) {
      setSeccionActiva(location.state.seccion);
    }
  }, [location.state]);

  const cerrarSesion = () => {
    localStorage.removeItem('adminAutenticado');
    localStorage.removeItem('adminUsuario');
    navigate('/login');
  };

  const modulos = [
    { id: 'dashboard', label: '📊 Resumen' },
    { id: 'reservas', label: '📋 Gestionar Reservas' },
    { id: 'mesas', label: '🪑 Gestionar Mesas' },
    { id: 'carta', label: '🍽️ Gestionar Carta' },
    { id: 'clientes', label: '👥 Gestionar Clientes' },
    { id: 'horarios', label: '⏰ Días y Horarios' },
  ];

  return (
    <div style={{ backgroundColor: '#f4f6f9', minHeight: '100vh' }}>
      {/* Barra superior */}
      <nav className="navbar navbar-dark bg-dark px-4 py-3 shadow-sm sticky-top">
        <div className="container-fluid">
          <div className="d-flex align-items-center gap-3">
            <div
              className="rounded-circle d-flex align-items-center justify-content-center"
              style={{ width: '32px', height: '32px', backgroundColor: '#bd5d38' }}
            >
              <div className="rounded-circle bg-warning" style={{ width: '10px', height: '10px' }}></div>
            </div>
            <span className="navbar-brand mb-0 h1 fw-bold fs-5">
              Panel Administrativo <span className="badge bg-secondary ms-2 fs-6">Admin</span>
            </span>
          </div>

          <div className="d-flex align-items-center gap-3">
            <Link to="/" className="btn btn-outline-light btn-sm rounded-pill px-3">
              Ver Sitio Web
            </Link>
            <button
              type="button"
              onClick={cerrarSesion}
              className="btn btn-danger btn-sm rounded-pill px-3 fw-bold"
            >
              Cerrar Sesión
            </button>
          </div>
        </div>
      </nav>

      <div className="container py-4">
        <div className="mb-4">
          <h2 className="fw-bold mb-1" style={{ color: '#2b2b2b' }}>
            Administración del Restaurante
          </h2>
          <p className="text-muted mb-3">
            Control integral CRUD (API REST + MySQL + Redux) de reservas, mesas, carta, clientes y
            horarios
          </p>

          <div className="d-flex gap-2 flex-wrap">
            {modulos.map((mod) => (
              <button
                key={mod.id}
                type="button"
                onClick={() => setSeccionActiva(mod.id)}
                className={`btn rounded-pill px-4 py-2 fw-bold shadow-sm ${
                  seccionActiva === mod.id
                    ? 'text-white'
                    : 'btn-white bg-white border text-dark'
                }`}
                style={{ backgroundColor: seccionActiva === mod.id ? '#bd5d38' : undefined }}
              >
                {mod.label}
              </button>
            ))}
          </div>
        </div>

        {seccionActiva === 'dashboard' && <Dashboard />}
        {seccionActiva === 'reservas' && <GestionReservas />}
        {seccionActiva === 'mesas' && <GestionMesas />}
        {seccionActiva === 'carta' && <GestionCarta />}
        {seccionActiva === 'clientes' && <GestionClientes />}
        {seccionActiva === 'horarios' && <GestionHorarios />}
      </div>
    </div>
  );
}
