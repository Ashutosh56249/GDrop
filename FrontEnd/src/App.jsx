import { useState, useCallback, useEffect, useRef } from 'react';
import AnimatedBackground from './components/AnimatedBackground';
import RadarArea from './components/RadarArea';
import Stepper from './components/Stepper';
import ConfigureStep from './components/ConfigureStep';
import ShareStep from './components/ShareStep';
import ToastList from './components/ToastList';
import InfoModal from './components/InfoModal';
import UploadProgressModal from './components/UploadProgressModal';

// ─── Icon helpers ────────────────────────────────────────────────────────────

function LogoIcon() {
  return (
    <div className="logo-icon animated-logo">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="18" cy="5" r="3" className="node node-1" />
        <circle cx="6" cy="12" r="3" className="node node-2" />
        <circle cx="18" cy="19" r="3" className="node node-3" />
        <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" className="link link-1" />
        <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" className="link link-2" />
      </svg>
    </div>
  );
}

function InfoIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 18, height: 18 }}>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}

function CloudUploadIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: 64, height: 64 }}>
      <polyline points="16 16 12 12 8 16" />
      <line x1="12" y1="12" x2="12" y2="21" />
      <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
    </svg>
  );
}

// ─── Toast utilities ─────────────────────────────────────────────────────────

let toastIdCounter = 0;

function createToast(data) {
  return { id: ++toastIdCounter, exiting: false, ...data };
}

// ─── App ─────────────────────────────────────────────────────────────────────

