import React, { useState, useEffect, useRef } from 'react';
import { FaSearchPlus, FaSearchMinus, FaExpand, FaAdjust, FaSyncAlt } from 'react-icons/fa';
import { MdOutlineCompare } from 'react-icons/md';

const HeatmapViewer = ({ activeCase, isAnalyzing }) => {
  const [opacity, setOpacity] = useState(0.7);
  const [zoom, setZoom] = useState(1.0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [isSideBySide, setIsSideBySide] = useState(false);

  const canvasRefLeft = useRef(null);
  const canvasRefRight = useRef(null);

  // Reset zoom & pan when case changes
  useEffect(() => {
    setZoom(1.0);
    setPan({ x: 0, y: 0 });
  }, [activeCase]);

  // Redraw canvases when state changes
  useEffect(() => {
    if (!activeCase) return;

    const drawScan = (canvas, renderHeatmap, overlayOpacity) => {
      const ctx = canvas.getContext('2d');
      const w = canvas.width;
      const h = canvas.height;

      // Clear canvas
      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      // Apply pan & zoom
      ctx.translate(w / 2 + pan.x, h / 2 + pan.y);
      ctx.scale(zoom, zoom);
      ctx.translate(-w / 2, -h / 2);

      // Draw Chest Cavity Wall (rib cage silhouette)
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(w / 2, h / 2, w * 0.44, h * 0.40, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Draw Rib Bones (segmented arches)
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 4;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, w * 0.44, -Math.PI / 4 + i * 0.25, -Math.PI / 4 + i * 0.25 + 0.1, false);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, w * 0.44, Math.PI * 0.75 + i * 0.25, Math.PI * 0.75 + i * 0.25 + 0.1, false);
        ctx.stroke();
      }

      // Draw Spine/Vertebrae (bottom center)
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.85, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.85, 8, 0, Math.PI * 2);
      ctx.fill();

      // Draw Lungs Cavities (Darker fields)
      ctx.fillStyle = '#0e1420';
      // Left Lung Lobe
      ctx.beginPath();
      ctx.moveTo(w * 0.35, h * 0.2);
      ctx.bezierCurveTo(w * 0.12, h * 0.22, w * 0.08, h * 0.7, w * 0.36, h * 0.8);
      ctx.bezierCurveTo(w * 0.38, h * 0.72, w * 0.38, h * 0.4, w * 0.35, h * 0.2);
      ctx.fill();

      // Right Lung Lobe
      ctx.beginPath();
      ctx.moveTo(w * 0.65, h * 0.2);
      ctx.bezierCurveTo(w * 0.88, h * 0.22, w * 0.92, h * 0.7, w * 0.64, h * 0.8);
      ctx.bezierCurveTo(w * 0.62, h * 0.72, w * 0.62, h * 0.4, w * 0.65, h * 0.2);
      ctx.fill();

      // Draw Mediastinum (Center structures)
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.moveTo(w * 0.46, h * 0.2);
      ctx.bezierCurveTo(w * 0.42, h * 0.4, w * 0.40, h * 0.7, w * 0.45, h * 0.82);
      ctx.lineTo(w * 0.55, h * 0.82);
      ctx.bezierCurveTo(w * 0.60, h * 0.7, w * 0.58, h * 0.4, w * 0.54, h * 0.2);
      ctx.closePath();
      ctx.fill();

      // Draw Pulmonary Vessels (fine branching structures inside lungs)
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.5;
      
      // Helper to draw vessel trees
      const drawTree = (x, y, dirX, dirY) => {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + dirX * 30, y + dirY * 20);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(x + dirX * 20, y + dirY * 13);
        ctx.lineTo(x + dirX * 35, y + dirY * 5);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(x + dirX * 20, y + dirY * 13);
        ctx.lineTo(x + dirX * 25, y + dirY * 25);
        ctx.stroke();
      };

      drawTree(w * 0.4, h * 0.4, -1, -0.5);
      drawTree(w * 0.42, h * 0.55, -1, 0.2);
      drawTree(w * 0.38, h * 0.7, -1, 0.6);

      drawTree(w * 0.6, h * 0.4, 1, -0.5);
      drawTree(w * 0.58, h * 0.55, 1, 0.2);
      drawTree(w * 0.62, h * 0.7, 1, 0.6);

      // Draw Heart outline
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.arc(w * 0.48, h * 0.56, 26, 0, Math.PI * 2);
      ctx.fill();

      // DRAW TUMOR/NODULE IF PRESENT
      if (activeCase.noduleX !== null) {
        const nx = activeCase.noduleX;
        const ny = activeCase.noduleY;
        const nr = activeCase.noduleRadius;
        
        ctx.save();
        if (activeCase.prediction === 'Malignant') {
          // Draw spidery malignant lesion
          ctx.shadowBlur = 10;
          ctx.shadowColor = '#cbd5e1';
          ctx.fillStyle = '#cbd5e1';

          // Center nodule body
          ctx.beginPath();
          ctx.arc(nx, ny, nr * 0.7, 0, Math.PI * 2);
          ctx.fill();

          // Spicules (jagged spidery edges)
          ctx.strokeStyle = '#cbd5e1';
          ctx.lineWidth = 1.5;
          for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 6) {
            ctx.beginPath();
            ctx.moveTo(nx, ny);
            const dx = Math.cos(angle) * (nr * (1 + Math.random() * 0.5));
            const dy = Math.sin(angle) * (nr * (1 + Math.random() * 0.5));
            ctx.lineTo(nx + dx, ny + dy);
            ctx.stroke();
          }
        } else if (activeCase.prediction === 'Benign') {
          // Draw smooth calcified benign nodule
          ctx.shadowBlur = 8;
          ctx.shadowColor = '#ffffff';
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(nx, ny, nr, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // DRAW GRAD-CAM HEATMAP OVERLAY IF ENABLED
      if (renderHeatmap && activeCase.camHeatX !== null && activeCase.noduleX !== null) {
        const cx = activeCase.camHeatX;
        const cy = activeCase.camHeatY;
        const cr = activeCase.camHeatRadius;

        // Radial gradient for smooth heatmap glow
        const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, cr);
        grad.addColorStop(0, `rgba(239, 68, 68, ${overlayOpacity})`);       // Bright Red
        grad.addColorStop(0.3, `rgba(249, 115, 22, ${overlayOpacity * 0.85})`); // Vibrant Orange
        grad.addColorStop(0.65, `rgba(234, 179, 8, ${overlayOpacity * 0.45})`); // Soft Yellow
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');                          // Transparent fade

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, cr, 0, Math.PI * 2);
        ctx.fill();

        // Analytical reticle overlay over tumor site
        ctx.strokeStyle = `rgba(14, 116, 110, ${overlayOpacity * 0.8})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, cr + 8, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(cx - cr - 15, cy);
        ctx.lineTo(cx + cr + 15, cy);
        ctx.moveTo(cx, cy - cr - 15);
        ctx.lineTo(cx, cy + cr + 15);
        ctx.stroke();

        ctx.fillStyle = `rgba(20, 184, 166, ${overlayOpacity})`;
        ctx.font = 'bold 8px Courier New';
        ctx.fillText("ROI DETECTED", cx - 24, cy - cr - 18);
      }

      // Draw clinical diagnostic guidelines/crosshair center
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h);
      ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2);
      ctx.stroke();

      ctx.restore();
    };

    // Render left canvas (Original or left split)
    const canvasL = canvasRefLeft.current;
    if (canvasL) {
      drawScan(canvasL, isSideBySide ? false : showHeatmap, isSideBySide ? 0 : opacity);
    }

    // Render right canvas if side-by-side active
    if (isSideBySide) {
      const canvasR = canvasRefRight.current;
      if (canvasR) {
        drawScan(canvasR, true, opacity);
      }
    }
  }, [activeCase, opacity, zoom, pan, showHeatmap, isSideBySide]);

  // Handle Dragging / Panning on Canvas
  const handleMouseDown = (e) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    setPan({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.15, 3.0));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.15, 0.75));
  const handleReset = () => {
    setZoom(1.0);
    setPan({ x: 0, y: 0 });
  };

  return (
    <div className="heatmap-viewer">
      
      {/* Dynamic Main Viewport Canvas Grid */}
      <div className={isSideBySide ? 'viewer-grid' : ''}>
        
        {/* Left Viewport / Full Overlaid Viewport */}
        <div className="canvas-container" style={{ position: 'relative' }}>
          <div className="canvas-label">
            {isSideBySide ? 'ORIGINAL CHEST AXIAL SCAN' : 'EXPLAINABLE AI HEATMAP OVERLAY'}
          </div>
          <canvas
            ref={canvasRefLeft}
            width={400}
            height={400}
            className="canvas-element"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
          />

          {/* Simulated scanning indicator while analyzer is running */}
          {isAnalyzing && (
            <div className="scanner-overlay">
              <div className="scanner-laser"></div>
              <div className="spinner-grid" style={{ transform: 'scale(0.8)' }}>
                <div className="spinner-node"></div>
                <div className="spinner-node"></div>
                <div className="spinner-node"></div>
                <div className="spinner-node"></div>
                <div className="spinner-node"></div>
                <div className="spinner-node"></div>
                <div className="spinner-node"></div>
                <div className="spinner-node"></div>
                <div className="spinner-node"></div>
              </div>
              <span className="scanner-status">AI Analyzing Chest Slice 86/142...</span>
            </div>
          )}
        </div>

        {/* Right Viewport (Only rendered during side-by-side comparison) */}
        {isSideBySide && (
          <div className="canvas-container">
            <div className="canvas-label" style={{ color: 'var(--hospital-accent)' }}>
              Grad-CAM ACTIVATION MAP
            </div>
            <canvas
              ref={canvasRefRight}
              width={400}
              height={400}
              className="canvas-element"
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
            />
          </div>
        )}

      </div>

      {/* Analytical Action and View Controls Toolbar */}
      <div className="viewer-controls">
        
        {/* Opacity Control slider */}
        <div className="control-group">
          <FaAdjust />
          <span>Heatmap Intensity:</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={opacity}
            onChange={(e) => {
              setOpacity(parseFloat(e.target.value));
              if (parseFloat(e.target.value) > 0) setShowHeatmap(true);
            }}
            disabled={isSideBySide}
            className="control-slider"
          />
          <span style={{ fontSize: '0.75rem', width: '28px' }}>
            {Math.round(opacity * 100)}%
          </span>
        </div>

        {/* View Mode and Layout Actions */}
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          
          <button 
            onClick={() => {
              if (isSideBySide) {
                setIsSideBySide(false);
                setShowHeatmap(true);
              } else {
                setShowHeatmap(prev => !prev);
              }
            }}
            className="control-btn"
            style={{ 
              backgroundColor: showHeatmap && !isSideBySide ? 'var(--hospital-primary-light)' : 'white',
              borderColor: showHeatmap && !isSideBySide ? 'var(--hospital-primary-medium)' : 'var(--hospital-border)',
              color: showHeatmap && !isSideBySide ? 'var(--hospital-primary)' : 'var(--hospital-text-secondary)'
            }}
            disabled={isSideBySide}
          >
            <span>{showHeatmap && !isSideBySide ? 'Hide Map' : 'Show Map'}</span>
          </button>

          <button
            onClick={() => {
              setIsSideBySide(prev => !prev);
            }}
            className="control-btn"
            style={{
              backgroundColor: isSideBySide ? 'var(--hospital-primary-light)' : 'white',
              borderColor: isSideBySide ? 'var(--hospital-primary-medium)' : 'var(--hospital-border)',
              color: isSideBySide ? 'var(--hospital-primary)' : 'var(--hospital-text-secondary)'
            }}
          >
            <MdOutlineCompare />
            <span>Side-by-Side</span>
          </button>

          <div style={{ borderLeft: '1px solid var(--hospital-border)', paddingLeft: '0.5rem', display: 'flex', gap: '0.25rem' }}>
            <button onClick={handleZoomIn} className="control-btn" title="Zoom In">
              <FaSearchPlus />
            </button>
            <button onClick={handleZoomOut} className="control-btn" title="Zoom Out">
              <FaSearchMinus />
            </button>
            <button onClick={handleReset} className="control-btn" title="Reset Camera">
              <FaSyncAlt />
            </button>
          </div>

        </div>

      </div>

    </div>
  );
};

export default HeatmapViewer;
