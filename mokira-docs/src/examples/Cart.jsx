import { useReducer, createContext, useContext } from 'mokira';

const Cart = createContext(null);
const reducer = (count, action) => action === 'add' ? count + 1 : 0;

function Controls() {
  const { count, send } = useContext(Cart);
  return <div><p>Items in cart: <b>{count}</b></p>
    <button className="btn" onClick={() => send('add')}>Add item</button>
    <button className="btn alt" onClick={() => send('clear')}>Clear</button></div>;
}

export default function CartExample() {
  const [count, send] = useReducer(reducer, 0);
  return <Cart.Provider value={{ count, send }}><Controls /></Cart.Provider>;
}
