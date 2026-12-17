import { useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function DownloadSuccessModal({ fileName, editStep = 'basics', onClose }) {
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose?.();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="pg-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="download-success-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose?.();
        }
      }}
    >
      <div className="pg-modal-card">
        <h2 id="download-success-title" className="h4 mb-2">
          Your portfolio is ready!
        </h2>

        <p className="mb-3">
          Downloaded <code>{fileName}</code>. This single self-contained HTML file works in any
          browser — even offline.
        </p>

        <div className="pg-modal-tips mb-4">
          <h3 className="h6 mb-2">How to publish it for free</h3>
          <ul className="mb-0 ps-3 small">
            <li>
              <strong>Netlify Drop:</strong> Drag and drop <code>{fileName}</code> (rename to{' '}
              <code>index.html</code>) onto Netlify Drop to get an instant live link.
            </li>
            <li>
              <strong>GitHub Pages:</strong> Rename the file to <code>index.html</code>, push it to
              a repository, and enable Pages in Settings.
            </li>
          </ul>
        </div>

        <div className="d-flex flex-wrap justify-content-end gap-2">
          <button type="button" className="btn btn-outline-secondary" onClick={onClose}>
            Close
          </button>

          <Link to={`/builder/${editStep}`} className="btn btn-primary" onClick={onClose}>
            Edit again
          </Link>
        </div>
      </div>
    </div>
  );
}
