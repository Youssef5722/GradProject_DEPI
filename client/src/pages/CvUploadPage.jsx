import { FileText, UploadCloud } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { extractCv, MAX_CV_BYTES } from '../api/cv.js';
import { getErrorMessage, isApiError } from '../api/errors.js';

export default function CvUploadPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const abortControllerRef = useRef(null);

  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [loadingMessage, setLoadingMessage] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  useEffect(
    () => () => {
      abortControllerRef.current?.abort();
    },
    []
  );

  const validateFile = (selectedFile) => {
    setError('');

    if (!selectedFile) return;

    const hasPdfExtension = selectedFile.name.toLowerCase().endsWith('.pdf');
    const isPdf =
      hasPdfExtension && (!selectedFile.type || selectedFile.type === 'application/pdf');

    if (!isPdf) {
      setFile(null);
      setError('Only valid PDF files (.pdf) are supported for CV import.');
      return;
    }

    if (selectedFile.size <= 0) {
      setFile(null);
      setError('Please select a non-empty PDF file.');
      return;
    }

    if (selectedFile.size > MAX_CV_BYTES) {
      setFile(null);
      setError('This PDF is over the 5 MB limit. Please choose a smaller PDF file.');
      return;
    }

    setFile(selectedFile);
  };

  const handleFileChange = (event) => {
    validateFile(event.target.files?.[0]);
    event.target.value = '';
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    if (!loading) setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);

    if (loading) return;

    const droppedFile = event.dataTransfer.files?.[0];
    validateFile(droppedFile);
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select your CV first.');
      return;
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setLoading(true);
    setError('');
    setLoadingMessage('Reading your experience...');

    const messageTimer = setTimeout(() => {
      setLoadingMessage('Finding your projects and skills...');
    }, 2000);

    try {
      const result = await extractCv(file, { signal: controller.signal });

      if (!result) {
        throw new Error('No data was extracted from your CV.');
      }

      navigate('/review-cv', {
        state: {
          cvData: result,
        },
      });
    } catch (err) {
      if (isApiError(err) && err.code === 'CANCELLED') {
        return;
      }
      setError(getErrorMessage(err));
    } finally {
      clearTimeout(messageTimer);
      abortControllerRef.current = null;
      setLoading(false);
      setLoadingMessage('');
    }
  };

  const handleCancelUpload = () => {
    abortControllerRef.current?.abort();
  };

  const handleTryAgain = () => {
    setError('');
    setLoadingMessage('');
  };

  const handleFillManually = () => {
    navigate('/templates');
  };

  return (
    <main className="container py-5">
      <div className="mx-auto" style={{ maxWidth: '650px' }}>
        <div className="text-center mb-4">
          <span className="pill mb-3">AI Resume Import</span>
          <h1 className="mb-2 serif">Upload Your CV</h1>
          <p className="text-muted">
            Upload your PDF CV and let PortfolioGenie extract your information automatically.
          </p>
        </div>

        <div
          className={`cv-dropzone mt-4 p-5 text-center rounded ${
            isDragging ? 'cv-dropzone-active' : ''
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          style={{
            border: `2px dashed ${isDragging ? '#80583d' : '#d6c4b0'}`,
            background: isDragging ? 'rgba(168, 117, 79, 0.1)' : 'var(--card, #fcfaf6)',
            borderRadius: '20px',
            cursor: loading ? 'not-allowed' : 'pointer',
            transition: 'border-color 0.2s ease, background-color 0.2s ease',
          }}
          onClick={() => {
            if (!loading) fileInputRef.current?.click();
          }}
        >
          <div className="mb-3 d-flex justify-content-center">
            <span
              className="d-inline-flex align-items-center justify-content-center rounded-4"
              style={{
                width: '64px',
                height: '64px',
                background: 'var(--sand, #f0e5d7)',
                color: 'var(--chocolate, #62432f)',
              }}
            >
              <UploadCloud className="size-8" />
            </span>
          </div>

          <h5>Drag &amp; Drop your CV here</h5>

          <p className="text-muted mb-3">Or choose a PDF file from your device</p>

          <button
            type="button"
            className="btn btn-outline-primary"
            disabled={loading}
            onClick={(event) => {
              event.stopPropagation();
              fileInputRef.current?.click();
            }}
          >
            Browse PDF
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleFileChange}
            disabled={loading}
            hidden
          />

          <p className="small text-muted mt-3 mb-0">PDF files only (max 5 MB)</p>
        </div>

        {file && (
          <div className="card mt-3 p-3 d-flex flex-row justify-content-between align-items-center">
            <div className="d-flex align-items-center gap-3 min-w-0">
              <FileText className="size-5 shrink-0" style={{ color: '#62432f' }} />
              <div className="min-w-0">
                <strong className="d-block small">Selected file</strong>
                <p className="mb-0 text-truncate">{file.name}</p>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-sm btn-outline-danger"
              disabled={loading}
              onClick={() => {
                setFile(null);
                setError('');
              }}
            >
              Remove
            </button>
          </div>
        )}

        {loading && (
          <div className="alert alert-info mt-3 d-flex justify-content-between align-items-center gap-3">
            <div>
              <div className="d-flex align-items-center gap-2">
                <div className="spinner-border spinner-border-sm" role="status" />
                <strong>{loadingMessage}</strong>
              </div>
              <p className="mb-0 mt-2 small">Please wait while we analyze your CV.</p>
            </div>

            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              onClick={handleCancelUpload}
            >
              Cancel
            </button>
          </div>
        )}

        {error && !loading && (
          <div className="alert alert-danger mt-3" role="alert">
            <strong>Upload failed</strong>
            <p className="mb-3">{error}</p>

            <button type="button" className="btn btn-outline-danger me-2" onClick={handleTryAgain}>
              Try Again
            </button>

            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={handleFillManually}
            >
              Fill Manually
            </button>
          </div>
        )}

        <button
          type="button"
          className="btn btn-primary w-100 mt-3"
          onClick={handleUpload}
          disabled={!file || loading}
        >
          {loading ? 'Analyzing CV...' : 'Upload and Extract CV'}
        </button>

        <p className="text-muted text-center small mt-3">
          Your extracted information will be available for review before being added to your
          portfolio.
        </p>
      </div>
    </main>
  );
}
