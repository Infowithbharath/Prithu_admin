import React, { useState, useRef, useCallback, useEffect } from 'react';
import './App.css';
import prithuLogo from './assets/prithulogo.png';

// --- CONSTANTS ---
const APP_PALETTES = [
  ['#1e5a78', '#0f3a4d'],
  ['#7c3aed', '#4c1d95'],
  ['#059669', '#064e3b'],
  ['#db2777', '#831843'],
  ['#2563eb', '#1e3a8a'],
  ['#d97706', '#78350f'],
  ['#4b5563', '#111827'],
];

const SOCIAL_ICONS = {
  fb: <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"></path></svg>,
  ig: <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.649.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.765-2.618 6.98-6.98.058-1.28.072-1.689.072-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.98-6.98-1.281-.059-1.689-.073-4.948-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"></path></svg>,
  tw: <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path></svg>,
  in: <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"></path></svg>
};

const SCREEN_W = 375;
const SCREEN_H = 680;
const CARD_WIDTH = SCREEN_W - 20; // 355px

function App() {
  const [activeTab, setActiveTab] = useState('design');
  const [media, setMedia] = useState(null);
  const [mediaDimensions, setMediaDimensions] = useState({ w: CARD_WIDTH, h: 400 }); // Rendered dimensions
  const [zoom, setZoom] = useState(1);
  const [selection, setSelection] = useState(null);
  const [animKey, setAnimKey] = useState(0); // For restarting animations on video loop


  // Overlay Elements
  const [elements, setElements] = useState([
    { id: 'logo', type: 'logo', x: CARD_WIDTH - 50, y: 15, w: 35, h: 35, visible: true },
    { id: 'avatar', type: 'avatar', x: 15, y: 250, w: 90, h: 120, visible: true },
  ]);

  // Footer Config
  const [footer, setFooter] = useState({
    colors: APP_PALETTES[0],
    visible: true
  });

  // Data
  const [details, setDetails] = useState({
    name: 'Bharath Kumar',
    email: 'bharath@example.com',
    phone: '+91 987 654 3210',
    caption: '',
    category: 'For You'
  });

  const fileRef = useRef(null);
  const dragRef = useRef({ active: false });

  // Video Refs for Sync
  const mainVideoRef = useRef(null);
  const bgVideoRef = useRef(null);
  const audioRef = useRef(null);



  // --- MODAL STATE ---
  const [modalVisible, setModalVisible] = useState(false);
  const [tempMedia, setTempMedia] = useState(null);

  // --- UPLOAD STATE ---
  const [showTypeSelect, setShowTypeSelect] = useState(false);
  const [uploadType, setUploadType] = useState('image'); // 'image' or 'video'
  const fileInputRef = useRef(null);

  // --- DIMENSIONS ---
  const CARD_HEIGHT = 400; // Fixed Height as requested

  // (Function kept for compatibility but returns fixed height)
  const calculateMediaHeight = (naturalW, naturalH) => {
    return CARD_HEIGHT;
  };

  const handleUploadClick = () => {
    setShowTypeSelect(true);
  };

  const selectType = (type) => {
    setUploadType(type);
    setShowTypeSelect(false);
    setTimeout(() => {
      if (fileInputRef.current) {
        fileInputRef.current.accept = type === 'video' ? 'video/*' : 'image/*';
        fileInputRef.current.click();
      }
    }, 100);
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      // For now, let's process the first file for formatting simulation
      // In a real bulk upload features, we'd loop through them.
      // The user asked for "multiple images and videos", so we enable logic to at least RECEIVE them.

      const file = files[0]; // Currently previewing the first one only for editing
      const url = URL.createObjectURL(file);
      const isVideo = file.type.startsWith('video');

      // Helper to prepare data
      const prepareMedia = (w, h) => {
        setTempMedia({
          url,
          type: isVideo ? 'video' : 'image',
          naturalW: w,
          naturalH: h,
          file,
          allFiles: files // Store all files for eventual upload
        });
        setModalVisible(true);
        if (fileInputRef.current) fileInputRef.current.value = '';
      };

      if (isVideo) {
        const video = document.createElement('video');
        video.src = url;
        video.onloadedmetadata = () => prepareMedia(video.videoWidth, video.videoHeight);
      } else {
        const img = new Image();
        img.src = url;
        img.onload = () => prepareMedia(img.naturalWidth, img.naturalHeight);
      }
    }
  };

  // --- PROJECT STATE ---
  const [projectFiles, setProjectFiles] = useState([]);
  const [activeFileId, setActiveFileId] = useState(null);

  // Helper to get initial default state for a new file
  const getInitialElements = (w, h) => [
    { id: 'logo', type: 'logo', x: w - 50, y: 15, w: 35, h: 35, visible: true },
    { id: 'avatar', type: 'avatar', x: 15, y: h - 100, w: 90, h: 120, visible: true },
  ];

  const confirmMobileEdit = () => {
    if (tempMedia && tempMedia.allFiles) {
      const timestamp = Date.now();
      const files = tempMedia.allFiles.map((f, i) => ({
        id: `proj-${timestamp}-${i}`,
        url: URL.createObjectURL(f),
        type: f.type.startsWith('video') ? 'video' : 'image',
        file: f,
        status: 'pending', // 'pending' | 'edited'
        designState: null // Will store { elements, footer, mediaDimensions }
      }));

      setProjectFiles(files);

      // Load the first one immediately
      if (files.length > 0) {
        loadProjectFile(files[0]);
      }

      setActiveTab('design');
      // Reset anim key on new load
      setAnimKey(0);
    }
    setModalVisible(false);
    setTempMedia(null);
  };

  const loadProjectFile = (fileObj) => {
    setActiveFileId(fileObj.id);

    // If this file already has a saved design state, restore it
    if (fileObj.designState) {
      setMedia({
        ...fileObj,
        naturalW: fileObj.designState.naturalW,
        naturalH: fileObj.designState.naturalH,
        audioUrl: fileObj.designState.audioUrl,
        audioName: fileObj.designState.audioName,
        naturalH: fileObj.designState.naturalH,
        audioUrl: fileObj.designState.audioUrl,
        audioName: fileObj.designState.audioName,
        audioFile: fileObj.designState.audioFile,
        audioCrop: fileObj.designState.audioCrop || { start: 0, end: 0, duration: 0 } // Restore crop state
      });
      setMediaDimensions(fileObj.designState.mediaDimensions);
      setElements(fileObj.designState.elements);
      setFooter(fileObj.designState.footer);
      setAnimKey(0); // Reset anims
      return;
    }

    // Otherwise, load it as fresh
    const img = new Image();
    const video = document.createElement('video');

    const finishLoad = (w, h) => {
      const renderedH = calculateMediaHeight(w, h);
      setMedia({
        ...fileObj,
        naturalW: w,
        naturalH: h
      });
      setMediaDimensions({ w: CARD_WIDTH, h: renderedH });

      // RESET elements for this new file specifically
      setElements(getInitialElements(CARD_WIDTH, renderedH));
      // Keep footer consistent or reset depending on preference? Let's keep current footer settings as user might want consistency, 
      // OR reset. User said "previous image also changing", implying shared state is bad.
      // But usually settings like palette usually persist. The positioning (avatar y) definitely needs reset.
      // Let's rely on getInitialElements to fix positions.
    };

    if (fileObj.type === 'video') {
      video.src = fileObj.url;
      video.onloadedmetadata = () => finishLoad(video.videoWidth, video.videoHeight);
    } else {
      img.src = fileObj.url;
      img.onload = () => finishLoad(img.naturalWidth, img.naturalHeight);
    }
  };

  const saveCurrentDesign = () => {
    if (!activeFileId) return;

    // 1. Mark current as edited AND SAVE STATE
    const updatedFiles = projectFiles.map(f =>
      f.id === activeFileId ? {
        ...f,
        status: 'edited',
        designState: {
          elements: elements,
          footer: footer,
          mediaDimensions: mediaDimensions,
          naturalW: media.naturalW,
          naturalH: media.naturalH,
          audioUrl: media.audioUrl,
          audioName: media.audioName,
          audioUrl: media.audioUrl,
          audioName: media.audioName,
          audioFile: media.audioFile,
          audioCrop: media.audioCrop // Save crop state
        }
      } : f
    );
    setProjectFiles(updatedFiles);

    // 2. Determine Next Step
    // If we are RE-EDITING a file that was already done/in preview, we likely want to go back to preview directly
    // unless there are still pending items.
    // Let's verify if there are any PENDING items left.
    const remainingPending = updatedFiles.find(f => f.status === 'pending');

    // If we have pending items, go to next pending.
    if (remainingPending) {
      loadProjectFile(remainingPending);
    } else {
      // If no pending items (we just re-edited a complete item, or finished the last item), go to Preview
      setWebPreviewFiles(updatedFiles);
      setDeletedFiles([]);
      setMedia(null);
      setActiveFileId(null);
      setViewMode('web-preview');
    }
  };

  const cancelUpload = () => {
    setModalVisible(false);
    setTempMedia(null);
  };

  // --- DRAG ENGINE ---
  const startDrag = (e, action, id, extra = null) => {
    e.stopPropagation(); e.preventDefault();
    const clientX = e.clientX; const clientY = e.clientY;
    const elMatch = elements.find(x => x.id === id);
    if (!elMatch) return;
    setSelection(id);
    dragRef.current = { active: true, action, handle: extra, id, startX: clientX, startY: clientY, initialObj: { ...elMatch } };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  };

  const onMove = useCallback((e) => {
    if (!dragRef.current.active) return;
    const { action, handle, id, startX, startY, initialObj } = dragRef.current;
    const dx = e.clientX - startX; const dy = e.clientY - startY;
    if (action === 'move') {
      setElements(prev => prev.map(el => el.id === id ? { ...el, x: initialObj.x + dx, y: initialObj.y + dy } : el));
    } else if (action === 'resize') {
      let { x, y, w, h } = initialObj;
      if (handle.includes('e')) w += dx;
      if (handle.includes('w')) { x += dx; w -= dx; }
      if (handle.includes('s')) h += dy;
      if (handle.includes('n')) { y += dy; h -= dy; }
      if (w < 20) w = 20; if (h < 20) h = 20;
      setElements(prev => prev.map(el => el.id === id ? { ...el, x, y, w, h } : el));
    }
  }, []);

  const onUp = useCallback(() => {
    dragRef.current.active = false;
    document.removeEventListener('mousemove', onMove);
    document.removeEventListener('mouseup', onUp);
  }, [onMove]);

  const renderResizers = (id) => (
    <>
      {['nw', 'ne', 'sw', 'se', 'n', 's', 'e', 'w'].map(h => (
        <div key={h} className={`resizer ${h}`} onMouseDown={(e) => startDrag(e, 'resize', id, h)} />
      ))}
    </>
  );

  // --- VIEW MODE STATE ---
  const [viewMode, setViewMode] = useState('studio'); // 'studio' | 'web-preview'
  const [webPreviewFiles, setWebPreviewFiles] = useState([]);
  const [deletedFiles, setDeletedFiles] = useState([]);

  const confirmWebDirect = () => {
    // Generate previews for all files
    if (tempMedia && tempMedia.allFiles) {
      const processed = tempMedia.allFiles.map((f, index) => ({
        id: `file-${Date.now()}-${index}`,
        url: URL.createObjectURL(f),
        type: f.type.startsWith('video') ? 'video' : 'image',
        file: f,
        status: 'pending'
      }));
      setWebPreviewFiles(processed);
      setProjectFiles(processed); // Sync project files too just in case they want to edit later
      setDeletedFiles([]);
      setViewMode('web-preview');
    }
    setModalVisible(false);
    setTempMedia(null);
  };

  // --- SCHEDULE STATE ---
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleTime, setScheduleTime] = useState('');
  const [isScheduleEnabled, setIsScheduleEnabled] = useState(false);

  const handleDeletePreview = (id) => {
    const fileToDelete = webPreviewFiles.find(f => f.id === id);
    if (fileToDelete) {
      setWebPreviewFiles(prev => prev.filter(f => f.id !== id));
      setDeletedFiles(prev => [...prev, fileToDelete]);
    }
  };

  const handleRestorePreview = (id) => {
    const fileToRestore = deletedFiles.find(f => f.id === id);
    if (fileToRestore) {
      setDeletedFiles(prev => prev.filter(f => f.id !== id));
      setWebPreviewFiles(prev => [...prev, fileToRestore]);
    }
  };

  const handleEditPreview = (id) => {
    // Find the file in our project files (or recreate it if missing)
    const fileToEdit = webPreviewFiles.find(f => f.id === id);
    if (fileToEdit) {
      // If we came from direct web, projectFiles might be out of sync or empty, check sync
      if (projectFiles.length === 0) setProjectFiles(webPreviewFiles);

      loadProjectFile(fileToEdit);
      setViewMode('studio');
      setActiveTab('design');
    }
  };

  const handlePostToWeb = () => {
    if (webPreviewFiles.length === 0) {
      alert("⚠️ No files to publish!");
      return;
    }
    // Open Schedule Modal instead of direct alert
    setShowScheduleModal(true);
  };

  const confirmPublish = (isScheduled) => {
    let message = `✅ Publishing ${webPreviewFiles.length} item(s) to Web!`;
    if (isScheduled) {
      if (!scheduleTime) return alert("Please select a date and time!");
      message = `⏰ Scheduled ${webPreviewFiles.length} item(s) for ${new Date(scheduleTime).toLocaleString()}`;
    }

    alert(message);
    // In real app, this would upload `webPreviewFiles` + scheduleTime to backend

    // Reset
    setShowScheduleModal(false);
    setIsScheduleEnabled(false);
    setScheduleTime('');
    setMedia(null);
    setActiveFileId(null);
    setProjectFiles([]);
    setWebPreviewFiles([]);
    setDeletedFiles([]);
    setViewMode('studio');
    if (fileRef.current) fileRef.current.value = '';
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleBackToStudio = () => {
    // If we are in preview, going back usually means going to upload.
    // BUT if we simply want to go back to edit mode, we can just set mode studio.
    // However, user implies 'Preview' is the final step.
    // Let's just clear.
    setViewMode('studio');
    setWebPreviewFiles([]);
    setDeletedFiles([]);
    setMedia(null);
    setProjectFiles([]);
  };

  if (viewMode === 'web-preview') {
    return (
      <div className="studio-container" style={{ background: '#121212' }}>
        <header className="studio-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button onClick={handleBackToStudio} style={{ fontSize: 20 }}>←</button>
            <div className="brand">Web Preview</div>
          </div>
          <button className="publish-btn" onClick={handlePostToWeb}>Post Now ({webPreviewFiles.length})</button>
        </header>

        <div style={{ display: 'flex', height: 'calc(100vh - 50px)' }}>

          {/* LEFT SIDE: Active Preview */}
          <div style={{ flex: 1, padding: 40, overflowY: 'auto', borderRight: '1px solid #333' }}>
            <h2 style={{ color: 'white', marginBottom: 10 }}>Ready to Publish</h2>
            <p style={{ color: '#888', fontSize: 13, marginBottom: 30 }}>These items will be posted to the feed.</p>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
              gap: 20
            }}>
              {webPreviewFiles.map((item) => (
                <div key={item.id} style={{ position: 'relative', background: '#1f1f1f', borderRadius: 8, overflow: 'hidden', border: '1px solid #333', minHeight: 250 }}>
                  {/* Delete Button */}
                  <button
                    onClick={() => handleDeletePreview(item.id)}
                    style={{
                      position: 'absolute', top: 8, right: 8,
                      background: 'rgba(0,0,0,0.6)', color: 'white',
                      border: 'none', borderRadius: '50%', width: 30, height: 30,
                      cursor: 'pointer', zIndex: 10, display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }} title="Delete">
                    ✕
                  </button>

                  {/* Edit Button */}
                  <button
                    onClick={() => handleEditPreview(item.id)}
                    style={{
                      position: 'absolute', top: 8, right: 45,
                      background: 'rgba(37, 99, 235, 0.9)', color: 'white',
                      border: 'none', borderRadius: '50%', width: 30, height: 30,
                      cursor: 'pointer', zIndex: 10, display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }} title="Edit Design">
                    ✏️
                  </button>

                  <PreviewCard item={item} />
                </div>
              ))}
            </div>
            {webPreviewFiles.length === 0 && <div style={{ color: '#555', marginTop: 50, textAlign: 'center' }}>No items ready. Restore from trash or go back to upload.</div>}
          </div>

          {/* RIGHT SIDE: Trash / Restore */}
          <div style={{ width: 320, background: '#1a1a1a', padding: 20, overflowY: 'auto', borderLeft: '1px solid #333' }}>
            <h3 style={{ color: '#aaa', fontSize: 14, textTransform: 'uppercase', marginBottom: 20 }}>🗑️ Trash ({deletedFiles.length})</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
              {deletedFiles.map((item) => (
                <div key={item.id} style={{ display: 'flex', gap: 10, background: '#252525', padding: 10, borderRadius: 6 }}>
                  <div style={{ width: 60, height: 60, background: 'black', borderRadius: 4, overflow: 'hidden' }}>
                    {item.type === 'video' ? (
                      <video src={item.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <img src={item.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" />
                    )}
                  </div>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                    <div style={{ fontSize: 12, color: '#ccc', marginBottom: 5 }}>Removed</div>
                    <button
                      onClick={() => handleRestorePreview(item.id)}
                      style={{
                        background: '#2563eb', color: 'white', border: 'none',
                        padding: '4px 10px', borderRadius: 4, fontSize: 11, cursor: 'pointer', alignSelf: 'flex-start'
                      }}
                    >
                      Restore ↺
                    </button>
                  </div>
                </div>
              ))}
              {deletedFiles.length === 0 && <div style={{ color: '#444', fontSize: 12, fontStyle: 'italic' }}>Trash is empty</div>}
            </div>

          </div>
        </div>

        {/* --- SCHEDULE MODAL (DUPLICATED FOR PREVIEW MODE) --- */}
        {showScheduleModal && (
          <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: 400 }}>
              <div className="modal-title">Publish Options</div>

              <div style={{ marginBottom: 20, color: '#ccc', fontSize: 13 }}>
                When do you want to publish these <b>{webPreviewFiles.length}</b> posts?
              </div>

              <div style={{ background: '#2a2a2a', padding: 15, borderRadius: 8, border: '1px solid #444' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 15 }}>
                  <span style={{ fontSize: 14, color: 'white' }}>Schedule Post?</span>
                  <div
                    onClick={() => setIsScheduleEnabled(!isScheduleEnabled)}
                    style={{
                      width: 40, height: 20, background: isScheduleEnabled ? '#2563eb' : '#444',
                      borderRadius: 10, position: 'relative', cursor: 'pointer', transition: 'background 0.2s'
                    }}
                  >
                    <div style={{
                      width: 16, height: 16, background: 'white', borderRadius: '50%',
                      position: 'absolute', top: 2, left: isScheduleEnabled ? 22 : 2,
                      transition: 'left 0.2s'
                    }} />
                  </div>
                </div>

                {!isScheduleEnabled ? (
                  <button
                    className="modal-btn btn-primary"
                    style={{ padding: 12, fontSize: 16, width: '100%' }}
                    onClick={() => confirmPublish(false)}
                  >
                    🚀 Post Immediately
                  </button>
                ) : (
                  <div className="fade-in">
                    <label style={{ display: 'block', marginBottom: 8, fontSize: 12, color: '#aaa', textAlign: 'left' }}>Select Date & Time</label>
                    <input
                      type="datetime-local"
                      min={new Date().toISOString().slice(0, 16)}
                      value={scheduleTime}
                      onChange={(e) => setScheduleTime(e.target.value)}
                      style={{
                        width: '100%', padding: 10, background: '#121212',
                        border: '1px solid #333', color: 'white', borderRadius: 4,
                        fontSize: 14, marginBottom: 10, colorScheme: 'dark'
                      }}
                    />
                    <button
                      className="modal-btn btn-secondary"
                      style={{ width: '100%', opacity: scheduleTime ? 1 : 0.5, background: '#2563eb', border: 'none' }}
                      disabled={!scheduleTime}
                      onClick={() => confirmPublish(true)}
                    >
                      ⏰ Schedule Post
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div style={{ marginTop: 20 }}>
              <button className="modal-btn btn-ghost" onClick={() => setShowScheduleModal(false)}>Cancel</button>
            </div>
          </div>
        )}

      </div>
    );
  }

  return (
    <div className="studio-container">
      <header className="studio-header">
        <div className="brand">🛡️ Prithu Post Admin</div>
        <button className="publish-btn" disabled={!media} onClick={() => alert("Published via Mobile Logic!")}>Publish (Mobile)</button>
      </header>
      <div className="workspace">
        <div className="left-sidebar">
          <div className="sidebar-tabs">
            <div className={`tab ${activeTab === 'design' ? 'active' : ''}`} onClick={() => setActiveTab('design')}>Design</div>
            <div className={`tab ${activeTab === 'content' ? 'active' : ''}`} onClick={() => setActiveTab('content')}>Preview Data</div>
          </div>
          <div className="sidebar-content">
            {activeTab === 'design' ? (
              <>
                {/* --- PROJECT GALLERY --- */}
                {projectFiles.length > 0 && (
                  <div style={{ marginBottom: 20 }}>
                    {/* 1. PENDING FILES */}
                    <div className="widget-title">Pending ({projectFiles.filter(f => f.status === 'pending').length})</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 20 }}>
                      {projectFiles.filter(f => f.status === 'pending').map(f => (
                        <div
                          key={f.id}
                          onClick={() => loadProjectFile(f)}
                          style={{
                            width: 60, height: 60,
                            borderRadius: 6, overflow: 'hidden',
                            border: activeFileId === f.id ? '2px solid #2563eb' : '1px solid #444',
                            cursor: 'pointer', opacity: activeFileId === f.id ? 1 : 0.6
                          }}
                        >
                          {f.type === 'video' ? <video src={f.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <img src={f.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                        </div>
                      ))}
                      {/* Add More Button (Show here if pending exists or empty) */}
                      <div
                        onClick={handleUploadClick}
                        style={{
                          width: 60, height: 60,
                          borderRadius: 6, border: '1px dashed #555',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          cursor: 'pointer', fontSize: 20, color: '#666'
                        }}>+</div>
                    </div>

                    {/* 2. COMPLETED FILES */}
                    {projectFiles.some(f => f.status === 'edited') && (
                      <>
                        <div className="widget-title" style={{ color: '#059669' }}>Completed ✅</div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                          {projectFiles.filter(f => f.status === 'edited').map(f => (
                            <div
                              key={f.id}
                              onClick={() => loadProjectFile(f)}
                              style={{
                                width: 60, height: 60,
                                borderRadius: 6, overflow: 'hidden',
                                border: activeFileId === f.id ? '2px solid #059669' : '1px solid #059669',
                                cursor: 'pointer', opacity: activeFileId === f.id ? 1 : 0.6,
                                position: 'relative'
                              }}
                            >
                              <div style={{ position: 'absolute', top: 0, right: 0, background: '#059669', width: 15, height: 15, fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', zIndex: 2 }}>✓</div>
                              {f.type === 'video' ? <video src={f.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <img src={f.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                            </div>
                          ))}
                        </div>
                      </>
                    )}

                    {/* ACTION BUTTONS */}
                    {activeFileId && (
                      // Show button if pending OR if currently re-editing a completed file (status is 'edited')
                      // We can check if the current file exists in projectFiles
                      (() => {
                        const currentF = projectFiles.find(f => f.id === activeFileId);
                        if (!currentF) return null;

                        const isPending = currentF.status === 'pending';
                        const isReEditing = currentF.status === 'edited';

                        if (isPending || isReEditing) {
                          return (
                            <button
                              className="publish-btn"
                              style={{ width: '100%', marginTop: 15, background: isPending ? '#2563eb' : '#059669', padding: '10px 0' }}
                              onClick={saveCurrentDesign}
                            >
                              {isPending ? 'Save & Next ➔' : 'Update & Return ↩'}
                            </button>
                          );
                        }
                        return null;
                      })()
                    )}
                  </div>
                )}

                <div className="widget-title">Media Config</div>
                {!projectFiles.length && (
                  <div className="upload-box" onClick={handleUploadClick}>
                    {media ? (media.type === 'video' ? '🎬 Video Loaded' : <img src={media.url} className="mini-preview" alt="" />) : <span>+ Upload</span>}
                  </div>
                )}
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                  multiple
                />
                <div className="widget-title" style={{ marginTop: 20 }}>Overlays</div>
                {elements.map(el => (
                  <div key={el.id} className="layer-row" onClick={() => setSelection(el.id)}>
                    <input type="checkbox" checked={el.visible} onChange={() => setElements(p => p.map(x => x.id === el.id ? { ...x, visible: !x.visible } : x))} onClick={e => e.stopPropagation()} />
                    <span style={{ marginLeft: 8 }}>{el.type === 'avatar' ? 'Dynamic User Pic' : (el.type === 'logo' ? 'Prithu Logo' : el.type)}</span>
                  </div>
                ))}

                {/* AUDIO UPLOAD (Only for Images) */}
                {media && media.type === 'image' && (
                  <div style={{ marginTop: 20 }}>
                    <div className="widget-title">Background Music</div>
                    <div style={{
                      border: '1px dashed #555', borderRadius: 8, padding: 10,
                      display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', background: '#222'
                    }} onClick={() => document.getElementById('audio_upload').click()}>
                      <div style={{ fontSize: 20 }}>🎵</div>
                      <div style={{ flex: 1, fontSize: 12, color: '#ccc', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {media.audioName || "Select Audio File"}
                      </div>
                      {media.audioUrl && <div style={{ color: '#ef4444', padding: 5 }} onClick={(e) => { e.stopPropagation(); setMedia(m => ({ ...m, audioUrl: null, audioName: null, audioFile: null })); }}>✕</div>}
                    </div>
                    <input
                      id="audio_upload"
                      type="file"
                      accept="audio/*"
                      style={{ display: 'none' }}
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          const url = URL.createObjectURL(file);
                          // Initialize with empty crop until metadata loads
                          setMedia(prev => ({
                            ...prev,
                            audioUrl: url,
                            audioName: file.name,
                            audioFile: file,
                            audioCrop: { start: 0, end: 0, duration: 0 }
                          }));
                        }
                      }}
                    />

                    {/* AUDIO TRIMMER UI */}
                    {media.audioUrl && media.audioCrop && media.audioCrop.duration > 0 && (
                      <div style={{ marginTop: 15, background: '#252525', padding: 10, borderRadius: 6, border: '1px solid #444' }}>
                        <div className="widget-title" style={{ marginBottom: 5 }}>✂️ Trim Audio</div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#aaa', marginBottom: 5 }}>
                          <span>Start: {media.audioCrop.start.toFixed(1)}s</span>
                          <span style={{ color: '#fff', fontWeight: 'bold' }}>Duration: {(media.audioCrop.end - media.audioCrop.start).toFixed(1)}s</span>
                          <span>End: {media.audioCrop.end.toFixed(1)}s</span>
                        </div>

                        <div style={{ marginBottom: 10 }}>
                          <label style={{ fontSize: 10, color: '#888' }}>Start Time</label>
                          <input
                            type="range"
                            min="0"
                            max={media.audioCrop.duration}
                            step="0.1"
                            value={media.audioCrop.start}
                            onChange={(e) => {
                              const newStart = parseFloat(e.target.value);
                              if (newStart < media.audioCrop.end) {
                                setMedia(prev => ({ ...prev, audioCrop: { ...prev.audioCrop, start: newStart } }));
                                if (audioRef.current) audioRef.current.currentTime = newStart;
                              }
                            }}
                            style={{ width: '100%', cursor: 'pointer' }}
                          />
                        </div>

                        <div>
                          <label style={{ fontSize: 10, color: '#888' }}>End Time</label>
                          <input
                            type="range"
                            min="0"
                            max={media.audioCrop.duration}
                            step="0.1"
                            value={media.audioCrop.end}
                            onChange={(e) => {
                              const newEnd = parseFloat(e.target.value);
                              if (newEnd > media.audioCrop.start) {
                                setMedia(prev => ({ ...prev, audioCrop: { ...prev.audioCrop, end: newEnd } }));
                              }
                            }}
                            style={{ width: '100%', cursor: 'pointer' }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}
                {/* ANIMATION CONTROL (Only for Avatar) */}
                {selection && elements.find(x => x.id === selection)?.type === 'avatar' && (
                  <div style={{ marginTop: 20 }}>
                    <div className="widget-title">Entry Animation</div>
                    <div style={{
                      display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5, maxWidth: 100
                    }}>
                      {['nw', 'n', 'ne', 'w', 'none', 'e', 'sw', 's', 'se'].map(dir => (
                        <div
                          key={dir}
                          onClick={() => setElements(prev => prev.map(el => el.id === selection ? { ...el, animDir: dir === 'none' ? null : dir } : el))}
                          style={{
                            width: 30, height: 30, background: '#222',
                            border: elements.find(x => x.id === selection).animDir === (dir === 'none' ? null : dir) ? '1px solid #2563eb' : '1px solid #444',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontSize: 10
                          }}
                        >
                          {dir === 'none' ? '🚫' : '➤'}
                        </div>
                      ))}
                    </div>

                    {/* Speed Control */}
                    <div style={{ marginTop: 10, display: 'flex', gap: 5 }}>
                      {[
                        { label: 'Slow', val: '2.5s' },
                        { label: 'Medium', val: '1.5s' },
                        { label: 'Fast', val: '0.5s' }
                      ].map(s => (
                        <div
                          key={s.label}
                          onClick={() => setElements(prev => prev.map(el => el.id === selection ? { ...el, animSpeed: s.val } : el))}
                          style={{
                            flex: 1, padding: '4px 0', textAlign: 'center', fontSize: 10,
                            background: '#222', cursor: 'pointer',
                            border: (elements.find(x => x.id === selection).animSpeed || '0.8s') === s.val ? '1px solid #2563eb' : '1px solid #444',
                            borderRadius: 4
                          }}
                        >
                          {s.label}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="widget-title" style={{ marginTop: 20 }}>Footer Theme</div>
                <div className="palette-grid">
                  {APP_PALETTES.map((c, i) => <div key={i} className={`color-swatch ${footer.colors[0] === c[0] ? 'active' : ''}`} style={{ background: `linear-gradient(135deg, ${c[0]},${c[1]})` }} onClick={() => setFooter(f => ({ ...f, colors: c }))} />)}
                </div>
              </>
            ) : (
              <>
                <div className="widget-title">Simulator</div>
                <div style={{ fontSize: 11, color: '#888', marginBottom: 15, lineHeight: 1.4 }}>
                  <b>Note:</b> In the actual mobile app, these details (Name, Photo, Phone) are automatically replaced by the <b>viewing user's</b> information. <br /><br />
                  Use these fields to test how the layout handles different text lengths.
                </div>
                <div className="form-group"><label>Simulated Name</label><input value={details.name} onChange={e => setDetails({ ...details, name: e.target.value })} /></div>
                <div className="form-group"><label>Simulated Email</label><input value={details.email} onChange={e => setDetails({ ...details, email: e.target.value })} /></div>
                <div className="form-group"><label>Simulated Phone</label><input value={details.phone} onChange={e => setDetails({ ...details, phone: e.target.value })} /></div>
                <div className="form-group"><label style={{ color: '#fff', marginTop: 10 }}>Post Caption (Static)</label><textarea value={details.caption} onChange={e => setDetails({ ...details, caption: e.target.value })} /></div>
              </>
            )}
          </div>
        </div>

        {/* --- TYPE SELECTION MODAL --- */}
        {showTypeSelect && (
          <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: 350 }}>
              <div className="modal-title">Select Component Type</div>
              <div className="type-options" style={{ display: 'flex', gap: 15, justifyContent: 'center', marginBottom: 20 }}>
                <div
                  onClick={() => selectType('image')}
                  style={{
                    border: '1px solid #444',
                    borderRadius: 8,
                    padding: 20,
                    cursor: 'pointer',
                    background: '#252525',
                    width: 100
                  }}>
                  <div style={{ fontSize: 30, marginBottom: 10 }}>🖼️</div>
                  <div style={{ fontSize: 13, fontWeight: 'bold' }}>Image</div>
                </div>
                <div
                  onClick={() => selectType('video')}
                  style={{
                    border: '1px solid #444',
                    borderRadius: 8,
                    padding: 20,
                    cursor: 'pointer',
                    background: '#252525',
                    width: 100
                  }}>
                  <div style={{ fontSize: 30, marginBottom: 10 }}>🎬</div>
                  <div style={{ fontSize: 13, fontWeight: 'bold' }}>Video</div>
                </div>
              </div>
              <button className="modal-btn btn-ghost" onClick={() => setShowTypeSelect(false)}>Cancel</button>
            </div>
          </div>
        )}

        <div className="canvas-area">
          {/* CARD WRAPPER */}
          {media ? (
            <div className="card-wrapper" style={{ width: CARD_WIDTH, transform: `scale(${zoom})`, background: 'transparent', borderRadius: 12, overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}>

              {/* 1. MEDIA CONTAINER (Calculated Height) */}
              <div className="card-media-container" style={{
                position: 'relative',
                background: '#000',
                height: mediaDimensions.h,
                overflow: 'hidden'
              }}>
                {media ? (
                  <>
                    {/* A. BLUR BACKGROUND LAYER (Fill) */}
                    <div style={{
                      position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                      overflow: 'hidden', zIndex: 0
                    }}>
                      {media.type === 'video' ?
                        <video
                          ref={bgVideoRef}
                          src={media.url}
                          muted
                          loop={false} // Manual sync
                          style={{
                            width: '100%', height: '100%', objectFit: 'cover',
                            filter: 'blur(20px)', transform: 'scale(1.2)', opacity: 0.7
                          }}
                        />
                        :
                        <img src={media.url} style={{
                          width: '100%', height: '100%', objectFit: 'cover',
                          filter: 'blur(20px)', transform: 'scale(1.2)', opacity: 0.7
                        }} alt="" />
                      }
                    </div>

                    {/* B. MAIN CONTENT LAYER (Contain) */}
                    <div style={{
                      position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                      zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                      {media.type === 'video' ?
                        <video
                          ref={mainVideoRef}
                          src={media.url}
                          autoPlay
                          controls // Enable controls for seek/pause/play
                          // muted={false} // Unmuted by default (Warning: Browsers might block autoplay)
                          style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                          onPlay={() => bgVideoRef.current?.play()}
                          onPause={() => bgVideoRef.current?.pause()}
                          onSeeked={() => {
                            if (bgVideoRef.current && mainVideoRef.current) {
                              bgVideoRef.current.currentTime = mainVideoRef.current.currentTime;
                            }
                            if (mainVideoRef.current && mainVideoRef.current.currentTime < 0.2) {
                              setAnimKey(prev => prev + 1);
                            }
                          }}
                          onEnded={() => {
                            // Manual Loop to trigger Animation Reset
                            if (mainVideoRef.current) {
                              mainVideoRef.current.currentTime = 0;
                              mainVideoRef.current.play();
                              setAnimKey(prev => prev + 1); // Trigger Re-render of anims
                            }
                          }}
                        />
                        :
                        <img src={media.url} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} alt="" />
                      }
                      {/* Audio Player for Images */}
                      {media.type === 'image' && media.audioUrl && (
                        <audio
                          ref={audioRef}
                          src={media.audioUrl}
                          controls
                          autoPlay
                          style={{
                            position: 'absolute',
                            bottom: 20,
                            left: '5%',
                            width: '90%',
                            zIndex: 60,
                            height: 40,
                            opacity: 0.8
                          }}
                          onLoadedMetadata={(e) => {
                            const dur = e.currentTarget.duration;
                            // Only set initial duration if not already set (re-edits might have saved values)
                            setMedia(prev => {
                              if (prev.audioCrop && prev.audioCrop.duration > 0) return prev; // Keep existing crop if valid
                              return {
                                ...prev,
                                audioCrop: { start: 0, end: dur, duration: dur }
                              };
                            });
                          }}
                          onTimeUpdate={(e) => {
                            // Enforce Crop Loop
                            if (media.audioCrop && media.audioCrop.duration > 0) {
                              if (e.currentTarget.currentTime >= media.audioCrop.end) {
                                e.currentTarget.currentTime = media.audioCrop.start;
                                e.currentTarget.play();
                                setAnimKey(prev => prev + 1); // Loop anims
                              }
                            }
                          }}
                          onEnded={() => {
                            // Backup if loop doesn't catch
                            if (audioRef.current) {
                              audioRef.current.currentTime = media.audioCrop ? media.audioCrop.start : 0;
                              audioRef.current.play();
                              setAnimKey(prev => prev + 1);
                            }
                          }}
                          onSeeked={() => {
                            // Sync Anims on Seek
                            if (audioRef.current) {
                              const start = media.audioCrop ? media.audioCrop.start : 0;
                              // If sought close to start (within 0.5s tolerance)
                              if (Math.abs(audioRef.current.currentTime - start) < 0.5) {
                                setAnimKey(prev => prev + 1);
                              }
                            }
                          }}
                        />
                      )}
                    </div>
                  </>
                ) : <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#555' }}>Upload Media</div>}

                {/* C. OVERLAYS (Floating on top) */}
                {media && elements.filter(e => e.visible).map(el => (
                  <div
                    key={`${el.id}-${animKey}`} // Key change resets animation
                    className={`canvas-el ${selection === el.id ? 'sel' : ''} ${el.animDir ? `anim-${el.animDir}` : ''}`}
                    style={{
                      left: el.x, top: el.y, width: el.w, height: el.h, zIndex: 50,
                      '--anim-speed': el.animSpeed || '0.8s'
                    }}
                    onMouseDown={(e) => startDrag(e, 'move', el.id)}
                  >
                    {selection === el.id && renderResizers(el.id)}
                    {el.type === 'logo' ? <img src={prithuLogo} style={{ width: '100%', height: '100%', objectFit: 'contain', pointerEvents: 'none' }} alt="" />
                      : <div className="avatar-placeholder" style={{ borderRadius: el.type === 'avatar' ? '50%' : '0' }}>👤</div>}
                  </div>
                ))}
              </div>

              {/* 2. FOOTER (Fixed Block) */}
              {media && footer.visible && (
                <div className="card-footer" style={{
                  background: `linear-gradient(135deg, ${footer.colors[0]}, ${footer.colors[1]})`,
                  padding: '12px 15px',
                  display: 'flex', flexDirection: 'column', alignItems: 'center'
                }}>
                  <div style={{ color: 'white', fontWeight: 'bold', marginBottom: 4, fontSize: 18 }}>{details.name}</div>
                  <div style={{ display: 'flex', gap: 15, opacity: 0.9, marginBottom: 10 }}>
                    <div style={{ color: 'white', fontSize: 12 }}>📧 {details.email}</div>
                    <div style={{ color: 'white', fontSize: 12 }}>📱 {details.phone}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 12 }}>
                    {['fb', 'ig', 'tw', 'in'].map(k => (
                      <div key={k} style={{ width: 30, height: 30, borderRadius: 15, background: 'rgba(255,255,255,0.95)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: footer.colors[0] }}>
                        {SOCIAL_ICONS[k]}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div style={{ color: '#444' }}>Select "Upload" to start</div>
          )}

          <div className="zoom-dock"><button onClick={() => setZoom(z => z - 0.1)}>-</button><span>{Math.round(zoom * 100)}%</span><button onClick={() => setZoom(z => z + 0.1)}>+</button></div>
        </div>

        <div className="right-sidebar">
          {selection && elements.find(x => x.id === selection) && (
            <div style={{ padding: 16 }}>
              <div className="widget-title">Selected: {selection}</div>
              <div className="prop-group"><div className="coord-row"><div className="coord-item">W: {elements.find(x => x.id === selection).w.toFixed(0)}</div><div className="coord-item">H: {elements.find(x => x.id === selection).h.toFixed(0)}</div></div></div>
            </div>
          )}
        </div>
      </div>

      {/* --- PREVIEW MODAL --- */}
      {modalVisible && tempMedia && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-title">Review Post</div>

            <div className="preview-media-container">
              {tempMedia.type === 'video' ? (
                <video src={tempMedia.url} controls className="preview-img" />
              ) : (
                <img src={tempMedia.url} className="preview-img" alt="Preview" />
              )}
            </div>

            <div style={{ marginBottom: 20, fontSize: 14, color: '#aaa' }}>
              Do you want to edit this post for Mobile (frames, overlays), or just post it directly to Web?
            </div>

            <div className="modal-actions">
              <button className="modal-btn btn-ghost" onClick={cancelUpload}>Cancel</button>
              <button className="modal-btn btn-secondary" onClick={confirmWebDirect}>No (Direct Web)</button>
              <button className="modal-btn btn-primary" onClick={confirmMobileEdit}>Edit (For Mobile)</button>
            </div>
          </div>
        </div>
      )}

      {/* --- SCHEDULE MODAL --- */}
      {showScheduleModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: 400 }}>
            <div className="modal-title">Publish Options</div>

            <div style={{ marginBottom: 20, color: '#ccc', fontSize: 13 }}>
              When do you want to publish these <b>{webPreviewFiles.length}</b> posts?
            </div>

            <div style={{ background: '#2a2a2a', padding: 15, borderRadius: 8, border: '1px solid #444' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 15 }}>
                <span style={{ fontSize: 14, color: 'white' }}>Schedule Post?</span>
                <div
                  onClick={() => setIsScheduleEnabled(!isScheduleEnabled)}
                  style={{
                    width: 40, height: 20, background: isScheduleEnabled ? '#2563eb' : '#444',
                    borderRadius: 10, position: 'relative', cursor: 'pointer', transition: 'background 0.2s'
                  }}
                >
                  <div style={{
                    width: 16, height: 16, background: 'white', borderRadius: '50%',
                    position: 'absolute', top: 2, left: isScheduleEnabled ? 22 : 2,
                    transition: 'left 0.2s'
                  }} />
                </div>
              </div>

              {!isScheduleEnabled ? (
                <button
                  className="modal-btn btn-primary"
                  style={{ padding: 12, fontSize: 16, width: '100%' }}
                  onClick={() => confirmPublish(false)}
                >
                  🚀 Post Immediately
                </button>
              ) : (
                <div className="fade-in">
                  <label style={{ display: 'block', marginBottom: 8, fontSize: 12, color: '#aaa', textAlign: 'left' }}>Select Date & Time</label>
                  <input
                    type="datetime-local"
                    value={scheduleTime}
                    onChange={(e) => setScheduleTime(e.target.value)}
                    style={{ width: '100%', padding: 10, background: '#121212', border: '1px solid #333', color: 'white', borderRadius: 4, fontSize: 14, marginBottom: 10 }}
                  />
                  <button
                    className="modal-btn btn-secondary"
                    style={{ width: '100%', opacity: scheduleTime ? 1 : 0.5, background: '#2563eb', border: 'none' }}
                    disabled={!scheduleTime}
                    onClick={() => confirmPublish(true)}
                  >
                    ⏰ Schedule Post
                  </button>
                </div>
              )}
            </div>

            <div style={{ marginTop: 20 }}>
              <button className="modal-btn btn-ghost" onClick={() => setShowScheduleModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
// --- HELPER COMPONENT FOR PREVIEW ---
const PreviewCard = ({ item }) => {
  const [animKey, setAnimKey] = useState(0);
  const mainVideoRef = useRef(null);
  const bgVideoRef = useRef(null);
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // Toggle Play/Pause
  const togglePlay = (e) => {
    // Prevent toggling if clicking controls
    if (e.target.tagName === 'VIDEO' || e.target.tagName === 'AUDIO') return;

    setIsPlaying(!isPlaying);
    if (mainVideoRef.current) {
      if (mainVideoRef.current.paused) {
        mainVideoRef.current.play();
        bgVideoRef.current?.play();
      } else {
        mainVideoRef.current.pause();
        bgVideoRef.current?.pause();
      }
    }
    if (audioRef.current) {
      if (audioRef.current.paused) audioRef.current.play();
      else audioRef.current.pause();
    }
  };

  // If no design state (raw upload), just show image/video
  if (!item.designState) {
    return (
      <div style={{ width: '100%', height: '100%', background: '#000' }}>
        {item.type === 'video' ? <video src={item.url} controls style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : <img src={item.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" />}
        {item.type === 'image' && item.designState?.audioUrl && <audio src={item.designState.audioUrl} controls style={{ position: 'absolute', bottom: 10, left: 10, width: 'calc(100% - 20px)', zIndex: 10 }} />}
      </div>
    );
  }

  // If we have design state, replicate the card composition
  const { elements, footer, mediaDimensions } = item.designState;

  // Calculate scale to fit parent container (assuming parent is approx 200px wide square)
  // Real card is approx 355px wide.
  const scale = 200 / 355;
  // Adjusted height calc: Media + Footer (approx 105px with icons)
  const totalH = mediaDimensions.h + (footer.visible ? 105 : 0);
  const scaledH = totalH * scale;

  return (
    <div style={{
      width: 200, // Match the grid column nominal width
      height: scaledH,
      position: 'relative',
      overflow: 'hidden',
      background: '#000',
      cursor: 'pointer'
    }} onClick={togglePlay}>
      <div style={{
        width: 355,
        transform: `scale(${scale})`,
        transformOrigin: 'top left'
      }}>
        {/* 1. LAYER: Media */}
        <div style={{ position: 'relative', height: mediaDimensions.h, overflow: 'hidden' }}>
          {/* Blur BG */}
          <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0 }}>
            {item.type === 'video' ?
              <video
                ref={bgVideoRef}
                src={item.url}
                muted
                loop={false}
                style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(20px)', transform: 'scale(1.2)', opacity: 0.7 }}
              />
              :
              <img src={item.url} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(20px)', transform: 'scale(1.2)', opacity: 0.7 }} alt="" />
            }
          </div>
          {/* Main Media */}
          <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {item.type === 'video' ?
              <video
                ref={mainVideoRef}
                src={item.url}
                autoPlay={false} // No AutoPlay in Preview
                controls
                playsInline
                style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                onPlay={() => { setIsPlaying(true); bgVideoRef.current?.play(); }}
                onPause={() => { setIsPlaying(false); bgVideoRef.current?.pause(); }}
                onSeeked={() => {
                  if (bgVideoRef.current && mainVideoRef.current) {
                    bgVideoRef.current.currentTime = mainVideoRef.current.currentTime;
                  }
                  if (mainVideoRef.current && mainVideoRef.current.currentTime < 0.2) {
                    setAnimKey(prev => prev + 1);
                  }
                }}
                onEnded={() => {
                  if (mainVideoRef.current) {
                    mainVideoRef.current.currentTime = 0;
                    mainVideoRef.current.play();
                    setAnimKey(prev => prev + 1);
                  }
                }}
              />
              :
              <img src={item.url} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} alt="" />
            }
            {/* Audio Player for Image Preview */}
            {item.type === 'image' && item.designState?.audioUrl && (
              <audio
                ref={audioRef}
                src={item.designState.audioUrl}
                controls
                autoPlay={false} // No AutoPlay in Preview
                style={{
                  position: 'absolute',
                  bottom: 10,
                  left: '5%',
                  width: '90%',
                  zIndex: 60,
                  height: 30,
                  opacity: 0.8
                }}
                onTimeUpdate={(e) => {
                  // Enforce Crop Loop in Preview
                  if (item.designState.audioCrop && item.designState.audioCrop.duration > 0) {
                    if (e.currentTarget.currentTime >= item.designState.audioCrop.end) {
                      e.currentTarget.currentTime = item.designState.audioCrop.start;
                      // Reset anims handled by onSeeked or manual
                      if (isPlaying) { e.currentTarget.play(); setAnimKey(prev => prev + 1); }
                    }
                  }
                }}
                onPlay={(e) => {
                  setIsPlaying(true);
                  // Ensure starts at crop start if at 0
                  if (item.designState.audioCrop && e.currentTarget.currentTime === 0 && item.designState.audioCrop.start > 0) {
                    e.currentTarget.currentTime = item.designState.audioCrop.start;
                  }
                }}
                onPause={() => setIsPlaying(false)}
                onEnded={() => {
                  if (audioRef.current) {
                    audioRef.current.currentTime = item.designState.audioCrop ? item.designState.audioCrop.start : 0;
                    audioRef.current.play();
                    setAnimKey(prev => prev + 1);
                  }
                }}
                onSeeked={() => {
                  if (audioRef.current) {
                    const start = item.designState.audioCrop ? item.designState.audioCrop.start : 0;
                    if (Math.abs(audioRef.current.currentTime - start) < 0.2) {
                      setAnimKey(prev => prev + 1);
                    }
                  }
                }}
              />
            )}
          </div>
          {/* Overlays */}
          {elements.filter(e => e.visible).map(el => {
            const isImageWithAudio = item.type === 'image' && item.designState?.audioUrl;
            // Hide animations if it's an audio-image, paused, and at the start
            const currentT = audioRef.current?.currentTime || 0;
            const hideAnims = isImageWithAudio && !isPlaying && currentT < 0.1;

            return (
              <div
                key={`${el.id}-${animKey}`}
                className={(!hideAnims && el.animDir) ? `anim-${el.animDir}` : ''}
                style={{
                  position: 'absolute',
                  left: el.x, top: el.y, width: el.w, height: el.h,
                  zIndex: 50,
                  '--anim-speed': el.animSpeed || '0.5s',
                  opacity: hideAnims ? 0 : 1 // Hide until playing
                }}
              >
                {el.type === 'logo' ? <img src={prithuLogo} style={{ width: '100%', height: '100%', objectFit: 'contain' }} alt="" /> : <div className="avatar-placeholder" style={{ borderRadius: '50%' }}>👤</div>}
              </div>
            );
          })}
        </div>

        {/* 2. LAYER: Footer (MATCH STUDIO LAYOUT EXACTLY) */}
        {footer.visible && (
          <div style={{
            background: `linear-gradient(135deg, ${footer.colors[0]}, ${footer.colors[1]})`,
            padding: '12px 15px', display: 'flex', flexDirection: 'column', alignItems: 'center'
          }}>
            <div style={{ color: 'white', fontWeight: 'bold', marginBottom: 4, fontSize: 18 }}>Bharath Kumar</div>
            <div style={{ display: 'flex', gap: 15, opacity: 0.9, marginBottom: 10, justifyContent: 'center' }}>
              <div style={{ color: 'white', fontSize: 12 }}>📧 bharath@example.com</div>
              <div style={{ color: 'white', fontSize: 12 }}>📱 +91 987 654 3210</div>
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              {['fb', 'ig', 'tw', 'in'].map(k => (
                <div key={k} style={{ width: 30, height: 30, borderRadius: 15, background: 'rgba(255,255,255,0.95)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: footer.colors[0] }}>
                  {SOCIAL_ICONS[k]}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 3. LAYER: Audio Indicator (Top Right) */}
      {item.designState.audioName && (
        <div style={{
          position: 'absolute', top: 10, right: 10,
          background: 'rgba(0,0,0,0.7)', color: 'white',
          padding: '4px 8px', borderRadius: 12, fontSize: 10,
          display: 'flex', alignItems: 'center', gap: 4, zIndex: 60
        }}>
          <span>🎵</span> {item.designState.audioName.length > 15 ? item.designState.audioName.substring(0, 12) + '...' : item.designState.audioName}
        </div>
      )}
    </div>
  );
};

export default App;