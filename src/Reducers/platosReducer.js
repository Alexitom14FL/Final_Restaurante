// Reducer para guardar y actualizar la lista de platos en Redux
const initialState = {
  lista: [],
};

const platosReducer = (state = initialState, action) => {
  switch (action.type) {
    case 'CARGAR_PLATOS':
      return { ...state, lista: action.payload };
    case 'AGREGAR_PLATO':
      return { ...state, lista: [...state.lista, action.payload] };
    case 'ACTUALIZAR_PLATO':
      return {
        ...state,
        lista: state.lista.map((p) => (p.id === action.payload.id ? action.payload : p)),
      };
    case 'ELIMINAR_PLATO':
      return {
        ...state,
        lista: state.lista.filter((p) => p.id !== action.payload),
      };
    default:
      return state;
  }
};

export default platosReducer;
