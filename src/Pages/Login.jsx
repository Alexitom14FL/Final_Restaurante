import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { API_URL } from '../utils/reservas';

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('admin@restreact.com');
  const [password, setPassword] = useState('123456');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  // Valida el usuario contra auth.php (con respaldo local si no está prendida la API)
  const manejarLogin = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);

    try {
      const response = await fetch(`${API_URL}/auth.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        localStorage.setItem('adminAutenticado', 'true');
        localStorage.setItem('adminUsuario', JSON.stringify(data.usuario));
        Swal.fire({
          icon: 'success',
          title: 'Bienvenido',
          text: data.message || 'Acceso correcto al panel',
          timer: 1300,
          showConfirmButton: false,
        }).then(() => navigate('/admin'));
      } else {
        setError(data.message || 'Credenciales incorrectas.');
        Swal.fire('Error', data.message || 'Credenciales incorrectas.', 'error');
      }
    } catch (err) {
      if (email === 'admin@restreact.com' && password === '123456') {
        localStorage.setItem('adminAutenticado', 'true');
        navigate('/admin');
      } else {
        setError('Credenciales incorrectas. Usa: admin@restreact.com / 123456');
      }
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center my-4">
        <div className="col-md-6 col-lg-5">
          <div className="card shadow-lg border-0 rounded-4 overflow-hidden bg-white">
            <div className="p-4 text-center border-bottom bg-light">
              <div
                className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-2"
                style={{ width: '48px', height: '48px', backgroundColor: '#bd5d38' }}
              >
                <div className="rounded-circle bg-warning" style={{ width: '14px', height: '14px' }}></div>
              </div>
              <h4 className="fw-bold mb-1" style={{ color: '#2b2b2b' }}>
                Acceso Administrativo
              </h4>
              <p className="text-muted small mb-0">
                Gestión de reservas, carta, clientes y mesas de RESTREACT XD
              </p>
            </div>

            <div className="card-body p-4 p-md-5">
              {error && (
                <div className="alert alert-danger py-2 small mb-4" role="alert">
                  {error}
                </div>
              )}

              <form onSubmit={manejarLogin}>
                <div className="mb-3">
                  <label className="form-label small fw-bold text-muted">CORREO ELECTRÓNICO</label>
                  <input
                    type="email"
                    className="form-control py-2"
                    placeholder="correo@ejemplo.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label small fw-bold text-muted">CONTRASEÑA</label>
                  <input
                    type="password"
                    className="form-control py-2"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <div className="form-text small mt-1">
                    Credenciales demo: <strong>admin@restreact.com</strong> / <strong>123456</strong>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={cargando}
                  className="btn text-white w-100 py-3 fw-bold rounded-pill shadow-sm mb-3"
                  style={{ backgroundColor: '#bd5d38' }}
                >
                  {cargando ? 'Validando...' : 'Ingresar al Panel'}
                </button>

                <div className="text-center">
                  <Link to="/" className="text-muted text-decoration-none small">
                    ← Volver a la página principal
                  </Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
