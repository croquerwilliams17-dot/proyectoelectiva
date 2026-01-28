import { auth, provider, signInWithPopup, signInWithEmailAndPassword } from "./firebase.js";
import { validarCampo, emailRegex, passwordRegex, estadoValidacionCampos } from "./register.js";

const formLogin = document.querySelector(".form-login");
const inputEmail = document.querySelector(".form-login input[type='email']");
const inputPass = document.querySelector(".form-login input[type='password']");
const alertaErrorLogin = document.querySelector(".form-login .alerta-error");
const alertaExitoLogin = document.querySelector(".form-login .alerta-exito");

let isAuthenticating = false;

// LOGIN CON GOOGLE
document.addEventListener("click", async (e) => {
    const googleBtn = e.target.closest(".google-btn");
    
    if (googleBtn && !isAuthenticating) {
        e.preventDefault();
        isAuthenticating = true;

        try {
            const result = await signInWithPopup(auth, provider);
            
if (result.user) {
    console.log("Login exitoso");
    localStorage.setItem("usuarioNombre", result.user.displayName || "Usuario");

    const urlDestino = "/Registro&Login/calendario.html";
    
    console.log("Redirigiendo a:", urlDestino);
    window.location.href = urlDestino;
}
        } catch (error) {
            // Manejo de errores de las imágenes
            if (error.code === 'auth/popup-blocked') {
                alert("Por favor, permite las ventanas emergentes en tu navegador para iniciar sesión.");
            } else if (error.code !== 'auth/popup-closed-by-user') {
                console.error("Error:", error.code);
            }
        } finally {
            isAuthenticating = false;
        }
    }
});

// LOGIN MANUAL
document.addEventListener("DOMContentLoaded", () => {
    formLogin?.addEventListener("submit", async (e) => {
        e.preventDefault();
        estadoValidacionCampos.nombreUsuario = true; // Bypass para login

        if (inputEmail.value && inputPass.value) {
            try {
                const userCredential = await signInWithEmailAndPassword(auth, inputEmail.value, inputPass.value);
                localStorage.setItem("usuarioNombre", userCredential.user.displayName || inputEmail.value.split('@')[0]);
                alertaExitoLogin.style.display = "block";
                setTimeout(() => window.location.assign("/Registro&Login/calendario.html"), 1500);
            } catch (error) {
                mostrarErrorCustom(obtenerMensajeError(error.code));
            }
        }
    });

    inputEmail?.addEventListener("input", () => validarCampo(emailRegex, inputEmail, "correoUsuario"));
    inputPass?.addEventListener("input", () => validarCampo(passwordRegex, inputPass, "contraseñaUsuario"));
});

function mostrarErrorCustom(mensaje) {
    if (alertaErrorLogin) {
        alertaErrorLogin.textContent = mensaje;
        alertaErrorLogin.style.display = "block";
        setTimeout(() => alertaErrorLogin.style.display = "none", 3000);
    }
}

function obtenerMensajeError(code) {
    switch (code) {
        case 'auth/invalid-credential': return "Correo o contraseña incorrectos.";
        case 'auth/user-not-found': return "No existe una cuenta con este correo.";
        default: return "Error en los datos ingresados.";
    }
}