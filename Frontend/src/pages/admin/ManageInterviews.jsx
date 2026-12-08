
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

function ManageInterviews() {
  const navigate = useNavigate();

  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchInterviews = async () => {
    try {
      const response = await api.get('/api/interviews');
      setInterviews(response.data);
      setError('');
    } catch (err) {
      console.error('Fetch Interviews Error:', err);
      setError(
        err.response?.data?.message ||
        'Unable to load interviews.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInterviews();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/api/interviews/${id}/status`, null, {
        params: { status }
      });

      alert('Interview status updated successfully!');
      fetchInterviews();
    } catch (err) {
      alert(
        err.response?.data?.message ||
        'Unable to update interview status.'
      );
    }
  };

  const updateFeedback = async (id) => {
    const feedback = window.prompt('Enter interview feedback:');

    if (feedback === null) return;

    if (!feedback.trim()) {
      alert('Feedback cannot be empty.');
      return;
    }

    try {
      await api.put(`/api/interviews/${id}/feedback`, null, {
        params: { feedback: feedback.trim() }
      });

      alert('Feedback updated successfully!');
      fetchInterviews();
    } catch (err) {
      alert(
        err.response?.data?.message ||
        'Unable to update feedback.'
      );
    }
  };

  const deleteInterview = async (id) => {
    if (!window.confirm('Are you sure you want to delete this interview?')) {
      return;
    }

    try {
      await api.delete(`/api/interviews/${id}`);
      alert('Interview deleted successfully!');
      fetchInterviews();
    } catch (err) {
      alert(
        err.response?.data?.message ||
        'Unable to delete interview.'
      );
    }
  };

  return (
    <div className="container mt-4 mb-5">

      {/* Heading and Back Button */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold mb-0">Manage Interviews</h2>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => navigate('/admin-dashboard')}
        >
          Back to Dashboard
        </button>
      </div>

      <h5 className="mb-4">
        Total Interviews: {interviews.length}
      </h5>

      {loading && (
        <div className="text-center">
          <div className="spinner-border text-primary" />
          <p>Loading Interviews...</p>
        </div>
      )}

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {!loading && !error && interviews.length === 0 && (
        <div className="alert alert-info">
          No interviews found.
        </div>
      )}

      {!loading && interviews.length > 0 && (
        <div className="table-responsive">
          <table className="table table-bordered table-striped align-middle">
            <thead className="table-dark">
              <tr>
                <th>ID</th>
                <th>Job Seeker</th>
                <th>Job Title</th>
                <th>Application ID</th>
                <th>Interview Date</th>
                <th>Mode</th>
                <th>Location</th>
                <th>Meeting Link</th>
                <th>Status</th>
                <th>Feedback</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {interviews.map((interview) => (
                <tr key={interview.id}>
                  <td>{interview.id}</td>
                  <td>{interview.jobSeekerName}</td>
                  <td>{interview.jobTitle}</td>
                  <td>{interview.applicationId}</td>

                  <td>
                    {interview.interviewDate
                      ? new Date(interview.interviewDate).toLocaleString()
                      : '-'}
                  </td>

                  <td>{interview.interviewMode || '-'}</td>
                  <td>{interview.interviewLocation || '-'}</td>

                  <td>
                    {interview.meetingLink ? (
                      <a
                        href={interview.meetingLink}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Join
                      </a>
                    ) : '-'}
                  </td>

                  <td>
                    <select
                      className="form-select"
                      value={interview.interviewStatus || 'SCHEDULED'}
                      onChange={(e) =>
                        updateStatus(interview.id, e.target.value)
                      }
                    >
                      <option value="SCHEDULED">SCHEDULED</option>
                      <option value="COMPLETED">COMPLETED</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </select>
                  </td>

                  <td>{interview.feedback || '-'}</td>

                  <td>
                    <div className="d-flex gap-2">
                      <button
                        className="btn btn-sm btn-info text-white"
                        onClick={() => updateFeedback(interview.id)}
                      >
                        Feedback
                      </button>

                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => deleteInterview(interview.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default ManageInterviews;
