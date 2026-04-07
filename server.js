const express = require('express');
const cors = require('cors');
const path = require('path');
const productosRoutes = require('./routes/productos.routes');
const usuariosRoutes = require('./routes/usuarios.routes');

const app = express();
const PORT = 3000;

// Middlewares básicos
app.use(cors());

// ⭐ MIDDLEWARE CRÍTICO: Manejar peticiones sin body o con body vacío
app.use((req, res, next) => {
    // Solo para POST y PUT
    if (req.method === 'POST' || req.method === 'PUT') {
        // Verificar si hay Content-Type y si es JSON
        const contentType = req.headers['content-type'] || '';
        
        if (contentType.includes('application/json')) {
            let body = '';
            req.on('data', chunk => {
                body += chunk.toString();
            });
            req.on('end', () => {
                try {
                    if (body && body.trim()) {
                        // Intentar parsear el JSON
                        req.body = JSON.parse(body);
                    } else {
                        // Body vacío, asignar objeto vacío
                        req.body = {};
                        console.log('⚠️ Body vacío recibido, usando {}');
                    }
                    next();
                } catch (e) {
                    console.error('❌ Error parseando JSON:', e.message);
                    console.error('Body recibido:', body.substring(0, 100));
                    // No lanzar error, solo asignar body vacío
                    req.body = {};
                    next();
                }
            });
        } else {
            // No es JSON, seguir normalmente
            next();
        }
    } else {
        next();
    }
});

// Middleware para parsear JSON (solo si hay body válido)
app.use(express.json({ 
    verify: (req, res, buf, encoding) => {
        // No hacer nada, ya procesamos antes
    }
}));
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Rutas API
app.use('/api/productos', productosRoutes);
app.use('/api/usuarios', usuariosRoutes);

// Ruta principal
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Middleware de manejo de errores
app.use((err, req, res, next) => {
    console.error('Error global:', err.message);
    
    // Prevenir múltiples respuestas
    if (res.headersSent) {
        return next(err);
    }
    
    res.status(500).json({
        success: false,
        error: 'Error interno del servidor'
    });
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
    console.log(`📦 API Productos: http://localhost:${PORT}/api/productos`);
    console.log(`👥 API Usuarios: http://localhost:${PORT}/api/usuarios`);
});