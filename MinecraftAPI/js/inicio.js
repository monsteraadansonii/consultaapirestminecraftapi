const rol = localStorage.getItem("rol");
if (!rol) {
    window.location.href = "login.html";
}

if (rol === "admin") {
    document.getElementById("linkAdmin").classList.remove("d-none");
}

let servidores = JSON.parse(localStorage.getItem("servidoresMc"));
if (!servidores) {
    servidores = [
        { nombre: "Hypixel Network", ip: "mc.hypixel.net", edicion: "java" },
        { nombre: "CubeCraft Games", ip: "play.cubecraft.net", edicion: "bedrock" }
    ];
    localStorage.setItem("servidoresMc", JSON.stringify(servidores));
}

cargarServidores();
cargarTablaComunidad();

async function cargarServidores() {
    const contenedor = document.getElementById("contenedorServidores");
    const listaServidores = JSON.parse(localStorage.getItem("servidoresMc")) || [];

    contenedor.innerHTML = "";

    if (listaServidores.length === 0) {
        contenedor.innerHTML = '<div class="col-12"><div class="alert alert-secondary rounded-0">No hay servidores registrados todavía.</div></div>';
        return;
    }

    for (let i = 0; i < listaServidores.length; i++) {
        const srv = listaServidores[i];
        const urlApi = srv.edicion === "java"
            ? "https://api.mcsrvstat.us/3/" + srv.ip
            : "https://api.mcsrvstat.us/bedrock/3/" + srv.ip;

        let htmlTarjeta = "";

        try {
            const respuesta = await fetch(urlApi);
            const datos = await respuesta.json();

            if (datos.online) {
                const icono = datos.icon ? datos.icon : "https://mc-heads.net/avatar/MHF_Steve";
                const jugadores = datos.players.online + " / " + datos.players.max;
                const version = datos.version || "N/A";
                const motd = (datos.motd && datos.motd.clean) ? datos.motd.clean.join(" ") : "Servidor activo";

                htmlTarjeta = `
                    <div class="col-md-6">
                        <div class="card bg-black border border-success border-opacity-50 rounded-0 shadow h-100">
                            <div class="card-body">
                                <div class="d-flex align-items-center gap-3 mb-3">
                                    <img src="${icono}" width="64" height="64" class="border border-secondary rounded-0">
                                    <div class="flex-grow-1">
                                        <div class="d-flex justify-content-between align-items-center">
                                            <h5 class="mb-0 fuente-Tiny5 fs-4">${srv.nombre}</h5>
                                            <span class="badge bg-success rounded-0">Online</span>
                                        </div>
                                        <small class="text-secondary text-uppercase">${srv.edicion}</small>
                                    </div>
                                </div>
                                <p class="small text-light opacity-75 mb-3">${motd}</p>
                                <div class="d-flex justify-content-between small mb-3">
                                    <span><strong>Jugadores:</strong> ${jugadores}</span>
                                    <span><strong>Versión:</strong> ${version}</span>
                                </div>
                                <div class="input-group input-group-sm">
                                    <input type="text" class="form-control bg-dark text-light border-secondary rounded-0" value="${srv.ip}" readonly>
                                    <button class="btn btn-outline-success rounded-0" onclick="copiarIp('${srv.ip}', this)">Copiar IP</button>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            } else {
                htmlTarjeta = `
                    <div class="col-md-6">
                        <div class="card bg-black border border-danger rounded-0 shadow h-100">
                            <div class="card-body">
                                <div class="d-flex justify-content-between align-items-center mb-2">
                                    <h5 class="mb-0 fuente-Tiny5 fs-4">${srv.nombre}</h5>
                                    <span class="badge bg-danger rounded-0">Offline</span>
                                </div>
                                <p class="small text-secondary mb-2">IP: ${srv.ip} (${srv.edicion})</p>
                                <p class="small text-danger mb-0">El servidor no responde o está en mantenimiento.</p>
                            </div>
                        </div>
                    </div>
                `;
            }
        } catch (error) {
            htmlTarjeta = `
                <div class="col-md-6">
                    <div class="card bg-black border border-danger rounded-0 shadow h-100">
                        <div class="card-body">
                            <h5 class="fuente-Tiny5">${srv.nombre}</h5>
                            <p class="text-danger small mb-0">Error al consultar la API para ${srv.ip}</p>
                        </div>
                    </div>
                </div>
            `;
        }

        contenedor.innerHTML += htmlTarjeta;
    }
}

function cargarTablaComunidad() {
    const tbody = document.getElementById("tablaComunidad");
    const jugadores = JSON.parse(localStorage.getItem("jugadoresMc")) || [];

    tbody.innerHTML = "";

    if (jugadores.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center text-secondary">Aún no hay jugadores registrados por el administrador.</td></tr>';
        return;
    }

    jugadores.forEach(function(jug) {
        const claseBadge = jug.estado === "Whitelist" ? "bg-success" : "bg-danger";
        const textoEdicion = jug.edicion === "minecraft" ? "Java" : "Bedrock";

        const fila = `
            <tr>
                <td><img src="${jug.avatar}" width="32" height="32" class="rounded-0 border border-secondary"></td>
                <td class="fw-bold">${jug.nick}</td>
                <td>${textoEdicion}</td>
                <td><code class="text-success">${jug.id}</code></td>
                <td><span class="badge ${claseBadge} rounded-0">${jug.estado}</span></td>
            </tr>
        `;
        tbody.innerHTML += fila;
    });
}

function copiarIp(ip, boton) {
    navigator.clipboard.writeText(ip);
    boton.textContent = "Copiada";
    boton.classList.replace("btn-outline-success", "btn-success");
    setTimeout(function() {
        boton.textContent = "Copiar IP";
        boton.classList.replace("btn-success", "btn-outline-success");
    }, 1500);
}

function cerrarSesion() {
    localStorage.removeItem("rol");
    localStorage.removeItem("usuarioActivo");
    window.location.href = "login.html";
}