export default function App() {
  const [toasts, setToasts] = useState([]);
  const [showInfo, setShowInfo] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const dragCounter = useRef(0);
  
  // New flow states
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [shareConfig, setShareConfig] = useState(null);
  const [downloadLink, setDownloadLink] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // ── Toast management ──────────────────────────────────────────────────────

  const addToast = useCallback((data) => {
    const toast = createToast(data);
    setToasts((prev) => [...prev, toast]);

    // Auto-remove after delay (with exit animation)
    const delay = data.type === 'folder' ? 6000 : 4500;
    setTimeout(() => {
      setToasts((prev) =>
        prev.map((t) => (t.id === toast.id ? { ...t, exiting: true } : t))
      );
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== toast.id));
      }, 400);
    }, delay);

    return toast.id;
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, exiting: true } : t))
    );
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 400);
  }, []);

  // Simulate a progress toast
  const simulateUpload = useCallback((title, desc, size) => {
    const id = createToast({});
    id.id; // satisfy lint

    let progress = 0;
    const toastData = createToast({ title, desc, size, progress, type: 'info' });
    const tid = toastData.id;
    setToasts((prev) => [...prev, toastData]);

    const interval = setInterval(() => {
      progress += Math.random() * 18 + 8;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);

        // Update to complete
        setToasts((prev) =>
          prev.map((t) =>
            t.id === tid
              ? { ...t, progress: 100, type: 'success', title: '✓ ' + title, desc: 'Transfer complete!' }
              : t
          )
        );

        // Auto-remove after 2.5s
        setTimeout(() => {
          setToasts((prev) =>
            prev.map((t) => (t.id === tid ? { ...t, exiting: true } : t))
          );
          setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== tid));
          }, 400);
        }, 2500);
      } else {
        setToasts((prev) =>
          prev.map((t) => (t.id === tid ? { ...t, progress } : t))
        );
      }
    }, 200);
  }, []);

  // ── File upload handlers ──────────────────────────────────────────────────

  const handleUploadFile = useCallback((files) => {
    setSelectedFiles(files);
    setCurrentStep(2);
  }, []);

  const handleUploadFolder = useCallback((files) => {
    if (files.length === 0) return;
    setSelectedFiles(files);
    setCurrentStep(2);
  }, []);
  
  // ── Configuration handlers ────────────────────────────────────────────────
  
  const handleGenerateLink = useCallback(async (config) => {
    if (selectedFiles.length === 0) {
      setShareConfig(config);
      setCurrentStep(3);
      return;
    }

    setIsUploading(true);

    const formData = new FormData();
    formData.append("file", selectedFiles[0]);
    
    let expiryMinutes = 1440;
    if (config.expiry === '1 hour') expiryMinutes = 60;
    else if (config.expiry === '3 days') expiryMinutes = 4320;
    else if (config.expiry === '5 days') expiryMinutes = 7200;

    formData.append("expiryMinutes", expiryMinutes);
    formData.append("oneTime", config.oneTime);
    if (config.password) {
      formData.append("password", config.password);
    }

    try {
      setUploadProgress(0);
      
      const responseText = await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', '/api/files/upload', true);
        
        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            const percentComplete = (event.loaded / event.total) * 100;
            setUploadProgress(percentComplete);
          }
        };

        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve(xhr.responseText);
          } else {
            reject(new Error('Upload failed'));
          }
        };

        xhr.onerror = () => reject(new Error('Upload failed'));
        xhr.send(formData);
      });
      
      const text = responseText;
      const linkMatch = text.match(/Link: (.*)/);
      let url = linkMatch ? linkMatch[1] : text;
      
      // Make URL absolute using the current domain
      if (url.startsWith('/')) {
        url = window.location.origin + url;
      }
      
      setDownloadLink(encodeURI(url));
      setShareConfig(config);
      setCurrentStep(3);
    } catch (error) {
      console.error('Upload error:', error);
      // Fallback to next step so UI isn't broken
      setShareConfig(config);
      setCurrentStep(3);
    } finally {
      setIsUploading(false);
    }
  }, [selectedFiles]);
  
  const handleResetFlow = useCallback(() => {
    setCurrentStep(1);
    setSelectedFiles([]);
    setShareConfig(null);
  }, []);

  // ── Drag and drop ─────────────────────────────────────────────────────────

  useEffect(() => {
    const onDragEnter = (e) => {
      e.preventDefault();
      dragCounter.current++;
      if (dragCounter.current === 1) setIsDragging(true);
    };
    const onDragLeave = (e) => {
      e.preventDefault();
      dragCounter.current--;
      if (dragCounter.current === 0) setIsDragging(false);
    };
    const onDragOver = (e) => { e.preventDefault(); };
    const onDrop = (e) => {
      e.preventDefault();
      setIsDragging(false);
      dragCounter.current = 0;

      const items = Array.from(e.dataTransfer.items || []);
      const files = [];

      // Flatten DataTransfer items
      for (const item of items) {
        if (item.kind === 'file') {
          const file = item.getAsFile();
          if (file) files.push(file);
        }
      }

      if (files.length > 0) handleUploadFile(files);
    };

    document.addEventListener('dragenter', onDragEnter);
    document.addEventListener('dragleave', onDragLeave);
    document.addEventListener('dragover', onDragOver);
    document.addEventListener('drop', onDrop);

    return () => {
      document.removeEventListener('dragenter', onDragEnter);
      document.removeEventListener('dragleave', onDragLeave);
      document.removeEventListener('dragover', onDragOver);
      document.removeEventListener('drop', onDrop);
    };
  }, [handleUploadFile]);

  // ─────────────────────────────────────────────────────────────────────────

  return (
    <>
      <AnimatedBackground />

      <div className="app">
        {/* Header */}
        <header className="header">
          <a href="/" className="logo" aria-label="GDrop home">
            <LogoIcon />
            <span className="logo-text">GDrop</span>
          </a>

          <div className="header-actions">
            <div className="status-dot" title="Connected to local network" />
            <button
              className="btn-icon"
              onClick={() => setShowInfo(true)}
              aria-label="About GDrop"
              id="info-btn"
              title="About GDrop"
            >
              <InfoIcon />
            </button>
          </div>
        </header>

        {/* Main */}
        <main className="main">
          <Stepper currentStep={currentStep} />
          
          {currentStep === 1 && (
            <div style={{ animation: 'float-in 0.4s var(--transition-spring) forwards' }}>
              <RadarArea
                onUploadFile={handleUploadFile}
                onUploadFolder={handleUploadFolder}
              />
              <div className="tagline">
                <h1>
                  The smarter way to{' '}
                  <span>share files.</span>
                </h1>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <ConfigureStep 
              onGenerateLink={handleGenerateLink}
              onBack={() => setCurrentStep(1)} 
              isUploading={isUploading}
            />
          )}

          {currentStep === 3 && (
            <ShareStep 
              config={shareConfig} 
              files={selectedFiles} 
              link={downloadLink}
              onReset={handleResetFlow} 
            />
          )}
        </main>

        {/* Developer Footer */}
        <footer className="developer-footer">
          Developed by <span className="dev-name">Ashutosh Patel</span>
        </footer>

      </div>

      {isUploading && (
        <UploadProgressModal 
          files={selectedFiles} 
          progress={uploadProgress} 
        />
      )}

      {/* Drag-over overlay */}
      {isDragging && (
        <div className="drag-overlay">
          <div className="drag-overlay-text">
            <CloudUploadIcon />
            <span>Drop files to share</span>
          </div>
        </div>
      )}

      {/* Toast notifications */}
      <ToastList toasts={toasts} onRemove={removeToast} />

      {/* Info modal */}
      {showInfo && <InfoModal onClose={() => setShowInfo(false)} />}
    </>
  );
}
