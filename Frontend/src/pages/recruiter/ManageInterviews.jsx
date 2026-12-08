
import React, { useEffect, useState } from 'react';
import api from '../../services/api';

function ManageInterviews({ onBack }) {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [feedback, setFeedback] = useState({});

  const fetchInterviews = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('/api/interviews');
      setInterviews(response.data);

    } catch (err) {
      console.error('Load Interviews Error:', err);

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

  const updateStatus = async (interviewId, status) => {
    try {
      setError('');
      setMessage('');

      await api.put(
        `/api/interviews/${interviewId}/status`,
        null,
        { params: { status } }
      );

      setMessage('Interview status updated successfully!');
      fetchInterviews();

    } catch (err) {
      console.error('Update Status Error:', err);

      setError(
        err.response?.data?.message ||
        'Unable to update interview status.'
      );
    }
  };

  const submitFeedback = async (interviewId) => {
    const feedbackText = feedback[interviewId]?.trim();

    if (!feedbackText) {
      setError('Please enter feedback.');
      return;
    }

    try {
      setError('');
      setMessage('');

      await api.put(
        `/api/interviews/${interviewId}/feedback`,
        null,
        { params: { feedback: feedbackText } }
      );

      setMessage('Interview feedback submitted successfully!');

      setFeedback(prev => ({
        ...prev,
        [interviewId]: ''
      }));

      fetchInterviews();

    } catch (err) {
      console.error('Submit Feedback Error:', err);

      setError(
        err.response?.data?.message ||
        'Unable to submit feedback.'
      );
    }
  };

  if (loading) {
    return (
      <div className="text-center mt-4">
        <div className="spinner-border text-primary" />
        <p className="mt-2">Loading interviews...</p>
      </div>
    );
  }

  return (
    <div className="mb-4">

      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold mb-0">Manage Interviews</h2>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={onBack}
        >
          Back to Dashboard
        </button>
      </div>

      {message && (
        <div className="alert alert-success">
          {message}
        </div>
      )}

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      <h5 className="mb-3">
        Total Interviews: {interviews.length}
      </h5>

      {interviews.length === 0 ? (
        <div className="alert alert-info">
          No interviews scheduled yet.
        </div>
      ) : (
        <div className="card shadow-sm border-0">
          <div className="card-body">

            <div className="table-responsive">
              <table className="table table-bordered table-striped align-middle">

                <thead className="table-dark">
                  <tr>
                    <th>ID</th>
                    <th>Job Title</th>
                    <th>Job Seeker</th>
                    <th>Date & Time</th>
                    <th>Mode</th>
                    <th>Location</th>
                    <th>Status</th>
                    <th>Update Status</th>
                    <th>Feedback</th>
                  </tr>
                </thead>

                <tbody>
                  {interviews.map(interview => (
                    <tr key={interview.id}>

                      <td>{interview.id}</td>

                      <td>{interview.jobTitle}</td>

                      <td>{interview.jobSeekerName}</td>

                      <td>
                        {interview.interviewDate
                          ? new Date(interview.interviewDate).toLocaleString()
                          : 'N/A'}
                      </td>

                      <td>{interview.interviewMode}</td>

                      <td>
                        {interview.interviewMode === 'ONLINE' &&
                        interview.meetingLink ? (
                          <a
                            href={interview.meetingLink}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Join Meeting
                          </a>
                        ) : (
                          interview.interviewLocation || 'N/A'
                        )}
                      </td>

                      <td>
                        <span className="badge bg-primary">
                          {interview.interviewStatus}
                        </span>
                      </td>

                      <td>
                        <select
                          className="form-select form-select-sm interview-status-select"
                          style={{
                            minWidth: '140px',
                            padding: '8px',
                            fontSize: '14px'
                          }}
                          value={interview.interviewStatus}
                          onChange={(e) =>
                            updateStatus(interview.id, e.target.value)
                          }
                        >
                          <option value="SCHEDULED">SCHEDULED</option>
                          <option value="COMPLETED">COMPLETED</option>
                          <option value="CANCELLED">CANCELLED</option>
                        </select>
                      </td>

                      <td style={{ minWidth: '220px' }}>

                        <div className="mb-2">
                          {interview.feedback || 'No feedback yet'}
                        </div>

                        <textarea
                          className="form-control form-control-sm mb-2"
                          rows="2"
                          placeholder="Enter interview feedback"
                          value={feedback[interview.id] || ''}
                          onChange={(e) =>
                            setFeedback(prev => ({
                              ...prev,
                              [interview.id]: e.target.value
                            }))
                          }
                        />

                        <button
                          type="button"
                          className="btn btn-sm btn-success"
                          onClick={() => submitFeedback(interview.id)}
                        >
                          Submit Feedback
                        </button>

                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default ManageInterviews;
