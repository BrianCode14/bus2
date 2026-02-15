// BusYA MAP APP - JavaScript
let map, userMarker, userLocation, watchId;
let stops = [];
let currentStop = null;

// ============================
// Inicialización
// ============================
document.addEventListener('DOMContentLoaded', function() {
    preventMobileZoom();
    initializeMap();
    checkBusySchedule();
    setInterval(checkBusySchedule, 60000);
    setupEventListeners();
    getUserLocation();
    loadStops();
});

// ============================
// Prevenir Zoom Móvil
// ============================
function preventMobileZoom() {
    document.addEventListener('touchmove', function(event) {
        if (event.scale !== 1) {
            event.preventDefault();
        }
    }, { passive: false });

    document.addEventListener('gesturestart', function(event) {
        event.preventDefault();
    }, false);

    let lastTouchEnd = 0;
    document.addEventListener('touchend', function(event) {
        const now = Date.now();
        if (now - lastTouchEnd <= 300) {
            event.preventDefault();
        }
        lastTouchEnd = now;
    }, false);
}

// ============================
// Inicializar Mapa
// ============================
function initializeMap() {
    map = L.map('mapContainer').setView([-32.0, -60.5], 12);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap',
        maxZoom: 19,
        minZoom: 2
    }).addTo(map);
    
    L.control.zoom({ position: 'bottomright' }).addTo(map);
    addCenterButton();
}

function addCenterButton() {
    const btn = document.createElement('button');
    btn.innerHTML = '📍';
    btn.style.cssText = 'position:fixed;bottom:20px;left:20px;width:50px;height:50px;background:linear-gradient(135deg,#17a2b8 0%,#0c5460 100%);border:none;border-radius:50%;color:white;font-size:24px;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,0.3);z-index:999;transition:all 0.3s ease;';
    
    btn.addEventListener('mouseover', () => btn.style.transform = 'scale(1.1)');
    btn.addEventListener('mouseout', () => btn.style.transform = 'scale(1)');
    btn.addEventListener('click', () => {
        if (userLocation && map) {
            map.setView([userLocation.lat, userLocation.lng], 15);
            showNotification('Centrado en tu ubicación');
        }
    });
    
    document.body.appendChild(btn);
}

function getUserLocation() {
    if (!navigator.geolocation) {
        showNotification('Tu navegador no soporta geolocalización', 'error');
        return;
    }
    
    const options = { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 };

    watchId = navigator.geolocation.watchPosition(
        function(position) {
            userLocation = {
                lat: position.coords.latitude,
                lng: position.coords.longitude,
                accuracy: position.coords.accuracy
            };
            
            updateUserMarker();
            
            if (map.getZoom() < 15) {
                map.setView([userLocation.lat, userLocation.lng], 15);
            }
        },
        function(error) {
            const errors = {
                1: 'Por favor, permite el acceso a tu ubicación',
                2: 'Ubicación no disponible',
                3: 'Tiempo de espera agotado'
            };
            showNotification(errors[error.code] || 'Error de ubicación', 'error');
        },
        options
    );
}

function updateUserMarker() {
    if (!userLocation || !map) return;
    
    if (userMarker) {
        userMarker.setLatLng([userLocation.lat, userLocation.lng]);
    } else {
        createUserMarker();
    }
}

function createUserMarker() {
    if (!userLocation || !map) return;
    
    const userIcon = L.icon({
        iconUrl: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgdmlld0JveD0iMCAwIDQwIDQwIj48Y2lyY2xlIGN4PSIyMCIgY3k9IjIwIiByPSIyMCIgZmlsbD0iIzAwN2JmZiIgb3BhY2l0eT0iMC4xNSIvPjxjaXJjbGUgY3g9IjIwIiBjeT0iMjAiIHI9IjEyIiBmaWxsPSIjMDA3YmZmIi8+PGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iNiIgZmlsbD0id2hpdGUiIHN0cm9rZT0iIzAwN2JmZiIgc3Ryb2tlLXdpZHRoPSIyIi8+PC9zdmc+',
        iconSize: [40, 40],
        iconAnchor: [20, 20],
        popupAnchor: [0, -20],
        className: 'user-marker'
    });
    
    userMarker = L.marker([userLocation.lat, userLocation.lng], { icon: userIcon })
        .addTo(map)
        .bindPopup(`<strong>📍 Tu ubicación</strong><br><small>Precisión: ${Math.round(userLocation.accuracy)}m</small>`);
}

