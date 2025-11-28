//js/login.js - Lógica de la página de login

const API_URL = 'http://localhost:3000'; //URL base de nuestra API

//Al cargar la página, verificamos si ya hay una sesión activa
window.addEventListener('DOMContentLoaded', () =>{
    console.log('Login page loaded'); //Log para debug
    const token = localStorage.getItem('authToken'); //Obtenemos el token del localStorage
    if (token){
        console.log('Token found, redirecting to welcome'); //Log para debug
        window.location.href = 'welcome.html'; //Si existe token, redirigimos a welcome
    }
});

//Manejamos el evento de envío del formulario
document.getElementById('loginForm').addEventListener('submit', async (e) =>{
    e.preventDefault(); //Prevenimos el comportamiento por defecto del formulario
    console.log('Form submitted'); //Log para debug

    const errorDiv = document.getElementById('errorMessage'); //Referencia al div de errores
    errorDiv.classList.remove('show'); //Ocultamos mensajes de error previos

    //Obtenemos los valores de los campos
    const username = document.getElementById('username').value.trim(); //Eliminamos espacios en blanco
    const password = document.getElementById('password').value; //Obtenemos la contraseña

    console.log('Attempting login with:', username); //Log para debug (sin mostrar password por seguridad)

    try{
        //Realizamos la petición POST al endpoint de login
        const response = await fetch(`${API_URL}/api/login`,{
            method: 'POST', //Método HTTP POST
            headers:{
                'Content-Type': 'application/json' //Indicamos que enviamos JSON
            },
            body: JSON.stringify({ username, password }) //Convertimos el objeto a JSON
        });

        console.log('Response status:', response.status); //Log para debug

        const data = await response.json(); //Parseamos la respuesta JSON
        console.log('Response data:', data); //Log para debug

        if (response.ok){ //Si la respuesta es exitosa (status 200-299)
            console.log('Login successful'); //Log para debug
            localStorage.setItem('authToken', data.token); //Guardamos el token en localStorage
            localStorage.setItem('username', data.username); //Guardamos el username
            window.location.href = 'welcome.html'; //Redirigimos a la página de bienvenida
        }else{
            //Si hay error, mostramos el mensaje
            console.log('Login failed:', data.error); //Log para debug
            errorDiv.textContent = data.error || 'Error al iniciar sesión'; //Mostramos el mensaje de error
            errorDiv.classList.add('show'); //Hacemos visible el div de error
        }
    }catch (error){
        //Si hay error de red u otro error
        console.error('Error completo:', error); //Lo mostramos en consola para debug
        errorDiv.textContent = 'Error de conexión con el servidor. ¿Está el servidor corriendo?'; //Mensaje genérico
        errorDiv.classList.add('show'); //Mostramos el error
    }
});