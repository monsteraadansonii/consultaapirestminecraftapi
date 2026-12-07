const rol = localStorage.getItem("rol");
if (rol !== "admin") {
    window.location.href = "login.html";
}

renderizarServidores();
renderizarJugadores();

document.getElementById("formServidor").addEventListener("submit", async function(e) {
    e.preventDefault();

    const nombre = document.getElementById("nombreSrv").value.trim();
    const ip = document.getElementById("ipSrv").value.trim();
    const edicion = document.getElementById("edicionSrv").value;
    const alerta = document.getElementById("alertaSrv");

    alerta.className = "alert alert-info small";
    alerta.textContent = "Consultando servidor en la API...";
    alerta.classList.remove("d-none");

    const urlApi = edicion === "java"
        ? "https://api.mcsrvstat.us/3/" + ip
        : "https://api.mcsrvstat.us/bedrock/3/" + ip;

    try {
        const respuesta = await fetch(urlApi);
        const datos = await respuesta.json();

        const servidores = JSON.parse(localStorage.getItem("servidoresMc")) || [];
        servidores.push({ nombre: nombre, ip: ip, edicion: edicion });
        localStorage.setItem("servidoresMc", JSON.stringify(servidores));

        alerta.className = "alert alert-success small";
        alerta.textContent = datos.online
            ? "Servidor agregado (Actualmente Online con " + datos.players.online + " jugadores)."
            : "Servidor agregado (Actualmente Offline, pero guardado en la lista).";

        document.getElementById("formServidor").reset();
        renderizarServidores();
    } catch (error) {
        alerta.className = "alert alert-danger small";
        alerta.textContent = "No se pudo conectar con la API para validar la IP.";
    }
});

function renderizarServidores() {
    const tbody = document.getElementById("tablaAdminServidores");
    const servidores = JSON.parse(localStorage.getItem("servidoresMc")) || [];

    tbody.innerHTML = "";

    servidores.forEach(function(srv, index) {
        tbody.innerHTML += `
            <tr>
                <td>${srv.nombre}</td>
                <td><code>${srv.ip}</code></td>
                <td class="text-uppercase">${srv.edicion}</td>
                <td>
                    <button class="btn btn-danger btn-sm" onclick="eliminarServidor(${index})">Eliminar</button>
                </td>
            </tr>
        `;
    });
}

function eliminarServidor(index) {
    const servidores = JSON.parse(localStorage.getItem("servidoresMc")) || [];
    servidores.splice(index, 1);
    localStorage.setItem("servidoresMc", JSON.stringify(servidores));
    renderizarServidores();
}

document.getElementById("formJugador").addEventListener("submit", async function(e) {
    e.preventDefault();

    const nick = document.getElementById("nickJug").value.trim();
    const edicion = document.getElementById("edicionJug").value;
    const estado = document.getElementById("estadoJug").value;
    const alerta = document.getElementById("alertaJug");

    alerta.className = "alert alert-info small";
    alerta.textContent = "Verificando cuenta en la API...";
    alerta.classList.remove("d-none");

    try {
        const respuesta = await fetch("https://playerdb.co/api/player/" + edicion + "/" + nick);
        const datos = await respuesta.json();

        if (!datos.success) {
            alerta.className = "alert alert-danger small";
            alerta.textContent = "Ese jugador no existe en esa edición.";
            return;
        }

        const jugador = datos.data.player;
        const avatarUrl = edicion === "minecraft"
            ? "https://mc-heads.net/avatar/" + jugador.username
            : jugador.avatar;

        let jugadores = JSON.parse(localStorage.getItem("jugadoresMc")) || [];

        jugadores = jugadores.filter(function(item) {
            return item.id !== jugador.id;
        });

        jugadores.push({
            nick: jugador.username,
            edicion: edicion,
            id: jugador.id,
            avatar: avatarUrl,
            estado: estado
        });

        localStorage.setItem("jugadoresMc", JSON.stringify(jugadores));

        alerta.className = "alert alert-success small";
        alerta.textContent = "Jugador " + jugador.username + " registrado en " + estado + ".";

        document.getElementById("formJugador").reset();
        renderizarJugadores();
    } catch (error) {
        alerta.className = "alert alert-danger small";
        alerta.textContent = "Error al conectar con la API de jugadores.";
    }
});

function renderizarJugadores() {
    const tbody = document.getElementById("tablaAdminJugadores");
    const jugadores = JSON.parse(localStorage.getItem("jugadoresMc")) || [];

    tbody.innerHTML = "";

    jugadores.forEach(function(jug, index) {
        const claseBadge = jug.estado === "Whitelist" ? "bg-success" : "bg-danger";

        tbody.innerHTML += `
            <tr>
                <td>
                    <img src="${jug.avatar}" width="24" height="24" class="rounded me-1">
                    ${jug.nick}
                </td>
                <td><span class="badge ${claseBadge}">${jug.estado}</span></td>
                <td>
                    <button class="btn btn-warning btn-sm" onclick="cambiarEstado(${index})">Cambiar</button>
                    <button class="btn btn-danger btn-sm" onclick="eliminarJugador(${index})">X</button>
                </td>
            </tr>
        `;
    });
}

function cambiarEstado(index) {
    const jugadores = JSON.parse(localStorage.getItem("jugadoresMc")) || [];
    jugadores[index].estado = jugadores[index].estado === "Whitelist" ? "Baneado" : "Whitelist";
    localStorage.setItem("jugadoresMc", JSON.stringify(jugadores));
    renderizarJugadores();
}

function eliminarJugador(index) {
    const jugadores = JSON.parse(localStorage.getItem("jugadoresMc")) || [];
    jugadores.splice(index, 1);
    localStorage.setItem("jugadoresMc", JSON.stringify(jugadores));
    renderizarJugadores();
}

function cerrarSesion() {
    localStorage.removeItem("rol");
    localStorage.removeItem("usuarioActivo");
    window.location.href = "login.html";
}