// ============================
// Validar Horarios Operativos
// ============================
function checkBusySchedule() {
    const hour = new Date().getHours();
    const isActive = hour >= 6 && hour < 23;
    
    const statusElement = document.getElementById('statusHour');
    statusElement.textContent = isActive ? '🟢 En Línea' : '🔴 Fuera de Línea';
    statusElement.className = 'status-badge ' + (isActive ? 'active' : 'inactive');
    
    const addStopBtn = document.getElementById('addStopBtn');
    addStopBtn.style.opacity = isActive ? '1' : '0.5';
}

// ============================
// Event Listeners
// ============================
function setupEventListeners() {
    document.getElementById('addStopBtn').addEventListener('click', function() {
        if (new Date().getHours() < 6 || new Date().getHours() >= 23) {
            showNotification('Los colectivos no están en línea (6 AM - 11 PM)', 'error');
            return;
        }
        openAddStopPanel();
    });
    
    document.getElementById('reportBtn').addEventListener('click', openReportPanel);
    document.getElementById('stopForm').addEventListener('submit', createStop);
    document.getElementById('reportForm').addEventListener('submit', submitReport);
}

// ============================
// Panel Agregar Parada
// ============================
function openAddStopPanel() {
    if (!userLocation) {
        showNotification('Esperando ubicación...', 'warning');
        return;
    }
    
    document.getElementById('addStopPanel').classList.add('active');
    document.getElementById('stopCoords').textContent = 
        `${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)}`;
}

function closeAddStopPanel() {
    document.getElementById('addStopPanel').classList.remove('active');
    document.getElementById('stopForm').reset();
}

function createStop(event) {
    event.preventDefault();
    
    const stopName = document.getElementById('stopName').value;
    const stopDesc = document.getElementById('stopDesc').value;
    
    if (!userLocation) {
        showNotification('Ubicación no disponible', 'error');
        return;
    }
    
    const stop = {
        id: Date.now(),
        name: stopName,
        description: stopDesc,
        lat: userLocation.lat,
        lng: userLocation.lng,
        createdAt: new Date(),
        routes: [],
        messages: [],
        incidents: []
    };
    
    stops.push(stop);
    saveStops();
    addStopMarker(stop);
    closeAddStopPanel();
    showNotification('¡Parada creada correctamente!', 'success');
}

// ============================
// Marcadores de Paradas
// ============================
function addStopMarker(stop) {
    const stopIcon = L.icon({
        iconUrl: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNSIgaGVpZ2h0PSI0MSIgdmlld0JveD0iMCAwIDI1IDQxIj48cGF0aCBkPSJNMTIuNSAwQzUuNTk2IDAgMCA1LjU5NiAwIDEyLjVjMCA4LjAzMSAxMi41IDI1IDEyLjUgMjVzMTIuNS0xNi45NjkgMTIuNS0yNUMyNSA1LjU5NiAxOS40MDQgMCAxMi41IDAiIGZpbGw9IiNmZmM1MzMiLz48Y2lyY2xlIGN4PSIxMi41IiBjeT0iMTIuNSIgcj0iNC41IiBmaWxsPSJ3aGl0ZSIvPjwvc3ZnPg==',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34]
    });
    
    L.marker([stop.lat, stop.lng], { icon: stopIcon })
        .addTo(map)
        .bindPopup(`<strong>${stop.name}</strong><br>${stop.description}`)
        .on('click', () => openStopDetail(stop));
}

// ============================
// Detalles de Parada
// ============================
function openStopDetail(stop) {
    currentStop = stop;
    
    document.getElementById('detailStopName').textContent = stop.name;
    document.getElementById('detailStopCoords').textContent = 
        `${stop.lat.toFixed(4)}, ${stop.lng.toFixed(4)}`;
    document.getElementById('detailStopDesc').textContent = stop.description || 'Sin descripción';
    
    displayRoutes(stop);
    displayChatMessages(stop);
    
    document.getElementById('stopDetailPanel').classList.add('active');
}

function closeStopDetailPanel() {
    document.getElementById('stopDetailPanel').classList.remove('active');
    document.getElementById('chatInput').value = '';
    currentStop = null;
}

function deleteCurrentStop() {
    if (!currentStop) return;
    
    // Confirmar antes de borrar
    if (!confirm(`¿Estás seguro de que quieres borrar la parada "${currentStop.name}"?`)) {
        return;
    }
    
    // Eliminar la parada del array
    stops = stops.filter(stop => stop.id !== currentStop.id);
    
    // Guardar cambios
    saveStops();
    
    // Limpiar y refrescar marcadores del mapa
    refreshMapMarkers();
    
    // Cerrar panel
    closeStopDetailPanel();
    
    // Notificar
    showNotification('¡Parada borrada correctamente!', 'success');
}

