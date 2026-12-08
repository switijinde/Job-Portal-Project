
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

function ManageUsers() {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchUsers = async () => {
    try {
      const response = await api.get('/api/users');
      setUsers(response.data);
      setError('');
    } catch (err) {
      console.error(err);
      setError('Unable to load users.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const toggleStatus = async (user) => {
    try {
      await api.put(
        `/api/users/${user.id}/status`,
        null,
        {
          params: {
            active: !user.active
          }
        }
      );

      alert('User status updated successfully!');
      fetchUsers();

    } catch (err) {
      console.error(err);
      alert(
        err.response?.data?.message ||
        'Unable to update user status.'
      );
    }
  };

  const deleteUser = async (user) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${user.fullName}?`
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/api/users/${user.id}`);

      alert('User deleted successfully!');
      fetchUsers();

    } catch (err) {
      console.error(err);
      alert(
        err.response?.data?.message ||
        'Unable to delete user.'
      );
    }
  };

  return (
    <div className="container mt-4">

      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Manage Users</h2>

        <button
          className="btn btn-secondary"
          onClick={() => navigate('/admin-dashboard')}
        >
          Back to Dashboard
        </button>
      </div>

      {loading && <p>Loading users...</p>}

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {!loading && !error && (
        <>
          <h5 className="mb-3">
            Total Users: {users.length}
          </h5>

          <div className="table-responsive">
            <table className="table table-bordered table-hover align-middle">
              <thead className="table-dark">
                <tr>
                  <th>ID</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>{user.id}</td>
                    <td>{user.fullName}</td>
                    <td>{user.email}</td>
                    <td>{user.role}</td>

                    <td>
                      <span
                        className={`badge ${
                          user.active
                            ? 'bg-success'
                            : 'bg-danger'
                        }`}
                      >
                        {user.active ? 'ACTIVE' : 'INACTIVE'}
                      </span>
                    </td>

                    <td>
                      <div className="d-flex gap-2">
                        <button
                          className={`btn btn-sm ${
                            user.active
                              ? 'btn-warning'
                              : 'btn-success'
                          }`}
                          onClick={() => toggleStatus(user)}
                        >
                          {user.active ? 'Deactivate' : 'Activate'}
                        </button>

                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => deleteUser(user)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {users.length === 0 && (
                  <tr>
                    <td colSpan="6" className="text-center">
                      No users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

export default ManageUsers;
