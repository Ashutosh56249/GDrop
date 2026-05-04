import React from 'react';

function formatBytes(bytes, decimals = 2) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

export default function UploadProgressModal({ files, progress }) {
  return (
    <div className="upload-modal-overlay">
      <div className="upload-modal">
        <div className="upload-modal-header">
          <div className="logo-icon animated-logo" style={{ width: 32, height: 32, margin: 0 }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="18" cy="5" r="3" className="node node-1" />
              <circle cx="6" cy="12" r="3" className="node node-2" />
              <circle cx="18" cy="19" r="3" className="node node-3" />
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" className="link link-1" />
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" className="link link-2" />
            </svg>
          </div>
          <span className="logo-text" style={{ fontSize: '1.5rem', color: '#fff' }}>GDrop</span>
        </div>

        <div className="upload-files-list">
          {files.map((file, idx) => (
            <div key={idx} className="upload-file-item">
              <span className="file-name" title={file.name}>{file.name}</span>
              <span className="file-size">{formatBytes(file.size)}</span>
              
              <div className="progress-bar-container">
                <div 
                  className="progress-bar-fill" 
                  style={{ width: `${Math.round(progress)}%` }}
                ></div>
                <span className="progress-text">{Math.round(progress)}%</span>
              </div>
            </div>
          ))}
        </div>

        <div className="upload-footer">
          <svg className="spinner" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="2" style={{ animation: 'spin 1s linear infinite', width: '24px', height: '24px' }}>
            <path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83" strokeLinecap="round"></path>
          </svg>
          <div>
            <div style={{ fontWeight: 600 }}>Hold tight!</div>
            <div style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>Uploading your files...</div>
          </div>
        </div>
      </div>

      <style>{`
        .upload-modal-overlay {
          position: fixed;
          top: 0; left: 0; right: 0; bottom: 0;
          background: rgba(15, 23, 42, 0.7);
          backdrop-filter: blur(8px);
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
          animation: fade-in 0.3s ease forwards;
        }
        
        .upload-modal {
          background: var(--color-surface);
          border: 1px solid var(--color-border);
          border-radius: 16px;
          padding: 2rem;
          width: 90%;
          max-width: 500px;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
          animation: float-in 0.4s var(--transition-spring) forwards;
        }

        .upload-modal-header {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-bottom: 2rem;
          padding-bottom: 1rem;
          border-bottom: 1px solid var(--color-border);
        }

        .upload-files-list {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .upload-file-item {
          display: grid;
          grid-template-columns: 1fr auto 120px;
          align-items: center;
          gap: 1rem;
        }

        .file-name {
          font-weight: 500;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .file-size {
          color: var(--color-text-muted);
          font-size: 0.9rem;
        }

        .progress-bar-container {
          height: 36px;
          border-radius: 6px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid var(--color-border);
          position: relative;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .progress-bar-fill {
          position: absolute;
          top: 0; left: 0; bottom: 0;
          background: rgba(139, 92, 246, 0.2);
          border-right: 1px solid var(--color-primary);
          transition: width 0.2s ease-out;
        }

        .progress-text {
          position: relative;
          z-index: 1;
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--color-primary);
        }

        .upload-footer {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1rem;
          text-align: center;
          padding-top: 1rem;
          border-top: 1px solid var(--color-border);
        }
        
        @media (max-width: 480px) {
          .upload-file-item {
            grid-template-columns: 1fr auto;
            grid-template-rows: auto auto;
          }
          .progress-bar-container {
            grid-column: 1 / -1;
            margin-top: 0.5rem;
          }
        }
      `}</style>
    </div>
  );
}
