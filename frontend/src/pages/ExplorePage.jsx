import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { componentsAPI, categoriesAPI } from '../api/client';
import ComponentCard from '../components/ComponentCard';
import { FiFilter, FiGrid, FiList } from 'react-icons/fi';
import './ExplorePage.css';

export default function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [components, setComponents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(0);

  const page = parseInt(searchParams.get('page') || '0');
  const categoryId = searchParams.get('category');
  const search = searchParams.get('search') || '';
  const sortBy = searchParams.get('sortBy') || 'createdAt';

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    loadComponents();
  }, [page, categoryId, search, sortBy]);

  const loadCategories = async () => {
    try {
      const res = await categoriesAPI.getAll();
      setCategories(res.data);
    } catch (err) {
      console.error('Failed to load categories:', err);
    }
  };

  const loadComponents = async () => {
    setLoading(true);
    try {
      const params = { page, size: 12, sortBy, sortDir: 'desc' };
      if (categoryId) params.categoryId = categoryId;
      if (search) params.search = search;

      const res = await componentsAPI.getAll(params);
      const data = res.data;
      setComponents(data.content || []);
      setTotalPages(data.totalPages || 0);
    } catch (err) {
      console.error('Failed to load components:', err);
      setComponents([]);
    } finally {
      setLoading(false);
    }
  };

  const updateFilter = (key, value) => {
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.set('page', '0');
    setSearchParams(params);
  };

  return (
    <div className="explore-page">
      <div className="container">
        {/* Header */}
        <div className="explore-header animate-fade-in">
          <h1>Explore Components</h1>
          <p>Browse our curated library of production-ready UI components</p>
        </div>

        <div className="explore-layout">
          {/* Sidebar filters */}
          <aside className="explore-sidebar glass animate-slide-left">
            <div className="filter-section">
              <h3><FiFilter size={16} /> Categories</h3>
              <div className="filter-list">
                <button
                  className={`filter-item ${!categoryId ? 'active' : ''}`}
                  onClick={() => updateFilter('category', null)}
                >
                  All Categories
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    className={`filter-item ${categoryId == cat.id ? 'active' : ''}`}
                    onClick={() => updateFilter('category', cat.id)}
                  >
                    {cat.name}
                    <span className="filter-count">{cat.componentCount || 0}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-section">
              <h3>Sort By</h3>
              <div className="filter-list">
                {[
                  { value: 'createdAt', label: 'Newest' },
                  { value: 'downloadCount', label: 'Most Popular' },
                  { value: 'name', label: 'Alphabetical' },
                ].map((s) => (
                  <button
                    key={s.value}
                    className={`filter-item ${sortBy === s.value ? 'active' : ''}`}
                    onClick={() => updateFilter('sortBy', s.value)}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Main grid */}
          <main className="explore-main">
            {loading ? (
              <div className="components-grid">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="skeleton-card"></div>
                ))}
              </div>
            ) : components.length === 0 ? (
              <div className="empty-state">
                <h3>No components found</h3>
                <p>Try adjusting your filters or search terms</p>
              </div>
            ) : (
              <>
                <div className="components-grid stagger-children">
                  {components.map((comp) => (
                    <ComponentCard key={comp.id} component={comp} />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="pagination">
                    <button
                      disabled={page === 0}
                      onClick={() => updateFilter('page', page - 1)}
                      className="page-btn"
                    >
                      Previous
                    </button>
                    <span className="page-info">
                      Page {page + 1} of {totalPages}
                    </span>
                    <button
                      disabled={page >= totalPages - 1}
                      onClick={() => updateFilter('page', page + 1)}
                      className="page-btn"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
