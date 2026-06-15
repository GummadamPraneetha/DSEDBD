import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { searchAPI } from '../api/client';
import { FiSearch, FiArrowRight, FiZap } from 'react-icons/fi';
import './SearchResultsPage.css';

export default function SearchResultsPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchType, setSearchType] = useState('text');

  useEffect(() => {
    if (query) {
      performSearch();
    }
  }, [query]);

  const performSearch = async () => {
    setLoading(true);
    try {
      const res = await searchAPI.search({
        query,
        limit: 20,
        search_type: searchType,
      });
      setResults(res.data.results || []);
    } catch (err) {
      console.error('Search failed:', err);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="search-page">
      <div className="container">
        <div className="search-header animate-fade-in">
          <h1>
            <FiSearch /> Search Results
          </h1>
          {query && (
            <p>
              Showing results for <span className="search-query">"{query}"</span>
            </p>
          )}
        </div>

        {loading ? (
          <div className="search-loading">
            <div className="loading-spinner"></div>
            <p>Searching components...</p>
          </div>
        ) : results.length === 0 ? (
          <div className="empty-state animate-fade-in">
            <FiZap size={48} />
            <h3>No results found</h3>
            <p>Try different keywords or browse the <Link to="/explore">component library</Link></p>
          </div>
        ) : (
          <div className="search-results stagger-children">
            <p className="results-count">{results.length} component{results.length !== 1 ? 's' : ''} found</p>
            {results.map((result) => (
              <Link
                key={result.component_id}
                to={`/component/${result.component_id}`}
                className="search-result-card glass"
              >
                <div className="result-info">
                  <h3>{result.title}</h3>
                  {result.description && (
                    <p className="result-desc">{result.description}</p>
                  )}
                  {result.keywords && result.keywords.length > 0 && (
                    <div className="result-tags">
                      {result.keywords.slice(0, 5).map((kw) => (
                        <span key={kw} className="card-tag">{kw}</span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="result-meta">
                  <span className="result-score">
                    {(result.score * 100).toFixed(0)}% match
                  </span>
                  <span className="result-type">{result.match_type}</span>
                  <FiArrowRight size={16} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
