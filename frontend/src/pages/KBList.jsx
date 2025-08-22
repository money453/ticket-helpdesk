import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { motion } from 'framer-motion';

function KBList() {
  const [articles, setArticles] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const { token } = useAuthStore();

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const { data } = await axios.get(`http://localhost:8080/api/kb?query=${query}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setArticles(data);
      } catch (error) {
        console.error('Error fetching articles:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchArticles();
  }, [query, token]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="container mx-auto mt-10"
    >
      <h2 className="text-2xl font-bold mb-4">Knowledge Base</h2>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search articles..."
        className="w-full p-2 mb-4 border rounded"
      />
      <Link to="/kb/edit" className="bg-blue-600 text-white px-4 py-2 rounded mb-4 inline-block hover:bg-blue-700">
        Add Article
      </Link>
      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : articles.length === 0 ? (
        <p className="text-gray-500">No articles found.</p>
      ) : (
        <div className="grid gap-4">
          {articles.map((article) => (
            <div key={article._id} className="p-4 bg-white rounded shadow">
              <h3 className="font-bold">{article.title}</h3>
              <p>{article.body.slice(0, 100)}...</p>
              <Link to={`/kb/edit/${article._id}`} className="text-blue-600 hover:underline">
                Edit
              </Link>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}

export default KBList;