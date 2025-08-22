import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { motion } from 'framer-motion';

function TicketList() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const { token } = useAuthStore();

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const { data } = await axios.get('http://localhost:8080/api/tickets', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setTickets(data);
      } catch (error) {
        console.error('Error fetching tickets:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchTickets();
  }, [token]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="container mx-auto mt-10"
    >
      <h2 className="text-2xl font-bold mb-4">Tickets</h2>
      <Link to="/tickets/new" className="bg-blue-600 text-white px-4 py-2 rounded mb-4 inline-block hover:bg-blue-700">
        Create Ticket
      </Link>
      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : tickets.length === 0 ? (
        <p className="text-gray-500">No tickets found.</p>
      ) : (
        <div className="grid gap-4">
          {tickets.map((ticket) => (
            <div key={ticket._id} className="p-4 bg-white rounded shadow">
              <h3 className="font-bold">{ticket.title}</h3>
              <p>Status: {ticket.status}</p>
              <p>Category: {ticket.category}</p>
              <Link to={`/tickets/${ticket._id}`} className="text-blue-600 hover:underline">
                View Details
              </Link>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}

export default TicketList;