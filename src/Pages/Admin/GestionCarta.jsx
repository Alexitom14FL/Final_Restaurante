import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import {
  API_URL,
  CATEGORIAS,
  IMAGEN_POR_DEFECTO,
  getPlatos,
  guardarPlatos,
  nuevoIdPlato,
  restaurarCarta,
} from '../../utils/carta';

const FORM_VACIO = {
  nombre: '',
  desc: '',
  precio: '',
  categoria: 'Entradas',
  img: '',
  popular: false,
};

export default function GestionCarta() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const platos = useSelector((state) => state.platos.lista);

  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState('Todas');
  const [formulario, setFormulario] = useState(null);
  const [editandoId, setEditandoId] = useState(null);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  // Cargar platos desde la API al entrar al módulo
  useEffect(() => {
    fetch(`${API_URL}/platos.php`)
      .then((response) => response.json())
      .then((data) => {
        if (Array.isArray(data)) {
          guardarPlatos(data);
          dispatch({ type: 'CARGAR_PLATOS', payload: data });
        }
        setLoading(false);
      })
      .catch((error) => {
        console.error('Error al cargar platos:', error);
        dispatch({ type: 'CARGAR_PLATOS', payload: getPlatos() });
        setLoading(false);
      });
  }, [dispatch]);

  // Abre el formulario limpio para registrar un plato nuevo
  const abrirNuevo = () => {
    setFormulario({ ...FORM_VACIO });
    setEditandoId(null);
    setErrors({});
  };

  // Carga los datos del plato seleccionado para editarlo aquí mismo
  const abrirEdicion = (plato) => {
    setFormulario({ ...plato });
    setEditandoId(plato.id);
    setErrors({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Cierra el formulario
  const cancelar = () => {
    setFormulario(null);
    setEditandoId(null);
    setErrors({});
  };

  // Actualiza un campo del formulario cuando el usuario escribe
  const cambiarCampo = (campo, valor) => {
    setFormulario((anterior) => ({ ...anterior, [campo]: valor }));
    setErrors((prev) => ({ ...prev, [campo]: undefined }));
  };

  // Envía el formulario (POST para nuevo plato, PUT para actualizar)
  const guardar = async (e) => {
    e.preventDefault();
    if (!formulario) return;

    const plato = {
      ...formulario,
      nombre: formulario.nombre.trim(),
      desc: formulario.desc.trim(),
      precio: Number(formulario.precio),
      img: (formulario.img || '').trim() || IMAGEN_POR_DEFECTO,
      popular: !!formulario.popular,
    };

    setIsLoading(true);
    try {
      const url = editandoId ? `${API_URL}/platos.php?id=${editandoId}` : `${API_URL}/platos.php`;
      const response = await fetch(url, {
        method: editandoId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(plato),
      });

      const result = await response.json();

      if (response.ok) {
        const platoFinal = result.data || { ...plato, id: editandoId || nuevoIdPlato(platos) };
        dispatch({
          type: editandoId ? 'ACTUALIZAR_PLATO' : 'AGREGAR_PLATO',
          payload: platoFinal,
        });
        const nuevaLista = editandoId
          ? platos.map((item) => (item.id === editandoId ? platoFinal : item))
          : [...platos, platoFinal];
        guardarPlatos(nuevaLista);

        Swal.fire({
          icon: 'success',
          title: 'Éxito',
          text: result.message || 'Plato guardado correctamente',
        });
        cancelar();
      } else if (response.status === 422) {
        setErrors(result.errors || {});
        Swal.fire({
          icon: 'error',
          title: 'Oops...',
          text: 'Revisa los errores de validación',
        });
      } else {
        Swal.fire('Error', result.message || 'No se pudo guardar el plato', 'error');
      }
    } catch (error) {
      // Respaldo local si el servidor PHP no está prendido
      const platoLocal = { ...plato, id: editandoId || nuevoIdPlato(platos) };
      const nuevaLista = editandoId
        ? platos.map((item) => (item.id === editandoId ? platoLocal : item))
        : [...platos, platoLocal];
      guardarPlatos(nuevaLista);
      dispatch({ type: 'CARGAR_PLATOS', payload: nuevaLista });
      Swal.fire('Guardado local', 'Plato guardado en modo local.', 'success');
      cancelar();
    } finally {
      setIsLoading(false);
    }
  };

  // Elimina un plato previa confirmación con SweetAlert2 (igual que Platoapilistar.jsx)
  const eliminar = (plato) => {
    Swal.fire({
      title: '¿Estás seguro?',
      text: `Se eliminará "${plato.nombre}". Esta acción no se puede deshacer.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
    }).then(async (result) => {
      if (!result.isConfirmed) return;

      try {
        const response = await fetch(`${API_URL}/platos.php?id=${plato.id}`, {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
        });
        const data = await response.json();

        if (response.ok) {
          Swal.fire('Eliminado', data.message || 'Plato eliminado correctamente', 'success');
          dispatch({ type: 'ELIMINAR_PLATO', payload: plato.id });
          guardarPlatos(platos.filter((p) => p.id !== plato.id));
          if (editandoId === plato.id) cancelar();
        } else {
          Swal.fire('Error', data.message || 'No se pudo eliminar el plato', 'error');
        }
      } catch (error) {
        const nuevaLista = platos.filter((p) => p.id !== plato.id);
        guardarPlatos(nuevaLista);
        dispatch({ type: 'CARGAR_PLATOS', payload: nuevaLista });
        Swal.fire('Eliminado', 'Plato eliminado localmente.', 'success');
      }
    });
  };

  // Restaura los 25 platos originales en la base de datos
  const restaurar = () => {
    Swal.fire({
      title: '¿Restaurar la carta original?',
      text: 'Se volverán a cargar los 25 platos iniciales.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#bd5d38',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, restaurar',
      cancelButtonText: 'Cancelar',
    }).then(async (result) => {
      if (!result.isConfirmed) return;

      try {
        const response = await fetch(`${API_URL}/platos.php`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'restaurar' }),
        });
        const data = await response.json();
        if (response.ok && Array.isArray(data.data)) {
          guardarPlatos(data.data);
          dispatch({ type: 'CARGAR_PLATOS', payload: data.data });
          cancelar();
          Swal.fire('Restaurada', 'Carta original restaurada en MySQL.', 'success');
        }
      } catch (error) {
        const lista = restaurarCarta();
        dispatch({ type: 'CARGAR_PLATOS', payload: lista });
        cancelar();
        Swal.fire('Restaurada', 'Carta restaurada localmente.', 'success');
      }
    });
  };

  const categorias = [
    'Todas',
    ...new Set([...CATEGORIAS, ...platos.map((p) => p.categoria).filter(Boolean)]),
  ];

  const termino = busqueda.toLowerCase().trim();
  const filtrados = platos.filter((plato) => {
    const coincideCategoria =
      categoriaFiltro === 'Todas' || plato.categoria === categoriaFiltro;
    const coincideTexto =
      termino === '' ||
      plato.nombre.toLowerCase().includes(termino) ||
      (plato.desc || '').toLowerCase().includes(termino);
    return coincideCategoria && coincideTexto;
  });

  const destacados = platos.filter((plato) => plato.popular).length;

  return (
    <div>
      {/* Encabezado */}
      <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4">
        <div>
          <h4 className="fw-bold mb-1">Carta del restaurante</h4>
          <p className="text-muted small mb-0">
            Agrega, edita o elimina platos desde aquí (conectado a API + Redux).
          </p>
        </div>
        <div className="d-flex gap-2 flex-wrap">
          <button
            type="button"
            className="btn btn-outline-secondary rounded-pill px-3"
            onClick={restaurar}
          >
            ↺ Restaurar carta
          </button>
          <button
            type="button"
            className="btn text-white rounded-pill px-3 fw-semibold"
            style={{ backgroundColor: '#bd5d38' }}
            onClick={abrirNuevo}
          >
            + Agregar plato
          </button>
        </div>
      </div>

      {/* Resumen rápido */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-4">
          <div className="card border-0 shadow-sm rounded-4 p-3 h-100 bg-white">
            <span className="text-muted small">Platos en la carta</span>
            <span className="fs-3 fw-bold" style={{ color: '#bd5d38' }}>
              {platos.length}
            </span>
          </div>
        </div>
        <div className="col-6 col-md-4">
          <div className="card border-0 shadow-sm rounded-4 p-3 h-100 bg-white">
            <span className="text-muted small">Categorías</span>
            <span className="fs-3 fw-bold" style={{ color: '#bd5d38' }}>
              {new Set(platos.map((p) => p.categoria).filter(Boolean)).size}
            </span>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <div className="card border-0 shadow-sm rounded-4 p-3 h-100 bg-white">
            <span className="text-muted small">Platos destacados</span>
            <span className="fs-3 fw-bold" style={{ color: '#bd5d38' }}>
              {destacados}
            </span>
          </div>
        </div>
      </div>

      {/* Formulario para crear o editar */}
      {formulario && (
        <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
          <h5 className="fw-bold mb-3">{editandoId ? 'Editar plato' : 'Registrar Nuevo Plato'}</h5>

          <form onSubmit={guardar} className="row g-3">
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Nombre del plato</label>
              <input
                type="text"
                name="nombre"
                className="form-control"
                value={formulario.nombre}
                onChange={(e) => cambiarCampo('nombre', e.target.value)}
                placeholder="Ejemplo: Lomo saltado"
                required
              />
              {errors.nombre && <small className="text-danger"><strong>{errors.nombre[0]}</strong></small>}
            </div>

            <div className="col-md-3">
              <label className="form-label small fw-semibold">Precio (S/)</label>
              <input
                type="number"
                name="precio"
                className="form-control"
                min="0.01"
                step="0.01"
                value={formulario.precio}
                onChange={(e) => cambiarCampo('precio', e.target.value)}
                placeholder="0.00"
                required
              />
              {errors.precio && <small className="text-danger"><strong>{errors.precio[0]}</strong></small>}
            </div>

            <div className="col-md-3">
              <label className="form-label small fw-semibold">Categoría</label>
              <select
                name="categoria"
                className="form-select"
                value={formulario.categoria}
                onChange={(e) => cambiarCampo('categoria', e.target.value)}
              >
                {CATEGORIAS.map((categoria) => (
                  <option key={categoria} value={categoria}>
                    {categoria}
                  </option>
                ))}
              </select>
              {errors.categoria && <small className="text-danger"><strong>{errors.categoria[0]}</strong></small>}
            </div>

            <div className="col-12">
              <label className="form-label small fw-semibold">Descripción</label>
              <textarea
                name="desc"
                className="form-control"
                rows="2"
                value={formulario.desc}
                onChange={(e) => cambiarCampo('desc', e.target.value)}
                placeholder="Ingredientes o preparación del plato"
                required
              />
              {errors.desc && <small className="text-danger"><strong>{errors.desc[0]}</strong></small>}
            </div>

            <div className="col-md-9">
              <label className="form-label small fw-semibold">Imagen (enlace opcional)</label>
              <input
                type="text"
                name="img"
                className="form-control"
                value={formulario.img}
                onChange={(e) => cambiarCampo('img', e.target.value)}
                placeholder="https://..."
              />
            </div>

            <div className="col-md-3 d-flex align-items-end">
              <div className="form-check mb-2">
                <input
                  type="checkbox"
                  name="popular"
                  className="form-check-input"
                  id="platoPopular"
                  checked={!!formulario.popular}
                  onChange={(e) => cambiarCampo('popular', e.target.checked)}
                />
                <label className="form-check-label small" htmlFor="platoPopular">
                  Marcar como destacado
                </label>
              </div>
            </div>

            <div className="col-12 d-flex gap-2">
              <button
                type="submit"
                disabled={isLoading}
                className="btn text-white rounded-pill px-4 fw-semibold"
                style={{ backgroundColor: '#bd5d38' }}
              >
                {isLoading ? 'Guardando...' : 'Guardar plato'}
              </button>
              <button
                type="button"
                className="btn btn-light border rounded-pill px-4"
                onClick={cancelar}
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Listado */}
      <div className="card border-0 shadow-sm rounded-4 p-3 p-md-4 bg-white">
        <div className="row g-2 align-items-center mb-3">
          <div className="col-md-7">
            <input
              type="text"
              className="form-control bg-light border-0 rounded-pill px-3"
              placeholder="Buscar plato por nombre o descripción..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>
          <div className="col-md-5 d-flex justify-content-md-end">
            <select
              className="form-select bg-light border-0 rounded-pill"
              style={{ maxWidth: '260px' }}
              value={categoriaFiltro}
              onChange={(e) => setCategoriaFiltro(e.target.value)}
            >
              {categorias.map((categoria) => (
                <option key={categoria} value={categoria}>
                  {categoria}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading && platos.length === 0 ? (
          <p className="text-muted small mb-0">Cargando datos...</p>
        ) : filtrados.length === 0 ? (
          <div className="text-center py-5 text-muted">
            <p className="mb-0">No hay platos que coincidan con la búsqueda.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr className="text-muted small">
                  <th style={{ width: '70px' }}>Foto</th>
                  <th>Plato</th>
                  <th>Categoría</th>
                  <th>Precio</th>
                  <th>Destacado</th>
                  <th className="text-end">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filtrados.map((plato) => (
                  <tr key={plato.id}>
                    <td>
                      <img
                        src={plato.img || IMAGEN_POR_DEFECTO}
                        alt={plato.nombre}
                        className="rounded-3"
                        style={{ width: '56px', height: '46px', objectFit: 'cover' }}
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = IMAGEN_POR_DEFECTO;
                        }}
                      />
                    </td>
                    <td>
                      <div className="fw-semibold">{plato.nombre}</div>
                      <div className="text-muted small" style={{ maxWidth: '380px' }}>
                        {plato.desc}
                      </div>
                    </td>
                    <td>
                      <span className="badge bg-light text-dark border">{plato.categoria}</span>
                    </td>
                    <td className="fw-bold" style={{ color: '#bd5d38' }}>
                      S/ {Number(plato.precio).toFixed(2)}
                    </td>
                    <td>
                      {plato.popular ? (
                        <span className="badge bg-warning text-dark">Sí</span>
                      ) : (
                        <span className="text-muted small">—</span>
                      )}
                    </td>
                    <td className="text-end">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-dark rounded-pill me-1"
                        onClick={() => abrirEdicion(plato)}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary rounded-pill me-1"
                        onClick={() => navigate(`/editarplato/${plato.id}`)}
                      >
                        Ir a Editar
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger rounded-pill"
                        onClick={() => eliminar(plato)}
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
