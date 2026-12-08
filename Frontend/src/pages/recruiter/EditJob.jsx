
import React, { useEffect, useState } from 'react';
import api from '../../services/api';

function EditJob({ jobId, onBack, onSuccess }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    jobTitle: '',
    jobDescription: '',
    requiredSkills: '',
    experienceRequired: '',
    minimumSalary: '',
    maximumSalary: '',
    location: '',
    employmentType: '',
    vacancies: '',
    applicationDeadline: '',
    categoryId: ''
  });

  useEffect(() => {
    const loadJobData = async () => {
      try {
        setLoading(true);
        setError('');

        const user = JSON.parse(localStorage.getItem('user'));

        if (!user || !user.userId || user.role !== 'RECRUITER') {
          setError('Please login with a Recruiter account.');
          return;
        }

        if (!jobId) {
          setError('Job ID is not available.');
          return;
        }

        // Load recruiter company
        const profileResponse = await api.get(
          `/api/recruiter-profiles/user/${user.userId}`
        );

        const companyResponse = await api.get(
          `/api/companies/recruiter/${profileResponse.data.id}`
        );

        // Load selected job and verify its company
        const jobResponse = await api.get(`/api/jobs/${jobId}`);
        const job = jobResponse.data;

        if (Number(job.companyId) !== Number(companyResponse.data.id)) {
          setError('You cannot edit another company job.');
          return;
        }

        // Load categories
        const categoryResponse = await api.get('/api/job-categories');

        setCategories(
          categoryResponse.data.filter(category => category.active)
        );

        // Fill existing job details
        setFormData({
          jobTitle: job.jobTitle || '',
          jobDescription: job.jobDescription || '',
          requiredSkills: job.requiredSkills || '',
          experienceRequired: job.experienceRequired || '',
          minimumSalary: job.minimumSalary ?? '',
          maximumSalary: job.maximumSalary ?? '',
          location: job.location || '',
          employmentType: job.employmentType || '',
          vacancies: job.vacancies ?? '',
          applicationDeadline: job.applicationDeadline || '',
          categoryId: job.categoryId?.toString() || ''
        });

      } catch (err) {
        console.error('Load Job Error:', err);

        setError(
          err.response?.data?.message ||
          'Unable to load job details.'
        );
      } finally {
        setLoading(false);
      }
    };

    loadJobData();
  }, [jobId]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.categoryId) {
      setError('Please select a job category.');
      return;
    }

    if (
      formData.minimumSalary !== '' &&
      formData.maximumSalary !== '' &&
      Number(formData.minimumSalary) > Number(formData.maximumSalary)
    ) {
      setError('Minimum salary cannot be greater than maximum salary.');
      return;
    }

    try {
      setSaving(true);

      const jobData = {
        jobTitle: formData.jobTitle,
        jobDescription: formData.jobDescription,
        requiredSkills: formData.requiredSkills,
        experienceRequired: formData.experienceRequired,
        minimumSalary:
          formData.minimumSalary === ''
            ? null
            : Number(formData.minimumSalary),
        maximumSalary:
          formData.maximumSalary === ''
            ? null
            : Number(formData.maximumSalary),
        location: formData.location,
        employmentType: formData.employmentType,
        vacancies:
          formData.vacancies === ''
            ? null
            : Number(formData.vacancies),
        applicationDeadline: formData.applicationDeadline || null,
        category: {
          id: Number(formData.categoryId)
        }
      };

      await api.put(`/api/jobs/${jobId}`, jobData);

      alert('Job updated successfully!');

      if (onSuccess) {
        onSuccess();
      }

    } catch (err) {
      console.error('Update Job Error:', err);

      setError(
        err.response?.data?.message ||
        'Unable to update job.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center mt-4">
        <div className="spinner-border text-primary" />
        <p className="mt-2">Loading job details...</p>
      </div>
    );
  }

  return (
    <div className="mb-4">

      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold">Edit Job</h2>
          <p className="text-muted">
            Update your job vacancy details.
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
        <div className="alert alert-danger">{error}</div>
      )}

      <div className="card shadow-sm border-0">
        <div className="card-body p-4">

          <form onSubmit={handleSubmit}>
            <div className="row g-3">

              <div className="col-md-6">
                <label className="form-label">Job Title *</label>
                <input
                  type="text"
                  name="jobTitle"
                  className="form-control"
                  value={formData.jobTitle}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Job Category *</label>
                <select
                  name="categoryId"
                  className="form-select"
                  value={formData.categoryId}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Category</option>
                  {categories.map(category => (
                    <option key={category.id} value={category.id}>
                      {category.categoryName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-12">
                <label className="form-label">Job Description</label>
                <textarea
                  name="jobDescription"
                  className="form-control"
                  rows="4"
                  value={formData.jobDescription}
                  onChange={handleChange}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Required Skills</label>
                <input
                  type="text"
                  name="requiredSkills"
                  className="form-control"
                  value={formData.requiredSkills}
                  onChange={handleChange}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Experience Required</label>
                <input
                  type="text"
                  name="experienceRequired"
                  className="form-control"
                  value={formData.experienceRequired}
                  onChange={handleChange}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Minimum Salary</label>
                <input
                  type="number"
                  name="minimumSalary"
                  className="form-control"
                  min="0"
                  value={formData.minimumSalary}
                  onChange={handleChange}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Maximum Salary</label>
                <input
                  type="number"
                  name="maximumSalary"
                  className="form-control"
                  min="0"
                  value={formData.maximumSalary}
                  onChange={handleChange}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Location</label>
                <input
                  type="text"
                  name="location"
                  className="form-control"
                  value={formData.location}
                  onChange={handleChange}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Employment Type</label>
                <select
                  name="employmentType"
                  className="form-select"
                  value={formData.employmentType}
                  onChange={handleChange}
                >
                  <option value="">Select Employment Type</option>
                  <option value="FULL_TIME">Full Time</option>
                  <option value="PART_TIME">Part Time</option>
                  <option value="INTERNSHIP">Internship</option>
                  <option value="CONTRACT">Contract</option>
                  <option value="REMOTE">Remote</option>
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label">Number of Vacancies</label>
                <input
                  type="number"
                  name="vacancies"
                  className="form-control"
                  min="1"
                  value={formData.vacancies}
                  onChange={handleChange}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Application Deadline</label>
                <input
                  type="date"
                  name="applicationDeadline"
                  className="form-control"
                  value={formData.applicationDeadline}
                  onChange={handleChange}
                />
              </div>

              <div className="col-12 mt-4">
                <button
                  type="submit"
                  className="btn btn-primary px-4"
                  disabled={saving}
                >
                  {saving ? 'Updating Job...' : 'Update Job'}
                </button>

                <button
                  type="button"
                  className="btn btn-outline-secondary ms-2"
                  onClick={onBack}
                >
                  Cancel
                </button>
              </div>

            </div>
          </form>

        </div>
      </div>
    </div>
  );
}

export default EditJob;
