// server.js
const express = require('express'); // Framework para crear el servidor web
const cors = require('cors'); // Middleware para permitir peticiones desde otros orígenes
const crypto = require('crypto'); // Módulo nativo de Node para generar tokens seguros

const app = express(); // Inicializamos la aplicación Express
const PORT = 3000; // Puerto donde escuchará el servidor

// Middlewares globales
app.use(cors()); // Permitimos peticiones desde cualquier origen (útil en desarrollo)
app.use(express.json()); // Parseamos automáticamente el body de las peticiones como JSON

// Servimos archivos estáticos con rutas específicas
app.use(express.static('htmls')); // Los HTML se sirven desde la raíz (login.html accesible como /login.html)
app.use('/css', express.static('css')); // CSS accesible en /css/styles.css
app.use('/js', express.static('js')); // JS accesible en /js/login.js

// Ruta raíz redirige al login
app.get('/', (req, res) => {
    res.redirect('/login.html'); // Redirigimos a la página de login
});

// Base de datos simulada de usuarios (en producción iría en una BD real)
const usuarios = [
    { username: "admin", password: "1234" }, // Usuario administrador
    { username: "user", password: "abcd" } // Usuario normal
];

// Almacén temporal de tokens válidos (en producción usaríamos Redis o JWT)
const tokensValidos = new Map(); // Map para relacionar token -> usuario

// ==================== ENDPOINTS DE LA API ====================

// POST /api/login - Endpoint de autenticación
app.post('/api/login', (req, res) => {
    const { username, password } = req.body; // Extraemos credenciales del body

    // Validamos que vengan ambos campos
    if (!username || !password) {
        return res.status(400).json({ // 400 = Bad Request
            error: 'Faltan credenciales' // Mensaje descriptivo del error
        });
    }

    // Buscamos si existe un usuario con esas credenciales
    const usuario = usuarios.find(
        u => u.username === username && u.password === password // Comparación simple (en producción usaríamos bcrypt)
    );

    // Si no existe el usuario, devolvemos error 401
    if (!usuario) {
        return res.status(401).json({ // 401 = Unauthorized
            error: 'Credenciales incorrectas' // No especificamos qué falló por seguridad
        });
    }

    // Generamos un token aleatorio seguro
    const token = crypto.randomBytes(32).toString('base64'); // 32 bytes en base64 = token único
    
    // Guardamos el token asociado al usuario
    tokensValidos.set(token, { // Almacenamos en nuestro Map
        username: usuario.username, // Nombre del usuario
        loginTime: new Date() // Hora de inicio de sesión
    });

    // Respondemos con éxito incluyendo el token
    res.json({
        success: true, // Flag de éxito
        token: token, // Token que el cliente debe guardar
        username: usuario.username // Nombre de usuario para mostrar
    });
});

// GET /api/welcome - Endpoint protegido que requiere autenticación
app.get('/api/welcome', (req, res) => {
    // Extraemos el token de la cabecera Authorization
    const authHeader = req.headers['authorization']; // Obtenemos la cabecera completa
    
    // Verificamos que exista la cabecera
    if (!authHeader) {
        return res.status(403).json({ // 403 = Forbidden
            error: 'No se proporcionó token de autenticación' // Mensaje de error
        });
    }

    // Extraemos el token (formato esperado: "Bearer <token>")
    const token = authHeader.split(' ')[1]; // Separamos por espacio y tomamos la segunda parte

    // Verificamos si el token es válido
    const datosUsuario = tokensValidos.get(token); // Buscamos el token en nuestro almacén
    
    if (!datosUsuario) {
        return res.status(403).json({ // Token inválido o expirado
            error: 'Token inválido o sesión expirada' // Mensaje de error
        });
    }

    // Si todo es correcto, devolvemos los datos del usuario
    res.json({
        success: true, // Flag de éxito
        username: datosUsuario.username, // Nombre del usuario autenticado
        horaActual: new Date().toLocaleString('es-ES'), // Hora actual formateada en español
        mensaje: `¡Bienvenido de nuevo, ${datosUsuario.username}!` // Mensaje personalizado
    });
});

// POST /api/logout - Endpoint para cerrar sesión
app.post('/api/logout', (req, res) => {
    const authHeader = req.headers['authorization']; // Obtenemos la cabecera de autorización
    
    if (authHeader) {
        const token = authHeader.split(' ')[1]; // Extraemos el token
        tokensValidos.delete(token); // Eliminamos el token del almacén (invalidamos sesión)
    }

    res.json({ 
        success: true, // Siempre respondemos con éxito
        mensaje: 'Sesión cerrada correctamente' // Mensaje de confirmación
    });
});

// Iniciamos el servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`); // Mensaje de confirmación en consola
});