// ======== VARIABLES GLOBALES ======== //
let usuarios = {
    admin: "admin123",
    usuario: "1234",
    demo: "demo"
}
let usuarioActual = null;
let pelicula_editando = null;
let peliculasOriginales = [];


// ======== INICIALIZACION DE APP ======== //
document.addEventListener("DOMContentLoaded", () => {
    inicializarApp();
});

// ======== FUNCIONES ======== //
function inicializarApp() {
    // Verificar si hay un usuario logueado en el almacenamiento local
    let usuarioGuardado = localStorage.getItem("usuarioGuardado");
    if (usuarioGuardado) {
        usuarioActual = JSON.parse(usuarioGuardado);
        mostrarDashboard();
    }
    eventos();
}

// ======== EVENTOS ======== //
function eventos() {
    // Login
    document.getElementById("formLogin").addEventListener("submit", login);
    document.getElementById("formRegistro").addEventListener("submit", registro);
    document.getElementById("linkLogin").addEventListener("click", (e) => {
        e.preventDefault();
        document.getElementById("login-tab").click();
    });

    // Logout
    document.getElementById("btnLogout").addEventListener("click", logout);
    document.getElementById("btnLogin").addEventListener("click", (e) => {
        e.preventDefault();
        logout();
    });

    // Buscador y Filtro
    document.getElementById("inputBuscar").addEventListener("keyup", filtrarPeliculas);
    document.getElementById("selectGenero").addEventListener("change", filtrarPeliculas);

    // Modal de película
    document.getElementById("btnGuardarPelicula").addEventListener("click", guardarPelicula);

    // Carrousel
    const modalPelicula = document.getElementById("modalPelicula");
    modalPelicula.addEventListener("show.bs.modal", (e) => {
        if (!e.relatedTarget || e.relatedTarget.id === "btnAgregar") {
            pelicula_editando = null;
            document.getElementById("modalTitulo").textContent = "Agregar Película";
            document.getElementById("formPelicula").reset();
        }
    });
}
// Función para iniciar sesión
function login(e) {
    e.preventDefault();
    let user = document.getElementById("inputUser").value;
    let password = document.getElementById("inputPassword").value;

    if (usuarios[user] && usuarios[user] === password) {
        usuarioActual = user;
        localStorage.setItem("usuarioGuardado", JSON.stringify(user));
        mostrarDashboard();
    } else {
        alert("Usuario o contraseña incorrectos");
    }
}
// Función para registrar un nuevo usuario
function registro(e) {
    e.preventDefault();
    let nombre = document.getElementById("inputNombre").value;
    let email = document.getElementById("inputEmail").value;
    let user = document.getElementById("inputUserReg").value;
    let password = document.getElementById("inputPasswordReg").value;
    let confirmPassword = document.getElementById("inputConfirmPassword").value;

    // Validaciones
    if (user.length < 4) {
        alert("El usuario debe tener al menos 4 caracteres");
        return;
    }

    if (password.length < 6) {
        alert("La contraseña debe tener al menos 6 caracteres");
        return;
    }

    if (password !== confirmPassword) {
        alert("Las contraseñas no coinciden");
        return;
    }

    if (usuarios[user]) {
        alert("El usuario ya existe");
        return;
    }

    // Crear nuevo usuario
    usuarios[user] = password;
    alert("Cuenta creada exitosamente. Por favor, inicia sesión.");
    document.getElementById("formRegistro").reset();
    document.getElementById("login-tab").click();
}
// Función para cerrar sesión
function logout() {
    usuarioActual = null;
    localStorage.removeItem("usuarioGuardado");
    document.getElementById("loginSection").style.display = "flex";
    document.getElementById("mainContent").style.display = "none";
    document.getElementById("btnAgregar").style.display = "none";
    document.getElementById("btnLogout").style.display = "none";
    document.getElementById("btnLogin").style.display = "inline-block";
    document.getElementById("formLogin").reset();
}
// Función para mostrar el dashboard después de iniciar sesión
function mostrarDashboard() {
    document.getElementById("loginSection").style.display = "none";
    document.getElementById("btnAgregar").style.display = "inline-block";
    document.getElementById("btnLogout").style.display = "inline-block";
    document.getElementById("btnLogin").style.display = "none";
    document.getElementById("mainContent").style.display = "block";

    // Guardar películas originales
    peliculasOriginales = JSON.parse(localStorage.getItem("peliculas")) || peliculas;
    localStorage.setItem("peliculas", JSON.stringify(peliculasOriginales));

    mostrarPeliculas(peliculasOriginales);
    mostrarSlider();
}
// Función para mostrar las películas en el grid
function mostrarPeliculas(listaPeliculas) {
    const gridPeliculas = document.getElementById("gridPeliculas");
    const sinResultados = document.getElementById("sinResultados");

    gridPeliculas.innerHTML = "";

    if (listaPeliculas.length === 0) {
        sinResultados.style.display = "block";
        return;
    }

    sinResultados.style.display = "none";

    listaPeliculas.forEach(pelicula => {
        const col = document.createElement("div");
        col.className = "col-md-6 col-lg-4 col-xl-3";

        col.innerHTML = `
            <div class="movie-card">
                <img src="${pelicula.imagen}" alt="${pelicula.titulo}" class="movie-image">
                <div class="movie-content">
                    <h5 class="movie-title">${pelicula.titulo}</h5>
                    <span class="movie-genre">${pelicula.genero}</span>
                    <p class="movie-meta"><strong>Director:</strong> ${pelicula.director}</p>
                    <p class="movie-meta"><strong>Año:</strong> ${pelicula.ano}</p>
                    <p class="movie-rating">⭐ ${pelicula.calificacion}/10</p>
                    <p class="movie-description">${pelicula.descripcion}</p>
                    <div class="movie-actions">
                        <button class="btn-sm btn-info" onclick="verDetalles(${pelicula.id})" data-bs-toggle="modal" data-bs-target="#modalDetalles">
                            <i class="bi bi-eye"></i> Ver
                        </button>
                        <button class="btn-sm btn-warning" onclick="editarPelicula(${pelicula.id})" data-bs-toggle="modal" data-bs-target="#modalPelicula">
                            <i class="bi bi-pencil"></i> Editar
                        </button>
                        <button class="btn-sm btn-danger" onclick="eliminarPelicula(${pelicula.id})">
                            <i class="bi bi-trash"></i> Eliminar
                        </button>
                    </div>
                </div>
            </div>
        `;

        gridPeliculas.appendChild(col);
    });
}
// Función para mostrar las películas recientes en el slider
function mostrarSlider() {
    const carouselMovies = document.getElementById("carouselMovies");
    carouselMovies.innerHTML = "";

    const peliculasRecientes = peliculasOriginales.filter(p => p.reciente);

    peliculasRecientes.forEach(pelicula => {
        const card = document.createElement("div");
        card.className = "slider-movie-card";
        card.onclick = () => verDetalles(pelicula.id);

        card.innerHTML = `
            <img src="${pelicula.imagen}" alt="${pelicula.titulo}" style="cursor: pointer;">
            <div class="slider-movie-info">
                <h6>${pelicula.titulo}</h6>
                <small class="text-muted">${pelicula.ano}</small>
                <div style="color: #ffc107;">⭐ ${pelicula.calificacion}</div>
            </div>
        `;

        carouselMovies.appendChild(card);
    });
}
// Función para desplazar el slider
function scrollSlider(direction) {
    const carousel = document.getElementById("carouselMovies");
    const scrollAmount = 200;
    if (direction === 1) {
        carousel.scrollLeft += scrollAmount;
    } else {
        carousel.scrollLeft -= scrollAmount;
    }
}
// Función para filtrar las películas según la búsqueda y el género seleccionado
function filtrarPeliculas() {
    const busqueda = document.getElementById("inputBuscar").value.toLowerCase();
    const genero = document.getElementById("selectGenero").value;

    let peliculasFiltradas = peliculasOriginales.filter(p => {
        const coincideBusqueda = p.titulo.toLowerCase().includes(busqueda) ||
            p.director.toLowerCase().includes(busqueda) ||
            p.descripcion.toLowerCase().includes(busqueda);
        const coincideGenero = genero === "" || p.genero === genero;

        return coincideBusqueda && coincideGenero;
    });

    mostrarPeliculas(peliculasFiltradas);
}
// Función para mostrar los detalles de una película en el modal
function verDetalles(id) {
    const pelicula = peliculasOriginales.find(p => p.id === id);

    if (pelicula) {
        document.getElementById("detallesTitulo").textContent = pelicula.titulo;
        document.getElementById("detallesImagen").src = pelicula.imagen;
        document.getElementById("detallesGenero").textContent = pelicula.genero;
        document.getElementById("detallesDirector").textContent = pelicula.director;
        document.getElementById("detallesAno").textContent = pelicula.ano;
        document.getElementById("detallesCalificacion").textContent = pelicula.calificacion;
        document.getElementById("detallesDescripcion").textContent = pelicula.descripcion;
    }
}
// Función para cargar los datos de una película en el modal de edición
function editarPelicula(id) {
    const pelicula = peliculasOriginales.find(p => p.id === id);

    if (pelicula) {
        pelicula_editando = id;
        document.getElementById("modalTitulo").textContent = "Editar Película";
        document.getElementById("inputTitulo").value = pelicula.titulo;
        document.getElementById("inputGenero").value = pelicula.genero;
        document.getElementById("inputDirector").value = pelicula.director;
        document.getElementById("inputAno").value = pelicula.ano;
        document.getElementById("inputCalificacion").value = pelicula.calificacion;
        document.getElementById("inputDescripcion").value = pelicula.descripcion;
        document.getElementById("inputImagen").value = pelicula.imagen;
    }
}
// Función para guardar una nueva película o actualizar una existente
function guardarPelicula() {
    const titulo = document.getElementById("inputTitulo").value;
    const genero = document.getElementById("inputGenero").value;
    const director = document.getElementById("inputDirector").value;
    const ano = parseInt(document.getElementById("inputAno").value);
    const calificacion = parseFloat(document.getElementById("inputCalificacion").value);
    const descripcion = document.getElementById("inputDescripcion").value;
    const imagen = document.getElementById("inputImagen").value;

    // Validaciones
    if (!titulo || !genero || !director || !ano || !calificacion || !descripcion || !imagen) {
        alert("Por favor completa todos los campos");
        return;
    }

    if (calificacion < 1 || calificacion > 10) {
        alert("La calificación debe estar entre 1 y 10");
        return;
    }

    if (pelicula_editando) {
        // Editar película existente
        const pelicula = peliculasOriginales.find(p => p.id === pelicula_editando);
        if (pelicula) {
            pelicula.titulo = titulo;
            pelicula.genero = genero;
            pelicula.director = director;
            pelicula.ano = ano;
            pelicula.calificacion = calificacion;
            pelicula.descripcion = descripcion;
            pelicula.imagen = imagen;
        }
    } else {
        // Agregar nueva película
        const nuevoId = Math.max(...peliculasOriginales.map(p => p.id)) + 1;
        const nuevaPelicula = {
            id: nuevoId,
            titulo,
            genero,
            director,
            ano,
            calificacion,
            descripcion,
            imagen,
            reciente: true
        };
        peliculasOriginales.push(nuevaPelicula);
    }

    // Guardar en localStorage
    localStorage.setItem("peliculas", JSON.stringify(peliculasOriginales));

    // Actualizar vista
    mostrarPeliculas(peliculasOriginales);
    mostrarSlider();

    // Cerrar modal
    const modalElement = document.getElementById("modalPelicula");
    const modal = bootstrap.Modal.getInstance(modalElement);
    modal.hide();

    alert(pelicula_editando ? "Película actualizada" : "Película agregada");
    pelicula_editando = null;
    document.getElementById("formPelicula").reset();
}
// Función para eliminar una película
function eliminarPelicula(id) {
    if (confirm("¿Estás seguro de que deseas eliminar esta película?")) {
        peliculasOriginales = peliculasOriginales.filter(p => p.id !== id);
        localStorage.setItem("peliculas", JSON.stringify(peliculasOriginales));
        mostrarPeliculas(peliculasOriginales);
        mostrarSlider();
        alert("Película eliminada");
    }
}