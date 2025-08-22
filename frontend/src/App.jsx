import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import Login from './pages/Login';
import Register from './pages/Register';
import TicketList from './pages/TicketList';
import TicketDetail from './pages/TicketDetail';
import KBList from './pages/KBList';
import KBEditor from './pages/KBEditor';
import Settings from './pages/Settings';
import NavBar from './components/NavBar';
import { motion } from 'framer-motion';

function App() {
  const { token, role } = useAuthStore();

  return (
    <BrowserRouter>
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut', type: 'spring', stiffness: 100 }}
        className="min-h-screen bg-gray-100"
      >
        <NavBar />
        <Routes>
          <Route path="/" element={<Navigate to={token ? '/tickets' : '/login'} />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/tickets" element={token ? <TicketList /> : <Navigate to="/login" />} />
          <Route path="/tickets/new" element={token ? <TicketDetail isNew /> : <Navigate to="/login" />} />
          <Route path="/tickets/:id" element={token ? <TicketDetail /> : <Navigate to="/login" />} />
          <Route path="/kb" element={role === 'admin' ? <KBList /> : <Navigate to="/login" />} />
          <Route path="/kb/edit/:id?" element={role === 'admin' ? <KBEditor /> : <Navigate to="/login" />} />
          <Route path="/settings" element={role === 'admin' ? <Settings /> : <Navigate to="/login" />} />
        </Routes>
      </motion.div>
    </BrowserRouter>
  );
}

export default App;