
import React, { useEffect, useState } from 'react';
import api from '../../services/api';

import MyJobs from './MyJobs';
import AddJob from './AddJob';
import EditJob from './EditJob';
import RecruiterApplications from './RecruiterApplications';
import ManageInterviews from './ManageInterviews';
import CreateCompany from './CreateCompany';

function RecruiterDashboard() {
  const [activeSection, setActiveSection] = useState('dashboard');

  const [dashboard, setDashboard] = useState(null);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedJobId, setSelectedJobId] = useState(null);
  const [editJobId, setEditJobId] = useState(null);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError('');

      const user = JSON.parse(localStorage.getItem('user'));

      if (!user || !user.userId || user.role !== 'RECRUITER') {
        setError('Please login with a Recruiter account.');
        return;
      }

      const profileResponse = await api.get(
        `/api/recruiter-profiles/user/${user.userId}`
      );

      const recruiterProfile = profileResponse.data;

      let companyData;

      try {
        const companyResponse = await api.get(
          `/api/companies/recruiter/${recruiterProfile.id}`
        );

        companyData = companyResponse.data;
        setCompany(companyData);

      } catch (err) {
        if (err.response?.status === 404) {
          setCompany(null);
          setDashboard(null);
          return;
        }

        throw err;
      }

      try {
        const dashboardResponse = await api.get(
          `/api/recruiter/dashboard/${companyData.id}`
        );

        setDashboard(dashboardResponse.data);

      } catch (err) {
        if (err.response?.status === 404) {
          setDashboard(null);
        } else {
          throw err;
        }
      }

    } catch (err) {
      console.error('Recruiter Dashboard Error:', err);

      setError(
        err.response?.data?.message ||
        'Unable to load recruiter dashboard.'
      );

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const dashboardCards = [
    { title: 'Total Jobs', value: dashboard?.totalCompanyJobs ?? 0 },
    { title: 'Pending Jobs', value: dashboard?.pendingJobs ?? 0 },
    { title: 'Approved Jobs', value: dashboard?.approvedJobs ?? 0 },
    { title: 'Rejected Jobs', value: dashboard?.rejectedJobs ?? 0 },
    { title: 'Total Applications', value: dashboard?.totalApplications ?? 0 },
    {
      title: 'Shortlisted Candidates',
      value: dashboard?.shortlistedCandidates ?? 0
    },
    {
      title: 'Upcoming Interviews',
      value: dashboard?.upcomingInterviews ?? 0
    }
  ];

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'bi-speedometer2' },
    { id: 'company', label: 'Company Profile', icon: 'bi-building' },
    { id: 'jobs', label: 'My Jobs', icon: 'bi-briefcase' },
    { id: 'addJob', label: 'Add Job', icon: 'bi-plus-circle' },
    {
      id: 'interviews',
      label: 'Manage Interviews',
      icon: 'bi-calendar-check'
    }
  ];

  const handleJobSuccess = async () => {
    setActiveSection('jobs');
    await fetchDashboard();
  };

  const handleCompanySuccess = async () => {
    await fetchDashboard();
    setActiveSection('company');
  };

  const renderContent = () => {
    switch (activeSection) {

      case 'company':
        return company ? (
          <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h3 className="fw-bold mb-0">Company Profile</h3>

              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => setActiveSection('dashboard')}
              >
                Back to Dashboard
              </button>
            </div>

            <div className="card shadow-sm border-0">
              <div className="card-body">

                {company.logo && (
                  <img
                    src={company.logo}
                    alt="Company Logo"
                    style={{
                      maxWidth: '120px',
                      maxHeight: '100px',
                      objectFit: 'contain'
                    }}
                    className="mb-3"
                  />
                )}

                <h4 className="fw-bold">{company.companyName}</h4>

                <p>
                  {company.description || 'No description provided.'}
                </p>

                <p>
                  <strong>Location:</strong> {company.location}
                </p>

                {company.website && (
                  <p>
                    <strong>Website:</strong>{' '}
                    <a
                      href={company.website}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {company.website}
                    </a>
                  </p>
                )}

                <button
                  type="button"
                  className="btn btn-warning me-2"
                  onClick={() => setActiveSection('editCompany')}
                >
                  Edit Company Profile
                </button>

                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setActiveSection('jobs')}
                >
                  Go to My Jobs
                </button>

              </div>
            </div>
          </div>
        ) : (
          <CreateCompany
            onBack={() => setActiveSection('dashboard')}
            onSuccess={handleCompanySuccess}
          />
        );

      case 'editCompany':
        return (
          <CreateCompany
            company={company}
            onBack={() => setActiveSection('company')}
            onSuccess={handleCompanySuccess}
          />
        );

      case 'jobs':
        return (
          <MyJobs
            onAddJob={() => setActiveSection('addJob')}
            onEditJob={(id) => {
              setEditJobId(id);
              setActiveSection('editJob');
            }}
            onViewApplications={(id) => {
              setSelectedJobId(id);
              setActiveSection('applications');
            }}
          />
        );

      case 'addJob':
        return (
          <AddJob
            onBack={() => setActiveSection('jobs')}
            onSuccess={handleJobSuccess}
          />
        );

      case 'editJob':
        return (
          <EditJob
            jobId={editJobId}
            onBack={() => setActiveSection('jobs')}
            onSuccess={handleJobSuccess}
          />
        );

      case 'applications':
        return (
          <RecruiterApplications
            jobId={selectedJobId}
            onBack={() => setActiveSection('jobs')}
          />
        );

      case 'interviews':
        return (
          <ManageInterviews
            onBack={() => setActiveSection('dashboard')}
          />
        );

      default:
        return (
          <>
            <h3 className="fw-bold mb-2">Recruiter Dashboard</h3>

            <p className="text-muted">
              Welcome! Manage your company jobs and applications here.
            </p>

            {!company ? (
              <div className="alert alert-warning">
                <h5>Company Profile Not Found</h5>

                <p>Please create your company profile first.</p>

                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setActiveSection('company')}
                >
                  Create Company Profile
                </button>
              </div>
            ) : (
              <div className="card shadow-sm border-0 mb-4">
                <div className="card-body">

                  <h5 className="fw-bold">{company.companyName}</h5>

                  <p className="text-muted mb-1">
                    {company.location}
                  </p>

                  {company.website && (
                    <a
                      href={company.website}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Visit Company Website
                    </a>
                  )}

                  <div className="mt-3">
                    <button
                      type="button"
                      className="btn btn-outline-primary btn-sm"
                      onClick={() => setActiveSection('company')}
                    >
                      View Company Profile
                    </button>
                  </div>

                </div>
              </div>
            )}

            <div className="row g-3">
              {dashboardCards.map((card, index) => (
                <div className="col-md-6 col-lg-4" key={index}>
                  <div className="card shadow-sm border-0 h-100">
                    <div className="card-body">
                      <h6 className="text-muted">{card.title}</h6>
                      <h3 className="fw-bold text-primary">
                        {card.value}
                      </h3>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        );
    }
  };

  if (loading) {
    return (
      <div className="container mt-5 text-center">
        <div className="spinner-border text-primary" />
        <p className="mt-2">Loading recruiter dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mt-4">
        <div className="alert alert-danger">{error}</div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={fetchDashboard}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="container-fluid mt-4 mb-5">
      <div className="row">

        <div className="col-md-3 col-lg-2 mb-3">
          <div className="card shadow-sm border-0">
            <div className="card-body p-2">

              <h5 className="fw-bold text-center py-3">
                Recruiter Panel
              </h5>

              {menuItems.map(item => (
                <button
                  key={item.id}
                  type="button"
                  className={`btn w-100 text-start mb-2 ${
                    activeSection === item.id
                      ? 'btn-primary'
                      : 'btn-light'
                  }`}
                  onClick={() => setActiveSection(item.id)}
                >
                  <i className={`${item.icon} me-2`} />
                  {item.label}
                </button>
              ))}

            </div>
          </div>
        </div>

        <div className="col-md-9 col-lg-10">
          <div className="card shadow-sm border-0">
            <div className="card-body p-4">
              {renderContent()}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

export default RecruiterDashboard;
