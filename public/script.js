/**
 * ProductOS — Frontend Script
 * 
 * ¿Por qué este archivo existe separado del HTML?
 * → Separación de responsabilidades: el HTML describe estructura,
 *   el CSS describe apariencia, el JS describe comportamiento.
 *   Mezclarlos hace el código difícil de mantener.
 */

const API_URL = 'http://localhost:3000/api';

// =============================================
// UTILIDADES (funciones de apoyo reutilizables)
// =============================================

/**
 * Muestra una notificación tipo "toast" en la esquina inferior derecha.
 * @param {string} msg  - El mensaje a mostrar
 * @param {'success'|'error'} type - El tipo de alerta
 * 
 * ¿Por qué toast en vez de alert()?
 * → alert() bloquea el hilo de JS. Los toasts son no-bloqueantes
 *   y dan mejor experiencia al usuario.
 */
function showToast(msg, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.innerHTML = `
        <span class="toast-icon">${type === 'success' ? '✓' : '✗'}</span>
        <span>${msg}</span>
    `;
    container.appendChild(toast);

    // Auto-eliminar después de 3 segundos
    setTimeout(() => {
        toast.style.animation = 'toastIn 0.25s ease reverse both';
        setTimeout(() => toast.remove(), 250);
    }, 3000);
}

// =============================================
// NAVEGACIÓN POR TABS
// =============================================

/**
 * Cambia la pestaña activa.
 * @param {string} tabName  - El nombre del tab a mostrar
 * @param {HTMLElement} btn - El botón que disparó el evento
 * 
 * ¿Qué hace exactamente?
 * 1. Esconde todos los paneles (remueve clase 'active')
 * 2. Muestra el panel objetivo (agrega clase 'active')
 * 3. Actualiza el estilo del botón activo
 * 4. Carga los datos del tab correspondiente
 */
function showTab(tabName, btn) {
    // Ocultar todos los paneles
    document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
    // Desactivar todos los botones de nav
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));

    // Activar el panel y botón correspondientes
    document.getElementById(`tab-${tabName}`).classList.add('active');
    if (btn) btn.classList.add('active');

    // Cargar datos según el tab
    if (tabName === 'productos') cargarProductos();
    if (tabName === 'usuarios') cargarUsuarios();
}

// =============================================
// API DE PRODUCTOS (CRUD)
// =============================================

/**
 * GET /api/productos
 * Trae todos los productos del servidor y los renderiza.
 * 
 * ¿Por qué async/await?
 * → fetch() devuelve una Promise. Con async/await podemos escribir
 *   código asíncrono que se lee como si fuera síncrono (más claro).
 */
async function cargarProductos() {
    const container = document.getElementById('productos-list');
    // Mostrar skeleton mientras cargamos
    container.innerHTML = `
        <div class="skeleton-grid">
            <div class="skeleton"></div>
            <div class="skeleton"></div>
            <div class="skeleton"></div>
        </div>`;

    try {
        const response = await fetch(`${API_URL}/productos`);
        
        // ¿Por qué verificar response.ok?
        // → fetch() NO lanza error en HTTP 404/500, solo en errores de red.
        //   Debemos verificar manualmente el código de estado.
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        
        const data = await response.json();

        if (data.success && data.data.length > 0) {
            // Actualizar estadísticas
            actualizarEstadisticas(data.data);
            // Renderizar cards
            container.innerHTML = data.data.map(renderProductoCard).join('');
            // Actualizar badge del sidebar
            document.getElementById('badge-count').textContent = data.data.length;
        } else {
            container.innerHTML = renderEmptyState('No hay productos registrados. ¡Crea uno!');
            document.getElementById('badge-count').textContent = '0';
        }
    } catch (error) {
        // Si hay error de red (servidor apagado, etc.)
        container.innerHTML = renderEmptyState('No se pudo conectar al servidor.');
        setStatus(false);
    }
}

/**
 * Genera el HTML de una tarjeta de producto.
 * @param {Object} p - El objeto producto
 * @returns {string} HTML de la tarjeta
 * 
 * ¿Por qué una función separada?
 * → Si necesitas cambiar el diseño de la card, cambias UN lugar.
 *   Esto se llama principio DRY (Don't Repeat Yourself).
 */
