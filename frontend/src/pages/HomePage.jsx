import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { componentsAPI, categoriesAPI } from '../api/client';
import ComponentCard from '../components/ComponentCard';
import { FiSearch, FiArrowRight, FiZap, FiLayers, FiEye, FiBookOpen } from 'react-icons/fi';
import './HomePage.css';

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [featuredRes, categoriesRes] = await Promise.allSettled([
        componentsAPI.getFeatured(),
        categoriesAPI.getAll(),
      ]);

      if (featuredRes.status === 'fulfilled') setFeatured(featuredRes.value.data);
      if (categoriesRes.status === 'fulfilled') setCategories(categoriesRes.value.data);
    } catch (err) {
      console.error('Failed to load homepage data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const features = [
    { icon: <FiLayers />, title: 'Modular Components', desc: 'Browse a curated library of reusable UI components built for modern applications.' },
    { icon: <FiEye />, title: 'Live Previews', desc: 'Interact with components in real-time. Tweak props and see instant visual feedback.' },
    { icon: <FiBookOpen />, title: 'Rich Documentation', desc: 'Every component includes API reference, usage examples, and integration guides.' },
    { icon: <FiZap />, title: 'Intelligent Search', desc: 'Find components by describing what you need. Our search understands intent.' },
  ];

  const categoryIcons = {
    'mouse-pointer': '🖱️', 'file-text': '📝', 'menu': '🧭', 'table': '📊',
    'bell': '🔔', 'layout': '📐', 'bar-chart': '📈', 'image': '🖼️',
  };

  return (
    <div className="home-page">
      {/* Hero */}
      <section className="hero">
        <div className="hero-bg">
          <div className="hero-orb orb-1"></div>
          <div className="hero-orb orb-2"></div>
          <div className="hero-orb orb-3"></div>
        </div>

        <div className="container hero-content animate-fade-in-up">
          <div className="hero-badge">
            <FiZap size={14} />
            <span>Modular Component Showcase</span>
          </div>

          <h1 className="hero-title">
            Build Faster with<br />
            <span className="gradient-text">Beautiful Components</span>
          </h1>

          <p className="hero-subtitle">
            Discover, preview, and integrate production-ready UI components.
            Search by functionality, explore by category, and ship interfaces faster.
          </p>

          <form className="hero-search" onSubmit={handleSearch}>
            <FiSearch className="hero-search-icon" />
            <input
              type="text"
              placeholder='Try "form validation" or "animated chart"...'
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              id="hero-search-input"
            />
            <button type="submit" className="hero-search-btn">
              Search
              <FiArrowRight size={16} />
            </button>
          </form>

          <div className="hero-stats">
            <div className="stat">
              <span className="stat-value">{featured.length || '10'}+</span>
              <span className="stat-label">Components</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat">
              <span className="stat-value">{categories.length || '8'}</span>
              <span className="stat-label">Categories</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat">
              <span className="stat-value">3</span>
              <span className="stat-label">Frameworks</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features-section">
        <div className="container">
          <h2 className="section-title">
            Everything you need to <span className="gradient-text">build better UIs</span>
          </h2>
          <div className="features-grid stagger-children">
            {features.map((f, i) => (
              <div key={i} className="feature-card glass">
                <div className="feature-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="categories-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Browse by Category</h2>
            <Link to="/explore" className="section-link">
              View all <FiArrowRight size={16} />
            </Link>
          </div>
          <div className="categories-grid stagger-children">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/explore?category=${cat.id}`}
                className="category-card glass"
              >
                <span className="category-icon">
                  {categoryIcons[cat.icon] || '📦'}
                </span>
                <h3>{cat.name}</h3>
                <p>{cat.description}</p>
                <span className="category-count">
                  {cat.componentCount || 0} components
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Components */}
      <section className="featured-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">
              <FiZap className="gradient-text" /> Featured Components
            </h2>
            <Link to="/explore" className="section-link">
              Explore all <FiArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <div className="loading-grid">
              {[1, 2, 3].map((i) => (
                <div key={i} className="skeleton-card"></div>
              ))}
            </div>
          ) : (
            <div className="components-grid stagger-children">
              {featured.map((comp) => (
                <ComponentCard key={comp.id} component={comp} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-card glass">
            <h2>Ready to contribute?</h2>
            <p>Share your components with the community. Sign up as a contributor today.</p>
            <Link to="/register" className="cta-btn">
              Get Started <FiArrowRight />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
