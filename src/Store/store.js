import { createStore, combineReducers } from 'redux';
import platosReducer from '../Reducers/platosReducer';
import clientesReducer from '../Reducers/clientesReducer';
import reservasReducer from '../Reducers/reservasReducer';

// Unimos los reducers del proyecto en un solo rootReducer (igual que en redux20251)
const rootReducer = combineReducers({
  platos: platosReducer,
  clientes: clientesReducer,
  reservas: reservasReducer,
});

const store = createStore(rootReducer);

export default store;
