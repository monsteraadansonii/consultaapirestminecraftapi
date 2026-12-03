const formLogin = document.getElementById("formLogin");
const alertaError = document.getElementById("alertaError");

formLogin.addEventListener("submit", function(evento) {
    evento.preventDefault();

    const usuario = document.getElementById("usuario").value.trim();
    const password = document.getElementById("password").value.trim();

    if (usuario === "admin" && password === "1234") {
        localStorage.setItem("rol", "admin");
        localStorage.setItem("usuarioActivo", "Administrador");
        window.location.href = "admin.html";
    } else if (usuario === "jugador" && password === "1234") {
        localStorage.setItem("rol", "usuario");
        localStorage.setItem("usuarioActivo", "Jugador");
        window.location.href = "inicio.html";
    } else {
        alertaError.classList.remove("d-none");
    }
});