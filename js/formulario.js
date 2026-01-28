const btnSignIn= document.getElementById("sign-in");
const btnSingUp= document.getElementById("sign-up");
const containerRegister= document.querySelector(".register");
const containerLogin= document.querySelector(".login");

btnSignIn.addEventListener("click", e => {
    containerRegister.classList.add("hide");
    containerLogin.classList.remove("hide");
})
btnSingUp.addEventListener("click", e => {
    containerLogin.classList.add("hide");
    containerRegister.classList.remove("hide");
})