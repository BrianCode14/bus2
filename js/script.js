// ============================
// BusYA - JavaScript Principal
// ============================

// ============================
// Prevenir Zoom en Dispositivos Móviles
// ============================
document.addEventListener('touchmove', function(event) {
    if (event.scale !== 1) {
        event.preventDefault();
    }
}, { passive: false });

document.addEventListener('gesturestart', function(event) {
    event.preventDefault();
}, false);

// Desabilitar zoom con doble tap
let lastTouchEnd = 0;
document.addEventListener('touchend', function(event) {
    const now = Date.now();
    if (now - lastTouchEnd <= 300) {
        event.preventDefault();
    }
    lastTouchEnd = now;
}, false);

document.addEventListener('DOMContentLoaded', function() {
    console.log('BusYA - App Iniciada');
    
    // Inicializar mapa
    initializeMap();
    
    // Inicializar eventos
    initializeEventListeners();
    loadInitialData();
});

/**
 * Inicializa el mapa de Leaflet
 */
function initializeMap() {
    const mapElement = document.getElementById('map');
    const contactMapElement = document.getElementById('contactMap');
    
    if (mapElement) {
        initializeMainMap(mapElement);
    }
    
    if (contactMapElement) {
        initializeContactMap(contactMapElement);
    }
}

/**
 * Inicializa el mapa principal con marcadores de autobuses
 * @param {HTMLElement} mapElement - Elemento donde se renderizará el mapa
 */
function initializeMainMap(mapElement) {
    // Coordenadas de centro (Entre Ríos, Argentina)
    const centerCoords = [-32.0, -60.5];
    
    // Crear mapa con Leaflet
    const map = L.map(mapElement).setView(centerCoords, 13);
    
    // Agregar capa de OpenStreetMap
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
        minZoom: 2
    }).addTo(map);
    
    // Agregar marcadores de autobuses
    addBusMarkers(map);
    
    // Guardar referencia del mapa globalmente
    window.busYAMap = map;
}

/**
 * Inicializa el mapa de contacto con ubicación de oficina
 * @param {HTMLElement} mapElement - Elemento donde se renderizará el mapa
 */
function initializeContactMap(mapElement) {
    // Coordenadas de la oficina (Entre Ríos, Argentina)
    const officeCoords = [-32.0, -60.5];
    
    // Crear mapa con Leaflet
    const map = L.map(mapElement).setView(officeCoords, 15);
    
    // Agregar capa de OpenStreetMap
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
        minZoom: 2
    }).addTo(map);
    
    // Crear icono personalizado para la oficina
    const officeIcon = L.icon({
        iconUrl: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNSIgaGVpZ2h0PSI0MSIgdmlld0JveD0iMCAwIDI1IDQxIj48cGF0aCBkPSJNMTIuNSAwQzUuNTk2IDAgMCA1LjU5NiAwIDEyLjVjMCA4LjAzMSAxMi41IDI1IDEyLjUgMjVzMTIuNS0xNi45NjkgMTIuNS0yNUMyNSA1LjU5NiAxOS40MDQgMCAxMi41IDAiIGZpbGw9IiNkYzM1NDUiLz48Y2lyY2xlIGN4PSIxMi41IiBjeT0iMTIuNSIgcj0iNC41IiBmaWxsPSJ3aGl0ZSIvPjwvc3ZnPg==',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34]
    });
    
    // Agregar marcador de la oficina
    const officeMarker = L.marker(officeCoords, { icon: officeIcon }).addTo(map);
    
    // Popup de la oficina
    const officePopup = `
        <div style="font-family: Arial; font-size: 13px;">
            <h6 style="margin: 0 0 8px 0; color: #333; font-weight: bold;">BusYA - Oficina Principal</h6>
            <p style="margin: 0 0 5px 0; color: #666;">
                <strong>Dirección:</strong> Calle Principal 123
            </p>
            <p style="margin: 0 0 5px 0; color: #666;">
                <strong>Teléfono:</strong> +1 (555) 123-4567
            </p>
            <p style="margin: 0; color: #666;">
                <strong>Email:</strong> info@busya.com
            </p>
        </div>
    `;
    
    officeMarker.bindPopup(officePopup);
    officeMarker.openPopup();
}

/**
 * Agrega marcadores de autobuses en el mapa
 * @param {L.Map} map - Instancia del mapa Leaflet
 */
function addBusMarkers(map) {
    // Icono personalizado para autobuses
    const busIcon = L.icon({
        iconUrl: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNSIgaGVpZ2h0PSI0MSIgdmlld0JveD0iMCAwIDI1IDQxIj48cGF0aCBkPSJNMTIuNSAwQzUuNTk2IDAgMCA1LjU5NiAwIDEyLjVjMCA4LjAzMSAxMi41IDI1IDEyLjUgMjVzMTIuNS0xNi45NjkgMTIuNS0yNUMyNSA1LjU5NiAxOS40MDQgMCAxMi41IDAiIGZpbGw9IiMwMDdiZmYiLz48Y2lyY2xlIGN4PSIxMi41IiBjeT0iMTIuNSIgcj0iNC41IiBmaWxsPSJ3aGl0ZSIvPjwvc3ZnPg==',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34]
    });
    
    // Datos de ejemplo de autobuses
    const buses = [
        {
            id: 'B-101',
            lat: -32.0,
            lng: -60.5,
            ruta: 'Ruta B-101',
            destino: 'Paraná - Concordia'
        },
        {
            id: 'B-205',
            lat: -31.9,
            lng: -60.4,
            ruta: 'Ruta B-205',
            destino: 'Gualeguaychú - Centro'
        },
        {
            id: 'B-310',
            lat: -32.1,
            lng: -60.6,
            ruta: 'Ruta B-310',
            destino: 'Federal - Concordia'
        }
    ];
    
    buses.forEach(bus => {
        // Crear marcador
        const marker = L.marker([bus.lat, bus.lng], { icon: busIcon }).addTo(map);
        
        // Popup del autobús
        const busPopup = `
            <div style="font-family: Arial; font-size: 13px;">
                <h6 style="margin: 0 0 8px 0; color: #333; font-weight: bold;">${bus.ruta}</h6>
                <p style="margin: 0 0 5px 0; color: #666;">
                    <strong>Destino:</strong> ${bus.destino}
                </p>
                <p style="margin: 0; color: #666;">
                    <strong>Estado:</strong> <span style="color: #28a745; font-weight: bold;">En tránsito</span>
                </p>
            </div>
        `;
        
        marker.bindPopup(busPopup);
    });
}