function refreshMapMarkers() {
    // Eliminar todos los marcadores del mapa excepto el del usuario
    map.eachLayer(layer => {
        if (layer instanceof L.Marker && layer !== userMarker) {
            map.removeLayer(layer);
        }
    });
    
    // Recargar las paradas
    stops.forEach(stop => addStopMarker(stop));
}

// ============================
// Rutas en la Parada
// ============================
function displayRoutes(stop) {
    const routesList = document.getElementById('routesList');
    routesList.innerHTML = '';
    
    const exampleRoutes = [
        { number: 'B-101', status: true },
        { number: 'B-205', status: true },
        { number: 'B-310', status: false }
    ];
    
    const isOnline = new Date().getHours() >= 6 && new Date().getHours() < 23;
    
    exampleRoutes.forEach(route => {
        const routeCard = document.createElement('div');
        routeCard.className = 'route-card';
        routeCard.innerHTML = `
            <div class="route-info">
                <div class="route-number">${route.number}</div>
                <div class="route-status">
                    <span class="route-status-badge ${isOnline ? 'online' : 'offline'}">
                        ${isOnline ? '🟢 En Línea' : '🔴 Fuera de Línea'}
                    </span>
                </div>
            </div>
        `;
        routesList.appendChild(routeCard);
    });
}

// ============================
// Chat de Parada
// ============================
function displayChatMessages(stop) {
    const chatContainer = document.getElementById('chatMessages');
    chatContainer.innerHTML = '';
    
    if (stop.messages.length === 0) {
        chatContainer.innerHTML = '<p style="text-align:center;color:#999;padding:1rem;font-size:0.9rem;">Sin mensajes aún</p>';
        return;
    }
    
    stop.messages.forEach(msg => {
        const messageEl = document.createElement('div');
        messageEl.className = `chat-message ${msg.own ? 'own' : 'other'}`;
        const time = new Date(msg.timestamp).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
        messageEl.innerHTML = `${msg.text}<div class="chat-time">${time}</div>`;
        chatContainer.appendChild(messageEl);
    });
    
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

function sendChatMessage(event) {
    if (event) event.preventDefault();
    if (!currentStop) return;
    
    const input = document.getElementById('chatInput');
    const text = input.value.trim();
    
    if (!text) return;
    
    const message = {
        text: text,
        timestamp: new Date(),
        own: true,
        user: 'Tú'
    };
    
    currentStop.messages.push(message);
    saveStops();
    displayChatMessages(currentStop);
    input.value = '';
    input.focus();
}

// ============================
// Reportar Incidencias
// ============================
function openReportPanel() {
    document.getElementById('reportPanel').classList.add('active');
}

function closeReportPanel() {
    document.getElementById('reportPanel').classList.remove('active');
    document.getElementById('reportForm').reset();
}

function submitReport(event) {
    event.preventDefault();
    
    const report = {
        id: Date.now(),
        route: document.getElementById('routeNumber').value,
        type: document.getElementById('incidenceType').value,
        description: document.getElementById('incidenceDesc').value,
        timestamp: new Date(),
        location: userLocation
    };
    
    closeReportPanel();
    showNotification('¡Reporte enviado correctamente!', 'success');
}

// ============================
// LocalStorage - Paradas
// ============================
function saveStops() {
    localStorage.setItem('busya_stops', JSON.stringify(stops));
}

function loadStops() {
    const saved = localStorage.getItem('busya_stops');
    
    if (saved) {
        try {
            stops = JSON.parse(saved);
            stops.forEach(stop => addStopMarker(stop));
        } catch (e) {
            console.error('Error cargando paradas:', e);
        }
    }
}

// ============================
// Notificaciones
// ============================
function showNotification(message, type = 'success') {
    const toast = document.getElementById('notificationToast');
    const messageEl = document.getElementById('toastMessage');
    
    messageEl.textContent = message;
    toast.className = 'notification-toast show';
    
    const colors = {
        error: '#dc3545',
        warning: '#ffc107',
        success: '#28a745'
    };
    
    toast.style.background = colors[type] || colors.success;
    toast.style.color = type === 'warning' ? '#333' : 'white';
    
    setTimeout(() => toast.classList.remove('show'), 3000);
}

// ============================
// Exportar funciones globales
// ============================
window.openAddStopPanel = openAddStopPanel;
window.closeAddStopPanel = closeAddStopPanel;
window.openReportPanel = openReportPanel;
window.closeReportPanel = closeReportPanel;
window.closeStopDetailPanel = closeStopDetailPanel;
window.deleteCurrentStop = deleteCurrentStop;
window.sendChatMessage = sendChatMessage;
