
import { useState } from 'react';

import Dashboard from './Dashboard';
import Profile from './Profile';
import Jobs from './Jobs';
import MyApplications from './MyApplications';
import MyInterviews from './MyInterviews';

function JobSeekerDashboard() {

  const [activeSection, setActiveSection] = useState('dashboard');

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'profile', label: 'My Profile' },
    { id: 'jobs', label: 'Search Jobs' },
    { id: 'applications', label: 'My Applications' },
    { id: 'interviews', label: 'My Interviews' }
  ];

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const renderSection = () => {

    switch (activeSection) {

      case 'dashboard':
        return (
          <Dashboard
            onMyApplications={() => setActiveSection('applications')}
            onMyInterviews={() => setActiveSection('interviews')}
          />
        );

      case 'profile':
        return (
          <Profile
            onBack={() => setActiveSection('dashboard')}
          />
        );

      case 'jobs':
        return (
          <Jobs
            onBack={() => setActiveSection('dashboard')}
          />
        );

      case 'applications':
        return (
          <MyApplications
            onBack={() => setActiveSection('dashboard')}
          />
        );

      case 'interviews':
        return (
          <MyInterviews
            onBack={() => setActiveSection('dashboard')}
          />
        );

      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="container-fluid mt-4 mb-5">

      <div className="row">

        {/* Sidebar */}

        <div className="col-md-3 col-lg-2 mb-4">

          <div className="card shadow-sm">

            <div className="card-header bg-primary text-white">
              <h5 className="mb-0">Job Seeker Menu</h5>
            </div>

            <div className="list-group list-group-flush">

              {menuItems.map((item) => (

                <button
                  key={item.id}
                  type="button"
                  className={`list-group-item list-group-item-action ${
                    activeSection === item.id
                      ? 'active'
                      : ''
                  }`}
                  onClick={() => setActiveSection(item.id)}
                >
                  {item.label}
                </button>

              ))}

            </div>

          </div>

          <div className="card shadow-sm mt-3">

            <div className="card-body">

              <h6 className="text-muted">Logged in as</h6>

              <strong>{user.fullName || 'Job Seeker'}</strong>

              <p className="text-muted mb-0 small">
                {user.email || ''}
              </p>

            </div>

          </div>

        </div>

        {/* Main Content */}

        <div className="col-md-9 col-lg-10">

          <div className="card shadow-sm">

            <div className="card-body">

              {renderSection()}

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}

export default JobSeekerDashboard;
