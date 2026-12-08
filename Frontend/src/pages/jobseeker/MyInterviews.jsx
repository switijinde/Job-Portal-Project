
import React, { useEffect, useState } from 'react';
import api from '../../services/api';

const getStatusBadge = (status) => {
  switch (status) {
    case 'SCHEDULED':
      return 'bg-primary';

    case 'COMPLETED':
      return 'bg-success';

    case 'CANCELLED':
      return 'bg-danger';

    default:
      return 'bg-secondary';
  }
};

function MyInterviews({ onBack }) {

  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {

    const fetchMyInterviews = async () => {
      try {
        const profileResponse = await api.get(
          `/api/job-seeker-profiles/user/${user.userId}`
        );

        const profileId = profileResponse.data.id;

        const response = await api.get(
          `/api/interviews/job-seeker/${profileId}`
        );

        setInterviews(
          Array.isArray(response.data) ? response.data : []
        );

      } catch (err) {
        console.error('My Interviews Error:', err);

        setError(
          err.response?.data?.message ||
          'Unable to load interviews.'
        );

      } finally {
        setLoading(false);
      }
    };

    if (user?.userId) {
      fetchMyInterviews();
    } else {
      setError('Please login again.');
      setLoading(false);
    }

  }, []);

  if (loading) {
    return (
      <div className="container mt-5 text-center">

        <div className="spinner-border text-primary" />

        <p>Loading interviews...</p>

      </div>
    );
  }

  return (
    <div className="container mt-4 mb-5">

      <div className="d-flex justify-content-between align-items-center mb-4">

        <h2 className="fw-bold mb-0">My Interviews</h2>

        <button
          className="btn btn-outline-primary"
          onClick={onBack}
        >
          Back to Dashboard
        </button>

      </div>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {!error && interviews.length === 0 && (
        <div className="alert alert-info">
          No interviews scheduled yet.
        </div>
      )}

      <div className="row">

        {interviews.map(interview => (

          <div className="col-md-6 mb-4" key={interview.id}>

            <div className="card shadow-sm h-100">

              <div className="card-body">

                <h5 className="fw-bold">
                  {interview.jobTitle || 'Interview'}
                </h5>

                <p className="mb-2">
                  <strong>Date & Time:</strong>{' '}
                  {interview.interviewDate
                    ? new Date(
                        interview.interviewDate
                      ).toLocaleString()
                    : '-'}
                </p>

                <p className="mb-2">
                  <strong>Mode:</strong>{' '}
                  {interview.interviewMode}
                </p>

                <p className="mb-2">
                  <strong>Location:</strong>{' '}
                  {interview.interviewLocation || '-'}
                </p>

                {interview.meetingLink && (
                  <p className="mb-2">

                    <strong>Meeting Link:</strong>{' '}

                    <a
                      href={interview.meetingLink}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Join Meeting
                    </a>

                  </p>
                )}

                <p className="mb-2">

                  <strong>Status:</strong>{' '}

                  <span
                    className={`badge ${getStatusBadge(
                      interview.interviewStatus
                    )}`}
                  >
                    {interview.interviewStatus}
                  </span>

                </p>

                <p className="mb-0">
                  <strong>Feedback:</strong>{' '}
                  {interview.feedback || 'Not available yet'}
                </p>

              </div>

            </div>

          </div>

        ))}

      </div>

    </div>
  );
}

export default MyInterviews;
