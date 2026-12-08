
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    roleId: '3'
  });

  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage('');
    setError('');

    if (formData.fullName.trim().length < 2) {
      setError('Please enter a valid full name.');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must contain at least 6 characters.');
      return;
    }

    setLoading(true);

    try {
      const response = await api.post('/api/users', {
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        password: formData.password,
        role: {
          id: Number(formData.roleId)
        },
        active: true
      });

      setMessage('Registration successful! Please login.');

      console.log('Registration Response:', response.data);

      setTimeout(() => navigate('/login'), 1500);

    } catch (err) {
      console.log('Registration Error:', err);

      setError(
        typeof err.response?.data === 'string'
          ? err.response.data
          : err.response?.data?.message ||
            err.message ||
            'Registration failed. Please try again.'
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="professional-register">
      <style>{`
        .professional-register {
          min-height: calc(100vh - 60px);
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 35px 18px;
          background: #f1f5fb;
          font-family: Arial, sans-serif;
        }

        .register-card {
          width: 100%;
          max-width: 1020px;
          min-height: 570px;
          display: grid;
          grid-template-columns: 1fr 1fr;
          background: #fff;
          border-radius: 18px;
          overflow: hidden;
          box-shadow: 0 15px 45px rgba(25, 50, 90, .13);
        }

        .register-banner {
          padding: 55px 45px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          color: white;
          background: linear-gradient(145deg, #123c80, #2878d7);
        }

        .register-brand {
          font-size: 29px;
          font-weight: 800;
          margin-bottom: 55px;
        }

        .register-brand span {
          color: #9bd2ff;
        }

        .register-banner h1 {
          font-size: 36px;
          line-height: 1.25;
          font-weight: 800;
          margin-bottom: 20px;
        }

        .register-banner p {
          color: #e0edff;
          line-height: 1.8;
          font-size: 15px;
        }

        .register-features {
          margin-top: 25px;
          line-height: 2.7;
          font-size: 14px;
        }

        .register-form-section {
          padding: 45px 55px;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .register-form-section h2 {
          color: #172b4d;
          font-weight: 800;
          font-size: 30px;
          margin-bottom: 8px;
        }

        .register-description {
          color: #7b8798;
          font-size: 14px;
          margin-bottom: 25px;
        }

        .register-label {
          display: block;
          color: #344563;
          font-size: 14px;
          font-weight: 700;
          margin-bottom: 8px;
        }

        .register-input {
          display: block;
          width: 100%;
          height: 47px;
          border: 1px solid #dce3ee;
          border-radius: 9px;
          padding: 0 14px;
          background: #fbfcff;
          font-size: 14px;
          color: #253858;
          outline: none;
          box-sizing: border-box;
          margin-bottom: 17px;
        }

        .register-input:focus {
          border-color: #2878d7;
          box-shadow: 0 0 0 3px rgba(40,120,215,.12);
        }

        .register-password-wrap {
          position: relative;
        }

        .register-password-wrap .register-input {
          padding-right: 65px;
        }

        .register-show-password {
          position: absolute;
          right: 13px;
          top: 14px;
          border: none;
          background: transparent;
          color: #2878d7;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
        }

        .register-submit {
          width: 100%;
          height: 49px;
          border: none;
          border-radius: 9px;
          background: linear-gradient(90deg, #1765bd, #3288e8);
          color: white;
          font-size: 16px;
          font-weight: 700;
          cursor: pointer;
          margin-top: 8px;
        }

        .register-submit:disabled {
          opacity: .7;
          cursor: not-allowed;
        }

        .register-message {
          padding: 11px;
          margin-bottom: 15px;
          border-radius: 8px;
          font-size: 13px;
        }

        .register-success {
          background: #e9f8ef;
          border: 1px solid #b9e7c9;
          color: #18733b;
        }

        .register-error {
          background: #fff0f0;
          border: 1px solid #ffd1d1;
          color: #c62828;
        }

        .register-login {
          text-align: center;
          margin-top: 22px;
          color: #77849a;
          font-size: 14px;
        }

        .register-login a {
          color: #2878d7;
          font-weight: 700;
          text-decoration: none;
        }

        .register-copyright {
          text-align: center;
          color: #98a2b3;
          font-size: 12px;
          margin-top: 22px;
        }

        @media(max-width: 700px) {
          .register-card {
            grid-template-columns: 1fr;
            max-width: 440px;
          }

          .register-banner {
            padding: 30px;
          }

          .register-brand {
            margin-bottom: 20px;
          }

          .register-banner h1 {
            font-size: 27px;
          }

          .register-features {
            display: none;
          }

          .register-form-section {
            padding: 38px 28px;
          }
        }
      `}</style>

      <div className="register-card">

        <div className="register-banner">
          <div className="register-brand">
            Job<span>Portal.</span>
          </div>

          <h1>Start Your Career Journey Today</h1>

          <p>
            Create your account and connect with opportunities,
            companies and talented professionals.
          </p>

          <div className="register-features">
            <div>✓ Discover exciting job opportunities</div>
            <div>✓ Connect with recruiters</div>
            <div>✓ Apply and track applications</div>
            <div>✓ Build your professional future</div>
          </div>
        </div>

        <div className="register-form-section">
          <h2>Create Account</h2>

          <p className="register-description">
            Join Job Portal and get started.
          </p>

          {message && (
            <div className="register-message register-success">
              {message}
            </div>
          )}

          {error && (
            <div className="register-message register-error">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            <label className="register-label">Full Name</label>
            <input
              type="text"
              name="fullName"
              className="register-input"
              placeholder="Enter your full name"
              value={formData.fullName}
              onChange={handleChange}
              minLength={2}
              required
            />

            <label className="register-label">Email Address</label>
            <input
              type="email"
              name="email"
              className="register-input"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <label className="register-label">Password</label>
            <div className="register-password-wrap">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                className="register-input"
                placeholder="Create password (minimum 6 characters)"
                value={formData.password}
                onChange={handleChange}
                minLength={6}
                required
              />

              <button
                type="button"
                className="register-show-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? 'HIDE' : 'SHOW'}
              </button>
            </div>

            <label className="register-label">Register As</label>
            <select
              name="roleId"
              className="register-input"
              value={formData.roleId}
              onChange={handleChange}
              required
            >
              <option value="3">Job Seeker</option>
              <option value="2">Recruiter</option>
            </select>

            <button
              type="submit"
              className="register-submit"
              disabled={loading}
            >
              {loading ? 'Creating Account...' : 'Create Account →'}
            </button>

          </form>

          <p className="register-login">
            Already have an account? <Link to="/login">Sign In</Link>
          </p>

          <div className="register-copyright">
            © 2026 Job Portal. All Rights Reserved.
          </div>
        </div>

      </div>
    </div>
  );
}

export default Register;
