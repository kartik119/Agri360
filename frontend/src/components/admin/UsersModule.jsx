import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../utils/api';
import { getUser } from '../../utils/auth';

const UsersModule = ({ onNotify, onDataChanged }) => {
  const currentUser = getUser();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    role: 'farmer'
  });
  const [pwDrafts, setPwDrafts] = useState({});

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getUsers();
      setUsers(res.data?.users || []);
    } catch (err) {
      onNotify('error', err.response?.data?.msg || 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      const res = await adminAPI.createUser(newUser);
      setUsers((prev) => [res.data.user, ...prev]);
      setNewUser({ name: '', email: '', password: '', role: 'farmer' });
      onNotify('success', `User ${res.data.user.email} created.`);
      onDataChanged?.();
    } catch (err) {
      onNotify('error', err.response?.data?.msg || 'Failed to create user.');
    }
  };

  const handleRoleChange = async (userId, role) => {
    try {
      const res = await adminAPI.updateUserRole(userId, role);
      setUsers((prev) => prev.map((u) => (u.id === userId ? res.data.user : u)));
      onNotify('success', `Updated role to ${role}.`);
    } catch (err) {
      onNotify('error', err.response?.data?.msg || 'Failed to update role.');
    }
  };

  const handlePasswordReset = async (userId) => {
    const pw = (pwDrafts[userId] || '').trim();
    if (pw.length < 4) {
      onNotify('error', 'New password must be at least 4 characters.');
      return;
    }
    try {
      const res = await adminAPI.resetUserPassword(userId, pw);
      setPwDrafts((prev) => ({ ...prev, [userId]: '' }));
      onNotify('success', res.data.msg || 'Password updated.');
    } catch (err) {
      onNotify('error', err.response?.data?.msg || 'Failed to reset password.');
    }
  };

  const handleDeleteUser = async (userId, email) => {
    if (!window.confirm(`Delete user ${email}?`)) return;
    try {
      await adminAPI.deleteUser(userId);
      setUsers((prev) => prev.filter((u) => u.id !== userId));
      onNotify('success', `Deleted user ${email}.`);
      onDataChanged?.();
    } catch (err) {
      onNotify('error', err.response?.data?.msg || 'Failed to delete user.');
    }
  };

  return (
    <div className="admin-module">
      <div className="admin-module-header">
        <div>
          <h3>👥 Users &amp; Roles</h3>
          <p>Create accounts, assign farmer/expert/admin roles, or reset forgotten passwords.</p>
        </div>
        <button type="button" className="admin-btn-secondary" onClick={fetchUsers}>
          Refresh
        </button>
      </div>

      <form onSubmit={handleCreateUser} className="admin-inline-form">
        <input
          type="text"
          placeholder="Full Name"
          value={newUser.name}
          onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
          required
        />
        <input
          type="email"
          placeholder="Email Address"
          value={newUser.email}
          onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={newUser.password}
          onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
          required
        />
        <select
          value={newUser.role}
          onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
        >
          <option value="farmer">Farmer</option>
          <option value="expert">Expert</option>
          <option value="admin">Admin</option>
        </select>
        <button type="submit" className="admin-btn-primary">
          + Add User
        </button>
      </form>

      {loading ? (
        <div className="loading">Loading users...</div>
      ) : (
        <div className="modern-table-container">
          <table className="modern-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Reset Password</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>#{u.id}</td>
                  <td className="crop-name-cell">{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    <select
                      className="table-select-input"
                      value={u.role}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      disabled={u.id === currentUser?.id}
                    >
                      <option value="farmer">farmer</option>
                      <option value="expert">expert</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td>
                    <div className="rule-add-row">
                      <input
                        type="password"
                        placeholder="New password"
                        value={pwDrafts[u.id] || ''}
                        onChange={(e) =>
                          setPwDrafts((prev) => ({ ...prev, [u.id]: e.target.value }))
                        }
                      />
                      <button
                        type="button"
                        className="admin-btn-secondary-sm"
                        onClick={() => handlePasswordReset(u.id)}
                      >
                        Set
                      </button>
                    </div>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="admin-btn-danger-sm"
                      onClick={() => handleDeleteUser(u.id, u.email)}
                      disabled={u.id === currentUser?.id}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default UsersModule;
