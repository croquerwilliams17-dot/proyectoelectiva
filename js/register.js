import { auth, provider, signInWithPopup, createUserWithEmailAndPassword, updateProfile } from "./firebase.js";

const formRegister = document.querySelector(".form-register");
const inputUser = document.querySelector("#nombreUsuario_Registro");
const inputEmail = document.querySelector("#correo_electronico");
const inputPass = document.querySelector("#contraseña");
const alertaError = document.querySelector(".alerta-error");
const alertaExito = document.querySelector(".alerta-exito");

// EVENTO GOOGLE (Popup)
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
// VALIDACIONES
export const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
export const passwordRegex = /^.{4,12}$/;
const userNameRegex = /^[a-zA-Z0-9_-]{4,16}$/;

export const estadoValidacionCampos = {
    nombreUsuario: false,
    correoUsuario: false,
    contraseñaUsuario: false,
};

// REGISTRO MANUAL
formRegister?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (estadoValidacionCampos.nombreUsuario && estadoValidacionCampos.correoUsuario && estadoValidacionCampos.contraseñaUsuario) {
        try {
            const userCredential = await createUserWithEmailAndPassword(auth, inputEmail.value, inputPass.value);
            await updateProfile(userCredential.user, { displayName: inputUser.value });
            
            alertaExito.style.display = "block";
            localStorage.setItem("usuarioNombre", inputUser.value);
            
            setTimeout(() => {
                window.location.href = "/Registro&Login/calendario.html";
            }, 1500);
        } catch (error) {
            alertaError.textContent = "Error: " + error.code;
            alertaError.style.display = "block";
        }
    } else {
        alertaError.style.display = "block";
        setTimeout(() => alertaError.style.display = "none", 3000);
    }
});

export function validarCampo(regularExpresion, campo, campoNombre) {
    if (regularExpresion.test(campo.value)) {
        estadoValidacionCampos[campoNombre] = true;
        campo.classList.remove("error");
    } else {
        estadoValidacionCampos[campoNombre] = false;
        campo.classList.add("error");
    }
}

inputUser?.addEventListener("input", () => validarCampo(userNameRegex, inputUser, "nombreUsuario"));
inputEmail?.addEventListener("input", () => validarCampo(emailRegex, inputEmail, "correoUsuario"));
inputPass?.addEventListener("input", () => validarCampo(passwordRegex, inputPass, "contraseñaUsuario"));