import { useState, useRef, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';

export default function ShareStep({ config, files, onReset, link }) {
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedPassword, setCopiedPassword] = useState(false);
  const [email, setEmail] = useState('');
  const menuRef = useRef(null);
  
  const mockLink = link || 'https://gdrop.io/d/AArResUY';
  
  const generateShareMessage = () => {
    let msg = `✨ I've securely shared ${files.length} file${files.length !== 1 ? 's' : ''} with you! 🚀\n\n`;
    msg += `⏳ Expires: ${config.expiry}\n`;
    if (config.oneTime) {
      msg += `🔥 Warning: This is a one-time link! It will self-destruct after downloading.\n`;
    }
    if (config.password) {
      msg += `🔒 Password: ${config.password}\n`;
    }
    msg += `\n📥 Download here:\n`;
    return msg;
  };

  const shareText = generateShareMessage();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowShareMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(mockLink);
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
      setShowShareMenu(false);
    }, 2000);
  };

  const handleCopyPassword = () => {
    navigator.clipboard.writeText(config.password);
    setCopiedPassword(true);
    setTimeout(() => {
      setCopiedPassword(false);
      setShowShareMenu(false);
    }, 2000);
  };

  const handleWhatsApp = () => {
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + mockLink)}`, '_blank');
    setShowShareMenu(false);
  };

  const handleFacebook = () => {
    // Facebook Messenger doesn't support pre-filled text via simple URL parameters.
    // Copy the text to the clipboard so the user can easily paste it.
    navigator.clipboard.writeText(shareText + mockLink);
    window.open('https://www.messenger.com/', '_blank');
    setShowShareMenu(false);
  };

  const handleInstagram = () => {
    // Instagram doesn't support pre-filled text via URL parameters for DMs.
    // Copy the text to the clipboard so the user can easily paste it.
    navigator.clipboard.writeText(shareText + mockLink);
    window.open('https://www.instagram.com/direct/inbox/', '_blank');
    setShowShareMenu(false);
  };

  const handleEmailShare = () => {
    if (!email) return;
    
    const subject = `Files shared with you via GDrop`;
    
    let body = `I've securely shared ${files.length} file(s) with you via GDrop.\r\n\r\n`;
    body += `Expires: ${config.expiry}\r\n`;
    
    if (config.oneTime) {
      body += `Note: This is a one-time link and will expire immediately after the first download.\r\n`;
    }
    
    if (config.password) {
      body += `Password: ${config.password}\r\n`;
    }
    
    body += `\r\nDownload your files here:\r\n${mockLink}`;

    // Use Gmail web compose link instead of mailto: which fails without a default desktop client
    const gmailLink = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email.trim())}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    
    window.open(gmailLink, '_blank');
  };

  return (
    <div className="flow-step share-step" style={{ animation: 'float-in 0.4s var(--transition-spring) forwards' }}>
      
      <div className="success-icon-wrapper">
        <div className="success-circle">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
      </div>

      <h1 className="share-title">Ready to Share</h1>
      <div className="share-subtitle">
        {files.length} file{files.length !== 1 ? 's' : ''} · Expires {config.expiry}
      </div>

      <div className="share-blocks">
        <div className="qr-block">
          {/* Actual QR Code in white block */}
          <div className="qr-placeholder" style={{ padding: '8px', background: '#fff', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <QRCodeSVG value={mockLink} size={104} />
          </div>
        </div>

        <div className="link-details-block">
          <div className="link-box">
            <input type="text" readOnly value={mockLink} />
            
            <div className="share-menu-container" ref={menuRef}>
              <button className="copy-btn share-toggle-btn" onClick={() => setShowShareMenu(!showShareMenu)}>
                SHARE ▾
              </button>
              
              {showShareMenu && (
                <div className="share-dropdown">
                  <button onClick={handleWhatsApp}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
                    WhatsApp
                  </button>
                  <button onClick={handleFacebook}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
                    Facebook
                  </button>
                  <button onClick={handleInstagram}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
                    Instagram
                  </button>
                  <div className="share-divider"></div>
                  <button onClick={handleCopyLink}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                    {copied ? 'Copied!' : 'Copy Link'}
                  </button>
                  {config.password && (
                    <button onClick={handleCopyPassword}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                      {copiedPassword ? 'Copied!' : 'Copy Password'}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="badges-row">
            <span className="badge badge-green">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
              {config.expiry}
            </span>
            <span className="badge badge-green">
              {files.length} file{files.length !== 1 ? 's' : ''}
            </span>
            {config.oneTime && (
              <span className="badge badge-red">
                🔥 One-time
              </span>
            )}
            {config.password && (
              <span className="badge badge-purple">
                🔒 Password
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="email-block">
        <div className="email-header">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></svg>
          <span>SEND VIA EMAIL</span>
        </div>
        <div className="email-input-wrapper">
          <input 
            type="email" 
            placeholder="recipient@email.com" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button className="neon-btn-purple" onClick={handleEmailShare}>Send</button>
        </div>
        <div className="email-note">
          ⚠ Sending via email breaks end-to-end encryption
        </div>
      </div>

      <button className="reset-btn" onClick={onReset}>
        ⮌ Upload New Files
      </button>

    </div>
  );
}
