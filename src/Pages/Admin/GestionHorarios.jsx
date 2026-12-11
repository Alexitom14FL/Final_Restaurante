import React, { useEffect, useState } from 'react';
import Swal from 'sweetalert2';
import {
  API_URL,
  CONFIG_DEFAULT,
  getConfigHorarios,
  guardarConfigHorarios,
} from '../../utils/reservas';

export default function GestionHorarios() {
  const [config, setConfig] = useState(CONFIG_DEFAULT);

  // Cargar horarios guardados en MySQL al entrar
  useEffect(() => {
    fetch(`${API_URL}/horarios.php`)
      .then((res) => res.json())
      .then((data) => {
        if (data && data.almuerzoInicio) {
          setConfig({ ...CONFIG_DEFAULT, ...data });
          guardarConfigHorarios(data);
        }
      })
      .catch(() => setConfig(getConfigHorarios()));
  }, []);

  // Activa o desactiva un día de atención
  const cambiarDia = (indice) => {
    const nuevosDias = config.diasLaborables.map((d, i) =>
      i === indice ? { ...d, activo: !d.activo } : d
    );
    setConfig({ ...config, diasLaborables: nuevosDias });
  };

  // Guarda los cambios en MySQL y en localStorage
  const guardarHorarios = async (e) => {
    e.preventDefault();

    if (config.almuerzoFin <= config.almuerzoInicio) {
      Swal.fire('Validación', 'En el almuerzo, el cierre debe ser mayor que la apertura.', 'warning');
      return;
    }
    if (config.cenaFin <= config.cenaInicio) {
      Swal.fire('Validación', 'En la cena, el cierre debe ser mayor que la apertura.', 'warning');
      return;
    }

    try {
      const res = await fetch(`${API_URL}/horarios.php`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config }),
      });

      const data = await res.json();
      if (res.ok) {
        guardarConfigHorarios(config);
        Swal.fire('Éxito', data.message || 'Horarios actualizados con éxito.', 'success');
      } else {
        Swal.fire('Error', data.message || 'No se pudo guardar.', 'error');
      }
    } catch (error) {
      guardarConfigHorarios(config);
      Swal.fire('Guardado local', 'Horarios guardados localmente.', 'success');
    }
  };

  return (
    <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
      <div className="border-bottom pb-3 mb-4">
        <h4 className="fw-bold mb-1" style={{ color: '#2b2b2b' }}>
          Gestión de Días Laborables y Horarios
        </h4>
        <p className="text-muted small mb-0">
          Modifica los días de trabajo del restaurante y las franjas horarias de Almuerzo y Cena
        </p>
      </div>

      <form onSubmit={guardarHorarios}>
        {/* Días */}
        <div className="mb-4">
          <label className="form-label small fw-bold text-muted text-uppercase d-block mb-3">
            Días de Atención al Público
          </label>
          <div className="d-flex flex-wrap gap-2">
            {config.diasLaborables.map((item, index) => (
              <button
                key={item.dia}
                type="button"
                onClick={() => cambiarDia(index)}
                className={`btn btn-sm px-3 py-2 rounded-pill fw-bold border ${
                  item.activo ? 'btn-success text-white' : 'btn-light text-muted'
                }`}
              >
                {item.activo ? '✓ ' : '✕ '} {item.dia}
              </button>
            ))}
          </div>
        </div>

        {/* Turnos */}
        <div className="row g-4 mb-4">
          <div className="col-md-6">
            <div className="border rounded-4 p-3 bg-light">
              <h6 className="fw-bold mb-3" style={{ color: '#bd5d38' }}>
                Turno — Almuerzo
              </h6>
              <div className="row g-2">
                <div className="col-6">
                  <label className="small text-muted fw-bold">Apertura</label>
                  <input
                    type="time"
                    className="form-control"
                    value={config.almuerzoInicio}
                    onChange={(e) => setConfig({ ...config, almuerzoInicio: e.target.value })}
                  />
                </div>
                <div className="col-6">
                  <label className="small text-muted fw-bold">Cierre</label>
                  <input
                    type="time"
                    className="form-control"
                    value={config.almuerzoFin}
                    onChange={(e) => setConfig({ ...config, almuerzoFin: e.target.value })}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-6">
            <div className="border rounded-4 p-3 bg-light">
              <h6 className="fw-bold mb-3" style={{ color: '#bd5d38' }}>
                Turno — Cena
              </h6>
              <div className="row g-2">
                <div className="col-6">
                  <label className="small text-muted fw-bold">Apertura</label>
                  <input
                    type="time"
                    className="form-control"
                    value={config.cenaInicio}
                    onChange={(e) => setConfig({ ...config, cenaInicio: e.target.value })}
                  />
                </div>
                <div className="col-6">
                  <label className="small text-muted fw-bold">Cierre</label>
                  <input
                    type="time"
                    className="form-control"
                    value={config.cenaFin}
                    onChange={(e) => setConfig({ ...config, cenaFin: e.target.value })}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Políticas */}
        <div className="row g-3 mb-4">
          <div className="col-md-6">
            <label className="form-label small fw-bold text-muted">DURACIÓN MÁXIMA POR MESA</label>
            <input
              type="text"
              className="form-control"
              value={config.duracionTurno}
              onChange={(e) => setConfig({ ...config, duracionTurno: e.target.value })}
            />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-bold text-muted">
              TOLERANCIA DE ESPERA (MINUTOS)
            </label>
            <input
              type="number"
              className="form-control"
              value={config.toleranciaMinutos}
              onChange={(e) => setConfig({ ...config, toleranciaMinutos: e.target.value })}
            />
          </div>
        </div>

        <button
          type="submit"
          className="btn text-white px-4 py-2 rounded-pill fw-bold shadow-sm"
          style={{ backgroundColor: '#bd5d38' }}
        >
          Guardar Configuración de Horarios
        </button>
      </form>
    </div>
  );
}
