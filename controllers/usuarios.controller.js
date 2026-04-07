const fetch = require('node-fetch');

// Consumir API externa
exports.getUsuarios = async (req, res) => {
    try {
        const response = await fetch('https://jsonplaceholder.typicode.com/users');
        const usuarios = await response.json();
        
        // Procesamiento de datos: Transformación
        const usuariosTransformados = usuarios.map(usuario => ({
            nombre: usuario.name,
            email: usuario.email,
            ciudad: usuario.address.city,
            empresa: usuario.company.name
        }));
        
        // Filtrar por ciudad si viene en query params
        let resultado = usuariosTransformados;
        if (req.query.ciudad) {
            resultado = usuariosTransformados.filter(
                u => u.ciudad.toLowerCase() === req.query.ciudad.toLowerCase()
            );
        }
        
        // Filtrar por nombre si viene en query params
        if (req.query.nombre) {
            resultado = resultado.filter(
                u => u.nombre.toLowerCase().includes(req.query.nombre.toLowerCase())
            );
        }
        
        res.json({
            success: true,
            total: resultado.length,
            data: resultado
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Error al obtener usuarios externos'
        });
    }
};

// Versión completa sin filtrar (para demostración)
exports.getUsuariosCompleto = async (req, res) => {
    try {
        const response = await fetch('https://jsonplaceholder.typicode.com/users');
        const usuarios = await response.json();
        
        res.json({
            success: true,
            total: usuarios.length,
            data: usuarios
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Error al obtener usuarios externos'
        });
    }
};