import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { componentsAPI } from '../api/client';
import ComponentCard from '../components/ComponentCard';
import { FiPlus, FiPackage, FiStar, FiTrendingUp } from 'react-icons/fi';
import './DashboardPage.css';

export default function DashboardPage() {
  const { user } = useAuth();
  const [components, setComponents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: '', codeSnippet: '', previewHtml: '',
    framework: 'React', tags: '', categoryId: '', description: '',
    usageGuide: '', apiReference: ''
  });

  useEffect(() => {
    loadMyComponents();
  }, []);

  const loadMyComponents = async () => {
    try {
      const res = await componentsAPI.getAll({ page: 0, size: 50 });
      setComponents(res.data.content || []);
    } catch (err) {
      console.error('Failed to load components:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await componentsAPI.create({
        ...form,
        tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
        categoryId: form.categoryId ? parseInt(form.categoryId) : null,
      });
      setShowForm(false);
      setForm({ name: '', codeSnippet: '', previewHtml: '', framework: 'React', tags: '', categoryId: '', description: '', usageGuide: '', apiReference: '' });
      loadMyComponents();
    } catch (err) {
      console.error('Failed to create component:', err);
    }
  };

  const stats = [
    { icon: <FiPackage />, label: 'Components', value: components.length },
    { icon: <FiStar />, label: 'Avg Rating', value: '4.5' },
    { icon: <FiTrendingUp />, label: 'Total Downloads', value: components.reduce((s, c) => s + (c.downloadCount || 0), 0) },
  ];

  return (
    <div className="dashboard-page">
      <div className="container">
        <div className="dashboard-header animate-fade-in">
          <div>
            <h1>Dashboard</h1>
            <p>Welcome back, <strong>{user?.username}</strong></p>
          </div>
          <button className="cta-btn" onClick={() => setShowForm(!showForm)}>
            <FiPlus size={18} />
            New Component
          </button>
        </div>

        {/* Stats */}
        <div className="dashboard-stats stagger-children">
          {stats.map((s, i) => (
            <div key={i} className="stat-card glass">
              <div className="stat-icon">{s.icon}</div>
              <div className="stat-info">
                <span className="stat-value">{s.value}</span>
                <span className="stat-label">{s.label}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Create form */}
        {showForm && (
          <div className="create-form glass animate-fade-in-up">
            <h2>Create New Component</h2>
            <form onSubmit={handleCreate}>
              <div className="form-grid">
                <div className="input-group">
                  <input placeholder="Component Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="input-group">
                  <select value={form.framework} onChange={(e) => setForm({ ...form, framework: e.target.value })}>
                    <option value="React">React</option>
                    <option value="Vue">Vue</option>
                    <option value="HTML">HTML</option>
                  </select>
                </div>
                <div className="input-group" style={{ gridColumn: '1 / -1' }}>
                  <textarea placeholder="Code Snippet" rows={8} value={form.codeSnippet} onChange={(e) => setForm({ ...form, codeSnippet: e.target.value })} required />
                </div>
                <div className="input-group" style={{ gridColumn: '1 / -1' }}>
                  <textarea placeholder="Preview HTML" rows={4} value={form.previewHtml} onChange={(e) => setForm({ ...form, previewHtml: e.target.value })} />
                </div>
                <div className="input-group">
                  <input placeholder="Tags (comma separated)" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
                </div>
                <div className="input-group" style={{ gridColumn: '1 / -1' }}>
                  <textarea placeholder="Short Description" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </div>
                
                {/* Documentation Section */}
                <div className="input-group" style={{ gridColumn: '1 / -1', marginTop: '10px' }}>
                  <h3 style={{ margin: '0 0 10px 0', fontSize: '1.1rem', color: '#fff' }}>Documentation</h3>
                </div>
                <div className="input-group" style={{ gridColumn: '1 / -1' }}>
                  <textarea placeholder="Usage Guide (Markdown)" rows={5} value={form.usageGuide} onChange={(e) => setForm({ ...form, usageGuide: e.target.value })} />
                </div>
                <div className="input-group" style={{ gridColumn: '1 / -1' }}>
                  <textarea placeholder="API Reference (Markdown)" rows={4} value={form.apiReference} onChange={(e) => setForm({ ...form, apiReference: e.target.value })} />
                </div>
              </div>
              <div className="form-actions">
                <button type="button" className="page-btn" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="cta-btn">Create Component</button>
              </div>
            </form>
          </div>
        )}

        {/* My Components */}
        <div className="dashboard-section">
          <h2>My Components</h2>
          {loading ? (
            <div className="loading-grid">
              {[1, 2, 3].map((i) => <div key={i} className="skeleton-card"></div>)}
            </div>
          ) : components.length === 0 ? (
            <div className="empty-state">
              <h3>No components yet</h3>
              <p>Create your first component to get started</p>
            </div>
          ) : (
            <div className="components-grid stagger-children">
              {components.map((comp) => (
                <ComponentCard key={comp.id} component={comp} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
