
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

import JobSeekerDashboard from './pages/jobseeker/JobSeekerDashboard';

import RecruiterDashboard from './pages/recruiter/RecruiterDashboard';
import CreateCompany from './pages/recruiter/CreateCompany';
import AddJob from './pages/recruiter/AddJob';
import MyJobs from './pages/recruiter/MyJobs';
import EditJob from './pages/recruiter/EditJob';
import RecruiterApplications from './pages/recruiter/RecruiterApplications';
import RecruiterManageInterviews from './pages/recruiter/ManageInterviews';

import AdminDashboard from './pages/admin/AdminDashboard';
import ManageJobs from './pages/admin/ManageJobs';
import ManageUsers from './pages/admin/ManageUsers';
import ManageCompanies from './pages/admin/ManageCompanies';
import ManageApplications from './pages/admin/ManageApplications';
import AdminManageInterviews from './pages/admin/ManageInterviews';

import Navbar from './components/Navbar';

function App() {

  return (
    <BrowserRouter>

      <Navbar />

      <Routes>

        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Job Seeker Single Page Dashboard */}

        <Route
          path="/job-seeker-dashboard"
          element={<JobSeekerDashboard />}
        />

        {/* Old Job Seeker Routes Redirect */}

        <Route
          path="/dashboard"
          element={<Navigate to="/job-seeker-dashboard" replace />}
        />

        <Route
          path="/jobs"
          element={<Navigate to="/job-seeker-dashboard" replace />}
        />

        <Route
          path="/my-applications"
          element={<Navigate to="/job-seeker-dashboard" replace />}
        />

        <Route
          path="/profile"
          element={<Navigate to="/job-seeker-dashboard" replace />}
        />

        <Route
          path="/my-interviews"
          element={<Navigate to="/job-seeker-dashboard" replace />}
        />

        {/* Recruiter Routes */}

        <Route
          path="/recruiter-dashboard"
          element={<RecruiterDashboard />}
        />

        <Route
          path="/recruiter/jobs"
          element={<MyJobs />}
        />

        <Route
          path="/recruiter/jobs/add"
          element={<AddJob />}
        />

        <Route
          path="/recruiter/jobs/edit/:id"
          element={<EditJob />}
        />

        <Route
          path="/recruiter/jobs/:jobId/applications"
          element={<RecruiterApplications />}
        />

        <Route
          path="/recruiter/interviews"
          element={<RecruiterManageInterviews />}
        />

        <Route
          path="/recruiter/company/create"
          element={<CreateCompany />}
        />

        {/* Admin Routes */}

        <Route
          path="/admin-dashboard"
          element={<AdminDashboard />}
        />

        <Route
          path="/admin/jobs"
          element={<ManageJobs />}
        />

        <Route
          path="/admin/users"
          element={<ManageUsers />}
        />

        <Route
          path="/admin/companies"
          element={<ManageCompanies />}
        />

        <Route
          path="/admin/applications"
          element={<ManageApplications />}
        />

        <Route
          path="/admin/interviews"
          element={<AdminManageInterviews />}
        />

      </Routes>

    </BrowserRouter>
  );
}

export default App;
