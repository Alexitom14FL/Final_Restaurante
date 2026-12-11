// Reducer para guardar y actualizar las reservas en Redux
const initialState = {
  lista: [],
};

const reservasReducer = (state = initialState, action) => {
  switch (action.type) {
    case 'CARGAR_RESERVAS':
      return { ...state, lista: action.payload };
    case 'AGREGAR_RESERVA':
      return { ...state, lista: [action.payload, ...state.lista] };
    case 'ACTUALIZAR_RESERVA':
      return {
        ...state,
        lista: state.lista.map((r) =>
          r.idReserva === action.payload.idReserva ? action.payload : r
        ),
      };
    case 'ELIMINAR_RESERVA':
      return {
        ...state,
        lista: state.lista.filter((r) => r.idReserva !== action.payload),
      };
    default:
      return state;
  }
};

export default reservasReducer;
