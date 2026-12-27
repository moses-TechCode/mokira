export default function Button({ children, onClick }) {
  return <button className="mt-6 px-6 py-3 rounded-xl bg-blue-600 text-white hover:bg-blue-700" onClick={onClick}>{children}</button>;
}
