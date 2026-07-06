import { initialReports, preseededSimulations } from './data.js';
import * as MapManager from './map.js';

// Application State
const state = {
  reports: [...initialReports],
  activeReportId: null,
  activeFilter: 'All',
  apiKey: localStorage.getItem('civiclens_key') || '',
  chatHistory: [
    { sender: 'ai', text: 'Welcome to the Command & Control Center. I am your Gemini Decision Assistant. You can ask me to run simulations, reallocate resources, or analyze local weather impact.', timestamp: new Date().toISOString() }
  ]
};

// DOM Elements
const elements = {
  reportsList: document.getElementById('reports-list'),
  statsActive: document.getElementById('stats-active'),
  statsResolved: document.getElementById('stats-resolved'),
  statsTime: document.getElementById('stats-time'),
  statsSatisfaction: document.getElementById('stats-satisfaction'),
  filterTabs: document.querySelectorAll('.filter-tab'),
  reportDetailPanel: document.getElementById('detail-panel'),
  chatContainer: document.getElementById('chat-messages'),
  chatInput: document.getElementById('chat-input'),
  chatSendBtn: document.getElementById('chat-send-btn'),
  keyModal: document.getElementById('key-modal'),
  openKeyModalBtn: document.getElementById('open-key-modal'),
  saveKeyBtn: document.getElementById('save-key-btn'),
  apiKeyInput: document.getElementById('api-key-input'),
  closeModalBtns: document.querySelectorAll('.close-modal'),
  
  // Reporting Form Elements
  openReportModalBtn: document.getElementById('open-report-modal'),
  reportModal: document.getElementById('report-modal'),
  reportForm: document.getElementById('report-form'),
  imageUploadArea: document.getElementById('image-upload-area'),
  imageInput: document.getElementById('image-input'),
  imagePreviewContainer: document.getElementById('image-preview-container'),
  previewImage: document.getElementById('preview-image'),
  aiAnalyzeBtn: document.getElementById('ai-analyze-btn'),
  analyzeSpinner: document.getElementById('analyze-spinner'),
  formLat: document.getElementById('form-latitude'),
  formLng: document.getElementById('form-longitude'),
  formTitle: document.getElementById('form-title'),
  formDesc: document.getElementById('form-description'),
  formCategory: document.getElementById('form-category'),
  formSeverity: document.getElementById('form-severity'),
  
  // Custom suggestion chips
  suggestionChips: document.querySelectorAll('.suggestion-chip')
};

let categoryChart = null;

// Initialize Application
window.addEventListener('DOMContentLoaded', () => {
  // Load API Key state
  if (state.apiKey) {
    updateApiIndicator(true);
  } else {
    updateApiIndicator(false);
  }

  // Load state from localStorage if available
  const savedReports = localStorage.getItem('civiclens_reports');
  if (savedReports) {
    state.reports = JSON.parse(savedReports);
  }

  // Init Map centered on Broad St
  MapManager.initMap(40.7128, -74.0060, handleReportSelect, handleMapClick);

  // Setup Event Listeners
  setupEventListeners();

  // Initial renders
  renderStats();
  renderReportsList();
  MapManager.updateMapMarkers(state.reports, state.activeReportId, handleReportSelect);
  renderCharts();
  renderChat();
});

// Update state & save to LocalStorage
function saveState() {
  localStorage.setItem('civiclens_reports', JSON.stringify(state.reports));
  renderStats();
  renderReportsList();
  MapManager.updateMapMarkers(state.reports, state.activeReportId, handleReportSelect);
  updateChartsData();
}

// Render KPI Cards
function renderStats() {
  const activeCount = state.reports.filter(r => r.status !== 'Resolved').length;
  const resolvedCount = state.reports.filter(r => r.status === 'Resolved').length;
  
  elements.statsActive.innerText = activeCount;
  elements.statsResolved.innerText = resolvedCount;
  
  // Calculate Avg Response time mock
  elements.statsTime.innerText = "2.4 hrs";
  elements.statsSatisfaction.innerText = "94%";
}

