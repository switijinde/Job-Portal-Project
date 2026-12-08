
import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { useNavigate } from 'react-router-dom';

function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const user = JSON.parse(localStorage.getItem('user'));

        if (!user || user.role !== 'ADMIN') {
          setError('Please login with an Admin account.');
          return;
        }

        const response = await api.get('/api/admin/dashboard');
        setDashboard(response.data);

      } catch (err) {
        console.error('Admin Dashboard Error:', err);
        setError(
          err.response?.data?.message ||
          'Unable to load Admin Dashboard.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const cards = [
    { title: 'Total Users', value: dashboard?.totalUsers },
    { title: 'Total Job Seekers', value: dashboard?.totalJobSeekers },
    { title: 'Total Recruiters', value: dashboard?.totalRecruiters },
    { title: 'Total Companies', value: dashboard?.totalCompanies },
    { title: 'Total Jobs', value: dashboard?.totalJobs },
    { title: 'Pending Jobs', value: dashboard?.pendingJobs },
    { title: 'Approved Jobs', value: dashboard?.approvedJobs },
    { title: 'Total Applications', value: dashboard?.totalApplications },
    { title: 'Total Interviews', value: dashboard?.totalInterviews }
  ];

  if (loading) {
    return (
      <div className="container mt-5 text-center">
        <div className="spinner-border text-primary" />
        <p className="mt-2">Loading Admin Dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mt-5">
        <div className="alert alert-danger">{error}</div>
      </div>
    );
  }

  return (
    <div className="container mt-4 mb-5">
      <h2 className="fw-bold">Admin Dashboard</h2>
      <p className="text-muted">
        Welcome Admin! Monitor and manage the Job Portal.
      </p>
      <button
  className="btn btn-primary mb-4"
  onClick={() => navigate('/admin/jobs')}

  
>
  Manage Jobs
</button>
<button
  className="btn btn-success mb-4 ms-2"
  onClick={() => navigate('/admin/users')}
>
  Manage Users
</button>

<button
  className="btn btn-info text-white mb-4 ms-2"
  onClick={() => navigate('/admin/companies')}
>
  Manage Companies
</button>

<button
  className="btn btn-warning mb-4 ms-2"
  onClick={() => navigate('/admin/applications')}
>
  Manage Applications
</button>

<button
  className="btn btn-danger mb-4 ms-2"
  onClick={() => navigate('/admin/interviews')}
>
  Manage Interviews
</button>

      <div className="row g-4 mt-2">
        {cards.map(card => (
          <div className="col-md-6 col-lg-4" key={card.title}>
            <div className="card shadow-sm border-0 h-100">
              <div className="card-body">
                <h6 className="text-muted">{card.title}</h6>
                <h2 className="fw-bold text-primary">
                  {card.value ?? 0}
                </h2>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  
}

export default AdminDashboard;
