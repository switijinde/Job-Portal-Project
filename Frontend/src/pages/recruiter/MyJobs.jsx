
import React, { useEffect, useState } from 'react';
import api from '../../services/api';

function MyJobs({ onAddJob, onEditJob, onViewApplications }) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(null);

  const fetchMyJobs = async () => {
    try {
      setLoading(true);

      const user = JSON.parse(localStorage.getItem('user'));

      if (!user || !user.userId || user.role !== 'RECRUITER') {
        setError('Please login with a Recruiter account.');
        return;
      }

      const profileResponse = await api.get(
        `/api/recruiter-profiles/user/${user.userId}`
      );

      const companyResponse = await api.get(
        `/api/companies/recruiter/${profileResponse.data.id}`
      );

      const jobsResponse = await api.get(
        `/api/jobs/company/${companyResponse.data.id}`
      );

      setJobs(jobsResponse.data);
      setError('');

    } catch (err) {
      console.error('My Jobs Error:', err);

      setError(
        err.response?.data?.message || 'Unable to load your jobs.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyJobs();
  }, []);

  const handleDelete = async (jobId) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this job?'
    );

    if (!confirmDelete) return;

    try {
      setDeleteLoading(jobId);

      await api.delete(`/api/jobs/${jobId}`);

      setJobs(prevJobs =>
        prevJobs.filter(job => job.id !== jobId)
      );

      alert('Job deleted successfully!');

    } catch (err) {
      console.error('Delete Job Error:', err);

      alert(
        err.response?.data?.message || 'Unable to delete job.'
      );
    } finally {
      setDeleteLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="text-center mt-4">
        <div className="spinner-border text-primary" />
        <p>Loading your jobs...</p>
      </div>
    );
  }

  return (
    <div className="mb-4">

      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <div>
          <h2 className="fw-bold">My Jobs</h2>
          <p className="text-muted">
            Manage jobs posted by your company.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={onAddJob}
        >
          + Add New Job
        </button>
      </div>

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {!error && jobs.length === 0 && (
        <div className="alert alert-info">
          No jobs posted yet. Click Add New Job to post your first vacancy.
        </div>
      )}

      <div className="row g-3">

        {jobs.map(job => (
          <div className="col-md-6" key={job.id}>

            <div className="card shadow-sm border-0 h-100">
              <div className="card-body">

                <h5 className="fw-bold">{job.jobTitle}</h5>

                <p className="text-muted mb-2">
                  {job.companyName} | {job.location || 'Location not specified'}
                </p>

                <p>
                  <strong>Category:</strong> {job.categoryName}
                </p>

                <p>
                  <strong>Employment:</strong> {job.employmentType}
                </p>

                <p>
                  <strong>Experience:</strong>{' '}
                  {job.experienceRequired || 'Not specified'}
                </p>

                <p>
                  <strong>Salary:</strong>{' '}
                  {job.minimumSalary ?? '-'} - {job.maximumSalary ?? '-'}
                </p>

                <p>
                  <strong>Vacancies:</strong> {job.vacancies ?? '-'}
                </p>

                <p>
                  <strong>Status:</strong>{' '}
                  <span className={`badge ${
                    job.jobStatus === 'APPROVED'
                      ? 'bg-success'
                      : job.jobStatus === 'REJECTED'
                      ? 'bg-danger'
                      : 'bg-warning text-dark'
                  }`}>
                    {job.jobStatus}
                  </span>
                </p>

                <p>
                  <strong>Deadline:</strong>{' '}
                  {job.applicationDeadline || 'Not specified'}
                </p>

                <hr />

                <div className="d-flex gap-2 flex-wrap">

                  <button
                    type="button"
                    className="btn btn-info text-white"
                    onClick={() => onViewApplications(job.id)}
                  >
                    View Applications
                  </button>

                  <button
                    type="button"
                    className="btn btn-warning"
                    onClick={() => onEditJob(job.id)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="btn btn-danger"
                    disabled={deleteLoading === job.id}
                    onClick={() => handleDelete(job.id)}
                  >
                    {deleteLoading === job.id
                      ? 'Deleting...'
                      : 'Delete'}
                  </button>

                </div>

              </div>
            </div>
          </div>
        ))}

      </div>
    </div>
  );
}

export default MyJobs;
