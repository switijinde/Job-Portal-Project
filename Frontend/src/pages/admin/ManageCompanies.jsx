
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

function ManageCompanies() {
  const navigate = useNavigate();

  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const response = await api.get('/api/companies');
        setCompanies(response.data);
      } catch (err) {
        console.error('Companies Error:', err);
        setError('Unable to load companies.');
      } finally {
        setLoading(false);
      }
    };

    fetchCompanies();
  }, []);

  return (
    <div className="container mt-4 mb-5">

      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Manage Companies</h2>

        <button
          className="btn btn-secondary"
          onClick={() => navigate('/admin-dashboard')}
        >
          Back to Dashboard
        </button>
      </div>

      {loading && <p>Loading companies...</p>}

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {!loading && !error && (
        <>
          <h5 className="mb-3">
            Total Companies: {companies.length}
          </h5>

          {companies.length === 0 ? (
            <div className="alert alert-info">
              No companies found.
            </div>
          ) : (
            <div className="row g-4">
              {companies.map((company) => (
                <div className="col-md-6 col-lg-4" key={company.id}>
                  <div className="card shadow-sm h-100">
                    <div className="card-body">

                      <h5 className="card-title text-primary">
                        {company.companyName}
                      </h5>

                      <hr />

                      <p>
                        <strong>Company ID:</strong> {company.id}
                      </p>

                      <p>
                        <strong>Location:</strong>{' '}
                        {company.location || 'Not available'}
                      </p>

                      <p>
                        <strong>Description:</strong>{' '}
                        {company.description || 'Not available'}
                      </p>

                      <p>
                        <strong>Recruiter ID:</strong>{' '}
                        {company.recruiterId}
                      </p>

                      <p>
                        <strong>Website:</strong>{' '}
                        {company.website ? (
                          <a
                            href={company.website}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Visit Website
                          </a>
                        ) : (
                          'Not available'
                        )}
                      </p>

                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

    </div>
  );
}

export default ManageCompanies;