function renderProductoCard(p) {
    return `
    <div class="producto-card" style="animation-delay: ${Math.random() * 0.15}s">
        <div class="card-top">
            <h3>${escapeHtml(p.nombre)}</h3>
            <span class="card-id">#${p.id}</span>
        </div>
        <p class="descripcion">${escapeHtml(p.descripcion)}</p>
        <div class="card-meta">
            <span class="precio">$${Number(p.precio).toFixed(2)}</span>
            <span class="categoria">${escapeHtml(p.categoria || 'General')}</span>
        </div>
        <div class="card-actions">
            <button class="btn btn--edit" onclick="abrirEditar(${p.id})">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
                Editar
            </button>
            <button class="btn btn--delete" onclick="eliminarProducto(${p.id})">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/>
                    <path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/>
                </svg>
                Eliminar
            </button>
        </div>
    </div>`;
}

function renderEmptyState(msg) {
    return `
    <div class="empty-state">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
        <p>${msg}</p>
    </div>`;
}

/**
 * Calcula y muestra estadísticas de los productos.
 * → Procesar datos en el frontend es válido para visualización.
 *   El procesamiento pesado o privado siempre debe hacerse en el backend.
 */
function actualizarEstadisticas(productos) {
    const total = productos.length;
    const promedio = total > 0
        ? (productos.reduce((sum, p) => sum + Number(p.precio || 0), 0) / total).toFixed(2)
        : '0.00';
    const categorias = new Set(productos.map(p => p.categoria)).size;

    document.getElementById('stat-total').textContent = total;
    document.getElementById('stat-avg').textContent = `$${promedio}`;
    document.getElementById('stat-cats').textContent = categorias;
}

// ---- CREAR PRODUCTO ----

/**
 * POST /api/productos
 * Lee los valores del formulario y los envía al servidor.
 * 
 * ¿Por qué JSON.stringify en el body?
 * → HTTP solo transmite texto. Convertimos el objeto JS a string JSON.
 *   El servidor lo reconvierte con express.json() (configurado en server.js).
 */
async function crearProducto() {
    const nombre = document.getElementById('nombre').value.trim();
    const descripcion = document.getElementById('descripcion').value.trim();
    const precio = parseFloat(document.getElementById('precio').value) || 0;
    const categoria = document.getElementById('categoria').value.trim();

    // Validación en frontend (UX rápida)
    // ¡Pero el backend TAMBIÉN valida! El frontend puede desactivarse.
    if (!nombre || !descripcion) {
        showToast('Nombre y descripción son obligatorios', 'error');
        return;
    }

    const producto = { nombre, descripcion, precio, categoria: categoria || 'General' };

    try {
        const response = await fetch(`${API_URL}/productos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }, // Le decimos al servidor qué formato enviamos
            body: JSON.stringify(producto)
        });

        if (response.ok) {
            showToast('Producto creado correctamente ✓');
            // Limpiar formulario
            ['nombre', 'descripcion', 'precio', 'categoria'].forEach(id => {
                document.getElementById(id).value = '';
            });
            actualizarPreview();
            // Ir a la lista
            showTab('productos', document.querySelector('[data-tab="productos"]'));
        } else {
            const error = await response.json();
            showToast(error.error || 'Error al crear producto', 'error');
        }
    } catch {
        showToast('Sin conexión al servidor', 'error');
    }
}

// ---- EDITAR PRODUCTO ----

async function abrirEditar(id) {
    if (!id) {
        console.error('ID no válido');
        showToast('Error: ID de producto no válido', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/productos/${id}`);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        
        const data = await response.json();

        if (data.success && data.data) {
            const p = data.data;
            document.getElementById('editId').value = p.id;
            document.getElementById('editNombre').value = p.nombre || '';
            document.getElementById('editDescripcion').value = p.descripcion || '';
            document.getElementById('editPrecio').value = p.precio || 0;
            document.getElementById('editCategoria').value = p.categoria || '';

            const modal = document.getElementById('editModal');
            if (modal) {
                modal.classList.add('open');
            }
        } else {
            showToast('Producto no encontrado', 'error');
        }
    } catch (error) {
        console.error('Error al abrir editar:', error);
        showToast('No se pudo cargar el producto', 'error');
    }
}