// Render Reports Side List
function renderReportsList() {
  elements.reportsList.innerHTML = '';
  
  const filteredReports = state.reports.filter(report => {
    if (state.activeFilter === 'All') return true;
    if (state.activeFilter === 'Pending' || state.activeFilter === 'Scheduled' || state.activeFilter === 'Resolved') {
      return report.status === state.activeFilter;
    }
    return report.category.toLowerCase() === state.activeFilter.toLowerCase();
  });

  if (filteredReports.length === 0) {
    elements.reportsList.innerHTML = `
      <div class="p-6 text-center text-gray-500">
        <p class="font-medium text-sm">No reports found</p>
        <p class="text-xs mt-1">Select a different filter or file a new report.</p>
      </div>
    `;
    return;
  }

  filteredReports.forEach(report => {
    const isSelected = report.id === state.activeReportId;
    const severityClass = `badge-${report.severity.toLowerCase()}`;
    const statusClass = `badge-${report.status.toLowerCase()}`;
    const dateStr = new Date(report.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

    const card = document.createElement('div');
    card.className = `p-4 glass-panel glass-panel-hoverable cursor-pointer relative border-l-4 transition-all duration-200 ${
      isSelected ? 'border-l-cyan-400 bg-slate-800' : 'border-l-transparent'
    }`;
    card.style.borderLeftColor = getSeverityHex(report.severity);
    card.style.marginBottom = '12px';

    card.innerHTML = `
      <div class="flex justify-between items-start mb-2">
        <h4 class="font-bold text-sm text-gray-100 line-clamp-1">${report.title}</h4>
        <span class="text-xs text-gray-500 font-medium">${dateStr}</span>
      </div>
      <div class="flex flex-wrap gap-2 items-center mb-3">
        <span class="badge ${severityClass}">${report.severity}</span>
        <span class="badge ${statusClass}">${report.status}</span>
        <span class="text-xs text-gray-400">${report.category}</span>
      </div>
      <p class="text-xs text-gray-400 line-clamp-2">${report.description}</p>
      <div class="flex justify-between items-center mt-3 pt-2 border-t border-gray-800/50">
        <span class="text-xs text-gray-500">by ${report.reporter}</span>
        <span class="flex items-center gap-1 text-xs text-cyan-400 font-semibold">
          <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 15l7-7 7 7"></path></svg>
          ${report.upvotes} Upvotes
        </span>
      </div>
    `;

    card.addEventListener('click', () => handleReportSelect(report.id));
    elements.reportsList.appendChild(card);
  });
}

// Get Hex color code for severity
function getSeverityHex(severity) {
  switch (severity?.toLowerCase()) {
    case 'critical': return '#FF3D00';
    case 'high': return '#FF9100';
    case 'medium': return '#FFD600';
    default: return '#00E676';
  }
}

// Select a Report from Sidebar or Map
function handleReportSelect(reportId) {
  state.activeReportId = reportId;
  const report = state.reports.find(r => r.id === reportId);
  
  // Re-render sidebar to update selected state styling
  renderReportsList();
  MapManager.updateMapMarkers(state.reports, state.activeReportId, handleReportSelect);

  if (!report) {
    elements.reportDetailPanel.innerHTML = `
      <div class="h-full flex flex-col items-center justify-center text-center p-6">
        <div class="w-16 h-16 rounded-full bg-slate-800/80 flex items-center justify-center text-cyan-400 mb-4 border border-cyan-400/20">
          <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"></path></svg>
        </div>
        <h4 class="font-bold text-gray-200">No Report Selected</h4>
        <p class="text-xs text-gray-500 max-w-[240px] mt-2">Select a report pin from the map or select from the list to view its decision details.</p>
      </div>
    `;
    return;
  }

  // Draw details panel
  const commentsHtml = report.comments.map(c => `
    <div class="bg-slate-900/50 p-2.5 rounded-lg border border-white/5 mb-2">
      <div class="flex justify-between items-center mb-1">
        <span class="text-xs font-bold text-cyan-400">${c.author}</span>
        <span class="text-[10px] text-gray-500">${new Date(c.time).toLocaleTimeString(undefined, {hour: '2-digit', minute:'2-digit'})}</span>
      </div>
      <p class="text-xs text-gray-300">${c.text}</p>
    </div>
  `).join('') || `<p class="text-xs text-gray-500 italic p-2 text-center">No agent updates yet.</p>`;

  elements.reportDetailPanel.innerHTML = `
    <div class="flex flex-col h-full overflow-y-auto p-5">
      <!-- Title & Header -->
      <div class="flex justify-between items-start mb-4 gap-2">
        <h3 class="font-bold text-base text-white text-glow-cyan leading-snug">${report.title}</h3>
        <button id="close-detail" class="text-gray-500 hover:text-white p-1">&times;</button>
      </div>

      <!-- Badges -->
      <div class="flex flex-wrap gap-2 mb-4">
        <span class="badge badge-${report.severity.toLowerCase()}">${report.severity} Priority</span>
        <span class="badge badge-${report.status.toLowerCase()}">${report.status}</span>
        <span class="badge" style="background: rgba(255,255,255,0.05); color: #00E5FF; border: 1px solid rgba(0,229,255,0.2);">${report.category}</span>
      </div>

      <p class="text-xs text-gray-300 leading-relaxed mb-4 p-3 bg-slate-900/40 rounded-lg border border-white/5">${report.description}</p>
      
      <!-- Metadata Grid -->
      <div class="grid grid-cols-2 gap-3 mb-5 text-xs">
        <div class="bg-slate-900/60 p-2.5 rounded-lg border border-white/5">
          <span class="text-gray-500 block mb-1">Reporter</span>
          <span class="font-semibold text-gray-200">${report.reporter}</span>
        </div>
        <div class="bg-slate-900/60 p-2.5 rounded-lg border border-white/5">
          <span class="text-gray-500 block mb-1">Coordinates</span>
          <span class="font-mono text-[10px] text-cyan-400">${report.latitude.toFixed(4)}, ${report.longitude.toFixed(4)}</span>
        </div>
      </div>

      <!-- AI Decision Intelligence Analysis -->
      <div class="border-t border-cyan-500/20 pt-4 mb-5">
        <h4 class="text-xs font-bold text-cyan-400 mb-3 flex items-center gap-1.5 uppercase tracking-wider">
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path></svg>
          Gemini Intelligence Report
        </h4>
        
        <div class="bg-cyan-500/5 p-3 rounded-lg border border-cyan-400/20 space-y-3">
          <div class="grid grid-cols-2 gap-2 text-xs">
            <div>
              <span class="text-gray-500 block">Traffic Delay</span>
              <span class="font-semibold text-gray-200">${report.impactAnalysis?.trafficDelay || 'None'}</span>
            </div>
            <div>
              <span class="text-gray-500 block">Safety Hazard</span>
              <span class="font-semibold text-gray-200">${report.impactAnalysis?.safetyRisk || 'Low'}</span>
            </div>
          </div>
          <div class="border-t border-cyan-500/10 pt-2 text-xs">
            <span class="text-gray-500 block">Estimated Resolution Cost</span>
            <span class="font-semibold text-emerald-400 font-mono text-sm">${report.impactAnalysis?.estimatedCost || '$150'}</span>
          </div>
          <div class="border-t border-cyan-500/10 pt-2 text-xs">
            <span class="text-gray-500 block">Recommended Action</span>
            <p class="text-gray-300 text-xs leading-relaxed mt-0.5">${report.impactAnalysis?.recommendedAction || 'Monitor issue status.'}</p>
          </div>
        </div>
      </div>

      <!-- Action Panel -->
      <div class="border-t border-gray-800 pt-4 mb-5">
        <h4 class="text-xs font-bold text-gray-400 mb-3 uppercase tracking-wider">Administrative Actions</h4>
        <div class="flex flex-col gap-2">
          <div class="flex gap-2">
            <select id="update-status" class="flex-1 text-xs py-1.5 px-2 bg-slate-900 border border-gray-800 rounded">
              <option value="Pending" ${report.status === 'Pending' ? 'selected' : ''}>Pending</option>
              <option value="Scheduled" ${report.status === 'Scheduled' ? 'selected' : ''}>Scheduled</option>
              <option value="Resolved" ${report.status === 'Resolved' ? 'selected' : ''}>Resolved</option>
            </select>
            <button id="btn-save-status" class="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs py-1.5 px-3 rounded">Update</button>
          </div>
          <button id="btn-autopilot-wo" class="w-full bg-slate-800 hover:bg-slate-700 text-cyan-400 border border-cyan-400/20 text-xs py-2 rounded font-semibold flex items-center justify-center gap-1.5 btn-glow">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
            Draft Work Order PDF
          </button>
        </div>
      </div>

      <!-- Comments Thread -->
      <div class="border-t border-gray-800 pt-4">
        <h4 class="text-xs font-bold text-gray-400 mb-3 uppercase tracking-wider">Operational Activity Logs</h4>
        <div class="max-h-[160px] overflow-y-auto pr-1">
          ${commentsHtml}
        </div>
        <div class="flex gap-2 mt-3">
          <input type="text" id="comment-input" placeholder="Add activity log..." class="flex-1 text-xs py-1.5 px-2.5 bg-slate-900 border border-gray-800 rounded">
          <button id="comment-send" class="bg-slate-800 hover:bg-slate-700 text-gray-300 px-3 py-1 text-xs border border-gray-700 rounded font-medium">Log</button>
        </div>
      </div>
    </div>
  `;

  // Focus location on Leaflet map
  MapManager.focusLocation(report.latitude, report.longitude);

  // Bind panel actions
  document.getElementById('close-detail').addEventListener('click', () => {
    state.activeReportId = null;
    handleReportSelect(null);
  });

  document.getElementById('btn-save-status').addEventListener('click', () => {
    const newStatus = document.getElementById('update-status').value;
    const rIndex = state.reports.findIndex(r => r.id === reportId);
    if (rIndex !== -1) {
      state.reports[rIndex].status = newStatus;
      
      // Auto-log status update
      state.reports[rIndex].comments.push({
        author: "System AI",
        text: `Ticket status set to "${newStatus}" by administrator.`,
        time: new Date().toISOString()
      });
      
      saveState();
      handleReportSelect(reportId);
      showNotification(`Ticket updated to ${newStatus}`, "success");
    }
  });

  document.getElementById('btn-autopilot-wo').addEventListener('click', async () => {
    showNotification("Generating work order document...", "info");
    
    // Prompt Gemini (or mock) to generate a detailed professional work order document
    const prompt = `Generate a professional PDF draft layout for a Municipal Work Order. 
    Issue: ${report.title}
    Priority: ${report.severity}
    Category: ${report.category}
    Cost Estimate: ${report.impactAnalysis?.estimatedCost || '$350'}
    Recommended Action: ${report.impactAnalysis?.recommendedAction || 'None'}
    Provide the response in clear, structured format. Include Fields like: Work Order Number, Authorized Agent, Contractor allocation notes.`;
    
    let woDocText = "";
    if (state.apiKey) {
      woDocText = await executeGeminiRequest(prompt);
    } else {
      // High fidelity mock draft
      woDocText = `### WORK ORDER DRAFT - #WO-${report.id.toUpperCase()}
**Authorized Agency:** Department of Urban Services
**Date Issued:** ${new Date().toLocaleDateString()}
**Work Specifications:** 
Repair/address the ${report.category.toLowerCase()} hazard reported at coordinates **${report.latitude.toFixed(5)}, ${report.longitude.toFixed(5)}**.

#### Target Issue Analysis:
*   **Problem:** ${report.description}
*   **Priority Level:** ${report.severity}
*   **Critical Hazards:** ${report.impactAnalysis?.safetyRisk || 'None'}
*   **Operational Budget Line:** $ ${report.impactAnalysis?.estimatedCost || '300.00'} (Pre-Authorized)

#### Contractor Instructions:
1. Dispatch appropriate cleanup/utility crew to location coordinates.
2. Setup proper safety barriers (e.g. cones, sidewalk closures) as required by ${report.impactAnalysis?.trafficDelay || 'standard'} levels.
3. Fix the primary physical breakdown as described: *"${report.impactAnalysis?.recommendedAction || 'Standard maintenance.'}"*
4. Take a photo of the completed restoration and submit it to the CivicLens agent log to auto-resolve this ticket.`;
    }

    // Spawn a download text file (or alert)
    const fileContent = woDocText;
    const blob = new Blob([fileContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `work_order_WO-${report.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showNotification("Work Order text draft downloaded successfully!", "success");
  });

  document.getElementById('comment-send').addEventListener('click', () => {
    const input = document.getElementById('comment-input');
    const txt = input.value.trim();
    if (!txt) return;

    const rIndex = state.reports.findIndex(r => r.id === reportId);
    if (rIndex !== -1) {
      state.reports[rIndex].comments.push({
        author: "Admin Agent",
        text: txt,
        time: new Date().toISOString()
      });
      input.value = '';
      saveState();
      handleReportSelect(reportId);
    }
  });
}

// Map Click Handler (Prefill coordinates)
function handleMapClick(lat, lng) {
  elements.formLat.value = lat.toFixed(6);
  elements.formLng.value = lng.toFixed(6);
  
  // Flash indication on UI that coords filled
  showNotification("Coordinates copied to reporter form!", "info");
  
  // Show reporting modal
  elements.reportModal.classList.remove('hidden');
  elements.reportModal.classList.add('flex');
}

// Render AI Simulator Panel
function renderChat() {
  elements.chatContainer.innerHTML = '';
  state.chatHistory.forEach(msg => {
    const msgDiv = document.createElement('div');
    msgDiv.className = `p-3 rounded-xl max-w-[85%] text-xs leading-relaxed ${
      msg.sender === 'user'
        ? 'bg-cyan-500/10 border border-cyan-400/20 text-cyan-100 self-end ml-auto'
        : 'bg-slate-900/60 border border-white/5 text-gray-300 mr-auto markdown-body'
    }`;
    msgDiv.style.marginBottom = '12px';
    
    if (msg.sender === 'user') {
      msgDiv.innerText = msg.text;
    } else {
      // Parse simple markdown-like syntax for pretty outputs
      msgDiv.innerHTML = parseMarkdown(msg.text);
    }
    
    elements.chatContainer.appendChild(msgDiv);
  });
  
  // Scroll to bottom
  elements.chatContainer.scrollTop = elements.chatContainer.scrollHeight;
}

// Very simple client-side markdown formatter for AI responses
function parseMarkdown(text) {
  if (!text) return '';
  let html = text;
  
  // Replace triple backticks code blocks
  html = html.replace(/```markdown([\s\S]*?)```/g, '<pre class="bg-black/40 p-2 rounded text-[10px] overflow-x-auto my-2">$1</pre>');
  html = html.replace(/```([\s\S]*?)```/g, '<pre class="bg-black/40 p-2 rounded text-[10px] overflow-x-auto my-2">$1</pre>');
  
  // Headings
  html = html.replace(/^### (.*$)/gim, '<h3 class="font-bold text-xs text-cyan-400 mt-3 mb-1 uppercase tracking-wider">$1</h3>');
  html = html.replace(/^#### (.*$)/gim, '<h4 class="font-semibold text-xs text-gray-200 mt-2 mb-1">$1</h4>');
  html = html.replace(/^## (.*$)/gim, '<h3 class="font-bold text-sm text-cyan-300 mt-4 mb-2">$1</h3>');
  
  // Bold
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  
  // Lists
  html = html.replace(/^\* (.*$)/gim, '<li class="ml-4 list-disc text-gray-400">$1</li>');
  html = html.replace(/^- (.*$)/gim, '<li class="ml-4 list-disc text-gray-400">$1</li>');
  html = html.replace(/^\d+\. (.*$)/gim, '<li class="ml-4 list-decimal text-gray-400">$1</li>');
  
  // Paragraph wrap
  html = html.split('\n\n').map(p => {
    if (p.trim().startsWith('<li') || p.trim().startsWith('<h') || p.trim().startsWith('<pre')) {
      return p;
    }
    return `<p class="mb-1.5">${p}</p>`;
  }).join('');
  
  return html;
}

// Chart Initializer using Chart.js CDN
function renderCharts() {
  const ctx = document.getElementById('category-chart');
  if (!ctx) return;
  
  const data = getCategoryStats();
  
  categoryChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: Object.keys(data),
      datasets: [{
        data: Object.values(data),
        backgroundColor: [
          '#2979FF', // Blue - Infrastructure
          '#FFD600', // Yellow - Safety
          '#00E676', // Green - Utility
          '#FF3D00', // Red - Environment
          '#00E5FF'  // Cyan - Accessibility
        ],
        borderWidth: 1,
        borderColor: '#161925'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          position: 'right',
          labels: {
            color: '#9ca3af',
            font: {
              family: 'Outfit',
              size: 10
            },
            boxWidth: 12
          }
        }
      },
      cutout: '65%'
    }
  });
}

function updateChartsData() {
  if (!categoryChart) return;
  const data = getCategoryStats();
  categoryChart.data.labels = Object.keys(data);
  categoryChart.data.datasets[0].data = Object.values(data);
  categoryChart.update();
}

function getCategoryStats() {
  const stats = {
    Infrastructure: 0,
    Safety: 0,
    Utility: 0,
    Environment: 0,
    Accessibility: 0
  };
  
  state.reports.forEach(r => {
    const cat = r.category;
    if (stats.hasOwnProperty(cat)) {
      stats[cat]++;
    } else {
      // fallback other categories
      stats.Infrastructure++;
    }
  });
  
  return stats;
}

// Event Listeners Setup
function setupEventListeners() {
  // Key Modal controls
  elements.openKeyModalBtn.addEventListener('click', () => {
    elements.apiKeyInput.value = state.apiKey;
    elements.keyModal.classList.remove('hidden');
    elements.keyModal.classList.add('flex');
  });

  elements.saveKeyBtn.addEventListener('click', () => {
    const key = elements.apiKeyInput.value.trim();
    state.apiKey = key;
    localStorage.setItem('civiclens_key', key);
    elements.keyModal.classList.add('hidden');
    elements.keyModal.classList.remove('flex');
    updateApiIndicator(!!key);
    showNotification("API Key configuration updated!", "success");
  });

  // Report Modal controls
  elements.openReportModalBtn.addEventListener('click', () => {
    // Fill random lat/lng around Broad St coordinates if empty
    if (!elements.formLat.value) {
      elements.formLat.value = (40.7128 + (Math.random() - 0.5) * 0.01).toFixed(6);
      elements.formLng.value = (-74.0060 + (Math.random() - 0.5) * 0.01).toFixed(6);
    }
    elements.reportModal.classList.remove('hidden');
    elements.reportModal.classList.add('flex');
  });

  // Close modals clicking outside or close button
  elements.closeModalBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      elements.reportModal.classList.add('hidden');
      elements.reportModal.classList.remove('flex');
      elements.keyModal.classList.add('hidden');
      elements.keyModal.classList.remove('flex');
      clearFormPreview();
    });
  });

  // Drag and drop photo logic
  elements.imageUploadArea.addEventListener('click', () => elements.imageInput.click());
  
  elements.imageUploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    elements.imageUploadArea.classList.add('border-cyan-400');
  });

  elements.imageUploadArea.addEventListener('dragleave', () => {
    elements.imageUploadArea.classList.remove('border-cyan-400');
  });

  elements.imageUploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    elements.imageUploadArea.classList.remove('border-cyan-400');
    if (e.dataTransfer.files.length) {
      handleImageFile(e.dataTransfer.files[0]);
    }
  });

  elements.imageInput.addEventListener('change', (e) => {
    if (e.target.files.length) {
      handleImageFile(e.target.files[0]);
    }
  });

  // AI Multimodal report parser button
  elements.aiAnalyzeBtn.addEventListener('click', runImageAnalysis);

  // Form submit handler
  elements.reportForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const newRep = {
      id: `rep-${Date.now().toString().slice(-4)}`,
      title: elements.formTitle.value.trim(),
      description: elements.formDesc.value.trim(),
      category: elements.formCategory.value,
      severity: elements.formSeverity.value,
      latitude: parseFloat(elements.formLat.value),
      longitude: parseFloat(elements.formLng.value),
      status: "Pending",
      timestamp: new Date().toISOString(),
      upvotes: 1,
      reporter: "Citizen",
      comments: [
        { author: "System Log", text: "Report submitted online.", time: new Date().toISOString() }
      ],
      impactAnalysis: {
        trafficDelay: "Awaiting review",
        safetyRisk: "Awaiting inspection",
        estimatedCost: "$150",
        recommendedAction: "Initial evaluation pending dispatch."
      }
    };

    state.reports.unshift(newRep);
    saveState();
    
    // Reset and close
    elements.reportForm.reset();
    clearFormPreview();
    elements.reportModal.classList.add('hidden');
    elements.reportModal.classList.remove('flex');
    
    // Auto-focus the new issue
    handleReportSelect(newRep.id);
    showNotification("Civic report submitted successfully!", "success");
  });

  // Filter Tabs
  elements.filterTabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
      elements.filterTabs.forEach(t => t.classList.remove('active', 'border-cyan-400', 'text-cyan-400'));
      tab.classList.add('active', 'border-cyan-400', 'text-cyan-400');
      state.activeFilter = tab.getAttribute('data-filter');
      renderReportsList();
    });
  });

  // Chat/Simulation panel controls
  elements.chatSendBtn.addEventListener('click', sendSimulationMessage);
  
  elements.chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      sendSimulationMessage();
    }
  });

  // Suggestion chips handler
  elements.suggestionChips.forEach(chip => {
    chip.addEventListener('click', () => {
      elements.chatInput.value = chip.getAttribute('data-prompt');
      elements.chatInput.focus();
    });
  });
}

// Indicator coloring based on key presence
function updateApiIndicator(hasKey) {
  const badge = document.getElementById('api-key-status');
  if (hasKey) {
    badge.innerHTML = `<span class="w-2 h-2 rounded-full bg-emerald-400 inline-block mr-1.5 animate-pulse"></span>Live Mode (Gemini Connected)`;
    badge.className = "text-[11px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-medium flex items-center";
  } else {
    badge.innerHTML = `<span class="w-2 h-2 rounded-full bg-amber-400 inline-block mr-1.5 animate-pulse"></span>Simulation Mode (Mock AI)`;
    badge.className = "text-[11px] bg-amber-500/10 border border-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full font-medium flex items-center";
  }
}

// Form image handling
let uploadedImageBase64 = null;

function handleImageFile(file) {
  const reader = new FileReader();
  reader.onload = function(e) {
    uploadedImageBase64 = e.target.result.split(',')[1]; // Strip base64 headers
    elements.previewImage.src = e.target.result;
    elements.imagePreviewContainer.classList.remove('hidden');
    elements.imageUploadArea.classList.add('hidden');
    elements.aiAnalyzeBtn.removeAttribute('disabled');
    elements.aiAnalyzeBtn.classList.remove('opacity-50', 'cursor-not-allowed');
  };
  reader.readAsDataURL(file);
}

function clearFormPreview() {
  uploadedImageBase64 = null;
  elements.imagePreviewContainer.classList.add('hidden');
  elements.imageUploadArea.classList.remove('hidden');
  elements.imageInput.value = '';
  elements.aiAnalyzeBtn.setAttribute('disabled', 'true');
  elements.aiAnalyzeBtn.classList.add('opacity-50', 'cursor-not-allowed');
}

// API Toast Notification helper
function showNotification(message, type = 'success') {
  const alertContainer = document.getElementById('alert-banner');
  const alertText = document.getElementById('alert-text');
  
  alertText.innerText = message;
  
  // Set alert color scheme
  if (type === 'success') {
    alertContainer.className = "fixed top-6 right-6 z-50 glass-panel border-l-4 border-l-emerald-400 p-4 min-w-[280px] animate-slide-in flex items-center gap-3";
    alertContainer.style.borderLeftColor = "#00E676";
  } else if (type === 'info') {
    alertContainer.className = "fixed top-6 right-6 z-50 glass-panel border-l-4 border-l-cyan-400 p-4 min-w-[280px] animate-slide-in flex items-center gap-3";
    alertContainer.style.borderLeftColor = "#00E5FF";
  } else {
    alertContainer.className = "fixed top-6 right-6 z-50 glass-panel border-l-4 border-l-red-500 p-4 min-w-[280px] animate-slide-in flex items-center gap-3";
    alertContainer.style.borderLeftColor = "#FF3D00";
  }
  
  alertContainer.classList.remove('hidden');
  
  setTimeout(() => {
    alertContainer.classList.add('hidden');
  }, 4000);
}

// Execute direct API REST call to Gemini 2.5 Flash
async function executeGeminiRequest(prompt, mimeType = null, base64Data = null) {
  if (!state.apiKey) throw new Error("API Key missing");

  // Endpoint format
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${state.apiKey}`;
  
  const contents = [{
    parts: []
  }];

  if (base64Data && mimeType) {
    contents[0].parts.push({
      inlineData: {
        mimeType: mimeType,
        data: base64Data
      }
    });
  }
  
  contents[0].parts.push({
    text: prompt
  });

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ contents })
  });

  if (!response.ok) {
    const errorDetails = await response.json().catch(() => ({}));
    throw new Error(errorDetails.error?.message || `HTTP error ${response.status}`);
  }

  const result = await response.json();
  const textOutput = result.candidates?.[0]?.content?.parts?.[0]?.text;
  return textOutput;
}

// RUN MULTIMODAL ANALYSIS (Vision UI)
async function runImageAnalysis() {
  if (!uploadedImageBase64) return;
  
  elements.analyzeSpinner.classList.remove('hidden');
  elements.aiAnalyzeBtn.setAttribute('disabled', 'true');
  elements.aiAnalyzeBtn.innerText = "Analyzing Assets...";

  const file = elements.imageInput.files[0];
  const mimeType = file ? file.type : 'image/jpeg';
  
  const prompt = `You are a staff civic engineer. Look at this photo of a municipal issue. 
  Extract the following data into a valid JSON object schema:
  {
    "title": "Short title describing the issue",
    "category": "One of: Infrastructure, Safety, Health, Environment, Utility, Accessibility",
    "severity": "One of: Low, Medium, High, Critical",
    "description": "Short 1-2 sentence description explaining the issue seen in the photo",
    "trafficDelay": "Estimated delay (e.g. None, Minor, Major)",
    "safetyRisk": "Short summary of risk",
    "estimatedCost": "Estimated repair cost (e.g. $150, $400)",
    "recommendedAction": "Immediate recommendation steps"
  }
  Respond with only the raw JSON. Do not write markdown tags.`;

  try {
    let resultJSONText = "";
    
    if (state.apiKey) {
      resultJSONText = await executeGeminiRequest(prompt, mimeType, uploadedImageBase64);
    } else {
      // FALLBACK: Simulate vision parsing based on file names or fallback mock
      await new Promise(r => setTimeout(r, 2000)); // Mock latency
      
      const fileNameLower = file?.name?.toLowerCase() || "";
      if (fileNameLower.includes("pothole") || fileNameLower.includes("road") || fileNameLower.includes("crack")) {
        resultJSONText = JSON.stringify({
          title: "Sewer Hole Cave-in / Deep Pothole",
          category: "Infrastructure",
          severity: "High",
          description: "Dangerous subsidence on asphalt roadway surface. Threatens driver control and vehicle tires.",
          trafficDelay: "Minor to Moderate",
          safetyRisk: "High risk of vehicle damage or motorcyclist accidents",
          estimatedCost: "$450",
          recommendedAction: "Erect barricades. Coordinate cold-mix patch contractor within 12 hours."
        });
      } else if (fileNameLower.includes("trash") || fileNameLower.includes("waste") || fileNameLower.includes("garbage")) {
        resultJSONText = JSON.stringify({
          title: "Public Walkway Illegal Garbage Dump",
          category: "Environment",
          severity: "Medium",
          description: "Household trash bags and plastics discarded along the sidewalk edge.",
          trafficDelay: "None",
          safetyRisk: "Attracting pests, blocking pedestrian walking lane",
          estimatedCost: "$180",
          recommendedAction: "Alert local sanitation district. Dispatch garbage cleanup van today."
        });
      } else {
        // Generic response
        resultJSONText = JSON.stringify({
          title: "Unidentified Municipal Maintenance Alert",
          category: "Infrastructure",
          severity: "Medium",
          description: "Physical damage/hazard reported via photo upload.",
          trafficDelay: "None",
          safetyRisk: "Minor structural degradation risk",
          estimatedCost: "$220",
          recommendedAction: "Schedule inspector visit to site coordinates."
        });
      }
    }

    // Clean JSON content if wrapped in markdown formatting
    let cleanJSON = resultJSONText.trim();
    if (cleanJSON.startsWith('```')) {
      cleanJSON = cleanJSON.replace(/^```json/, '').replace(/^```/, '').replace(/```$/, '').trim();
    }
    
    const parsedData = JSON.parse(cleanJSON);
    
    // Fill Form inputs
    elements.formTitle.value = parsedData.title || '';
    elements.formDesc.value = parsedData.description || '';
    elements.formCategory.value = parsedData.category || 'Infrastructure';
    elements.formSeverity.value = parsedData.severity || 'Medium';

    showNotification("AI image analysis complete! Fields prefilled.", "success");

  } catch (error) {
    console.error("AI analysis error:", error);
    showNotification("AI Analysis failed. Please fill form details manually.", "error");
  } finally {
    elements.analyzeSpinner.classList.add('hidden');
    elements.aiAnalyzeBtn.removeAttribute('disabled');
    elements.aiAnalyzeBtn.innerText = "Re-run Analysis";
  }
}

// SEND SIMULATION MESSAGE
async function sendSimulationMessage() {
  const query = elements.chatInput.value.trim();
  if (!query) return;

  // Add User message
  state.chatHistory.push({ sender: 'user', text: query, timestamp: new Date().toISOString() });
  renderChat();
  elements.chatInput.value = '';

  // Add loading placeholder for AI
  const aiMessageIndex = state.chatHistory.length;
  state.chatHistory.push({ sender: 'ai', text: 'Analyzing variables and simulating scenarios... 📊', timestamp: new Date().toISOString() });
  renderChat();

  try {
    let responseText = "";

    // Clear previous simulation overlays on map first
    MapManager.clearSimulationOverlays();

    if (state.apiKey) {
      const systemPrompt = `You are the CivicLens Decision Intelligence AI engine.
      Analyze the query: "${query}" using your general intelligence and municipal scenario forecasting systems.
      We have active files in memory:
      - 5 Active Reports (Infrastructure, Utility, Safety, Environment, Accessibility issues).
      - Zone details (Zone A: Downtown/Commercial, Zone B: Residential, Zone C: Suburbs, Zone D: Industrial).
      
      Respond in clear, professional markdown explaining:
      1. Quantitative Impact (expected scores/percentages)
      2. Critical risks or vulnerabilities
      3. Recommended actions / scheduling modifications.
      Keep it readable, engaging, and professional. Use formatting tags correctly.`;
      
      responseText = await executeGeminiRequest(systemPrompt);

      // Trigger map highlights based on output text
      triggerVisualIndicators(query);

    } else {
      // Simulation mode: Check preseeded simulations
      await new Promise(r => setTimeout(r, 1500)); // Latency mock
      
      const matched = preseededSimulations.find(sim => 
        query.toLowerCase().includes(sim.prompt.toLowerCase())
      );

      if (matched) {
        responseText = matched.response;
        
        // Custom visual simulations on Leaflet map
        if (query.toLowerCase().includes("flood")) {
          MapManager.drawFloodOverlay(40.7110, -74.0030, 450); // Draw blue pulsing flood zone around Elm Dr
          showNotification("Visual flood overlay mapped in Zone A", "info");
        } else if (query.toLowerCase().includes("budget")) {
          showNotification("Simulating resource reallocation charts...", "info");
        }
      } else {
        responseText = `### 📊 AI Assessment Summary
**Input Prompt:** "${query}"
*Simulation Mode is active.*

To get a detailed dynamic simulation, connect your live **Gemini API Key**.
*General Simulation Outline:*
1.  **Risk Analysis:** Immediate operations will proceed under standard resource allocation configurations.
2.  **Resource Impact:** No structural changes predicted.
3.  **Actionable Recommendation:** Consider re-testing with keywords: **"reallocate budget"** or **"flash flood"** for high-fidelity interactive scenario simulations.`;
      }
    }

    // Update state and re-render
    state.chatHistory[aiMessageIndex].text = responseText;
    renderChat();

  } catch (error) {
    console.error("Simulation error:", error);
    state.chatHistory[aiMessageIndex].text = `⚠️ **Error executing simulation request:** ${error.message}. Please verify your API Key configuration or check your network connection.`;
    renderChat();
  }
}

// Identify keywords and trigger map visualizations dynamically
function triggerVisualIndicators(queryText) {
  const query = queryText.toLowerCase();
  if (query.includes("flood") || query.includes("water") || query.includes("rain")) {
    MapManager.drawFloodOverlay(40.7128, -74.0060, 500);
    showNotification("AI flagged flood zone mapped.", "info");
  } else if (query.includes("pothole") || query.includes("infrastructure") || query.includes("road")) {
    // Focus Broad St (the pothole)
    MapManager.focusLocation(40.7128, -74.0060, 16);
  }
}
