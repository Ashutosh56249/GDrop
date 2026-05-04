/**
 * InfoModal — "About AirShare" overlay
 */

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ width: 18, height: 18 }}>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

export default function InfoModal({ onClose }) {
  return (
    <div
      className="modal-backdrop"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title" id="modal-title">About GDrop</span>
          <button className="btn-icon" onClick={onClose} aria-label="Close modal">
            <XIcon />
          </button>
        </div>

        <div className="modal-body">
          <p>
            <strong>GDrop</strong> lets you instantly share files with anyone using a secure, temporary link — no accounts, no hassle, no waiting.
          </p>
          <p>
            Upload your file, set a password or expiry if needed, and share the link. Your files are stored securely and accessible only on your terms.
          </p>

          <ul className="feature-list">
            <li>
              <span className="feature-icon">⚡</span>
              Instant file sharing — upload and share in seconds
            </li>
            <li>
              <span className="feature-icon">🔐</span>
              Password protection — control who can access your files
            </li>
            <li>
              <span className="feature-icon">⏳</span>
              Auto-expiry links — files disappear after a set time
            </li>
            <li>
              <span className="feature-icon">🔥</span>
              One-time download — files delete after first access
            </li>
            <li>
              <span className="feature-icon">☁️</span>
              Cloud-powered (S3) — fast, reliable, scalable storage
            </li>
            <li>
              <span className="feature-icon">🌐</span>
              Works anywhere — no installation required
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