async function actualizarProducto() {
    const id = document.getElementById('editId').value;
    const nombre = document.getElementById('editNombre').value.trim();
    const descripcion = document.getElementById('editDescripcion').value.trim();

    if (!nombre || !descripcion) {
        showToast('Nombre y descripción son obligatorios', 'error');
        return;
    }

    const producto = {
        nombre,
        descripcion,
        precio: parseFloat(document.getElementById('editPrecio').value) || 0,
        categoria: document.getElementById('editCategoria').value.trim() || 'General'
    };

    try {
        // PUT → Actualizar recurso existente (reemplaza todo el objeto)
        const response = await fetch(`${API_URL}/productos/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(producto)
        });

        if (response.ok) {
            showToast('Producto actualizado ✓');
            cerrarModal();
            cargarProductos();
        } else {
            showToast('Error al actualizar', 'error');
        }
    } catch {
        showToast('Sin conexión al servidor', 'error');
    }
}

// ---- ELIMINAR PRODUCTO ----

async function eliminarProducto(id) {
    // Usar confirm es básico pero funcional. En producción usarías un modal de confirmación personalizado.
    if (!confirm(`¿Eliminar el producto #${id}? Esta acción no se puede deshacer.`)) return;

    try {
        // DELETE → Eliminar recurso del servidor
        const response = await fetch(`${API_URL}/productos/${id}`, { method: 'DELETE' });

        if (response.ok) {
            showToast('Producto eliminado');
            cargarProductos();
        } else {
            showToast('Error al eliminar', 'error');
        }
    } catch {
        showToast('Sin conexión al servidor', 'error');
    }
}

// =============================================
// USUARIOS (API EXTERNA)
// =============================================

// Caché en memoria para no hacer fetch() repetido al filtrar
// ¿Por qué caché? → Menos llamadas al servidor = mejor performance
let _usuariosCache = [];

/**
 * GET /api/usuarios
 * El servidor llama a jsonplaceholder, procesa los datos,
 * y nos devuelve el resultado. Nosotros solo mostramos.
 * 
 * Arquitectura: Frontend → Nuestro Backend → API Externa
 * (No llamamos directo a jsonplaceholder desde aquí,
 *  porque en un proyecto real necesitaríamos guardar tokens secretos en el servidor)
 */
async function cargarUsuarios() {
    const container = document.getElementById('usuarios-list');
    container.innerHTML = `
        <div class="skeleton-grid">
            ${Array(6).fill('<div class="skeleton" style="height:140px"></div>').join('')}
        </div>`;

    try {
        const response = await fetch(`${API_URL}/usuarios`);
        const data = await response.json();

        if (data.success && data.data.length > 0) {
            _usuariosCache = data.data;

            // Llenar el select de ciudades con valores únicos
            const ciudades = [...new Set(data.data.map(u => u.ciudad))].sort();
            const select = document.getElementById('filtroCiudad');
            select.innerHTML = '<option value="">Todas las ciudades</option>' +
                ciudades.map(c => `<option value="${c}">${c}</option>`).join('');

            renderUsuarios(_usuariosCache);
        } else {
            container.innerHTML = renderEmptyState('No se pudieron cargar los usuarios externos.');
        }
    } catch {
        container.innerHTML = renderEmptyState('Error de conexión.');
    }
}

function renderUsuarios(usuarios) {
    const container = document.getElementById('usuarios-list');
    if (usuarios.length === 0) {
        container.innerHTML = renderEmptyState('No hay usuarios que coincidan con el filtro.');
        return;
    }

    container.innerHTML = usuarios.map(u => {
        // Generar iniciales para el avatar
        const initials = u.nombre.split(' ').slice(0, 2).map(w => w[0]).join('');
        return `
        <div class="usuario-card">
            <div class="usuario-avatar">${initials}</div>
            <h3>${escapeHtml(u.nombre)}</h3>
            <div class="usuario-field">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                    <polyline points="22,6 12,13 2,6"/>
                </svg>
                <span class="usuario-email">${escapeHtml(u.email)}</span>
            </div>
            <div class="usuario-field">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
                </svg>
                <span>${escapeHtml(u.ciudad)}</span>
            </div>
            <div class="usuario-field">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-4 0v2"/>
                    <line x1="12" y1="12" x2="12" y2="16"/><line x1="10" y1="14" x2="14" y2="14"/>
                </svg>
                <span>${escapeHtml(u.empresa)}</span>
            </div>
        </div>`;
    }).join('');
}

/**
 * Filtrado en el cliente usando el caché.
 * → El servidor también puede filtrar (ver tu controller con req.query).
 *   Aquí filtramos en cliente para respuesta instantánea sin llamadas extra.
 */
function filtrarUsuarios() {
    const nombre = document.getElementById('filtroNombre').value.toLowerCase();
    const ciudad = document.getElementById('filtroCiudad').value;

    let resultado = _usuariosCache;

    if (nombre) resultado = resultado.filter(u => u.nombre.toLowerCase().includes(nombre));
    if (ciudad) resultado = resultado.filter(u => u.ciudad === ciudad);

    renderUsuarios(resultado);
}

// =============================================
// MODAL
// =============================================

function cerrarModal(event) {
    // Si se pasó un evento, solo cerrar si se hizo click en el overlay, no en el contenido
    if (event && event.target !== document.getElementById('editModal')) return;
    document.getElementById('editModal').classList.remove('open');
}

// Cerrar modal con tecla Escape
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') document.getElementById('editModal').classList.remove('open');
});

