import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { componentsAPI } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { FiCopy, FiCheck, FiStar, FiDownload, FiArrowLeft, FiCode, FiBookOpen, FiPlay } from 'react-icons/fi';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import './ComponentDetailPage.css';

export default function ComponentDetailPage() {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const [component, setComponent] = useState(null);
  const [activeTab, setActiveTab] = useState('preview');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadComponent();
  }, [id]);

  const loadComponent = async () => {
    setLoading(true);
    try {
      const res = await componentsAPI.getById(id);
      setComponent(res.data);
    } catch (err) {
      console.error('Failed to load component:', err);
    } finally {
      setLoading(false);
    }
  };

  const copyCode = () => {
    if (component?.codeSnippet) {
      navigator.clipboard.writeText(component.codeSnippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="detail-page">
        <div className="container">
          <div className="detail-skeleton">
            <div className="skeleton-card" style={{ height: '400px' }}></div>
            <div className="skeleton-card" style={{ height: '200px' }}></div>
          </div>
        </div>
      </div>
    );
  }

  if (!component) {
    return (
      <div className="detail-page">
        <div className="container">
          <div className="empty-state">
            <h2>Component not found</h2>
            <Link to="/explore" className="cta-btn">Back to Explore</Link>
          </div>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'preview', label: 'Preview', icon: <FiPlay size={16} /> },
    { id: 'code', label: 'Code', icon: <FiCode size={16} /> },
    { id: 'docs', label: 'Documentation', icon: <FiBookOpen size={16} /> },
  ];

  return (
    <div className="detail-page">
      <div className="container">
        {/* Breadcrumb */}
        <Link to="/explore" className="back-link animate-fade-in">
          <FiArrowLeft size={16} />
          Back to Explore
        </Link>

        {/* Header */}
        <div className="detail-header animate-fade-in">
          <div className="detail-info">
            <div className="detail-meta-row">
              {component.categoryName && (
                <span className="detail-category">{component.categoryName}</span>
              )}
              <span className="detail-framework">{component.framework}</span>
              <span className="detail-version">v{component.version}</span>
            </div>
            <h1>{component.name}</h1>
            {component.description && (
              <p className="detail-description">{component.description}</p>
            )}

            <div className="detail-stats">
              <div className="detail-stat">
                <FiStar />
                <span>{component.averageRating ? component.averageRating.toFixed(1) : '—'}</span>
                <span className="stat-sub">({component.totalRatings || 0} ratings)</span>
              </div>
              <div className="detail-stat">
                <FiDownload />
                <span>{component.downloadCount || 0} downloads</span>
              </div>
              {component.authorName && (
                <span className="detail-author">by {component.authorName}</span>
              )}
            </div>

            {component.tags && component.tags.length > 0 && (
              <div className="detail-tags">
                {component.tags.map((tag) => (
                  <span key={tag} className="card-tag">{tag}</span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="detail-tabs animate-fade-in">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="detail-content glass animate-fade-in-up">
          {activeTab === 'preview' && (
            <div className="preview-panel">
              <h3>Live Preview</h3>
              <div className="preview-container">
                {component.previewHtml ? (
                  <div
                    className="preview-render"
                    dangerouslySetInnerHTML={{ __html: component.previewHtml }}
                  />
                ) : (
                  <div className="preview-placeholder">
                    <FiPlay size={48} />
                    <p>No preview available</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'code' && (
            <div className="code-panel">
              <div className="code-header">
                <h3>Source Code</h3>
                <button className="copy-btn" onClick={copyCode}>
                  {copied ? <FiCheck size={16} /> : <FiCopy size={16} />}
                  {copied ? 'Copied!' : 'Copy Code'}
                </button>
              </div>
              <pre className="code-block">
                <code>{component.codeSnippet}</code>
              </pre>
            </div>
          )}

          {activeTab === 'docs' && (
            <div className="docs-panel">
              {component.usageGuide ? (
                <div className="docs-section">
                  <div className="docs-content markdown-body">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{component.usageGuide}</ReactMarkdown>
                  </div>
                </div>
              ) : null}

              {component.apiReference ? (
                <div className="docs-section">
                  <div className="docs-content markdown-body">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{component.apiReference}</ReactMarkdown>
                  </div>
                </div>
              ) : null}

              {component.examples && component.examples.length > 0 ? (
                <div className="docs-section">
                  <h3>Examples</h3>
                  <div className="examples-list">
                    {component.examples.map((ex, i) => (
                      <div key={i} className="example-item">
                        <h4>{ex.title}</h4>
                        <pre className="code-block"><code>{ex.code}</code></pre>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {!component.usageGuide && !component.apiReference && !component.examples && (
                <div className="preview-placeholder">
                  <FiBookOpen size={48} />
                  <p>No documentation available yet</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
