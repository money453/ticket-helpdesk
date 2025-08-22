import { useAuthStore } from '../store/authStore';
import { Link } from 'react-router-dom';

function NavBar() {
  const { token, role, logout } = useAuthStore();

  return (
    <nav className="bg-blue-600 text-white p-4">
      <div className="container mx-auto flex justify-between items-center">
        <h1 className="text-2xl font-bold">Smart Helpdesk</h1>
        {token && (
          <div className="space-x-4">
            {role === 'user' && <Link to="/tickets" className="hover:underline">Tickets</Link>}
            {role === 'admin' && <Link to="/kb" className="hover:underline">KB</Link>}
            {['admin', 'agent'].includes(role) && <Link to="/tickets" className="hover:underline">Tickets</Link>}
            {role === 'admin' && <Link to="/settings" className="hover:underline">Settings</Link>}
            <button onClick={logout} className="bg-red-500 px-4 py-2 rounded hover:bg-red-600">
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}

export default NavBar;