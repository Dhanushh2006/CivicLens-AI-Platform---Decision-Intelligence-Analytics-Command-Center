// Leaflet GIS Map Manager for CivicLens AI

let map;
let markerGroup;
let simulationOverlays = [];

// Initialize Map
export function initMap(centerLat, centerLng, onMarkerClick, onMapClick) {
  if (map) return map;

  // Initialize Map container
  map = L.map('map-container', {
    zoomControl: false,
    attributionControl: false
  }).setView([centerLat, centerLng], 14);

  // Add CartoDB Dark Matter Tile Layer
  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    maxZoom: 20,
    subdomains: 'abcd'
  }).addTo(map);

  // Add custom zoom controls to bottom-right
  L.control.zoom({
    position: 'bottomright'
  }).addTo(map);

  markerGroup = L.layerGroup().addTo(map);

  // Map click handler (for choosing coordinates to report an issue)
  map.on('click', (e) => {
    if (onMapClick) {
      onMapClick(e.latlng.lat, e.latlng.lng);
    }
  });

  return map;
}

// Get marker color based on severity
function getSeverityColor(severity) {
  switch (severity?.toLowerCase()) {
    case 'critical': return '#FF3D00';
    case 'high': return '#FF9100';
    case 'medium': return '#FFD600';
    default: return '#00E676';
  }
}

// Redraw all markers on the map
export function updateMapMarkers(reports, activeReportId, onSelectReport) {
  if (!markerGroup) return;
  markerGroup.clearLayers();

  reports.forEach(report => {
    const color = getSeverityColor(report.severity);
    const isSelected = report.id === activeReportId;
    
    // Create custom pulsing DOM element for marker
    const markerHtml = `
      <div class="custom-marker" style="
        background-color: ${color}; 
        color: ${color}; 
        width: ${isSelected ? '20px' : '14px'}; 
        height: ${isSelected ? '20px' : '14px'};
        border-color: ${isSelected ? '#ffffff' : 'rgba(255,255,255,0.7)'};
        z-index: ${isSelected ? 1000 : 100};
      "></div>
    `;

    const customIcon = L.divIcon({
      html: markerHtml,
      className: 'marker-wrapper',
      iconSize: isSelected ? [20, 20] : [14, 14],
      iconAnchor: isSelected ? [10, 10] : [7, 7]
    });

    const marker = L.marker([report.latitude, report.longitude], { icon: customIcon });

    // Set custom popup content
    const popupContent = `
      <div style="font-family: 'Outfit', sans-serif;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; gap: 8px;">
          <span style="font-weight: 600; font-size: 0.9rem; color: #f3f4f6;">${report.title}</span>
        </div>
        <div style="margin-bottom: 8px;">
          <span class="badge" style="
            background: rgba(255,255,255,0.05); 
            color: ${color}; 
            border: 1px solid rgba(255,255,255,0.1); 
            font-size: 0.7rem; 
            padding: 2px 6px; 
            border-radius: 4px;
          ">${report.category}</span>
          <span style="font-size: 0.75rem; color: #9ca3af; margin-left: 6px;">${report.severity} Priority</span>
        </div>
        <p style="font-size: 0.8rem; color: #9ca3af; margin: 0 0 8px 0; line-height: 1.3;">
          ${report.description.length > 80 ? report.description.substring(0, 80) + '...' : report.description}
        </p>
        <button id="popup-btn-${report.id}" style="
          width: 100%; 
          background: #00E5FF; 
          color: #0b0c10; 
          border: none; 
          border-radius: 6px; 
          padding: 6px; 
          font-weight: 600; 
          font-size: 0.75rem; 
          cursor: pointer;
          transition: background 0.2s;
        ">View In Dashboard</button>
      </div>
    `;

    marker.bindPopup(popupContent);
    markerGroup.addLayer(marker);

    // Event listener for opening details
    marker.on('popupopen', () => {
      setTimeout(() => {
        const btn = document.getElementById(`popup-btn-${report.id}`);
        if (btn) {
          btn.addEventListener('click', () => {
            onSelectReport(report.id);
            map.closePopup();
          });
        }
      }, 50);
    });
  });
}

// Pan to specific coordinates
export function focusLocation(lat, lng, zoom = 16) {
  if (map) {
    map.setView([lat, lng], zoom, {
      animate: true,
      duration: 0.8
    });
  }
}

// Apply flood simulation visualization on map
export function drawFloodOverlay(centerLat, centerLng, radiusMeters) {
  clearSimulationOverlays();

  if (!map) return;

  const floodCircle = L.circle([centerLat, centerLng], {
    color: '#00E5FF',
    fillColor: '#2979FF',
    fillOpacity: 0.35,
    radius: radiusMeters,
    weight: 2,
    dashArray: '5, 10'
  }).addTo(map);

  // Add flashing effect
  let opacity = 0.35;
  let decreasing = true;
  const intervalId = setInterval(() => {
    if (!floodCircle || !map.hasLayer(floodCircle)) {
      clearInterval(intervalId);
      return;
    }
    if (decreasing) {
      opacity -= 0.03;
      if (opacity <= 0.15) decreasing = false;
    } else {
      opacity += 0.03;
      if (opacity >= 0.45) decreasing = true;
    }
    floodCircle.setStyle({ fillOpacity: opacity });
  }, 100);

  simulationOverlays.push({ layer: floodCircle, intervalId });
}

// Clear all active overlays
export function clearSimulationOverlays() {
  simulationOverlays.forEach(overlay => {
    if (map && overlay.layer) {
      map.removeLayer(overlay.layer);
    }
    if (overlay.intervalId) {
      clearInterval(overlay.intervalId);
    }
  });
  simulationOverlays = [];
}
