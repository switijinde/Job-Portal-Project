
import { useEffect, useState } from 'react';
import api from '../../services/api';

function Profile({ onBack }) {

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get(
        `/api/job-seeker-profiles/user/${user.userId}`
      );

      setProfile(response.data);

    } catch (err) {
      console.log('Profile Error:', err);
      setError('Unable to load profile.');

    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    setMessage('');
    setError('');

    try {
      const response = await api.put(
        `/api/job-seeker-profiles/user/${user.userId}`,
        {
          phoneNumber: profile.phoneNumber,
          dateOfBirth: profile.dateOfBirth || null,
          gender: profile.gender,
          address: profile.address,
          education: profile.education,
          skills: profile.skills,
          experience: profile.experience
        }
      );

      setProfile(response.data);
      setEditing(false);
      setMessage('Profile updated successfully!');

    } catch (err) {
      console.log('Update Error:', err);

      setError(
        err.response?.data?.message ||
        'Unable to update profile.'
      );
    }
  };

  if (loading) {
    return (
      <div className="container mt-5">
        Loading profile...
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="container mt-5">

        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="text-primary">My Profile</h2>

          <button
            className="btn btn-outline-primary"
            onClick={onBack}
          >
            Back to Dashboard
          </button>
        </div>

        <div className="alert alert-danger">
          {error || 'Profile not found.'}
        </div>

      </div>
    );
  }

  const fields = [
    { label: 'Phone Number', name: 'phoneNumber', type: 'text' },
    { label: 'Date of Birth', name: 'dateOfBirth', type: 'date' },
    { label: 'Gender', name: 'gender', type: 'text' },
    { label: 'Address', name: 'address', type: 'textarea' },
    { label: 'Education', name: 'education', type: 'textarea' },
    { label: 'Skills', name: 'skills', type: 'textarea' },
    { label: 'Experience', name: 'experience', type: 'textarea' }
  ];

  return (
    <div className="container mt-5 mb-5">

      <div className="d-flex justify-content-between align-items-center mb-4">

        <h2 className="text-primary">My Profile</h2>

        <button
          className="btn btn-outline-primary"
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

      <div className="card shadow-sm">

        <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">

          <h5 className="mb-0">
            Personal Information
          </h5>

          {!editing && (
            <button
              className="btn btn-light btn-sm"
              onClick={() => setEditing(true)}
            >
              Edit Profile
            </button>
          )}

        </div>

        <div className="card-body">

          <div className="row border-bottom py-3">

            <div className="col-md-4 fw-bold">
              Full Name
            </div>

            <div className="col-md-8">
              {user.fullName || 'N/A'}
            </div>

          </div>

          <div className="row border-bottom py-3">

            <div className="col-md-4 fw-bold">
              Email
            </div>

            <div className="col-md-8">
              {user.email || 'N/A'}
            </div>

          </div>

          {editing ? (

            <form onSubmit={handleUpdate}>

              {fields.map((field) => (

                <div className="mb-3" key={field.name}>

                  <label className="form-label fw-bold">
                    {field.label}
                  </label>

                  {field.type === 'textarea' ? (

                    <textarea
                      className="form-control"
                      name={field.name}
                      value={profile[field.name] || ''}
                      onChange={handleChange}
                      rows="3"
                    />

                  ) : (

                    <input
                      className="form-control"
                      type={field.type}
                      name={field.name}
                      value={profile[field.name] || ''}
                      onChange={handleChange}
                    />

                  )}

                </div>

              ))}

              <button
                type="submit"
                className="btn btn-success me-2"
              >
                Save Changes
              </button>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setEditing(false);
                  fetchProfile();
                  setError('');
                }}
              >
                Cancel
              </button>

            </form>

          ) : (

            fields.map((field) => (

              <div
                className="row border-bottom py-3"
                key={field.name}
              >

                <div className="col-md-4 fw-bold">
                  {field.label}
                </div>

                <div className="col-md-8">
                  {profile[field.name] || 'Not provided'}
                </div>

              </div>

            ))

          )}

        </div>

      </div>

    </div>
  );
}

export default Profile;
