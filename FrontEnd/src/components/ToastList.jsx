import { useCallback } from 'react';

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ width: 16, height: 16 }}>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function InfoIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 16, height: 16 }}>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ width: 14, height: 14 }}>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function FolderIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 16, height: 16 }}>
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
    </svg>
  );
}

export default function ToastList({ toasts, onRemove }) {
  const getIcon = useCallback((type) => {
    if (type === 'success') return { component: <CheckIcon />, cls: 'success' };
    if (type === 'folder') return { component: <FolderIcon />, cls: 'info' };
    return { component: <InfoIcon />, cls: 'info' };
  }, []);

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((toast) => {
        const icon = getIcon(toast.type);
        return (
          <div key={toast.id} className={`toast ${toast.exiting ? 'exit' : ''}`}>
            <div className={`toast-icon ${icon.cls}`}>{icon.component}</div>
            <div className="toast-content">
              <div className="toast-title">{toast.title}</div>
              <div className="toast-desc">
                {toast.desc}
                {toast.size != null && ` — ${formatBytes(toast.size)}`}
              </div>
              {toast.progress != null && (
                <div className="toast-progress">
                  <div
                    className="toast-progress-bar"
                    style={{ width: `${toast.progress}%` }}
                  />
                </div>
              )}
            </div>
            <button
              className="toast-close"
              onClick={() => onRemove(toast.id)}
              aria-label="Dismiss notification"
            >
              <XIcon />
            </button>
          </div>
        );
      })}
    </div>
  );
}
