import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { usersAPI } from '../api/client';
import { FiShield, FiUsers, FiTrash2, FiEdit2 } from 'react-icons/fi';
import './AdminPage.css';

export default function AdminPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const res = await usersAPI.getAll({ page: 0, size: 50 });
      setUsers(res.data.content || []);
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await usersAPI.updateRole(userId, newRole);
      loadUsers();
    } catch (err) {
      console.error('Failed to update role:', err);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
      await usersAPI.delete(userId);
      loadUsers();
    } catch (err) {
      console.error('Failed to delete user:', err);
    }
  };

  const roleColors = {
    ADMIN: { bg: 'rgba(239, 68, 68, 0.15)', color: '#ef4444' },
    CONTRIBUTOR: { bg: 'rgba(108, 60, 225, 0.15)', color: '#a855f7' },
    VIEWER: { bg: 'rgba(107, 114, 128, 0.15)', color: '#9ca3af' },
  };

  return (
    <div className="admin-page">
      <div className="container">
        <div className="admin-header animate-fade-in">
          <h1><FiShield /> Admin Panel</h1>
          <p>Manage users and system settings</p>
        </div>

        <div className="admin-stats stagger-children">
          <div className="stat-card glass">
            <div className="stat-icon"><FiUsers /></div>
            <div className="stat-info">
              <span className="stat-value">{users.length}</span>
              <span className="stat-label">Total Users</span>
            </div>
          </div>
          <div className="stat-card glass">
            <div className="stat-icon"><FiShield /></div>
            <div className="stat-info">
              <span className="stat-value">{users.filter(u => u.role === 'ADMIN').length}</span>
              <span className="stat-label">Admins</span>
            </div>
          </div>
          <div className="stat-card glass">
            <div className="stat-icon"><FiEdit2 /></div>
            <div className="stat-info">
              <span className="stat-value">{users.filter(u => u.role === 'CONTRIBUTOR').length}</span>
              <span className="stat-label">Contributors</span>
            </div>
          </div>
        </div>

        {/* Users table */}
        <div className="users-table-container glass animate-fade-in-up">
          <h2>User Management</h2>
          {loading ? (
            <div className="loading-spinner" style={{ margin: '40px auto' }}></div>
          ) : (
            <div className="table-wrapper">
              <table className="users-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="td-id">#{u.id}</td>
                      <td>
                        <div className="user-cell">
                          <div className="user-avatar-sm">
                            {u.username.charAt(0).toUpperCase()}
                          </div>
                          {u.username}
                        </div>
                      </td>
                      <td className="td-email">{u.email}</td>
                      <td>
                        <select
                          className="role-select"
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.id, e.target.value)}
                          style={{
                            background: roleColors[u.role]?.bg,
                            color: roleColors[u.role]?.color,
                          }}
                        >
                          <option value="VIEWER">VIEWER</option>
                          <option value="CONTRIBUTOR">CONTRIBUTOR</option>
                          <option value="ADMIN">ADMIN</option>
                        </select>
                      </td>
                      <td className="td-date">
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                      </td>
                      <td>
                        <button
                          className="delete-btn"
                          onClick={() => handleDeleteUser(u.id)}
                          disabled={u.id === user?.id}
                          title={u.id === user?.id ? "Can't delete yourself" : 'Delete user'}
                        >
                          <FiTrash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
