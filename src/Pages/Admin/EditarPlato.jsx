import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import { API_URL, CATEGORIAS, IMAGEN_POR_DEFECTO, getPlatos, guardarPlatos } from '../../utils/carta';

export default function EditarPlato() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const platosRedux = useSelector((state) => state.platos.lista);

  const [formData, setFormData] = useState({
    nombre: '',
    desc: '',
    precio: '',
    categoria: 'Entradas',
    img: '',
    popular: false,
  });
  const [loading, setLoading] = useState(true);

  // Cargar datos del plato por id (similar a EditarPlato.jsx de redux20251)
  useEffect(() => {
    const cargarPlato = async () => {
      try {
        const response = await fetch(`${API_URL}/platos.php?id=${id}`);
        const data = await response.json();

        if (response.ok) {
          setFormData({
            nombre: data.nombre || '',
            desc: data.desc || '',
            precio: data.precio || '',
            categoria: data.categoria || 'Entradas',
            img: data.img || '',
            popular: Boolean(data.popular),
          });
        } else {
          Swal.fire('Error', 'No se encontró el plato', 'error');
        }
        setLoading(false);
      } catch (error) {
        // Si la API está apagada, buscamos el plato en Redux o localStorage
        const base = platosRedux.length > 0 ? platosRedux : getPlatos();
        const local = base.find((p) => String(p.id) === String(id));
        if (local) {
          setFormData({
            nombre: local.nombre || '',
            desc: local.desc || '',
            precio: local.precio || '',
            categoria: local.categoria || 'Entradas',
            img: local.img || '',
            popular: Boolean(local.popular),
          });
        } else {
          Swal.fire('Error', 'No se pudo conectar con el servidor', 'error');
        }
        setLoading(false);
      }
    };

    cargarPlato();
  }, [id, platosRedux]);

  // Guardar cambios con PUT
  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      id: Number(id),
      nombre: formData.nombre.trim(),
      desc: formData.desc.trim(),
      precio: Number(formData.precio),
      categoria: formData.categoria,
      img: formData.img.trim() || IMAGEN_POR_DEFECTO,
      popular: Boolean(formData.popular),
    };

    try {
      const response = await fetch(`${API_URL}/platos.php?id=${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (response.ok) {
        const actualizado = result.data || payload;
        dispatch({ type: 'ACTUALIZAR_PLATO', payload: actualizado });
        const base = platosRedux.length > 0 ? platosRedux : getPlatos();
        guardarPlatos(base.map((p) => (String(p.id) === String(id) ? actualizado : p)));

        Swal.fire('Éxito', result.message || 'Plato actualizado correctamente', 'success').then(
          () => {
            navigate('/admin', { state: { seccion: 'carta' } });
          }
        );
      } else {
        Swal.fire('Error', result.message || 'No se pudo actualizar', 'error');
      }
    } catch (error) {
      Swal.fire('Error', 'No se pudo conectar con el servidor', 'error');
    }
  };

  if (loading) {
    return <p className="container py-5">Cargando...</p>;
  }

  return (
    <div className="container mt-4" style={{ maxWidth: '680px' }}>
      <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h3 className="fw-bold mb-0">Editar Plato #{id}</h3>
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm rounded-pill px-3"
            onClick={() => navigate('/admin', { state: { seccion: 'carta' } })}
          >
            ← Volver
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-3">
          <div className="mb-3">
            <label className="form-label fw-semibold small">Nombre del Plato</label>
            <input
              type="text"
              className="form-control"
              value={formData.nombre}
              onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
              required
            />
          </div>

          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <label className="form-label fw-semibold small">Categoría</label>
              <select
                className="form-select"
                value={formData.categoria}
                onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
              >
                {CATEGORIAS.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label fw-semibold small">Precio (S/)</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                className="form-control"
                value={formData.precio}
                onChange={(e) => setFormData({ ...formData, precio: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label fw-semibold small">Descripción</label>
            <textarea
              className="form-control"
              rows="3"
              value={formData.desc}
              onChange={(e) => setFormData({ ...formData, desc: e.target.value })}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label fw-semibold small">Imagen (URL)</label>
            <input
              type="text"
              className="form-control"
              value={formData.img}
              onChange={(e) => setFormData({ ...formData, img: e.target.value })}
            />
          </div>

          <div className="form-check mb-4">
            <input
              type="checkbox"
              className="form-check-input"
              id="checkPopularEdit"
              checked={formData.popular}
              onChange={(e) => setFormData({ ...formData, popular: e.target.checked })}
            />
            <label className="form-check-label small" htmlFor="checkPopularEdit">
              Marcar como destacado
            </label>
          </div>

          <button className="btn text-white rounded-pill px-4 fw-bold" style={{ backgroundColor: '#bd5d38' }}>
            Guardar Cambios
          </button>
        </form>
      </div>
    </div>
  );
}
