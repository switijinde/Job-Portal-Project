
import { useEffect, useState } from 'react';
import api from '../../services/api';

function Dashboard() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get(
          `/api/job-seeker/dashboard/${user.userId}`
        );

        setStats(response.data);
      } catch (err) {
        console.log('Dashboard Error:', err);
        setError('Unable to load dashboard statistics.');
      } finally {
        setLoading(false);
      }
    };

    if (user.userId) {
      fetchDashboard();
    } else {
      setError('User ID not found. Please login again.');
      setLoading(false);
    }
  }, [user.userId]);

  return (
    <div className="container mt-4">

      <div className="mb-4">
        <h2 className="text-primary">Job Seeker Dashboard</h2>
        <h5>Welcome, {user.fullName || 'Job Seeker'}!</h5>
      </div>

      {loading && <p>Loading dashboard...</p>}

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {stats && (
        <div className="row g-3">

          <StatCard
            title="Total Applications"
            value={stats.totalApplications}
          />

          <StatCard
            title="Applied"
            value={stats.appliedApplications}
          />

          <StatCard
            title="Shortlisted"
            value={stats.shortlistedApplications}
          />

          <StatCard
            title="Rejected"
            value={stats.rejectedApplications}
          />

          <StatCard
            title="Selected"
            value={stats.selectedApplications}
          />

          <StatCard
            title="Hired"
            value={stats.hiredApplications}
          />

          <StatCard
            title="Upcoming Interviews"
            value={stats.upcomingInterviews}
          />

        </div>
      )}

    </div>
  );
}

function StatCard({ title, value }) {
  return (
    <div className="col-md-4">
      <div className="card shadow-sm p-4 text-center h-100">
        <h6 className="text-muted">{title}</h6>
        <h2 className="text-primary">{value ?? 0}</h2>
      </div>
    </div>
  );
}

export default Dashboard;
