
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/api/auth/login', formData);
      const loginData = response.data;

      if (!loginData.token) {
        throw new Error('JWT token not received from backend.');
      }

      localStorage.setItem('token', loginData.token);

      const userData = loginData.user || loginData;
      localStorage.setItem('user', JSON.stringify(userData));

      const role = userData.role?.toUpperCase();

      if (role === 'ADMIN') {
        navigate('/admin-dashboard');
      } else if (role === 'RECRUITER') {
        navigate('/recruiter-dashboard');
      } else {
        navigate('/dashboard');
      }

    } catch (err) {
      console.error('Login Error:', err);

      setError(
        err.response?.data?.message ||
        err.message ||
        'Invalid email or password. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="professional-login">
      <style>{`
        .professional-login {
          min-height: calc(100vh - 60px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 35px 18px;
          background: #f1f5fb;
          font-family: Arial, sans-serif;
        }

        .login-card {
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

        .login-banner {
          padding: 55px 45px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          color: white;
          background: linear-gradient(145deg, #123c80, #2878d7);
        }

        .login-brand {
          font-size: 29px;
          font-weight: 800;
          margin-bottom: 55px;
        }

        .login-brand span {
          color: #9bd2ff;
        }

        .login-banner h1 {
          font-size: 36px;
          line-height: 1.25;
          font-weight: 800;
          margin-bottom: 20px;
        }

        .login-banner p {
          color: #e0edff;
          line-height: 1.8;
          font-size: 15px;
        }

        .login-features {
          margin-top: 25px;
          line-height: 2.7;
          font-size: 14px;
        }

        .login-form-section {
          padding: 60px 55px;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .login-form-section h2 {
          color: #172b4d;
          font-weight: 800;
          font-size: 30px;
          margin-bottom: 8px;
        }

        .login-description {
          color: #7b8798;
          font-size: 14px;
          margin-bottom: 32px;
        }

        .login-field-label {
          display: block;
          color: #344563;
          font-size: 14px;
          font-weight: 700;
          margin-bottom: 9px;
        }

       .login-custom-input {
  display: block !important;
  visibility: visible !important;
  opacity: 1 !important;
  width: 100% !important;
  height: 49px !important;
  border: 1px solid #dce3ee !important;
  border-radius: 9px !important;
  padding: 0 14px !important;
  background: #fbfcff !important;
  font-size: 14px !important;
  outline: none !important;
  margin-bottom: 23px !important;
  color: #253858 !important;
  box-sizing: border-box !important;
}
        .login-custom-input:focus {
          border-color: #2878d7;
          box-shadow: 0 0 0 3px rgba(40,120,215,.12);
        }

       .login-password-wrap {
  position: relative;
  width: 100%;
}

        .login-password-wrap .login-custom-input {
          padding-right: 65px;
        }

        .login-show-password {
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

        .login-submit {
          width: 100%;
          height: 49px;
          border: none;
          border-radius: 9px;
          background: linear-gradient(90deg, #1765bd, #3288e8);
          color: white;
          font-size: 16px;
          font-weight: 700;
          cursor: pointer;
          transition: .3s;
          box-shadow: 0 5px 14px rgba(40,120,215,.2);
        }

        .login-submit:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 18px rgba(40,120,215,.3);
        }

        .login-submit:disabled {
          opacity: .7;
          cursor: not-allowed;
          transform: none;
        }

        .login-error-message {
          padding: 12px;
          margin-bottom: 18px;
          border-radius: 8px;
          background: #fff0f0;
          border: 1px solid #ffd1d1;
          color: #c62828;
          font-size: 13px;
        }

        .login-register {
          text-align: center;
          margin-top: 25px;
          color: #77849a;
          font-size: 14px;
        }

        .login-register a {
          color: #2878d7;
          font-weight: 700;
          text-decoration: none;
        }

        .login-register a:hover {
          text-decoration: underline;
        }

        .login-copyright {
          text-align: center;
          color: #98a2b3;
          font-size: 12px;
          margin-top: 28px;
        }

        @media(max-width: 700px) {
          .login-card {
            grid-template-columns: 1fr;
            max-width: 440px;
          }

          .login-banner {
            padding: 30px;
          }

          .login-brand {
            margin-bottom: 20px;
          }

          .login-banner h1 {
            font-size: 27px;
          }

          .login-features {
            display: none;
          }

          .login-form-section {
            padding: 38px 28px;
          }
        }
      `}</style>

      <div className="login-card">

        <div className="login-banner">
          <div className="login-brand">
            Job<span>Portal.</span>
          </div>

          <h1>Find Your Dream Job & Build Your Future</h1>

          <p>
            Connect with leading companies, discover exciting
            opportunities and take the next step in your career.
          </p>

          <div className="login-features">
            <div>✓ Explore job opportunities</div>
            <div>✓ Connect with trusted recruiters</div>
            <div>✓ Track your applications</div>
            <div>✓ Manage your career in one place</div>
          </div>
        </div>

        <div className="login-form-section">
          <h2>Welcome Back!</h2>

          <p className="login-description">
            Sign in to continue to your Job Portal account.
          </p>

          {error && (
            <div className="login-error-message">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <label className="login-field-label">
              Email Address
            </label>

            <input
  type="email"
  name="email"
  className="login-custom-input"
  placeholder="Enter your email"
  value={formData.email}
  onChange={handleChange}
  autoComplete="off"
  required
/>
            <label className="login-field-label">
              Password
            </label>

            <div className="login-password-wrap">
             <input
  type={showPassword ? 'text' : 'password'}
  name="password"
  className="login-custom-input"
  placeholder="Enter your password"
  value={formData.password}
  onChange={handleChange}
  autoComplete="new-password"
  required
/>

              <button
                type="button"
                className="login-show-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? 'HIDE' : 'SHOW'}
              </button>
            </div>

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? 'Signing In...' : 'Sign In →'}
            </button>
          </form>

          <p className="login-register">
            Don't have an account? <Link to="/register">Register</Link>
          </p>

          <div className="login-copyright">
            © 2026 Job Portal. All Rights Reserved.
          </div>
        </div>

      </div>
    </div>
  );
}

export default Login;