// =============================================
// PREVIEW JSON EN TIEMPO REAL
// =============================================

/**
 * Actualiza el preview de JSON mientras el usuario escribe.
 * → Esto es puramente educativo/visual, muestra cómo se verá el payload real.
 */
function actualizarPreview() {
    const preview = {
        nombre: document.getElementById('nombre')?.value || '',
        descripcion: document.getElementById('descripcion')?.value || '',
        precio: parseFloat(document.getElementById('precio')?.value) || 0,
        categoria: document.getElementById('categoria')?.value || ''
    };
    const el = document.getElementById('json-preview');
    if (el) el.textContent = JSON.stringify(preview, null, 2);
}

['nombre', 'descripcion', 'precio', 'categoria'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', actualizarPreview);
});

// =============================================
// ESTADO DEL SERVIDOR (Health Check)
// =============================================

/**
 * Verifica si el servidor está corriendo y actualiza el indicador del sidebar.
 * Se llama al cargar la página y periódicamente.
 */
async function checkServerStatus() {
    const dot = document.getElementById('status-dot');
    const text = document.getElementById('status-text');

    try {
        const r = await fetch(`${API_URL}/productos`);
        if (r.ok) {
            setStatus(true);
        } else {
            setStatus(false);
        }
    } catch {
        setStatus(false);
    }
}

function setStatus(online) {
    const dot = document.getElementById('status-dot');
    const text = document.getElementById('status-text');
    if (online) {
        dot.className = 'status-dot online';
        text.textContent = 'Servidor activo';
    } else {
        dot.className = 'status-dot offline';
        text.textContent = 'Sin conexión';
    }
}

// =============================================
// SEGURIDAD: Escape de HTML
// =============================================

/**
 * Escapa caracteres HTML para prevenir XSS (Cross-Site Scripting).
 * @param {string} str
 * @returns {string} Texto seguro para insertar en el DOM
 * 
 * ¿Por qué es importante?
 * → Sin esto, un producto con nombre "<script>alert('hack')</script>"
 *   ejecutaría JavaScript malicioso en el navegador de otros usuarios.
 *   Siempre escapa datos del usuario antes de insertarlos en el DOM.
 */
function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// =============================================
// INICIALIZACIÓN
// =============================================

// Al cargar la página, verificar servidor y mostrar productos
document.addEventListener('DOMContentLoaded', () => {
    checkServerStatus();
    cargarProductos();
    // Re-verificar estado del servidor cada 30 segundos
    setInterval(checkServerStatus, 30000);
});