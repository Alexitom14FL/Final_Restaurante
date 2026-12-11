import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Swal from 'sweetalert2';
import {
  API_URL,
  getConfigHorarios,
  getMesas,
  getReservas,
  guardarMesas,
  guardarReservas,
  horaAMinutos,
  obtenerHorarios,
} from '../../utils/reservas';

const turnosColisionan = (horaReserva, horaConsulta) => {
  return Math.abs(horaAMinutos(horaReserva) - horaAMinutos(horaConsulta)) < 60;
};

const obtenerProximos14Dias = () => {
  const lista = [];
  const nombresDias = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const nombresMeses = [
    'Ene',
    'Feb',
    'Mar',
    'Abr',
    'May',
    'Jun',
    'Jul',
    'Ago',
    'Set',
    'Oct',
    'Nov',
    'Dic',
  ];

  for (let i = 0; i < 14; i++) {
    const f = new Date();
    f.setDate(f.getDate() + i);
    lista.push(`${nombresDias[f.getDay()]} ${f.getDate()} ${nombresMeses[f.getMonth()]}`);
  }
  return lista;
};

const MESA_VACIA = { nombre: '', capacidad: '4', tipo: 'cuadrada', zona: 'Interior' };

export default function GestionMesas() {
  const dispatch = useDispatch();
  const historialReservas = useSelector((state) => state.reservas.lista);

  const listaFechas = obtenerProximos14Dias();
  const turnos = obtenerHorarios(getConfigHorarios()).todos;

  const [fechaSeleccionada, setFechaSeleccionada] = useState(listaFechas[0]);
  const [turnoSeleccionado, setTurnoSeleccionado] = useState(() => turnos[0] || '12:00');
  const [mesas, setMesas] = useState(() => getMesas());
  const [mostrarForm, setMostrarForm] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [formMesa, setFormMesa] = useState(MESA_VACIA);

  // Trae mesas y reservas actuales desde la API PHP
  const cargarDatos = () => {
    fetch(`${API_URL}/mesas.php`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setMesas(data);
          guardarMesas(data);
        }
      })
      .catch(() => setMesas(getMesas()));

    fetch(`${API_URL}/reservas.php`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          guardarReservas(data);
          dispatch({ type: 'CARGAR_RESERVAS', payload: data });
        }
      })
      .catch(() => dispatch({ type: 'CARGAR_RESERVAS', payload: getReservas() }));
  };

  useEffect(() => {
    cargarDatos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const abrirNueva = () => {
    setFormMesa(MESA_VACIA);
    setEditandoId(null);
    setMostrarForm(!mostrarForm);
  };

  const abrirEdicion = (mesa) => {
    setFormMesa({
      nombre: mesa.nombre,
      capacidad: String(mesa.capacidad),
      tipo: mesa.tipo || 'cuadrada',
      zona: mesa.zona || 'Interior',
    });
    setEditandoId(mesa.id);
    setMostrarForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Crea o actualiza una mesa en MySQL
  const guardarMesa = async (e) => {
    e.preventDefault();

    const capacidad = Number(formMesa.capacidad);
    if (!capacidad || capacidad < 1) {
      Swal.fire('Validación', 'La capacidad debe ser mayor a cero.', 'warning');
      return;
    }

    let nombre = formMesa.nombre.trim();
    if (!nombre && !editandoId) {
      const numeros = mesas.map((m) => Number(String(m.nombre).replace(/\D/g, '')) || 0);
      nombre = 'M' + (Math.max(0, ...numeros) + 1);
    }

    const datos = {
      nombre,
      capacidad,
      tipo: formMesa.tipo || 'cuadrada',
      zona: formMesa.zona || 'Interior',
      estado: 'disponible',
    };

    try {
      const url = editandoId ? `${API_URL}/mesas.php?id=${editandoId}` : `${API_URL}/mesas.php`;
      const res = await fetch(url, {
        method: editandoId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos),
      });
      const result = await res.json();

      if (res.ok) {
        const mesaFinal = result.data || { ...datos, id: editandoId || Date.now() };
        const actualizadas = editandoId
          ? mesas.map((m) => (m.id === editandoId ? mesaFinal : m))
          : [...mesas, mesaFinal];
        setMesas(actualizadas);
        guardarMesas(actualizadas);
        setFormMesa(MESA_VACIA);
        setEditandoId(null);
        setMostrarForm(false);
        Swal.fire('Éxito', result.message || 'Mesa guardada.', 'success');
      } else {
        Swal.fire('Error', result.message || 'No se pudo guardar la mesa.', 'error');
      }
    } catch (error) {
      const mesaLocal = { ...datos, id: editandoId || Date.now() };
      const actualizadas = editandoId
        ? mesas.map((m) => (m.id === editandoId ? mesaLocal : m))
        : [...mesas, mesaLocal];
      setMesas(actualizadas);
      guardarMesas(actualizadas);
      setMostrarForm(false);
      Swal.fire('Guardado local', 'Mesa guardada localmente.', 'success');
    }
  };

  // Elimina una mesa de la base de datos
  const eliminarMesa = (id, nombre) => {
    Swal.fire({
      title: '¿Eliminar mesa?',
      text: `¿Seguro que quieres eliminar la mesa ${nombre}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
    }).then(async (result) => {
      if (!result.isConfirmed) return;

      try {
        const res = await fetch(`${API_URL}/mesas.php?id=${id}`, { method: 'DELETE' });
        if (res.ok) {
          const actualizadas = mesas.filter((m) => m.id !== id);
          setMesas(actualizadas);
          guardarMesas(actualizadas);
          Swal.fire('Eliminada', `Mesa ${nombre} eliminada.`, 'success');
        }
      } catch (error) {
        const actualizadas = mesas.filter((m) => m.id !== id);
        setMesas(actualizadas);
        guardarMesas(actualizadas);
      }
    });
  };

  // Bloquea o reactiva la mesa por mantenimiento en MySQL
  const alternarMantenimiento = async (mesa) => {
    const nuevoEstado = mesa.estado === 'ocupada' ? 'disponible' : 'ocupada';

    try {
      await fetch(`${API_URL}/mesas.php?nombre=${encodeURIComponent(mesa.nombre)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: nuevoEstado }),
      });
    } catch (error) {
      // Si está sin servidor sigue funcionando en local
    }

    const lista = mesas.map((m) => (m.id === mesa.id ? { ...m, estado: nuevoEstado } : m));
    setMesas(lista);
    guardarMesas(lista);
  };

  // Cancela una reserva directamente desde el panel de mesas
  const cancelarReserva = (idReserva, mesaNombre) => {
    Swal.fire({
      title: '¿Cancelar reserva?',
      text: `La mesa ${mesaNombre} quedará disponible.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, cancelar',
      cancelButtonText: 'No',
    }).then(async (result) => {
      if (!result.isConfirmed) return;

      try {
        const res = await fetch(`${API_URL}/reservas.php?idReserva=${encodeURIComponent(idReserva)}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ estado: 'Cancelada' }),
        });
        const data = await res.json();
        const actualizada = data.data || { idReserva, estado: 'Cancelada' };
        dispatch({ type: 'ACTUALIZAR_RESERVA', payload: actualizada });
      } catch (error) {
        const nuevaLista = historialReservas.map((r) =>
          r.idReserva === idReserva ? { ...r, estado: 'Cancelada' } : r
        );
        guardarReservas(nuevaLista);
        dispatch({ type: 'CARGAR_RESERVAS', payload: nuevaLista });
      }
      Swal.fire('Cancelada', `Reserva ${idReserva} cancelada.`, 'success');
    });
  };

  const mesasEstadoTurno = mesas.map((mesa) => {
    const mantenimiento = mesa.estado === 'ocupada';
    const reservaEnTurno = historialReservas.find((r) => {
      if (r.estado === 'Cancelada') return false;
      if (r.mesa !== mesa.nombre) return false;
      if (r.fecha !== fechaSeleccionada) return false;
      return turnosColisionan(r.hora, turnoSeleccionado);
    });

    const estaOcupada = Boolean(mantenimiento || reservaEnTurno);

    return {
      ...mesa,
      estadoTurno: estaOcupada ? 'ocupada' : 'disponible',
      reserva: reservaEnTurno || null,
      porMantenimiento: mantenimiento,
    };
  });

  const ocupadasEnTurno = mesasEstadoTurno.filter((m) => m.estadoTurno === 'ocupada').length;
  const libresEnTurno = mesasEstadoTurno.length - ocupadasEnTurno;
  const reservasActivas = historialReservas.filter((r) => r.estado !== 'Cancelada');

  return (
    <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
      <div className="border-bottom pb-3 mb-4">
        <h4 className="fw-bold mb-1 text-dark">Control de Mesas</h4>
        <p className="text-muted small mb-0">
          Consulta disponibilidad por turno, agrega o edita mesas y gestiona mantenimientos.
        </p>
      </div>

      {/* Fecha y turno */}
      <div className="row g-3 bg-light p-3 rounded-4 mb-4 align-items-end">
        <div className="col-md-5">
          <label className="form-label small fw-bold text-muted text-uppercase mb-1">
            Fecha de consulta
          </label>
          <select
            className="form-select bg-white border"
            value={fechaSeleccionada}
            onChange={(e) => setFechaSeleccionada(e.target.value)}
          >
            {listaFechas.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>

        <div className="col-md-5">
          <label className="form-label small fw-bold text-muted text-uppercase mb-1">
            Turno / Hora
          </label>
          <select
            className="form-select bg-white border"
            value={turnoSeleccionado}
            onChange={(e) => setTurnoSeleccionado(e.target.value)}
          >
            {turnos.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="col-md-2 text-md-end">
          <button
            type="button"
            onClick={cargarDatos}
            className="btn btn-outline-dark w-100 rounded-pill fw-bold"
          >
            Actualizar
          </button>
        </div>
      </div>

      {/* Totales */}
      <div className="d-flex gap-4 mb-4 pb-2 border-bottom flex-wrap">
        <div>
          <span className="small text-muted d-block">Turno consultado</span>
          <span className="fs-6 fw-bold text-dark">
            {fechaSeleccionada} a las {turnoSeleccionado}
          </span>
        </div>
        <div className="border-start ps-4">
          <span className="small text-muted d-block">Mesas Libres</span>
          <span className="fs-6 fw-bold text-success">{libresEnTurno} disponibles</span>
        </div>
        <div className="border-start ps-4">
          <span className="small text-muted d-block">Mesas Ocupadas</span>
          <span className="fs-6 fw-bold text-danger">{ocupadasEnTurno} ocupadas</span>
        </div>
      </div>

      {/* Agregar / editar */}
      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
        <h6 className="fw-bold text-dark mb-0">Administrar mesas ({mesas.length})</h6>
        <button
          type="button"
          onClick={abrirNueva}
          className="btn btn-outline-dark btn-sm rounded-pill px-3 fw-bold"
        >
          {mostrarForm ? 'Cancelar' : '+ Agregar mesa'}
        </button>
      </div>

      {mostrarForm && (
        <form onSubmit={guardarMesa} className="row g-2 bg-light p-3 rounded-4 mb-4 align-items-end">
          <div className="col-md-3">
            <label className="small fw-bold text-muted">Nombre</label>
            <input
              type="text"
              className="form-control"
              value={formMesa.nombre}
              onChange={(e) => setFormMesa({ ...formMesa, nombre: e.target.value })}
              placeholder="Ej. M11"
            />
          </div>
          <div className="col-md-2">
            <label className="small fw-bold text-muted">Capacidad</label>
            <input
              type="number"
              min="1"
              max="20"
              className="form-control"
              value={formMesa.capacidad}
              onChange={(e) => setFormMesa({ ...formMesa, capacidad: e.target.value })}
            />
          </div>
          <div className="col-md-2">
            <label className="small fw-bold text-muted">Forma</label>
            <select
              className="form-select"
              value={formMesa.tipo}
              onChange={(e) => setFormMesa({ ...formMesa, tipo: e.target.value })}
            >
              <option value="cuadrada">Cuadrada</option>
              <option value="redonda">Redonda</option>
              <option value="rectangular">Rectangular</option>
              <option value="especial">Especial</option>
            </select>
          </div>
          <div className="col-md-3">
            <label className="small fw-bold text-muted">Zona</label>
            <select
              className="form-select"
              value={formMesa.zona}
              onChange={(e) => setFormMesa({ ...formMesa, zona: e.target.value })}
            >
              <option value="Interior">Interior</option>
              <option value="Terraza">Terraza</option>
              <option value="VIP">VIP</option>
              <option value="Salón Imperial">Salón Imperial</option>
            </select>
          </div>
          <div className="col-md-2">
            <button
              type="submit"
              className="btn text-white w-100 fw-bold rounded-pill"
              style={{ backgroundColor: '#bd5d38' }}
            >
              {editandoId ? 'Actualizar' : 'Guardar'}
            </button>
          </div>
        </form>
      )}

      {/* Mesas del turno */}
      <div className="row g-3 mb-5">
        {mesasEstadoTurno.map((mesa) => {
          const estaOcupada = mesa.estadoTurno === 'ocupada';

          return (
            <div className="col-md-6 col-lg-4" key={mesa.id}>
              <div
                className={`card border rounded-4 p-3 h-100 shadow-sm ${
                  estaOcupada ? 'border-danger bg-light' : 'border-success bg-white'
                }`}
              >
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <div>
                    <span className="fw-bold fs-5" style={{ color: '#bd5d38' }}>
                      {mesa.nombre}
                    </span>
                    <span className="small text-muted ms-2">({mesa.zona})</span>
                  </div>
                  <span
                    className={`badge rounded-pill px-3 py-2 fw-semibold ${
                      estaOcupada ? 'bg-danger text-white' : 'bg-success text-white'
                    }`}
                  >
                    {mesa.porMantenimiento
                      ? 'Mantenimiento'
                      : estaOcupada
                      ? 'Ocupada'
                      : 'Disponible'}
                  </span>
                </div>

                <div className="small text-muted mb-2">
                  Capacidad: Hasta {mesa.capacidad} personas
                </div>

                {mesa.reserva ? (
                  <div className="bg-white border rounded-3 p-2 mb-2 small text-dark">
                    <div>
                      <strong>Reserva:</strong> {mesa.reserva.idReserva}
                    </div>
                    <div>
                      <strong>Cliente:</strong> {mesa.reserva.nombre} ({mesa.reserva.personas}{' '}
                      pers.)
                    </div>
                    <button
                      type="button"
                      onClick={() => cancelarReserva(mesa.reserva.idReserva, mesa.nombre)}
                      className="btn btn-sm btn-outline-danger w-100 rounded-pill mt-2 py-1"
                    >
                      Cancelar reserva
                    </button>
                  </div>
                ) : (
                  <div className="py-2 mb-2">
                    <small className="text-muted">
                      {mesa.porMantenimiento
                        ? 'Mesa inhabilitada por administración.'
                        : 'Mesa libre en este turno.'}
                    </small>
                  </div>
                )}

                <div className="mt-auto pt-2 border-top d-flex justify-content-between align-items-center gap-2">
                  <button
                    type="button"
                    onClick={() => alternarMantenimiento(mesa)}
                    className="btn btn-link btn-sm text-muted text-decoration-none p-0"
                    style={{ fontSize: '11px' }}
                  >
                    {mesa.porMantenimiento ? 'Reactivar' : 'Mantenimiento'}
                  </button>
                  <div className="d-flex gap-2">
                    <button
                      type="button"
                      onClick={() => abrirEdicion(mesa)}
                      className="btn btn-link btn-sm text-primary text-decoration-none p-0"
                      style={{ fontSize: '11px' }}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => eliminarMesa(mesa.id, mesa.nombre)}
                      className="btn btn-link btn-sm text-danger text-decoration-none p-0"
                      style={{ fontSize: '11px' }}
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Reservas activas */}
      <div className="border-top pt-4">
        <h5 className="fw-bold text-dark mb-3">
          Reservas Activas ({reservasActivas.length})
        </h5>
        {reservasActivas.length > 0 ? (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 border">
              <thead className="table-light">
                <tr>
                  <th className="py-2 px-3">Código</th>
                  <th className="py-2">Cliente</th>
                  <th className="py-2">Fecha y Turno</th>
                  <th className="py-2">Mesa</th>
                  <th className="py-2 text-end px-3">Acción</th>
                </tr>
              </thead>
              <tbody>
                {reservasActivas.map((res) => (
                  <tr key={res.idReserva}>
                    <td className="py-2 px-3 fw-bold" style={{ color: '#bd5d38' }}>
                      {res.idReserva}
                    </td>
                    <td className="py-2">{res.nombre}</td>
                    <td className="py-2">
                      {res.fecha} • {res.hora}
                    </td>
                    <td className="py-2">{res.mesa}</td>
                    <td className="py-2 text-end px-3">
                      <button
                        type="button"
                        onClick={() => cancelarReserva(res.idReserva, res.mesa)}
                        className="btn btn-sm btn-outline-danger rounded-pill px-3"
                      >
                        Cancelar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-muted small mb-0">No hay reservas activas.</p>
        )}
      </div>
    </div>
  );
}
