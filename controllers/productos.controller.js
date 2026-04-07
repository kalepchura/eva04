const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '../data/productos.json');

// Leer productos del archivo
const readProducts = () => {
    try {
        const data = fs.readFileSync(dataPath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        return [];
    }
};

// Guardar productos en archivo
const writeProducts = (products) => {
    fs.writeFileSync(dataPath, JSON.stringify(products, null, 2));
};

// Obtener todos los productos
exports.getAllProducts = (req, res) => {
    const products = readProducts();
    res.json({
        success: true,
        data: products
    });
};

// Obtener producto por ID
exports.getProductById = (req, res) => {
    const products = readProducts();
    const product = products.find(p => p.id === parseInt(req.params.id));
    
    if (!product) {
        return res.status(404).json({
            success: false,
            error: 'Producto no encontrado'
        });
    }
    
    res.json({
        success: true,
        data: product
    });
};

// Crear nuevo producto
// Crear nuevo producto (con validación extra)
exports.createProduct = (req, res) => {
    try {
        const products = readProducts();
        
        // ⭐ Validar que req.body existe y no está vacío
        if (!req.body || Object.keys(req.body).length === 0) {
            return res.status(400).json({
                success: false,
                error: 'Datos no proporcionados. Envía un JSON válido.'
            });
        }
        
        const { nombre, descripcion, precio, categoria } = req.body;
        
        // Validaciones
        if (!nombre || !descripcion) {
            return res.status(400).json({
                success: false,
                error: 'Nombre y descripción son requeridos'
            });
        }
        
        const newProduct = {
            id: products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1,
            nombre: String(nombre).trim(),
            descripcion: String(descripcion).trim(),
            precio: parseFloat(precio) || 0,
            categoria: String(categoria || 'General').trim()
        };
        
        products.push(newProduct);
        writeProducts(products);
        
        res.status(201).json({
            success: true,
            data: newProduct
        });
    } catch (error) {
        console.error('Error en createProduct:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno al crear el producto'
        });
    }
};

// Actualizar producto (con validación extra)
exports.updateProduct = (req, res) => {
    try {
        let products = readProducts();
        const id = parseInt(req.params.id);
        
        // ⭐ Validar que req.body existe
        if (!req.body || Object.keys(req.body).length === 0) {
            return res.status(400).json({
                success: false,
                error: 'Datos no proporcionados para actualizar'
            });
        }
        
        const { nombre, descripcion, precio, categoria } = req.body;
        
        const productIndex = products.findIndex(p => p.id === id);
        
        if (productIndex === -1) {
            return res.status(404).json({
                success: false,
                error: 'Producto no encontrado'
            });
        }
        
        // Validaciones
        if (!nombre || !descripcion) {
            return res.status(400).json({
                success: false,
                error: 'Nombre y descripción son requeridos'
            });
        }
        
        products[productIndex] = {
            ...products[productIndex],
            nombre: String(nombre).trim(),
            descripcion: String(descripcion).trim(),
            precio: parseFloat(precio) || products[productIndex].precio,
            categoria: String(categoria || products[productIndex].categoria).trim()
        };
        
        writeProducts(products);
        
        res.json({
            success: true,
            data: products[productIndex]
        });
    } catch (error) {
        console.error('Error en updateProduct:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno al actualizar el producto'
        });
    }
};

// Eliminar producto
exports.deleteProduct = (req, res) => {
    let products = readProducts();
    const id = parseInt(req.params.id);
    const productExists = products.find(p => p.id === id);
    
    if (!productExists) {
        return res.status(404).json({
            success: false,
            error: 'Producto no encontrado'
        });
    }
    
    products = products.filter(p => p.id !== id);
    writeProducts(products);
    
    res.json({
        success: true,
        message: 'Producto eliminado correctamente'
    });
};