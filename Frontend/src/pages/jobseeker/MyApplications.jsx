
import { useEffect, useState } from 'react';
import api from '../../services/api';

const getStatusBadge = (status) => {
  switch (status) {
    case 'APPLIED':
      return 'bg-info';
    case 'SHORTLISTED':
      return 'bg-primary';
    case 'SELECTED':
    case 'HIRED':
      return 'bg-success';
    case 'INTERVIEW':
      return 'bg-warning text-dark';
    case 'REJECTED':
      return 'bg-danger';
    case 'WITHDRAWN':
      return 'bg-secondary';
    default:
      return 'bg-secondary';
  }
};

function MyApplications({ onBack }) {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloadingId, setDownloadingId] = useState(null);
  const [uploadingId, setUploadingId] = useState(null);
  const [withdrawingId, setWithdrawingId] = useState(null);
  const [selectedResumes, setSelectedResumes] = useState({});

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError('');

      if (!user.userId) {
        setError('User ID not found. Please login again.');
        return;
      }

      const profileResponse = await api.get(
        `/api/job-seeker-profiles/user/${user.userId}`
      );

      const profileId = profileResponse.data.id;

      const response = await api.get(
        `/api/job-applications/job-seeker/${profileId}`
      );

      setApplications(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      console.log('Applications Error:', err);
      setError(
        err.response?.data?.message ||
        'Unable to load applications. Please check API.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (applicationId, file) => {
    if (!file) return;

    if (
      file.type !== 'application/pdf' ||
      !file.name.toLowerCase().endsWith('.pdf')
    ) {
      alert('Only PDF resume files are allowed!');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Resume file must not exceed 5 MB!');
      return;
    }

    setSelectedResumes((previous) => ({
      ...previous,
      [applicationId]: file
    }));
  };

  const handleUploadResume = async (applicationId) => {
    const resume = selectedResumes[applicationId];

    if (!resume) {
      alert('Please select a PDF resume first.');
      return;
    }

    try {
      setUploadingId(applicationId);

      const formData = new FormData();
      formData.append('resume', resume);

      await api.post(
        `/api/job-applications/${applicationId}/resume`,
        formData
      );

      setApplications((previous) =>
        previous.map((application) =>
          application.id === applicationId
            ? { ...application, resumeAvailable: true }
            : application
        )
      );

      setSelectedResumes((previous) => ({
        ...previous,
        [applicationId]: null
      }));

      alert('Resume uploaded successfully!');
    } catch (err) {
      console.log('Resume Upload Error:', err);
      alert(
        err.response?.data?.message ||
        'Unable to upload resume. Please try again.'
      );
    } finally {
      setUploadingId(null);
    }
  };

  const handleDownloadResume = async (application) => {
    try {
      setDownloadingId(application.id);

      const response = await api.get(
        `/api/job-applications/${application.id}/resume`,
        { responseType: 'blob' }
      );

      const file = new Blob([response.data], {
        type: 'application/pdf'
      });

      const downloadUrl = window.URL.createObjectURL(file);
      const link = document.createElement('a');

      link.href = downloadUrl;
      link.download = `resume-${application.id}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      console.log('Resume Download Error:', err);
      alert('Unable to download resume. Please try again.');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleWithdraw = async (applicationId) => {
    const confirmed = window.confirm(
      'Are you sure you want to withdraw this job application?'
    );

    if (!confirmed) return;

    try {
      setWithdrawingId(applicationId);

      const response = await api.put(
        `/api/job-applications/${applicationId}/withdraw`
      );

      setApplications((previous) =>
        previous.map((application) =>
          application.id === applicationId
            ? {
                ...application,
                applicationStatus: response.data.applicationStatus
              }
            : application
        )
      );

      alert('Job application withdrawn successfully!');
    } catch (err) {
      console.log('Withdraw Error:', err);

      alert(
        err.response?.data?.message ||
        'Unable to withdraw application.'
      );
    } finally {
      setWithdrawingId(null);
    }
  };

  return (
    <div className="container mt-5">

      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="text-primary">My Applications</h2>

        <button
          className="btn btn-outline-primary"
          onClick={onBack}
        >
          Back to Dashboard
        </button>
      </div>

      {loading && <p>Loading applications...</p>}

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {!loading && !error && applications.length === 0 && (
        <div className="alert alert-info">
          You have not applied for any jobs yet.
        </div>
      )}

      <div className="row g-4">
        {applications.map((application) => (
          <div className="col-md-6" key={application.id}>
            <div className="card shadow-sm h-100">
              <div className="card-body">

                <h5 className="text-primary">
                  {application.jobTitle ||
                    application.job?.jobTitle ||
                    `Job ID: ${application.jobId}`}
                </h5>

                <p>
                  <strong>Application ID:</strong>{' '}
                  {application.id}
                </p>

                <p>
                  <strong>Status:</strong>{' '}
                  <span
                    className={`badge ${getStatusBadge(
                      application.applicationStatus
                    )}`}
                  >
                    {application.applicationStatus}
                  </span>
                </p>

                <p>
                  <strong>Applied Date:</strong>{' '}
                  {application.appliedAt
                    ? new Date(application.appliedAt).toLocaleDateString()
                    : 'N/A'}
                </p>

                <p>
                  <strong>Cover Letter:</strong>{' '}
                  {application.coverLetter || 'N/A'}
                </p>

                <hr />

                {application.resumeAvailable ? (
                  <button
                    className="btn btn-success me-2 mb-2"
                    onClick={() => handleDownloadResume(application)}
                    disabled={downloadingId === application.id}
                  >
                    {downloadingId === application.id
                      ? 'Downloading...'
                      : 'Download Resume'}
                  </button>
                ) : (
                  <>
                    <p className="text-muted">
                      Resume not uploaded
                    </p>

                    <label className="form-label">
                      Upload Resume (PDF, max 5 MB)
                    </label>

                    <input
                      type="file"
                      className="form-control mb-2"
                      accept=".pdf,application/pdf"
                      onChange={(e) =>
                        handleFileChange(
                          application.id,
                          e.target.files[0]
                        )
                      }
                    />

                    {selectedResumes[application.id] && (
                      <p className="small text-success">
                        Selected: {selectedResumes[application.id].name}
                      </p>
                    )}

                    <button
                      className="btn btn-primary me-2 mb-2"
                      onClick={() => handleUploadResume(application.id)}
                      disabled={
                        !selectedResumes[application.id] ||
                        uploadingId === application.id
                      }
                    >
                      {uploadingId === application.id
                        ? 'Uploading...'
                        : 'Upload Resume'}
                    </button>
                  </>
                )}

                {application.applicationStatus === 'APPLIED' && (
                  <button
                    className="btn btn-outline-danger mb-2"
                    onClick={() => handleWithdraw(application.id)}
                    disabled={withdrawingId === application.id}
                  >
                    {withdrawingId === application.id
                      ? 'Withdrawing...'
                      : 'Withdraw Application'}
                  </button>
                )}

              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}

export default MyApplications;
