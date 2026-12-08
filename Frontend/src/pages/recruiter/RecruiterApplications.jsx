
import React, { useEffect, useState } from 'react';
import api from '../../services/api';

function RecruiterApplications({ jobId, onBack }) {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedStatuses, setSelectedStatuses] = useState({});
  const [updatingId, setUpdatingId] = useState(null);

  // Candidate Profile
  const [candidateProfile, setCandidateProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);

  // Interview
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [interviewDate, setInterviewDate] = useState('');
  const [interviewMode, setInterviewMode] = useState('ONLINE');
  const [interviewLocation, setInterviewLocation] = useState('');
  const [meetingLink, setMeetingLink] = useState('');
  const [scheduling, setScheduling] = useState(false);

  // Fetch Applications
  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get(
        `/api/job-applications/job/${jobId}`
      );

        const applicationData = Array.isArray(response.data)
      ? response.data
      : [];

      setApplications(response.data);

      const statuses = {};

      response.data.forEach(application => {
        statuses[application.id] = application.applicationStatus;
      });

      setSelectedStatuses(statuses);

    } catch (err) {
      console.error('Applications Error:', err);

       if (err.response?.status === 404) {
      setApplications([]);
      setSelectedStatuses({});
      setError('');
    } else {

      setError(
        err.response?.data?.message ||
        ' No applications received for this job yet.'
      );
    } 
  }
  finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (jobId) {
      fetchApplications();
    } else {
      setError('Job ID is not available.');
      setLoading(false);
    }
  }, [jobId]);

  // View Candidate Profile
  const handleViewProfile = async (application) => {
    try {
      setProfileLoading(true);
      setCandidateProfile(null);

      const response = await api.get(
        `/api/job-seeker-profiles/profile/${application.jobSeekerId}`
      );

      setCandidateProfile({
        ...response.data,
        candidateName: application.jobSeekerName
      });

    } catch (err) {
      console.error('Candidate Profile Error:', err);

      alert(
        err.response?.data?.message ||
        'Unable to load candidate profile.'
      );
    } finally {
      setProfileLoading(false);
    }
  };

  // Download Candidate Resume
  const handleDownloadResume = async (application) => {
    try {
      const response = await api.get(
        `/api/job-seeker-profiles/profile/${application.jobSeekerId}/resume`,
        {
          responseType: 'blob'
        }
      );

      const blob = new Blob([response.data], {
        type: 'application/pdf'
      });

      const url = window.URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = url;
      link.download = `${application.jobSeekerName || 'Candidate'}_Resume.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);

    } catch (err) {
      console.error('Resume Download Error:', err);
      alert(
        'Unable to download resume. Please check if the candidate uploaded a resume.'
      );
    }
  };

  // Close Candidate Profile
  const closeCandidateProfile = () => {
    setCandidateProfile(null);
  };

  // Change Status
  const handleStatusChange = (applicationId, status) => {
    setSelectedStatuses(prev => ({
      ...prev,
      [applicationId]: status
    }));
  };

  // Update Status
  const handleUpdateStatus = async (applicationId) => {
    const status = selectedStatuses[applicationId];

    try {
      setUpdatingId(applicationId);

      await api.put(
        `/api/job-applications/${applicationId}/status`,
        null,
        {
          params: { status }
        }
      );

      setApplications(prev =>
        prev.map(application =>
          application.id === applicationId
            ? { ...application, applicationStatus: status }
            : application
        )
      );

      alert('Application status updated successfully!');

    } catch (err) {
      console.error('Update Status Error:', err);

      alert(
        err.response?.data?.message ||
        'Unable to update application status.'
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Open Interview Form
  const openInterviewForm = (application) => {
    setSelectedApplication(application);
    setInterviewDate('');
    setInterviewMode('ONLINE');
    setInterviewLocation('');
    setMeetingLink('');
  };

  // Close Interview Form
  const closeInterviewForm = () => {
    setSelectedApplication(null);
  };

  // Schedule Interview
  const handleScheduleInterview = async (e) => {
    e.preventDefault();

    if (!interviewDate) {
      alert('Please select interview date and time.');
      return;
    }

    if (!interviewLocation.trim()) {
      alert('Please enter interview location.');
      return;
    }

    if (
      interviewMode === 'ONLINE' &&
      !meetingLink.trim()
    ) {
      alert('Please enter meeting link for online interview.');
      return;
    }

    try {
      setScheduling(true);

      const interviewData = {
        interviewDate,
        interviewMode,
        interviewLocation,
        meetingLink: interviewMode === 'ONLINE' ? meetingLink : '',
        interviewStatus: 'SCHEDULED',
        application: {
          id: selectedApplication.id
        }
      };

      await api.post('/api/interviews', interviewData);

      alert('Interview scheduled successfully!');

      closeInterviewForm();

    } catch (err) {
      console.error('Schedule Interview Error:', err);

      alert(
        err.response?.data?.message ||
        'Unable to schedule interview.'
      );
    } finally {
      setScheduling(false);
    }
  };

  // Loading
  if (loading) {
    return (
      <div className="text-center mt-4">
        <div className="spinner-border text-primary" />
        <p className="mt-2">Loading applications...</p>
      </div>
    );
  }

  return (
    <div className="mb-4">

      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold">Job Applications</h2>
          <p className="text-muted">
            Applications received for Job ID: {jobId}
          </p>
        </div>

        <button
          type="button"
          className="btn btn-outline-secondary"
          onClick={onBack}
        >
          Back to My Jobs
        </button>
      </div>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {!error && applications.length === 0 && (
        <div className="alert alert-info">
          No applications received for this job yet.
        </div>
      )}

      {/* Applications Table */}
      {!error && applications.length > 0 && (
        <div className="card shadow-sm border-0">
          <div className="card-body">

            <h5 className="fw-bold mb-3">
              Total Applications: {applications.length}
            </h5>

            <div className="table-responsive">
              <table className="table table-bordered table-hover align-middle">

                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>Job Seeker</th>
                    <th>Candidate Profile</th>
                    <th>Job Title</th>
                    <th>Applied Date</th>
                    <th>Cover Letter</th>
                    <th>Status</th>
                    <th>Resume</th>
                    <th>Update Status</th>
                    <th>Interview</th>
                  </tr>
                </thead>

                <tbody>
                  {applications.map(application => (
                    <tr key={application.id}>

                      <td>{application.id}</td>

                      <td>{application.jobSeekerName}</td>

                      <td>
                        <button
                          className="btn btn-info btn-sm"
                          onClick={() => handleViewProfile(application)}
                        >
                          View Profile
                        </button>
                      </td>

                      <td>{application.jobTitle}</td>

                      <td>
                        {application.appliedAt
                          ? new Date(application.appliedAt).toLocaleDateString()
                          : '-'}
                      </td>

                      <td>
                        {application.coverLetter || 'Not provided'}
                      </td>

                      <td>
                        <span className="badge bg-info text-dark">
                          {application.applicationStatus}
                        </span>
                      </td>

                      <td>
                        <button
                          className="btn btn-success btn-sm"
                          onClick={() => handleDownloadResume(application)}
                        >
                          Download Resume
                        </button>
                      </td>

                      <td>
                        <div className="d-flex flex-column gap-2">

                          <select
                            className="form-select"
                            value={selectedStatuses[application.id] || 'APPLIED'}
                            onChange={(e) =>
                              handleStatusChange(
                                application.id,
                                e.target.value
                              )
                            }
                          >
                            <option value="APPLIED">APPLIED</option>
                            <option value="SHORTLISTED">SHORTLISTED</option>
                            <option value="SELECTED">SELECTED</option>
                            <option value="REJECTED">REJECTED</option>
                            <option value="HIRED">HIRED</option>
                          </select>

                          <button
                            className="btn btn-success btn-sm"
                            disabled={
                              updatingId === application.id ||
                              selectedStatuses[application.id] === application.applicationStatus
                            }
                            onClick={() =>
                              handleUpdateStatus(application.id)
                            }
                          >
                            {updatingId === application.id
                              ? 'Updating...'
                              : 'Update Status'}
                          </button>

                        </div>
                      </td>

                      <td>
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => openInterviewForm(application)}
                        >
                          Schedule Interview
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

      {/* Candidate Profile Loading */}
      {profileLoading && (
        <div className="alert alert-info mt-3">
          Loading candidate profile...
        </div>
      )}

      {/* Candidate Profile Modal */}
      {candidateProfile && (
        <div
          className="modal d-block"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          tabIndex="-1"
        >
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content">

              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  Candidate Profile
                </h5>

                <button
                  type="button"
                  className="btn-close"
                  onClick={closeCandidateProfile}
                />
              </div>

              <div className="modal-body">

                <h5 className="text-primary mb-3">
                  {candidateProfile.candidateName}
                </h5>

                <div className="row">

                  <div className="col-md-6 mb-3">
                    <strong>Phone Number</strong>
                    <p>{candidateProfile.phoneNumber || 'Not provided'}</p>
                  </div>

                  <div className="col-md-6 mb-3">
                    <strong>Date of Birth</strong>
                    <p>{candidateProfile.dateOfBirth || 'Not provided'}</p>
                  </div>

                  <div className="col-md-6 mb-3">
                    <strong>Gender</strong>
                    <p>{candidateProfile.gender || 'Not provided'}</p>
                  </div>

                  <div className="col-md-6 mb-3">
                    <strong>Address</strong>
                    <p>{candidateProfile.address || 'Not provided'}</p>
                  </div>

                </div>

                <hr />

                <h6 className="fw-bold">Education / Qualifications</h6>
                <p>{candidateProfile.education || 'Not provided'}</p>

                <h6 className="fw-bold">Skills</h6>
                <p>{candidateProfile.skills || 'Not provided'}</p>

                <h6 className="fw-bold">Experience</h6>
                <p>{candidateProfile.experience || 'Not provided'}</p>

              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={closeCandidateProfile}
                >
                  Close
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Schedule Interview Modal */}
      {selectedApplication && (
        <div
          className="modal d-block"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          tabIndex="-1"
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">

              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  Schedule Interview
                </h5>

                <button
                  type="button"
                  className="btn-close"
                  onClick={closeInterviewForm}
                  disabled={scheduling}
                />
              </div>

              <form onSubmit={handleScheduleInterview}>

                <div className="modal-body">

                  <p>
                    <strong>Job Seeker:</strong>{' '}
                    {selectedApplication.jobSeekerName}
                  </p>

                  <p>
                    <strong>Job:</strong>{' '}
                    {selectedApplication.jobTitle}
                  </p>

                  <div className="mb-3">
                    <label className="form-label">
                      Interview Date & Time
                    </label>

                    <input
                      type="datetime-local"
                      className="form-control"
                      value={interviewDate}
                      min={new Date().toISOString().slice(0, 16)}
                      onChange={(e) => setInterviewDate(e.target.value)}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">
                      Interview Mode
                    </label>

                    <select
                      className="form-select"
                      value={interviewMode}
                      onChange={(e) => setInterviewMode(e.target.value)}
                    >
                      <option value="ONLINE">ONLINE</option>
                      <option value="OFFLINE">OFFLINE</option>
                    </select>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">
                      {interviewMode === 'ONLINE'
                        ? 'Platform / Location'
                        : 'Interview Address'}
                    </label>

                    <input
                      type="text"
                      className="form-control"
                      placeholder={
                        interviewMode === 'ONLINE'
                          ? 'Example: Google Meet'
                          : 'Enter office address'
                      }
                      value={interviewLocation}
                      onChange={(e) => setInterviewLocation(e.target.value)}
                      required
                    />
                  </div>

                  {interviewMode === 'ONLINE' && (
                    <div className="mb-3">
                      <label className="form-label">
                        Meeting Link
                      </label>

                      <input
                        type="url"
                        className="form-control"
                        placeholder="https://meet.google.com/..."
                        value={meetingLink}
                        onChange={(e) => setMeetingLink(e.target.value)}
                        required
                      />
                    </div>
                  )}

                </div>

                <div className="modal-footer">

                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={closeInterviewForm}
                    disabled={scheduling}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={scheduling}
                  >
                    {scheduling
                      ? 'Scheduling...'
                      : 'Confirm Interview'}
                  </button>

                </div>

              </form>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default RecruiterApplications;
