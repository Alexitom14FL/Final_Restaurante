import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Swal from 'sweetalert2';
import { API_URL, getMesas, getReservas, guardarReservas } from '../../utils/reservas';

const RESERVA_VACIA = {
  nombre: '',
  telefono: '',
  fecha: '',
  hora: '19:00',
  mesa: 'M1',
  zona: 'Interior',
  personas: 2,
  estado: 'Confirmada',
  notas: '',
};

export default function GestionReservas() {
  const dispatch = useDispatch();
  const reservas = useSelector((state) => state.reservas.lista);

  const [mesas, setMesas] = useState(() => getMesas());
  const [reservaForm, setReservaForm] = useState(null);
  const [esNueva, setEsNueva] = useState(false);
  const [filtroEstado, setFiltroEstado] = useState('Todos');

  // Carga las reservas y mesas desde la API PHP
  const cargarReservas = () => {
    fetch(`${API_URL}/reservas.php`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          guardarReservas(data);
          dispatch({ type: 'CARGAR_RESERVAS', payload: data });
        }
      })
      .catch(() => dispatch({ type: 'CARGAR_RESERVAS', payload: getReservas() }));

    fetch(`${API_URL}/mesas.php`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setMesas(data);
      })
      .catch(() => setMesas(getMesas()));
  };

  useEffect(() => {
    cargarReservas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const abrirNueva = () => {
    const primeraMesa = mesas[0] || { nombre: 'M1', zona: 'Interior' };
    setReservaForm({
      ...RESERVA_VACIA,
      mesa: primeraMesa.nombre,
      zona: primeraMesa.zona || 'Interior',
    });
    setEsNueva(true);
  };

  const abrirEdicion = (reserva) => {
    setReservaForm({ ...reserva });
    setEsNueva(false);
  };

  // Guarda una reserva nueva (POST) o actualizada (PUT)
  const guardarCambios = async (e) => {
    e.preventDefault();
    if (!reservaForm) return;

    const mesaObj = mesas.find((m) => m.nombre === reservaForm.mesa);
    const payload = {
      ...reservaForm,
      zona: mesaObj ? mesaObj.zona : reservaForm.zona || 'Interior',
      personas: Number(reservaForm.personas) || 1,
    };

    try {
      const url = esNueva
        ? `${API_URL}/reservas.php`
        : `${API_URL}/reservas.php?idReserva=${encodeURIComponent(payload.idReserva)}`;

      const res = await fetch(url, {
        method: esNueva ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        const finalItem = data.data || payload;
        dispatch({
          type: esNueva ? 'AGREGAR_RESERVA' : 'ACTUALIZAR_RESERVA',
          payload: finalItem,
        });
        setReservaForm(null);
        Swal.fire('Éxito', data.message || 'Reserva guardada correctamente.', 'success');
      } else {
        Swal.fire('Error', data.message || 'No se pudo guardar la reserva.', 'error');
      }
    } catch (error) {
      Swal.fire('Error', 'No se pudo conectar con el servidor API.', 'error');
    }
  };

  // Elimina una reserva con confirmación SweetAlert2
  const eliminarReserva = (idReserva) => {
    Swal.fire({
      title: '¿Eliminar reserva?',
      text: `Se eliminará la reserva ${idReserva}.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
    }).then(async (result) => {
      if (!result.isConfirmed) return;

      try {
        const res = await fetch(`${API_URL}/reservas.php?idReserva=${encodeURIComponent(idReserva)}`, {
          method: 'DELETE',
        });
        const data = await res.json();
        if (res.ok) {
          dispatch({ type: 'ELIMINAR_RESERVA', payload: idReserva });
          guardarReservas(reservas.filter((r) => r.idReserva !== idReserva));
          Swal.fire('Eliminada', data.message || 'Reserva eliminada.', 'success');
        } else {
          Swal.fire('Error', data.message || 'No se pudo eliminar.', 'error');
        }
      } catch (error) {
        Swal.fire('Error', 'No se pudo conectar con el servidor.', 'error');
      }
    });
  };

  const totalReservas = reservas.length;
  const totalComensales = reservas.reduce((sum, r) => sum + (Number(r.personas) || 0), 0);
  const confirmadas = reservas.filter((r) => r.estado === 'Confirmada').length;

  const reservasFiltradas = reservas.filter((r) => {
    if (filtroEstado === 'Todos') return true;
    return r.estado === filtroEstado;
  });

  const opcionesMesas = mesas.map((m) => m.nombre);

  return (
    <div>
      {/* Métricas */}
      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card border-0 shadow-sm rounded-4 p-3 bg-white">
            <span className="small text-muted fw-bold text-uppercase">Total Reservas</span>
            <h3 className="fw-bold mb-0 mt-2" style={{ color: '#bd5d38' }}>
              {totalReservas}
            </h3>
            <small className="text-muted">Registradas en el sistema</small>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card border-0 shadow-sm rounded-4 p-3 bg-white">
            <span className="small text-muted fw-bold text-uppercase">Confirmadas</span>
            <h3 className="fw-bold mb-0 mt-2 text-success">{confirmadas}</h3>
            <small className="text-muted">Mesas aseguradas</small>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card border-0 shadow-sm rounded-4 p-3 bg-white">
            <span className="small text-muted fw-bold text-uppercase">Total Comensales</span>
            <h3 className="fw-bold mb-0 mt-2 text-dark">{totalComensales}</h3>
            <small className="text-muted">Personas esperadas</small>
          </div>
        </div>
      </div>

      {/* Filtros y botones */}
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <div className="d-flex gap-2 flex-wrap">
          {['Todos', 'Confirmada', 'Pendiente', 'Cancelada'].map((est) => (
            <button
              key={est}
              type="button"
              onClick={() => setFiltroEstado(est)}
              className={`btn btn-sm rounded-pill px-3 fw-bold ${
                filtroEstado === est ? 'btn-dark' : 'btn-white bg-white border text-muted'
              }`}
            >
              {est}
            </button>
          ))}
        </div>

        <div className="d-flex gap-2">
          <button
            type="button"
            onClick={abrirNueva}
            className="btn btn-sm text-white rounded-pill px-3 fw-bold"
            style={{ backgroundColor: '#bd5d38' }}
          >
            + Nueva Reserva
          </button>
          <button
            type="button"
            onClick={cargarReservas}
            className="btn btn-sm btn-light border rounded-pill px-3"
          >
            🔄 Refrescar
          </button>
        </div>
      </div>

      {/* Tabla */}
      <div className="card border-0 shadow-sm rounded-4 overflow-hidden bg-white mb-5">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th className="py-3 px-4">Código</th>
                <th className="py-3">Cliente</th>
                <th className="py-3">Fecha y Turno</th>
                <th className="py-3">Mesa / Zona</th>
                <th className="py-3">Personas</th>
                <th className="py-3">Estado</th>
                <th className="py-3 text-end px-4">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {reservasFiltradas.length > 0 ? (
                reservasFiltradas.map((r) => (
                  <tr key={r.idReserva}>
                    <td className="py-3 px-4 fw-bold" style={{ color: '#bd5d38' }}>
                      {r.idReserva}
                    </td>
                    <td className="py-3">
                      <div className="fw-bold">{r.nombre}</div>
                      <small className="text-muted">{r.telefono}</small>
                    </td>
                    <td className="py-3">
                      <div>{r.fecha}</div>
                      <small className="text-muted">{r.hora}</small>
                    </td>
                    <td className="py-3">
                      <span className="badge bg-light text-dark border px-2 py-1">
                        {r.mesa || 'M1'} • {r.zona || 'Interior'}
                      </span>
                    </td>
                    <td className="py-3">{r.personas} personas</td>
                    <td className="py-3">
                      <span
                        className={`badge px-3 py-2 rounded-pill ${
                          r.estado === 'Confirmada'
                            ? 'bg-success-subtle text-success border border-success-subtle'
                            : r.estado === 'Pendiente'
                            ? 'bg-warning-subtle text-warning-emphasis border border-warning-subtle'
                            : 'bg-danger-subtle text-danger border border-danger-subtle'
                        }`}
                      >
                        ● {r.estado}
                      </span>
                    </td>
                    <td className="py-3 text-end px-4">
                      <div className="d-flex gap-2 justify-content-end">
                        <button
                          type="button"
                          onClick={() => abrirEdicion(r)}
                          className="btn btn-sm btn-outline-primary rounded-pill px-3"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => eliminarReserva(r.idReserva)}
                          className="btn btn-sm btn-outline-danger rounded-pill px-2"
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="text-center py-5 text-muted">
                    No hay reservas registradas por el momento.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal crear / editar */}
      {reservaForm && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}
        >
          <div
            className="card border-0 shadow-lg rounded-4 p-4 bg-white"
            style={{ maxWidth: '520px', width: '100%' }}
          >
            <div className="d-flex justify-content-between align-items-center border-bottom pb-3 mb-3">
              <div>
                <h5 className="fw-bold mb-0">
                  {esNueva ? 'Nueva Reserva' : 'Editar Reserva'}
                </h5>
                {!esNueva && (
                  <small className="text-muted">Código: {reservaForm.idReserva}</small>
                )}
              </div>
              <button
                type="button"
                onClick={() => setReservaForm(null)}
                className="btn-close shadow-none"
              ></button>
            </div>

            <form onSubmit={guardarCambios}>
              <div className="mb-3">
                <label className="form-label small fw-bold text-muted">CLIENTE</label>
                <input
                  type="text"
                  className="form-control"
                  value={reservaForm.nombre}
                  onChange={(e) => setReservaForm({ ...reservaForm, nombre: e.target.value })}
                  required
                />
              </div>

              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label small fw-bold text-muted">TELÉFONO</label>
                  <input
                    type="text"
                    className="form-control"
                    value={reservaForm.telefono}
                    onChange={(e) => setReservaForm({ ...reservaForm, telefono: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold text-muted">COMENSALES</label>
                  <input
                    type="number"
                    className="form-control"
                    min="1"
                    max="12"
                    value={reservaForm.personas}
                    onChange={(e) => setReservaForm({ ...reservaForm, personas: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label small fw-bold text-muted">FECHA</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Ej. Vie 4 Dic"
                    value={reservaForm.fecha}
                    onChange={(e) => setReservaForm({ ...reservaForm, fecha: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold text-muted">HORA</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Ej. 19:00"
                    value={reservaForm.hora}
                    onChange={(e) => setReservaForm({ ...reservaForm, hora: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="row g-3 mb-4">
                <div className="col-md-6">
                  <label className="form-label small fw-bold text-muted">MESA ASIGNADA</label>
                  <select
                    className="form-select"
                    value={reservaForm.mesa}
                    onChange={(e) => setReservaForm({ ...reservaForm, mesa: e.target.value })}
                  >
                    {opcionesMesas.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold text-muted">ESTADO</label>
                  <select
                    className="form-select"
                    value={reservaForm.estado}
                    onChange={(e) => setReservaForm({ ...reservaForm, estado: e.target.value })}
                  >
                    <option value="Confirmada">Confirmada</option>
                    <option value="Pendiente">Pendiente</option>
                    <option value="Cancelada">Cancelada</option>
                  </select>
                </div>
              </div>

              <div className="d-flex gap-2">
                <button
                  type="button"
                  onClick={() => setReservaForm(null)}
                  className="btn btn-light w-50 py-2 rounded-pill"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn text-white w-50 py-2 rounded-pill fw-bold"
                  style={{ backgroundColor: '#bd5d38' }}
                >
                  {esNueva ? 'Crear Reserva' : 'Guardar Cambios'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
