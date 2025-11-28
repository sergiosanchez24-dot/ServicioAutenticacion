//js/welcome.js - Lógica de la página de bienvenida

const API_URL = 'http://localhost:3000'; //URL base de la API

//Al cargar la página, obtenemos los datos del usuario
window.addEventListener('DOMContentLoaded', async () =>{
    const token = localStorage.getItem('authToken'); //Obtenemos el token del localStorage

    //Si no hay token, redirigimos al login
    if (!token){
        window.location.href = 'login.html'; //Redireccionamos
        return; //Detenemos la ejecución
    }

    try{
        //Realizamos petición GET al endpoint protegido
        const response = await fetch(`${API_URL}/api/welcome`,{
            method: 'GET', //Método HTTP GET
            headers:{
                'Authorization': `Bearer ${token}` //Enviamos el token en la cabecera
            }
        });

        if (response.ok){ //Si la respuesta es exitosa
            const data = await response.json(); //Parseamos el JSON
            mostrarDatosUsuario(data); //Llamamos a la función para mostrar los datos
        }else if (response.status === 403){ //Si no tiene permisos
            window.location.href = 'no-permisos.html'; //Redirigimos a página de error
        }else{
            throw new Error('Error al obtener datos'); //Lanzamos error genérico
        }
    }catch (error){
        console.error('Error:', error); //Log del error en consola
        document.getElementById('content').innerHTML = `
            <div class="error-box">
                ❌ Error al cargar la información del usuario.
                <br><br>
                <button onclick="location.reload()" style="padding: 0.5rem 1rem; cursor: pointer;">
                    Reintentar
                </button>
            </div>
        `; //Mostramos mensaje de error con opción de reintentar
    }
});

//Función para mostrar los datos del usuario en la interfaz
function mostrarDatosUsuario(data){
    const content = document.getElementById('content'); //Obtenemos el contenedor
    content.className = ''; //Quitamos la clase 'loading'
    
    //Construimos el HTML con los datos recibidos
    content.innerHTML = `
        <div class="welcome-message">
            ${data.mensaje}
        </div>

        <div class="info-card">
            <h2>📊 Información de la Sesión</h2>
            
            <div class="info-item">
                <span>👤</span>
                <strong>Usuario:</strong>&nbsp;${data.username}
            </div>

            <div class="info-item">
                <span>🕐</span>
                <strong>Hora actual:</strong>&nbsp;${data.horaActual}
            </div>

            <div class="info-item">
                <span>✅</span>
                <strong>Estado:</strong>&nbsp;Sesión activa
            </div>
        </div>
    `; //Inyectamos el HTML con template literals
}

//Función para cerrar sesión
async function cerrarSesion(){
    const token = localStorage.getItem('authToken'); //Obtenemos el token

    try{
        //Llamamos al endpoint de logout
        await fetch(`${API_URL}/api/logout`,{
            method: 'POST', //Método POST
            headers:{
                'Authorization': `Bearer ${token}` //Enviamos el token
            }
        });
    }catch (error){
        console.error('Error al cerrar sesión:', error); //Log del error
    }finally{
        //Independientemente de si la petición funciona, limpiamos el localStorage
        localStorage.removeItem('authToken'); //Eliminamos el token
        localStorage.removeItem('username'); //Eliminamos el username
        window.location.href = 'login.html'; //Redirigimos al login
    }
}