
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

function Navbar() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem('user') || 'null');

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    navigate('/login');
  };

  if (!user) {
    return null;
  }

  const role = user.role;

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
      <div className="container">
        <Link
          className="navbar-brand"
          to={
            role === 'ADMIN'
              ? '/admin-dashboard'
              : role === 'RECRUITER'
              ? '/recruiter-dashboard'
              : '/job-seeker-dashboard'
          }
        >
          Job Portal
        </Link>

        <div className="d-flex align-items-center gap-3">
          <span className="text-white">
            Welcome, {user.fullName || user.name || 'User'}
          </span>

          <button
            className="btn btn-danger btn-sm"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
