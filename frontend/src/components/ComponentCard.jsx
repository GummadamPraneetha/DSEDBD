import { Link } from 'react-router-dom';
import { FiDownload, FiStar, FiCode, FiArrowRight } from 'react-icons/fi';
import './ComponentCard.css';

export default function ComponentCard({ component }) {
  const {
    id,
    name,
    slug,
    categoryName,
    framework,
    previewHtml,
    tags = [],
    downloadCount = 0,
    averageRating,
    totalRatings = 0,
    authorName,
  } = component;

  return (
    <Link to={`/component/${id}`} className="component-card glass" id={`component-card-${id}`}>
      {/* Preview area */}
      <div className="card-preview">
        {previewHtml ? (
          <div
            className="preview-content"
            dangerouslySetInnerHTML={{ __html: previewHtml }}
          />
        ) : (
          <div className="preview-placeholder">
            <FiCode size={32} />
            <span>Preview</span>
          </div>
        )}
        <div className="card-framework">{framework}</div>
      </div>

      {/* Card body */}
      <div className="card-body">
        <h3 className="card-title">{name}</h3>

        {categoryName && (
          <span className="card-category">{categoryName}</span>
        )}

        <div className="card-tags">
          {tags.slice(0, 3).map((tag) => (
            <span key={tag} className="card-tag">
              {tag}
            </span>
          ))}
          {tags.length > 3 && (
            <span className="card-tag card-tag-more">+{tags.length - 3}</span>
          )}
        </div>

        <div className="card-meta">
          <div className="meta-item">
            <FiStar size={14} />
            <span>
              {averageRating ? averageRating.toFixed(1) : '—'}
              <span className="meta-sub">({totalRatings})</span>
            </span>
          </div>
          <div className="meta-item">
            <FiDownload size={14} />
            <span>{downloadCount}</span>
          </div>
          {authorName && (
            <span className="meta-author">by {authorName}</span>
          )}
        </div>
      </div>

      <div className="card-action">
        <span>View Component</span>
        <FiArrowRight size={16} />
      </div>
    </Link>
  );
}
