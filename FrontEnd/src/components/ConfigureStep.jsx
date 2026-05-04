import { useState } from 'react';

export default function ConfigureStep({ onGenerateLink, onBack, isUploading }) {
  const [expiry, setExpiry] = useState('24 hours');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [oneTime, setOneTime] = useState(false);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const expiryOptions = ['1 hour', '24 hours', '3 days', '5 days'];

  return (
    <div className="flow-step configure-step" style={{ animation: 'float-in 0.4s var(--transition-spring) forwards' }}>
      <button className="back-btn" onClick={onBack} disabled={isUploading}>
        ← Back to upload
      </button>

      <div className="config-cards">
        <div className="config-card">
          <div className="config-header">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <span>EXPIRY TIME</span>
          </div>
          <div className="custom-select-container">
            <div 
              className={`custom-select-trigger ${isDropdownOpen ? 'open' : ''} ${isUploading ? 'disabled' : ''}`}
              onClick={() => !isUploading && setIsDropdownOpen(!isDropdownOpen)}
            >
              <span>{expiry}</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="dropdown-arrow">
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
            </div>
            
            {isDropdownOpen && !isUploading && (
              <div className="custom-select-menu">
                {expiryOptions.map((opt) => (
                  <div 
                    key={opt} 
                    className={`custom-select-option ${expiry === opt ? 'selected' : ''}`}
                    onClick={() => {
                      setExpiry(opt);
                      setIsDropdownOpen(false);
                    }}
                  >
                    <span>{opt}</span>
                    {expiry === opt && (
                      <svg viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="check-icon">
                        <polyline points="20 6 9 17 4 12"></polyline>
                      </svg>
                    )}
                  </div>
                ))}
              </div>
            )}
            
            {/* Invisible overlay to close dropdown when clicking outside */}
            {isDropdownOpen && (
              <div 
                className="dropdown-overlay" 
                onClick={() => setIsDropdownOpen(false)}
              ></div>
            )}
          </div>
        </div>

        <div className="config-card">
          <div className="config-header">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <polyline points="3 3 3 8 8 8" />
            </svg>
            <span>ONE-TIME DOWNLOAD</span>
          </div>
          <p className="config-desc">File is deleted immediately after the first successful download.</p>
          <label className={`custom-checkbox-wrapper ${isUploading ? 'disabled' : ''}`} htmlFor="one-time-checkbox">
            <input 
              type="checkbox" 
              id="one-time-checkbox" 
              className="custom-checkbox-input"
              checked={oneTime} 
              onChange={(e) => setOneTime(e.target.checked)} 
              disabled={isUploading}
            />
            <div className="custom-checkbox">
              <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </div>
            <span className="custom-checkbox-text">Enable one-time download</span>
          </label>
        </div>

        <div className="config-card">
          <div className="config-header">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            <span>PASSWORD PROTECTION</span>
          </div>
          <div className="password-input-wrapper">
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Leave blank for no password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="password-input"
              disabled={isUploading}
            />
            <button className="eye-btn" onClick={() => setShowPassword(!showPassword)} disabled={isUploading}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </button>
          </div>
          <div className="config-note">ⓘ No password — anyone with the link can download</div>
        </div>
      </div>

      <button 
        className={`premium-btn w-full mt-6 ${isUploading ? 'loading' : ''}`} 
        onClick={() => onGenerateLink({ expiry, oneTime, password })}
        disabled={isUploading}
      >
        Generate Share Link →
      </button>
      
      <style>{`
        .premium-btn.loading {
          opacity: 0.8;
          cursor: not-allowed;
        }
        .disabled {
          opacity: 0.6;
          pointer-events: none;
        }
      `}</style>
    </div>
  );
}
