import { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { motion } from 'framer-motion';

function TicketDetail({ isNew = false }) {
  const { id } = useParams();
  const [ticket, setTicket] = useState(isNew ? {} : null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [reply, setReply] = useState('');
  const [loading, setLoading] = useState(!isNew);
  const { token, role } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isNew) {
      const fetchTicket = async () => {
        try {
          const [ticketRes, auditRes] = await Promise.all([
            axios.get(`http://localhost:8080/api/tickets/${id}`, {
              headers: { Authorization: `Bearer ${token}` }
            }),
            axios.get(`http://localhost:8080/api/audit/${id}`, {
              headers: { Authorization: `Bearer ${token}` }
            })
          ]);
          setTicket(ticketRes.data);
          setAuditLogs(auditRes.data);
        } catch (error) {
          console.error('Error fetching ticket:', error);
        } finally {
          setLoading(false);
        }
      };
      fetchTicket();
    } else {
      setLoading(false);
    }
  }, [id, token, isNew]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await axios.post(
        'http://localhost:8080/api/tickets',
        { title, description },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      navigate('/tickets');
    } catch (error) {
      console.error('Error creating ticket:', error);
    }
  };

  const handleReply = async (e) => {
    e.preventDefault();
    try {
      await axios.post(
        `http://localhost:8080/api/tickets/${id}/reply`,
        { reply },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setReply('');
      setTicket({ ...ticket, status: 'resolved' });
    } catch (error) {
      console.error('Error replying to ticket:', error);
    }
  };

  if (loading) return <p className="text-gray-500">Loading...</p>;
  if (!isNew && !ticket) return <p className="text-gray-500">Ticket not found.</p>;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="container mx-auto mt-10"
    >
      <h2 className="text-2xl font-bold mb-4">{isNew ? 'New Ticket' : `Ticket: ${ticket.title}`}</h2>
      {isNew ? (
        <form onSubmit={handleCreate} className="p-4 bg-white rounded shadow mb-4">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            className="w-full p-2 mb-4 border rounded"
            required
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description"
            className="w-full p-2 mb-4 border rounded"
            rows="6"
            required
          ></textarea>
          <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            Create
          </button>
        </form>
      ) : (
        <>
          <div className="p-4 bg-white rounded shadow mb-4">
            <p><strong>Description:</strong> {ticket.description}</p>
            <p><strong>Category:</strong> {ticket.category}</p>
            <p><strong>Status:</strong> {ticket.status}</p>
            {ticket.agentSuggestionId && (
              <div>
                <h3 className="font-bold mt-4">Agent Suggestion:</h3>
                <p>{ticket.agentSuggestionId.draftReply}</p>
                <p>Confidence: {ticket.agentSuggestionId.confidence}</p>
              </div>
            )}
          </div>
          {role === 'agent' && ticket.status !== 'resolved' && (
            <form onSubmit={handleReply} className="p-4 bg-white rounded shadow mb-4">
              <textarea
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                placeholder="Enter your reply"
                className="w-full p-2 border rounded"
              ></textarea>
              <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded mt-2 hover:bg-blue-700">
                Send Reply
              </button>
            </form>
          )}
          <h3 className="font-bold mb-2">Audit Log</h3>
          <div className="p-4 bg-white rounded shadow">
            {auditLogs.map((log) => (
              <p key={log._id}>
                {new Date(log.timestamp).toISOString()} - {log.actor} - {log.action}
              </p>
            ))}
          </div>
        </>
      )}
    </motion.div>
  );
}

export default TicketDetail;