/**
 * Inicializa los event listeners de la aplicación
 */
function initializeEventListeners() {
    const searchForm = document.getElementById('searchForm');
    
    if (searchForm) {
        searchForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleSearch();
        });
    }
}

/**
 * Carga datos iniciales de la aplicación
 */
function loadInitialData() {
    console.log('Cargando datos iniciales...');
    // Aquí irá la lógica para cargar datos desde una API
}

/**
 * Maneja la búsqueda de rutas
 */
function handleSearch() {
    const origen = document.getElementById('origen').value;
    const destino = document.getElementById('destino').value;
    
    if (!origen || !destino) {
        alert('Por favor completa ambos campos');
        return;
    }
    
    console.log(`Buscando rutas de ${origen} a ${destino}`);
    searchRoutes(origen, destino);
}

/**
 * Busca rutas disponibles
 * @param {string} origen - Punto de salida
 * @param {string} destino - Punto de destino
 */
function searchRoutes(origen, destino) {
    // Mostrar un loader mientras se buscan rutas
    const resultsContainer = document.getElementById('resultsContainer');
    resultsContainer.innerHTML = '<div class="text-center"><div class="spinner-border" role="status"><span class="visually-hidden">Buscando...</span></div></div>';
    
    // Simular una petición a la API
    setTimeout(() => {
        displayResults(origen, destino);
    }, 1000);
}

/**
 * Muestra los resultados de búsqueda
 * @param {string} origen - Punto de salida
 * @param {string} destino - Punto de destino
 */
function displayResults(origen, destino) {
    const resultsContainer = document.getElementById('resultsContainer');
    
    // Datos de ejemplo - En producción, estos vendrían de una API
    const routes = [
        {
            numero: 'B-101',
            origen: origen,
            destino: destino,
            tiempoEspera: '5 min',
            distancia: '2.5 km',
            paradas: 8,
            disponibles: 45
        },
        {
            numero: 'B-205',
            origen: origen,
            destino: destino,
            tiempoEspera: '12 min',
            distancia: '2.5 km',
            paradas: 6,
            disponibles: 32
        },
        {
            numero: 'B-310',
            origen: origen,
            destino: destino,
            tiempoEspera: '18 min',
            distancia: '2.5 km',
            paradas: 10,
            disponibles: 28
        }
    ];
    
    let html = '<h4 class="mb-4">Rutas disponibles</h4>';
    
    routes.forEach(route => {
        html += `
            <div class="bus-route-card">
                <div class="bus-number">${route.numero}</div>
                <div class="bus-info">
                    <div class="info-item">
                        <i class="fas fa-clock"></i>
                        <span>Espera: ${route.tiempoEspera}</span>
                    </div>
                    <div class="info-item">
                        <i class="fas fa-road"></i>
                        <span>Distancia: ${route.distancia}</span>
                    </div>
                    <div class="info-item">
                        <i class="fas fa-stop-circle"></i>
                        <span>Paradas: ${route.paradas}</span>
                    </div>
                    <div class="info-item">
                        <i class="fas fa-chair"></i>
                        <span>Asientos: ${route.disponibles}</span>
                    </div>
                </div>
                <button class="btn btn-primary mt-3 w-100" onclick="selectRoute('${route.numero}')">
                    <i class="fas fa-arrow-right"></i> Ver detalles
                </button>
            </div>
        `;
    });
    
    resultsContainer.innerHTML = html;
    
    // Scroll a los resultados
    resultsContainer.scrollIntoView({ behavior: 'smooth' });
}

/**
 * Selecciona una ruta
 * @param {string} routeNumber - Número de ruta
 */
function selectRoute(routeNumber) {
    console.log(`Ruta seleccionada: ${routeNumber}`);
    alert(`Has seleccionado la ruta ${routeNumber}`);
    // Aquí irá la lógica para ver detalles de la ruta
}

/**
 * Obtiene la ubicación del usuario
 */
function getUserLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            function(position) {
                const latitude = position.coords.latitude;
                const longitude = position.coords.longitude;
                console.log(`Ubicación: ${latitude}, ${longitude}`);
                // Aquí irá la lógica para usar la ubicación
            },
            function(error) {
                console.error('Error obteniendo ubicación:', error);
            }
        );
    }
}

/**
 * Muestra una notificación al usuario
 * @param {string} message - Mensaje a mostrar
 * @param {string} type - Tipo de notificación (success, danger, warning, info)
 */
function showNotification(message, type = 'info') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
    alertDiv.role = 'alert';
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    const container = document.querySelector('body');
    container.insertBefore(alertDiv, container.firstChild);
    
    // Auto-cerrar después de 5 segundos
    setTimeout(() => {
        alertDiv.remove();
    }, 5000);
}

// Exportar funciones para uso global
window.selectRoute = selectRoute;
window.showNotification = showNotification;
