const rol = localStorage.getItem("rol");
if (!rol) {
    window.location.href = "login.html";
}

if (rol === "admin") {
    document.getElementById("linkAdmin").classList.remove("d-none");
}

let urlAvatar = "";
let urlCuerpo = "";
let urlTextura = "";

mostrarHistorial();

async function buscarJugador(nickDirecto, edicionDirecta) {
    const edicion = edicionDirecta || document.getElementById("edicion").value;
    const nick = nickDirecto || document.getElementById("inputNick").value.trim();

    const mensajeEstado = document.getElementById("mensajeEstado");
    const tarjetaResultado = document.getElementById("tarjetaResultado");

    if (nick === "") {
        mensajeEstado.textContent = "Escribe un nombre de jugador primero.";
        mensajeEstado.classList.remove("d-none");
        tarjetaResultado.classList.add("d-none");
        return;
    }

    mensajeEstado.textContent = "Buscando jugador en la API...";
    mensajeEstado.classList.remove("d-none");
    tarjetaResultado.classList.add("d-none");

    try {
        const respuesta = await fetch("https://playerdb.co/api/player/" + edicion + "/" + nick);
        const datos = await respuesta.json();

        if (!datos.success) {
            mensajeEstado.textContent = "No se encontró ningún jugador con ese nick en esa edición.";
            return;
        }

        const jugador = datos.data.player;

        document.getElementById("nombreJugador").textContent = jugador.username;
        document.getElementById("inputId").value = jugador.id;

        if (edicion === "minecraft") {
            document.getElementById("badgeEdicion").textContent = "Java";
            document.getElementById("labelIdPrincipal").textContent = "UUID (Con guiones)";
            document.getElementById("bloqueIdLimpio").classList.remove("d-none");
            document.getElementById("inputIdLimpio").value = jugador.raw_id;

            urlAvatar = "https://mc-heads.net/avatar/" + jugador.username;
            urlCuerpo = "https://mc-heads.net/body/" + jugador.username;
            urlTextura = "https://mc-heads.net/skin/" + jugador.username;
        } else {
            document.getElementById("badgeEdicion").textContent = "Bedrock";
            document.getElementById("labelIdPrincipal").textContent = "XUID (Xbox ID)";
            document.getElementById("bloqueIdLimpio").classList.add("d-none");

            urlAvatar = jugador.avatar;
            urlCuerpo = jugador.avatar;
            urlTextura = jugador.avatar;
        }

        document.getElementById("imgSkin").src = urlAvatar;
        document.getElementById("btnDescargar").href = urlTextura;
        document.getElementById("cmdCabeza").value = '/give @p minecraft:player_head{SkullOwner:"' + jugador.username + '"}';
        document.getElementById("cmdWhitelist").value = "/whitelist add " + jugador.username;

        mensajeEstado.classList.add("d-none");
        tarjetaResultado.classList.remove("d-none");

        guardarHistorial(jugador.username, edicion, urlAvatar);

    } catch (error) {
        mensajeEstado.textContent = "Error al conectar con la API. Revisa tu conexión a internet.";
    }
}

function cambiarVista(tipo) {
    const imgSkin = document.getElementById("imgSkin");

    if (tipo === "avatar") {
        imgSkin.src = urlAvatar;
    } else if (tipo === "cuerpo") {
        imgSkin.src = urlCuerpo;
    } else if (tipo === "textura") {
        imgSkin.src = urlTextura;
    }
}

function copiarTexto(idInput, boton) {
    const input = document.getElementById(idInput);
    navigator.clipboard.writeText(input.value);

    const textoOriginal = boton.textContent;
    boton.textContent = "¡Copiado!";
    boton.classList.replace("btn-outline-secondary", "btn-success");

    setTimeout(function() {
        boton.textContent = textoOriginal;
        boton.classList.replace("btn-success", "btn-outline-secondary");
    }, 1500);
}

function guardarHistorial(nick, edicion, avatar) {
    let historial = JSON.parse(localStorage.getItem("historialMc")) || [];

    historial = historial.filter(function(item) {
        return item.nick.toLowerCase() !== nick.toLowerCase();
    });

    historial.unshift({ nick: nick, edicion: edicion, avatar: avatar });

    if (historial.length > 5) {
        historial.pop();
    }

    localStorage.setItem("historialMc", JSON.stringify(historial));
    mostrarHistorial();
}

function mostrarHistorial() {
    const contenedor = document.getElementById("historialBusquedas");
    const historial = JSON.parse(localStorage.getItem("historialMc")) || [];

    contenedor.innerHTML = "";

    historial.forEach(function(item) {
        const boton = document.createElement("button");
        boton.className = "btn btn-outline-secondary btn-sm d-flex align-items-center gap-2";
        boton.innerHTML = '<img src="' + item.avatar + '" width="20" height="20"> ' + item.nick;
        boton.onclick = function() {
            document.getElementById("inputNick").value = item.nick;
            document.getElementById("edicion").value = item.edicion;
            buscarJugador(item.nick, item.edicion);
        };
        contenedor.appendChild(boton);
    });
}

function cerrarSesion() {
    localStorage.removeItem("rol");
    localStorage.removeItem("usuarioActivo");
    window.location.href = "login.html";
}