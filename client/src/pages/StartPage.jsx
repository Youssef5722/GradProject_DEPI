
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { usePortfolio } from '../store/usePortfolio.js';

export default function StartPage() {
  const { hasDraft, resetPortfolio } = usePortfolio();
  const [showConfirm, setShowConfirm] = useState(false);
  const navigate = useNavigate();

  function handleStartOver() {
    resetPortfolio();
    setShowConfirm(false);
    navigate('/templates');
  }

  return (
    <main className="container py-5">
      <h1>Start Your Portfolio</h1>

      <p>Choose how you want to create your portfolio.</p>

      {hasDraft && (
        <section className="border rounded p-4 mb-4">
          <h2>Continue where you left off</h2>

          <p>
            You have a saved portfolio. Would you like to continue
            editing it or start over?
          </p>

          <div className="d-flex flex-wrap gap-3">
            <Link to="/builder/basics" className="btn btn-primary">
              Continue
            </Link>

            <button
              type="button"
              className="btn btn-outline-danger"
              onClick={() => setShowConfirm(true)}
            >
              Start over
            </button>
          </div>
        </section>
      )}

      {showConfirm && (
        <div className="border border-danger rounded p-4 mb-4">
          <h3>Start a new portfolio?</h3>

          <p>
            This will permanently clear your saved portfolio.
            Are you sure you want to continue?
          </p>

          <div className="d-flex gap-3">
            <button
              type="button"
              className="btn btn-danger"
              onClick={handleStartOver}
            >
              Yes, start over
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowConfirm(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="d-flex flex-wrap gap-3">
        <Link to="/templates" className="btn btn-primary">
          Start From Scratch
        </Link>

        <Link to="/upload-cv" className="btn btn-outline-primary">
          Import PDF CV
        </Link>
      </div>
    </main>
  );
}
