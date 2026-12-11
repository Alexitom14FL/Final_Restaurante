import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  API_URL,
  getConfigHorarios,
  getMesas,
  getReservas,
  guardarConfigHorarios,
  guardarMesas,
  guardarReservas,
} from '../../utils/reservas';
import { getPlatos, guardarPlatos } from '../../utils/carta';

// Devuelve la fecha de hoy con el mismo formato que usa el formulario de reservas
const fechaDeHoy = () => {
  const dias = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const meses = [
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
  const hoy = new Date();
  return `${dias[hoy.getDay()]} ${hoy.getDate()} ${meses[hoy.getMonth()]}`;
};

export default function Dashboard() {
  const dispatch = useDispatch();
  const reservas = useSelector((state) => state.reservas.lista);
  const platos = useSelector((state) => state.platos.lista);
  const clientes = useSelector((state) => state.clientes.lista);

  const [mesas, setMesas] = useState(() => getMesas());
  const [config, setConfig] = useState(() => getConfigHorarios());

  // Al abrir el resumen cargamos los datos desde las APIs PHP y los guardamos en Redux
  useEffect(() => {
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
        if (Array.isArray(data)) {
          setMesas(data);
          guardarMesas(data);
        }
      })
      .catch(() => setMesas(getMesas()));

    fetch(`${API_URL}/platos.php`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          guardarPlatos(data);
          dispatch({ type: 'CARGAR_PLATOS', payload: data });
        }
      })
      .catch(() => dispatch({ type: 'CARGAR_PLATOS', payload: getPlatos() }));

    fetch(`${API_URL}/clientes.php`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          dispatch({ type: 'CARGAR_CLIENTES', payload: data });
        }
      })
      .catch(() => {});

    fetch(`${API_URL}/horarios.php`)
      .then((res) => res.json())
      .then((data) => {
        if (data && data.almuerzoInicio) {
          setConfig(data);
          guardarConfigHorarios(data);
        }
      })
      .catch(() => setConfig(getConfigHorarios()));
  }, [dispatch]);

  const activas = reservas.filter((r) => r.estado !== 'Cancelada');
  const confirmadas = reservas.filter((r) => r.estado === 'Confirmada');
  const comensales = activas.reduce((total, r) => total + (Number(r.personas) || 0), 0);
  const adelantos = activas.reduce((total, r) => total + (Number(r.adelanto) || 0), 0);

  const hoy = fechaDeHoy();
  const reservasHoy = activas.filter((r) => r.fecha === hoy);

  const mesasLibresHoy = mesas.filter((mesa) => {
    const bloqueada = mesa.estado === 'ocupada';
    const ocupada = reservasHoy.some((r) => r.mesa === mesa.nombre);
    return !bloqueada && !ocupada;
  }).length;

  const recientes = reservas.slice(0, 5);

  const tarjetas = [
    { titulo: 'Reservas totales', valor: reservas.length, nota: 'Registradas en el sistema', color: '#bd5d38' },
    { titulo: 'Confirmadas', valor: confirmadas.length, nota: 'Mesas aseguradas', color: '#198754' },
    { titulo: 'Adelantos cobrados', valor: `S/ ${adelantos.toFixed(2)}`, nota: 'Pagos con tarjeta', color: '#bd5d38' },
    { titulo: 'Comensales', valor: comensales, nota: 'En reservas activas', color: '#2b2b2b' },
    { titulo: 'Platos en carta', valor: platos.length, nota: `${clientes.length} clientes registrados`, color: '#0d6efd' },
    { titulo: 'Mesas libres hoy', valor: `${mesasLibresHoy}/${mesas.length}`, nota: `${reservasHoy.length} reservas hoy`, color: '#198754' },
  ];

  return (
    <div>
      {/* Tarjetas de resumen */}
      <div className="row g-3 mb-4">
        {tarjetas.map((t) => (
          <div className="col-12 col-sm-6 col-xl-4" key={t.titulo}>
            <div className="card border-0 shadow-sm rounded-4 p-3 bg-white h-100">
              <span className="small text-muted fw-bold text-uppercase">{t.titulo}</span>
              <h3 className="fw-bold mb-1 mt-2" style={{ color: t.color }}>
                {t.valor}
              </h3>
              <small className="text-muted">{t.nota}</small>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-4">
        {/* Últimas reservas */}
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm rounded-4 p-3 bg-white h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0" style={{ color: '#2b2b2b' }}>
                Últimas reservas
              </h5>
              <span className="badge bg-light text-dark border">{reservas.length} en total</span>
            </div>

            {recientes.length > 0 ? (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th className="py-2">Código</th>
                      <th className="py-2">Cliente</th>
                      <th className="py-2">Fecha</th>
                      <th className="py-2">Mesa</th>
                      <th className="py-2">Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recientes.map((r) => (
                      <tr key={r.idReserva}>
                        <td className="py-2 fw-bold" style={{ color: '#bd5d38' }}>
                          {r.idReserva}
                        </td>
                        <td className="py-2">
                          <div className="fw-semibold">{r.nombre}</div>
                          <small className="text-muted">{r.telefono}</small>
                        </td>
                        <td className="py-2">
                          <div>{r.fecha}</div>
                          <small className="text-muted">{r.hora}</small>
                        </td>
                        <td className="py-2">
                          <span className="badge bg-light text-dark border">{r.mesa}</span>
                        </td>
                        <td className="py-2">
                          <span
                            className={`badge ${
                              r.estado === 'Confirmada'
                                ? 'bg-success'
                                : r.estado === 'Pendiente'
                                ? 'bg-warning text-dark'
                                : 'bg-danger'
                            }`}
                          >
                            {r.estado}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-4 bg-light rounded-4">
                <p className="text-muted mb-0 small">Todavía no hay reservas registradas.</p>
              </div>
            )}
          </div>
        </div>

        {/* Horario actual */}
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100">
            <h5 className="fw-bold mb-3" style={{ color: '#2b2b2b' }}>
              Horario de atención
            </h5>

            <div className="d-flex justify-content-between py-2 border-bottom">
              <span className="text-muted">Almuerzo</span>
              <span className="fw-semibold">
                {config.almuerzoInicio} – {config.almuerzoFin}
              </span>
            </div>
            <div className="d-flex justify-content-between py-2 border-bottom">
              <span className="text-muted">Cena</span>
              <span className="fw-semibold">
                {config.cenaInicio} – {config.cenaFin}
              </span>
            </div>
            <div className="d-flex justify-content-between py-2 border-bottom">
              <span className="text-muted">Mesas</span>
              <span className="fw-semibold">{mesas.length} registradas</span>
            </div>
            <div className="d-flex justify-content-between py-2">
              <span className="text-muted">Clientes</span>
              <span className="fw-semibold">{clientes.length} registrados</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
