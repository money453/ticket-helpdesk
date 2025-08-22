import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuthStore } from '../store/authStore';
import { motion } from 'framer-motion';

function Settings() {
  const [autoCloseEnabled, setAutoCloseEnabled] = useState(true);
  const [confidenceThreshold, setConfidenceThreshold] = useState(0.78);
  const [slaHours, setSlaHours] = useState(24);
  const [error, setError] = useState('');
  const { token } = useAuthStore();

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const { data } = await axios.get('http://localhost:8080/api/config', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setAutoCloseEnabled(data.autoCloseEnabled);
        setConfidenceThreshold(data.confidenceThreshold);
        setSlaHours(data.slaHours);
      } catch (error) {
        setError('Error fetching config');
      }
    };
    fetchConfig();
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(
        'http://localhost:8080/api/config',
        { autoCloseEnabled, confidenceThreshold, slaHours },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Settings saved');
    } catch (error) {
      setError(error.response?.data?.error || 'Error saving settings');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-md mx-auto mt-10 p-6 bg-white rounded shadow"
    >
      <h2 className="text-2xl font-bold mb-4">Settings</h2>
      {error && <p className="text-red-500">{error}</p>}
      <form onSubmit={handleSubmit}>
        <label className="block mb-2">
          <input
            type="checkbox"
            checked={autoCloseEnabled}
            onChange={(e) => setAutoCloseEnabled(e.target.checked)}
          />
          Auto Close Enabled
        </label>
        <input
          type="number"
          value={confidenceThreshold}
          onChange={(e) => setConfidenceThreshold(parseFloat(e.target.value))}
          placeholder="Confidence Threshold"
          className="w-full p-2 mb-4 border rounded"
          step="0.01"
          min="0"
          max="1"
        />
        <input
          type="number"
          value={slaHours}
          onChange={(e) => setSlaHours(parseInt(e.target.value))}
          placeholder="SLA Hours"
          className="w-full p-2 mb-4 border rounded"
        />
        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
          Save
        </button>
      </form>
    </motion.div>
  );
}

export default Settings;