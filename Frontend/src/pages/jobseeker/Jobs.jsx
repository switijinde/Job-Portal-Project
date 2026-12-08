
import { useEffect, useState } from 'react';
import api from '../../services/api';

function Jobs({ onBack }) {
  const [jobs, setJobs] = useState([]);
  const [searchText, setSearchText] = useState('');

  const [categoryFilter, setCategoryFilter] = useState('');
  const [experienceFilter, setExperienceFilter] = useState('');
  const [employmentFilter, setEmploymentFilter] = useState('');
  const [minSalary, setMinSalary] = useState('');
  const [maxSalary, setMaxSalary] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [applyingJob, setApplyingJob] = useState(null);

  // Application form
  const [selectedJob, setSelectedJob] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [resume, setResume] = useState(null);

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('/api/jobs/status/APPROVED');
      setJobs(response.data);

    } catch (err) {
      console.log('Jobs Error:', err);
      setError('Unable to load jobs.');

    } finally {
      setLoading(false);
    }
  };

  const getCategoryName = (job) => {
    return job.category?.categoryName || job.categoryName || '';
  };

  const categories = [
    ...new Set(jobs.map(getCategoryName).filter(Boolean))
  ];

  const experiences = [
    ...new Set(jobs.map(job => job.experienceRequired).filter(Boolean))
  ];

  const employmentTypes = [
    ...new Set(jobs.map(job => job.employmentType).filter(Boolean))
  ];

  const filteredJobs = jobs.filter((job) => {
    const search = searchText.toLowerCase().trim();

    const matchesSearch =
      (job.jobTitle || '').toLowerCase().includes(search) ||
      (job.companyName || '').toLowerCase().includes(search) ||
      (job.location || '').toLowerCase().includes(search);

    const matchesCategory =
      !categoryFilter ||
      getCategoryName(job) === categoryFilter;

    const matchesExperience =
      !experienceFilter ||
      job.experienceRequired === experienceFilter;

    const matchesEmployment =
      !employmentFilter ||
      job.employmentType === employmentFilter;

    const matchesMinSalary =
      !minSalary ||
      (
        job.maximumSalary != null &&
        Number(job.maximumSalary) >= Number(minSalary)
      );

    const matchesMaxSalary =
      !maxSalary ||
      (
        job.minimumSalary != null &&
        Number(job.minimumSalary) <= Number(maxSalary)
      );

    return (
      matchesSearch &&
      matchesCategory &&
      matchesExperience &&
      matchesEmployment &&
      matchesMinSalary &&
      matchesMaxSalary
    );
  });

  const clearFilters = () => {
    setSearchText('');
    setCategoryFilter('');
    setExperienceFilter('');
    setEmploymentFilter('');
    setMinSalary('');
    setMaxSalary('');
  };

  // Open application form
  const handleApply = (job) => {
    setSelectedJob(job);
    setCoverLetter('');
    setResume(null);
  };

  // Submit application with resume
  const submitApplication = async (e) => {
    e.preventDefault();

    if (!user.userId) {
      alert('Please login again.');
      return;
    }

    if (!resume) {
      alert('Please select your resume PDF.');
      return;
    }

    if (resume.type !== 'application/pdf' ||
        !resume.name.toLowerCase().endsWith('.pdf')) {
      alert('Only PDF resume files are allowed.');
      return;
    }

    if (resume.size > 5 * 1024 * 1024) {
      alert('Resume file must not exceed 5 MB.');
      return;
    }

    try {
      setApplyingJob(selectedJob.id);

      const profileResponse = await api.get(
        `/api/job-seeker-profiles/user/${user.userId}`
      );

      const profileId = profileResponse.data.id;

      const formData = new FormData();

      formData.append('jobId', selectedJob.id);
      formData.append('seekerId', profileId);
      formData.append('coverLetter', coverLetter);
      formData.append('resume', resume);

      const response = await api.post(
        '/api/job-applications',
        formData
      );

      alert('Application submitted successfully!');

      console.log('Application Response:', response.data);

      setSelectedJob(null);
      setCoverLetter('');
      setResume(null);

    } catch (err) {
      console.log('Application Error:', err);

      if (err.response?.status === 409) {
        alert('You have already applied for this job.');
      } else {
        alert(
          err.response?.data?.message ||
          'Unable to submit application. Please check API.'
        );
      }

    } finally {
      setApplyingJob(null);
    }
  };

  return (
    <div className="container mt-5">

      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="text-primary">Browse Jobs</h2>

        <button
          className="btn btn-outline-primary"
          onClick={onBack}
        >
          Back to Dashboard
        </button>
      </div>

      {/* Search */}
      <div className="card shadow-sm p-3 mb-4">
        <label className="form-label fw-bold">
          Search Jobs
        </label>

        <input
          type="text"
          className="form-control"
          placeholder="Search by job title, company or location..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />
      </div>

      {/* Filters */}
      <div className="card shadow-sm p-3 mb-4">
        <h5 className="mb-3">Filter Jobs</h5>

        <div className="row g-3">

          <div className="col-md-3">
            <label className="form-label">Category</label>
            <select
              className="form-select"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-3">
            <label className="form-label">Experience</label>
            <select
              className="form-select"
              value={experienceFilter}
              onChange={(e) => setExperienceFilter(e.target.value)}
            >
              <option value="">All Experience</option>
              {experiences.map(experience => (
                <option key={experience} value={experience}>
                  {experience}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-3">
            <label className="form-label">Employment Type</label>
            <select
              className="form-select"
              value={employmentFilter}
              onChange={(e) => setEmploymentFilter(e.target.value)}
            >
              <option value="">All Employment Types</option>
              {employmentTypes.map(type => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-3">
            <label className="form-label">Minimum Salary (₹)</label>
            <input
              type="number"
              className="form-control"
              placeholder="Minimum salary"
              min="0"
              value={minSalary}
              onChange={(e) => setMinSalary(e.target.value)}
            />
          </div>

          <div className="col-md-3">
            <label className="form-label">Maximum Salary (₹)</label>
            <input
              type="number"
              className="form-control"
              placeholder="Maximum salary"
              min="0"
              value={maxSalary}
              onChange={(e) => setMaxSalary(e.target.value)}
            />
          </div>

          <div className="col-md-3 d-flex align-items-end">
            <button
              className="btn btn-secondary w-100"
              onClick={clearFilters}
            >
              Clear Filters
            </button>
          </div>

        </div>
      </div>

      {/* Application Form */}
      {selectedJob && (
        <div className="card shadow p-4 mb-4">
          <h4 className="text-primary mb-3">
            Apply for {selectedJob.jobTitle}
          </h4>

          <form onSubmit={submitApplication}>

            <div className="mb-3">
              <label className="form-label">
                Cover Letter
              </label>

              <textarea
                className="form-control"
                rows="5"
                placeholder="Write your cover letter..."
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
              />
            </div>

            <div className="mb-3">
              <label className="form-label">
                Upload Resume (PDF only, maximum 5 MB)
              </label>

              <input
                type="file"
                className="form-control"
                accept=".pdf,application/pdf"
                onChange={(e) => setResume(e.target.files[0] || null)}
                required
              />

              {resume && (
                <small className="text-success">
                  Selected: {resume.name}
                </small>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-success me-2"
              disabled={applyingJob !== null}
            >
              {applyingJob === selectedJob.id
                ? 'Submitting...'
                : 'Submit Application'}
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setSelectedJob(null)}
              disabled={applyingJob !== null}
            >
              Cancel
            </button>

          </form>
        </div>
      )}

      {loading && <p>Loading jobs...</p>}

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {!loading && !error && jobs.length === 0 && (
        <div className="alert alert-info">
          No approved jobs available currently.
        </div>
      )}

      {!loading && !error && jobs.length > 0 && (
        <p className="text-muted">
          Showing {filteredJobs.length} of {jobs.length} jobs
        </p>
      )}

      {!loading && !error && jobs.length > 0 &&
        filteredJobs.length === 0 && (
          <div className="alert alert-warning">
            No jobs found matching your search or filters.
          </div>
        )}

      <div className="row g-4">
        {filteredJobs.map(job => (
          <div className="col-md-6" key={job.id}>
            <div className="card shadow-sm h-100 p-3">
              <div className="card-body">

                <h4 className="text-primary">{job.jobTitle}</h4>
                <h6>{job.companyName}</h6>

                <p>
                  <strong>Category:</strong>{' '}
                  {getCategoryName(job) || 'Not specified'}
                </p>

                <p>
                  <strong>Location:</strong> {job.location}
                </p>

                <p>
                  <strong>Employment:</strong> {job.employmentType}
                </p>

                <p>
                  <strong>Experience:</strong> {job.experienceRequired}
                </p>

                <p>
                  <strong>Salary:</strong> ₹
                  {job.minimumSalary} - ₹{job.maximumSalary}
                </p>

                <p>
                  <strong>Vacancies:</strong> {job.vacancies}
                </p>

                <p>
                  <strong>Skills:</strong> {job.requiredSkills}
                </p>

                <p>
                  <strong>Job Description:</strong><br />
                  {job.jobDescription || 'Not provided'}
                </p>

                <p>
                  <strong>Application Deadline:</strong>{' '}
                  {job.applicationDeadline || 'Not specified'}
                </p>

                <span className="badge bg-success">
                  {job.jobStatus}
                </span>

                <button
                  className="btn btn-primary w-100 mt-3"
                  onClick={() => handleApply(job)}
                  disabled={applyingJob !== null}
                >
                  Apply Now
                </button>

              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}

export default Jobs;
