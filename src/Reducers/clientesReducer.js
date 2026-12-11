// Reducer para guardar y actualizar la lista de clientes en Redux
const initialState = {
  lista: [],
};

const clientesReducer = (state = initialState, action) => {
  switch (action.type) {
    case 'CARGAR_CLIENTES':
      return { ...state, lista: action.payload };
    case 'AGREGAR_CLIENTE':
      return { ...state, lista: [...state.lista, action.payload] };
    case 'ACTUALIZAR_CLIENTE':
      return {
        ...state,
        lista: state.lista.map((c) => (c.id === action.payload.id ? action.payload : c)),
      };
    case 'ELIMINAR_CLIENTE':
      return {
        ...state,
        lista: state.lista.filter((c) => c.id !== action.payload),
      };
    default:
      return state;
  }
};

export default clientesReducer;
