import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Swal from 'sweetalert2';
import { API_URL } from '../../utils/reservas';

const FORM_VACIO = { dni: '', nombres: '', telefono: '', correo: '', estado: 1 };

export default function GestionClientes() {
  const dispatch = useDispatch();
  const clientes = useSelector((state) => state.clientes.lista);

  const [formData, setFormData] = useState(FORM_VACIO);
  const [editandoId, setEditandoId] = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  // Cargar lista de clientes desde la API PHP
  const cargarClientes = () => {
    setLoading(true);
    fetch(`${API_URL}/clientes.php`)
      .then((response) => response.json())
      .then((data) => {
        if (Array.isArray(data)) {
          dispatch({ type: 'CARGAR_CLIENTES', payload: data });
        }
        setLoading(false);
      })
      .catch((error) => {
        console.error('Error al cargar Clientes:', error);
        setLoading(false);
      });
  };

  useEffect(() => {
    cargarClientes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Actualiza los valores del formulario y limpia los errores
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? (checked ? 1 : 0) : value,
    }));
    setErrors({});
  };

  const limpiar = () => {
    setFormData(FORM_VACIO);
    setEditandoId(null);
    setErrors({});
  };

  const editar = (cliente) => {
    setFormData({
      dni: cliente.dni,
      nombres: cliente.nombres,
      telefono: cliente.telefono,
      correo: cliente.correo,
      estado: cliente.estado,
    });
    setEditandoId(cliente.id);
    setErrors({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Registra o actualiza un cliente en MySQL (con validación 422 igual que Registrarcliente.jsx)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const url = editandoId
        ? `${API_URL}/clientes.php?id=${editandoId}`
        : `${API_URL}/clientes.php`;

      const response = await fetch(url, {
        method: editandoId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (response.ok) {
        if (result.data) {
          dispatch({
            type: editandoId ? 'ACTUALIZAR_CLIENTE' : 'AGREGAR_CLIENTE',
            payload: result.data,
          });
        } else {
          cargarClientes();
        }

        Swal.fire({
          icon: 'success',
          title: 'Éxito',
          text: result.message || 'Cliente guardado correctamente',
          confirmButtonColor: '#3085d6',
        });
        limpiar();
      } else if (response.status === 422) {
        setErrors(result.errors || {});
        Swal.fire({
          icon: 'error',
          title: 'Oops...',
          text: 'Revisa los datos ingresados',
        });
      } else {
        Swal.fire('Error', result.message || 'Ocurrió un error al guardar el cliente', 'error');
      }
    } catch (error) {
      Swal.fire('Error', 'No se pudo conectar con la API (ejecuta npm run api).', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Elimina un cliente con confirmación SweetAlert2
  const eliminar = (cliente) => {
    Swal.fire({
      title: '¿Estás seguro?',
      text: `Se eliminará a ${cliente.nombres} (DNI ${cliente.dni}).`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
    }).then(async (result) => {
      if (!result.isConfirmed) return;

      try {
        const response = await fetch(`${API_URL}/clientes.php?id=${cliente.id}`, {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
        });
        const data = await response.json();

        if (response.ok) {
          dispatch({ type: 'ELIMINAR_CLIENTE', payload: cliente.id });
          if (editandoId === cliente.id) limpiar();
          Swal.fire('Eliminado', data.message || 'Cliente eliminado correctamente', 'success');
        } else {
          Swal.fire('Error', data.message || 'No se pudo eliminar', 'error');
        }
      } catch (error) {
        Swal.fire('Error', 'No se pudo conectar con el servidor', 'error');
      }
    });
  };

  const termino = busqueda.toLowerCase().trim();
  const filtrados = clientes.filter((c) => {
    if (!termino) return true;
    return [c.dni, c.nombres, c.telefono, c.correo]
      .filter(Boolean)
      .some((v) => String(v).toLowerCase().includes(termino));
  });

  return (
    <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 border-bottom pb-3 mb-4">
        <div>
          <h4 className="fw-bold mb-1 text-dark">Gestión de Clientes</h4>
          <p className="text-muted small mb-0">
            Registro, edición y eliminación de clientes en MySQL.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-sm btn-outline-dark rounded-pill px-3"
          onClick={cargarClientes}
        >
          🔄 Refrescar
        </button>
      </div>

      {/* Formulario de registro / edición */}
      <form onSubmit={handleSubmit} className="row g-3 bg-light p-3 rounded-4 mb-4">
        <div className="col-md-3">
          <label className="form-label small fw-bold text-muted">DNI</label>
          <input
            type="text"
            name="dni"
            maxLength="8"
            className="form-control"
            value={formData.dni}
            onChange={handleChange}
            placeholder="8 dígitos"
            required
          />
          {errors.dni && <small className="text-danger"><strong>{errors.dni[0]}</strong></small>}
        </div>

        <div className="col-md-4">
          <label className="form-label small fw-bold text-muted">Nombres</label>
          <input
            type="text"
            name="nombres"
            className="form-control"
            value={formData.nombres}
            onChange={handleChange}
            placeholder="Ej. MARIA PARADO"
            required
          />
          {errors.nombres && <small className="text-danger"><strong>{errors.nombres[0]}</strong></small>}
        </div>

        <div className="col-md-2">
          <label className="form-label small fw-bold text-muted">Teléfono</label>
          <input
            type="text"
            name="telefono"
            maxLength="20"
            className="form-control"
            value={formData.telefono}
            onChange={handleChange}
            placeholder="987654321"
            required
          />
          {errors.telefono && <small className="text-danger"><strong>{errors.telefono[0]}</strong></small>}
        </div>

        <div className="col-md-3">
          <label className="form-label small fw-bold text-muted">Correo</label>
          <input
            type="email"
            name="correo"
            className="form-control"
            value={formData.correo}
            onChange={handleChange}
            placeholder="correo@ejemplo.com"
            required
          />
          {errors.correo && <small className="text-danger"><strong>{errors.correo[0]}</strong></small>}
        </div>

        <div className="col-md-2 d-flex align-items-end">
          <div className="form-check mb-2">
            <input
              id="clienteEstado"
              name="estado"
              type="checkbox"
              className="form-check-input"
              checked={Boolean(formData.estado)}
              onChange={handleChange}
            />
            <label htmlFor="clienteEstado" className="form-check-label small">
              Activo
            </label>
          </div>
        </div>

        <div className="col-md-10 d-flex justify-content-end gap-2">
          {editandoId && (
            <button
              type="button"
              className="btn btn-outline-secondary rounded-pill px-4"
              onClick={limpiar}
            >
              Cancelar
            </button>
          )}
          <button
            type="submit"
            disabled={isLoading}
            className="btn text-white rounded-pill px-4 fw-bold"
            style={{ backgroundColor: '#bd5d38' }}
          >
            {isLoading ? 'Guardando...' : editandoId ? 'Actualizar' : 'Guardar'}
          </button>
        </div>
      </form>

      {/* Buscador y tabla */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h6 className="fw-bold mb-0">Listar Clientes ({clientes.length})</h6>
        <input
          className="form-control"
          style={{ maxWidth: '300px' }}
          placeholder="Buscar por DNI, nombre o correo..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
      </div>

      {loading ? (
        <p className="text-muted small mb-0">Cargando datos...</p>
      ) : filtrados.length === 0 ? (
        <p className="text-muted small mb-0">No hay clientes registrados.</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-striped table-bordered align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>#</th>
                <th>DNI</th>
                <th>Nombres</th>
                <th>Teléfono</th>
                <th>Correo</th>
                <th>Estado</th>
                <th className="text-end">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtrados.map((cliente, index) => (
                <tr key={cliente.id}>
                  <td>{index + 1}</td>
                  <td>{cliente.dni}</td>
                  <td className="fw-semibold">{cliente.nombres}</td>
                  <td>{cliente.telefono}</td>
                  <td>{cliente.correo}</td>
                  <td>
                    <span className={`badge ${cliente.estado ? 'bg-success' : 'bg-secondary'}`}>
                      {cliente.estado ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="text-end">
                    <button
                      type="button"
                      className="btn btn-sm btn-warning me-2"
                      onClick={() => editar(cliente)}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-danger"
                      onClick={() => eliminar(cliente)}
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
  );
}
