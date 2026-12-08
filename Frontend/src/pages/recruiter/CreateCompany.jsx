
import React, { useEffect, useState } from 'react';
import api from '../../services/api';

function CreateCompany({ onSuccess, onBack, company }) {

  const isEditMode = Boolean(company?.id);

  const [formData, setFormData] = useState({
    companyName: '',
    description: '',
    location: '',
    website: '',
    logo: ''
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (company) {
      setFormData({
        companyName: company.companyName || '',
        description: company.description || '',
        location: company.location || '',
        website: company.website || '',
        logo: company.logo || ''
      });
    }
  }, [company]);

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

    try {
      setSaving(true);

      const user = JSON.parse(localStorage.getItem('user'));

      if (!user || !user.userId || user.role !== 'RECRUITER') {
        setError('Please login with a Recruiter account.');
        return;
      }

      if (isEditMode) {
        await api.put(
          `/api/companies/${company.id}`,
          formData
        );

        alert('Company profile updated successfully!');
      } else {
        const profileResponse = await api.get(
          `/api/recruiter-profiles/user/${user.userId}`
        );

        const recruiterProfile = profileResponse.data;

        const companyData = {
          ...formData,
          recruiter: {
            id: recruiterProfile.id
          }
        };

        await api.post('/api/companies', companyData);

        alert('Company profile created successfully!');
      }

      if (onSuccess) {
        onSuccess();
      }

    } catch (err) {
      console.error('Company Profile Error:', err);

      setError(
        err.response?.data?.message ||
        err.response?.data?.detail ||
        'Unable to save company profile.'
      );

    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mb-5">
      <div className="card shadow-sm border-0">
        <div className="card-body p-4">

          <h2 className="fw-bold mb-2">
            {isEditMode ? 'Update Company Profile' : 'Create Company Profile'}
          </h2>

          <p className="text-muted mb-4">
            {isEditMode
              ? 'Update your company information.'
              : 'Enter your company information.'}
          </p>

          {error && (
            <div className="alert alert-danger">{error}</div>
          )}

          <form onSubmit={handleSubmit}>

            <div className="mb-3">
              <label className="form-label">Company Name *</label>
              <input
                type="text"
                name="companyName"
                className="form-control"
                value={formData.companyName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Company Description</label>
              <textarea
                name="description"
                className="form-control"
                rows="4"
                value={formData.description}
                onChange={handleChange}
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Location *</label>
              <input
                type="text"
                name="location"
                className="form-control"
                placeholder="Pune, Maharashtra"
                value={formData.location}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Company Website</label>
              <input
                type="url"
                name="website"
                className="form-control"
                placeholder="https://www.example.com"
                value={formData.website}
                onChange={handleChange}
              />
            </div>

            <div className="mb-4">
              <label className="form-label">Company Logo URL</label>
              <input
                type="url"
                name="logo"
                className="form-control"
                placeholder="https://example.com/logo.png"
                value={formData.logo}
                onChange={handleChange}
              />
              <small className="text-muted">
                Enter an image URL. Actual file upload is not implemented yet.
              </small>
            </div>

            <button
              type="submit"
              className="btn btn-primary px-4"
              disabled={saving}
            >
              {saving
                ? 'Saving...'
                : isEditMode
                  ? 'Update Company'
                  : 'Create Company'}
            </button>

            <button
              type="button"
              className="btn btn-outline-secondary ms-2"
              onClick={onBack}
              disabled={saving}
            >
              Cancel
            </button>

          </form>
        </div>
      </div>
    </div>
  );
}

export default CreateCompany;
