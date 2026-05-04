import { useEffect, useRef, useCallback } from 'react';

/**
 * Peer avatars placed around the radar circle.
 * Positions are calculated based on index and total count.
 */

const DEVICE_EMOJIS = {
  phone: '📱',
  tablet: '📟',
  laptop: '💻',
  desktop: '🖥️',
};

// Mock peer data (in a real app, these come from WebRTC/WebSocket peer discovery)
const MOCK_PEERS = [
  { id: '1', name: 'iPhone Pro', type: 'phone' },
  { id: '2', name: 'MacBook Air', type: 'laptop' },
  { id: '3', name: 'iPad Mini', type: 'tablet' },
];

function PeerAvatar({ peer, index, total, radarRadius }) {
  // Distribute peers evenly on the radar ring at ~65% of radarRadius
  const angle = (index / total) * 2 * Math.PI - Math.PI / 2;
  const dist = radarRadius * 0.62;
  const x = Math.cos(angle) * dist;
  const y = Math.sin(angle) * dist;

  return (
    <div
      className="peer-avatar"
      title={`Send to ${peer.name}`}
      style={{
        transform: `translate(${x}px, ${y}px)`,
        left: '50%',
        top: '50%',
        marginLeft: '-30px',
        marginTop: '-30px',
      }}
    >
      <div className="peer-circle">{DEVICE_EMOJIS[peer.type] || '📡'}</div>
      <span className="peer-name">{peer.name}</span>
    </div>
  );
}

export default function RadarArea({ onUploadFile, onUploadFolder }) {
  const fileInputRef = useRef(null);
  const folderInputRef = useRef(null);
  const circleRef = useRef(null);

  const RADAR_RADIUS = 210; // half of 420px radar-area

  const handleFileClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFolderClick = useCallback(() => {
    folderInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback((e) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      onUploadFile(files);
      // ripple effect
      circleRef.current?.classList.add('active');
      setTimeout(() => circleRef.current?.classList.remove('active'), 800);
    }
    e.target.value = '';
  }, [onUploadFile]);

  const handleFolderChange = useCallback((e) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      onUploadFolder(files);
      circleRef.current?.classList.add('active');
      setTimeout(() => circleRef.current?.classList.remove('active'), 800);
    }
    e.target.value = '';
  }, [onUploadFolder]);

  return (
    <div className="radar-area">
      {/* Animated rings */}
      <div className="radar-ring" />
      <div className="radar-ring" />
      <div className="radar-ring" />
      <div className="radar-ring" />

      {/* Radar sweep */}
      <div className="radar-sweep" />

      {/* Peer avatars */}
      {/* 
      {MOCK_PEERS.map((peer, i) => (
        <PeerAvatar
          key={peer.id}
          peer={peer}
          index={i}
          total={MOCK_PEERS.length}
          radarRadius={RADAR_RADIUS}
        />
      ))}
      */}

      {/* Centre upload hub */}
      <div className="upload-hub">
        {/* File upload circle */}
        <div
          className="upload-circle"
          ref={circleRef}
          onClick={handleFileClick}
          role="button"
          tabIndex={0}
          aria-label="Click to upload files"
          onKeyDown={(e) => e.key === 'Enter' && handleFileClick()}
          id="upload-files-btn"
        >
          <div className="upload-circle-inner">
            {/* Upload icon */}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="16 16 12 12 8 16" />
              <line x1="12" y1="12" x2="12" y2="21" />
              <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
            </svg>
            <span className="upload-circle-label">Upload Files</span>
          </div>
        </div>

        {/* Upload Folder button */}
        <button
          className="upload-folder-btn"
          onClick={handleFolderClick}
          id="upload-folder-btn"
          aria-label="Upload a folder from your local device"
        >
          {/* Folder icon */}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
            <line x1="12" y1="11" x2="12" y2="17" />
            <line x1="9" y1="14" x2="15" y2="14" />
          </svg>
          Upload Folder
        </button>

        {/* Hidden inputs */}
        <input
          ref={fileInputRef}
          id="file-input"
          type="file"
          multiple
          className="hidden-input"
          onChange={handleFileChange}
          aria-hidden="true"
        />
        <input
          ref={folderInputRef}
          id="folder-input"
          type="file"
          // These attributes enable folder selection in Chrome/Edge
          webkitdirectory=""
          mozdirectory=""
          directory=""
          multiple
          className="hidden-input"
          onChange={handleFolderChange}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
