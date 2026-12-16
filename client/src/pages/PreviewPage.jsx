
import { Link } from 'react-router-dom';
import { usePortfolio } from '../store/usePortfolio';

export default function PreviewPage() {
  const { portfolio } = usePortfolio();

  const profile = portfolio?.profile || {};

  const missingFields = [];

  if (!profile.fullName?.trim()) {
    missingFields.push('Full Name');
  }

  if (!profile.headline?.trim()) {
    missingFields.push('Headline');
  }

  const hasMissingFields = missingFields.length > 0;

  return (
    <main className="container py-4">
      <h1>Preview</h1>

      {hasMissingFields ? (
        <div
          className="alert alert-warning mt-4"
          role="alert"
        >
          <h2 className="h5">
            Your portfolio is incomplete
          </h2>

          <p>
            Please complete the following required fields
            before continuing:
          </p>

          <ul>
            {missingFields.map((field) => (
              <li key={field}>{field}</li>
            ))}
          </ul>

          <Link
            to="/builder/basics"
            className="btn btn-warning"
          >
            Complete Basic Information
          </Link>
        </div>
      ) : (
        <div className="alert alert-success mt-4">
          <h2 className="h5">Required information completed</h2>
          <p className="mb-0">
            Your portfolio has all required basic information.
          </p>
        </div>
      )}

      <Link to="/" className="btn btn-outline-secondary mt-3">
        Back to Home
      </Link>
    </main>
  );
}
