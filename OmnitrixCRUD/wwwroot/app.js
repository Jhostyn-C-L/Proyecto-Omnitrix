const API = "/api/aliens";

const USER = "admin";
const PASSWORD = "123456";

const login = document.getElementById("login");
const dashboard = document.getElementById("dashboard");
const loginForm = document.getElementById("loginForm");
const alienForm = document.getElementById("alienForm");

loginForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const usuario = document.getElementById("usuario").value;
    const password = document.getElementById("password").value;

    if (usuario === USER && password === PASSWORD) {
        login.style.display = "none";
        dashboard.style.display = "block";
        document.getElementById("loginMessage").textContent = "";
        loadAliens();
    } else {
        document.getElementById("loginMessage").textContent =
            "El usuario o la contraseña ingresados son incorrectos";
    }
});

document.getElementById("logoutButton").addEventListener("click", function () {
    dashboard.style.display = "none";
    login.style.display = "block";
    loginForm.reset();
    resetForm();
});

async function loadAliens() {
    const response = await fetch(API);
    const aliens = await response.json();
    showAliens(aliens);
}

function showAliens(aliens) {
    const list = document.getElementById("alienList");
    list.innerHTML = "";

    aliens.forEach(alien => {
        const div = document.createElement("div");
        div.className = "alien";

        const name = document.createElement("strong");
        name.textContent = alien.nombre;

        const power = document.createElement("p");
        power.textContent = "Poder: " + alien.poder;

        const editButton = document.createElement("button");
        editButton.textContent = "Editar";
        editButton.addEventListener("click", () => editAlien(alien));

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Eliminar";
        deleteButton.className = "delete";
        deleteButton.addEventListener("click", () => deleteAlien(alien.id));

        div.append(name, power, editButton, deleteButton);
        list.appendChild(div);
    });
}

alienForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const id = document.getElementById("alienId").value;

    const alien = {
        nombre: document.getElementById("nombre").value.trim(),
        poder: document.getElementById("poder").value.trim()
    };

    if (!alien.nombre || !alien.poder) {
        showMessage("Recuerde que todos los campos son obligatorios");
        return;
    }

    const url = id ? `${API}/${id}` : API;
    const method = id ? "PUT" : "POST";

    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(alien)
        });

        if (!response.ok) {
            if (response.status === 409) {
                showMessage("Ya existe un alienígena con ese nombre");
            } else {
                showMessage("No se pudo guardar ese alienígena");
            }
            return;
        }

        showMessage(id ? "Alienígena actualizado." : "Alienígena registrado.");
        resetForm();
        loadAliens();

    } catch {
        showMessage("Hubo un fallo de conexión con la API");
    }
});

function editAlien(alien) {
    document.getElementById("alienId").value = alien.id;
    document.getElementById("nombre").value = alien.nombre;
    document.getElementById("poder").value = alien.poder;
    document.getElementById("formTitle").textContent = "Actualizar alienígena";
    document.getElementById("saveButton").textContent = "Actualizar";
}

function resetForm() {
    alienForm.reset();
    document.getElementById("alienId").value = "";
    document.getElementById("formTitle").textContent = "Registrar alienígena";
    document.getElementById("saveButton").textContent = "Guardar";
}

document.getElementById("cancelButton").addEventListener("click", resetForm);

async function deleteAlien(id) {
    if (!confirm("¿Estás seguro de querer eliminar este alienígena?")) {
        return;
    }

    const response = await fetch(`${API}/${id}`, {
        method: "DELETE"
    });

    if (response.ok) {
        showMessage("Alienígena eliminado.");
        loadAliens();
    } else {
        showMessage("No se pudo eliminar el alienígena");
    }
}

document.getElementById("searchButton").addEventListener("click", async function () {
    const name = document.getElementById("searchInput").value.trim();

    if (!name) {
        loadAliens();
        return;
    }

    const response = await fetch(`${API}/search/${encodeURIComponent(name)}`);
    const aliens = await response.json();
    showAliens(aliens);
});

document.getElementById("showAllButton").addEventListener("click", function () {
    document.getElementById("searchInput").value = "";
    loadAliens();
});

function showMessage(message) {
    document.getElementById("mensaje").textContent = message;
}