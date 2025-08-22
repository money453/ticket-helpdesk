import { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { motion } from 'framer-motion';

function KBEditor() {
  const { id } = useParams();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [tags, setTags] = useState('');
  const [status, setStatus] = useState('draft');
  const [error, setError] = useState('');
  const { token } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (id) {
      const fetchArticle = async () => {
        try {
          const { data } = await axios.get(`http://localhost:8080/api/kb/${id}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          setTitle(data.title);
          setBody(data.body);
          setTags(data.tags.join(', '));
          setStatus(data.status);
        } catch (error) {
          setError('Error fetching article');
        }
      };
      fetchArticle();
    }
  }, [id, token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { title, body, tags: tags.split(',').map(t => t.trim()), status };
      if (id) {
        await axios.put(`http://localhost:8080/api/kb/${id}`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await axios.post('http://localhost:8080/api/kb', payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      navigate('/kb');
    } catch (error) {
      setError(error.response?.data?.error || 'Error saving article');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-2xl mx-auto mt-10 p-6 bg-white rounded shadow"
    >
      <h2 className="text-2xl font-bold mb-4">{id ? 'Edit Article' : 'New Article'}</h2>
      {error && <p className="text-red-500">{error}</p>}
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title"
          className="w-full p-2 mb-4 border rounded"
          required
        />
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Body"
          className="w-full p-2 mb-4 border rounded"
          rows="6"
          required
        ></textarea>
        <input
          type="text"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          placeholder="Tags (comma-separated)"
          className="w-full p-2 mb-4 border rounded"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="w-full p-2 mb-4 border rounded"
        >
          <option value="draft">Draft</option>
          <option value="published">Published</option>
        </select>
        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
          Save
        </button>
      </form>
    </motion.div>
  );
}

export default KBEditor;