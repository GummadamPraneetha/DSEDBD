import { Link } from 'react-router-dom';
import { FiGithub, FiHeart } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import './Footer.css';

export default function Footer() {
  const { isAuthenticated, isContributor, isAdmin, logout } = useAuth();

  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <span className="footer-logo">⚡ Component<span className="gradient-text">Hub</span></span>
          <p className="footer-tagline">Discover, preview, and integrate beautiful UI components.</p>
        </div>

        <div className="footer-links">
          <div className="footer-col">
            <h4>Product</h4>
            <Link to="/explore">Explore</Link>
            <Link to="/search">Search</Link>
          </div>
          <div className="footer-col">
            <h4>Account</h4>
            {isAuthenticated ? (
              <>
                {isContributor && <Link to="/dashboard">Dashboard</Link>}
                {isAdmin && <Link to="/admin">Admin</Link>}
                <Link to="/" onClick={logout}>Logout</Link>
              </>
            ) : (
              <>
                <Link to="/login">Login</Link>
                <Link to="/register">Sign Up</Link>
              </>
            )}
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2026 ComponentHub. Built with <FiHeart className="heart" /> for developers.</p>
        </div>
      </div>
    </footer>
  );
}
