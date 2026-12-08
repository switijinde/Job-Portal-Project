
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

function ManageApplications() {
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchApplications = async () => {
    try {
      const response = await api.get('/api/job-applications');
      setApplications(response.data);
      setError('');
    } catch (err) {
      console.error('Applications Error:', err);
      setError('Unable to load applications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.put(
        `/api/job-applications/${id}/status`,
        null,
        { params: { status } }
      );

      alert('Application status updated successfully!');
      fetchApplications();

    } catch (err) {
      console.error(err);
      alert(
        err.response?.data?.message ||
        'Unable to update application status.'
      );
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'SHORTLISTED':
        return 'bg-info text-dark';
      case 'REJECTED':
        return 'bg-danger';
      case 'INTERVIEW':
        return 'bg-primary';
      case 'HIRED':
        return 'bg-success';
      default:
        return 'bg-warning text-dark';
    }
  };

  return (
    <div className="container mt-4 mb-5">

      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Manage Applications</h2>

        <button
          className="btn btn-secondary"
          onClick={() => navigate('/admin-dashboard')}
        >
          Back to Dashboard
        </button>
      </div>

      {loading && <p>Loading applications...</p>}

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {!loading && !error && (
        <>
          <h5 className="mb-3">
            Total Applications: {applications.length}
          </h5>

          {applications.length === 0 ? (
            <div className="alert alert-info">
              No applications found.
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-bordered table-hover align-middle">
                <thead className="table-dark">
                  <tr>
                    <th>ID</th>
                    <th>Job Seeker</th>
                    <th>Job Title</th>
                    <th>Applied Date</th>
                    <th>Cover Letter</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {applications.map((application) => (
                    <tr key={application.id}>
                      <td>{application.id}</td>
                      <td>{application.jobSeekerName}</td>
                      <td>{application.jobTitle}</td>

                      <td>
                        {application.appliedAt
                          ? new Date(application.appliedAt).toLocaleDateString()
                          : 'N/A'}
                      </td>

                      <td>
                        {application.coverLetter || 'N/A'}
                      </td>

                      <td>
                        <span
                          className={`badge ${getStatusClass(application.applicationStatus)}`}
                        >
                          {application.applicationStatus}
                        </span>
                      </td>

                      <td>
                        <select
                          className="form-select form-select-sm"
                          value={application.applicationStatus}
                          onChange={(e) =>
                            updateStatus(
                              application.id,
                              e.target.value
                            )
                          }
                        >
                          <option value="APPLIED">APPLIED</option>
                          <option value="SHORTLISTED">SHORTLISTED</option>
                          <option value="REJECTED">REJECTED</option>
                          <option value="INTERVIEW">INTERVIEW</option>
                          <option value="HIRED">HIRED</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

    </div>
  );
}

export default ManageApplications;
