
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

function ManageJobs() {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchJobs = async () => {
    try {
      const response = await api.get('/api/jobs');
      setJobs(response.data);
      setError('');
    } catch (err) {
      console.error(err);
      setError('Unable to load jobs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const updateJobStatus = async (jobId, action) => {
    try {
      await api.put(`/api/jobs/${jobId}/${action}`);

      alert(
        action === 'approve'
          ? 'Job approved successfully!'
          : 'Job rejected successfully!'
      );

      fetchJobs();
    } catch (err) {
      console.error(err);
      alert(
        err.response?.data?.message ||
        'Unable to update job status.'
      );
    }
  };

  const getStatusClass = (status) => {
    if (status === 'APPROVED') return 'bg-success';
    if (status === 'REJECTED') return 'bg-danger';
    return 'bg-warning text-dark';
  };

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Manage Jobs</h2>

        <button
          className="btn btn-secondary"
          onClick={() => navigate('/admin-dashboard')}
        >
          Back to Dashboard
        </button>
      </div>

      {loading && <p>Loading jobs...</p>}

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {!loading && !error && jobs.length === 0 && (
        <div className="alert alert-info">
          No jobs available.
        </div>
      )}

      <div className="row">
        {jobs.map((job) => (
          <div className="col-md-6 mb-4" key={job.id}>
            <div className="card shadow-sm h-100">
              <div className="card-body">
                <h5 className="card-title">
                  {job.jobTitle}
                </h5>

                <p>
                  <strong>Location:</strong> {job.location}
                </p>

                <p>
                  <strong>Experience:</strong>{' '}
                  {job.experienceRequired}
                </p>

                <p>
                  <strong>Employment Type:</strong>{' '}
                  {job.employmentType}
                </p>

                <p>
                  <strong>Vacancies:</strong> {job.vacancies}
                </p>

                <p>
                  <strong>Status:</strong>{' '}
                  <span className={`badge ${getStatusClass(job.jobStatus)}`}>
                    {job.jobStatus}
                  </span>
                </p>

                {job.jobStatus === 'PENDING' && (
                  <div className="d-flex gap-2">
                    <button
                      className="btn btn-success"
                      onClick={() =>
                        updateJobStatus(job.id, 'approve')
                      }
                    >
                      Approve
                    </button>

                    <button
                      className="btn btn-danger"
                      onClick={() =>
                        updateJobStatus(job.id, 'reject')
                      }
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ManageJobs;
