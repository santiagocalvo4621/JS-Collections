
// DATOS DE CONEXIÓN CON SUPABASE
const SUPABASE_URL = "https://ypbrquxorocpuoqpzksj.supabase.co";
const SUPABASE_KEY = "sb_publishable_5nKYU9mW0GN_h3Va-i6K4Q_IewnuKrN";

// CREAR CLIENTE
const clienteSupabase = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// SELECCIONAR ELEMENTOS DEL FORMULARIO
const formulario = document.getElementById("formulario-login");
const mensaje = document.getElementById("mensaje");

// DETECTAR EL ENVÍO DEL FORMULARIO
formulario.addEventListener("submit", async function(event) {

    event.preventDefault();

    // OBTENER LOS DATOS ESCRITOS
    const correo = document.getElementById("correo").value;
    const contrasena = document.getElementById("contrasena").value;

    mensaje.textContent = "Verificando acceso...";

    // VALIDAR CON SUPABASE
    const { data, error } = await clienteSupabase.auth.signInWithPassword({
        email: correo,
        password: contrasena
    });

    if (error) {
    mensaje.textContent = "Error: " + error.message; 
 } else {
    mensaje.textContent = "¡Inicio de sesión correcto!";

    // Ocultar el formulario de acceso
    formulario.style.display = "none";

    // Mostrar el panel de administración
    document.getElementById("panel-administracion").hidden = false;
    cargarProductos();

    console.log("Usuario autenticado:", data.user.id);

}

});


// FORMULARIO PARA SUBIR PRODUCTOS
const formularioProducto = document.getElementById("formulario-producto");
const mensajeProducto = document.getElementById("mensaje-producto");

formularioProducto.addEventListener("submit", async function(event) {

    event.preventDefault();

    // OBTENER LOS DATOS DEL FORMULARIO
    const nombre = document.getElementById("nombre-producto").value.trim();
    const categoria = document.getElementById("categoria-producto").value;
    const archivo = document.getElementById("imagen-producto").files[0];

    if (!archivo) {
        mensajeProducto.textContent = "Selecciona una imagen.";
        return;
    }

    if (!archivo.type.startsWith("image/")) {
        mensajeProducto.textContent = "El archivo debe ser una imagen.";
        return;
    }

    mensajeProducto.textContent = "Subiendo imagen...";

    // CREAR UNA RUTA ÚNICA PARA LA IMAGEN
    const extension = archivo.name.split(".").pop();
    const ruta = categoria + "/" + Date.now() + "." + extension;

    // SUBIR IMAGEN A STORAGE
    const { data: imagen, error: errorImagen } =
        await clienteSupabase.storage
            .from("Estampados")
            .upload(ruta, archivo, {
                contentType: archivo.type
            });

    if (errorImagen) {
        mensajeProducto.textContent = "Error al subir imagen: " + errorImagen.message;
        return;
    }

    // OBTENER LA DIRECCIÓN PÚBLICA
    const { data: urlImagen } = clienteSupabase.storage
        .from("Estampados")
        .getPublicUrl(imagen.path);

    // GUARDAR INFORMACIÓN EN LA TABLA PRODUCTOS
    const { error: errorProducto } = await clienteSupabase
        .from("productos")
        .insert({
            nombre: nombre,
            categoria: categoria,
            imagen_url: urlImagen.publicUrl,
            imagen_path: imagen.path
        });

    if (errorProducto) {

        // ELIMINAR LA IMAGEN SI NO SE PUDO GUARDAR EL PRODUCTO
        await clienteSupabase.storage
            .from("Estampados")
            .remove([imagen.path]);

        mensajeProducto.textContent = "Error al guardar producto: " + errorProducto.message;
        return;
    }

    mensajeProducto.textContent = "¡Diseño publicado correctamente!";

  formularioProducto.reset();

  // Actualizar la lista de productos
  cargarProductos();

});

// MOSTRAR LOS PRODUCTOS GUARDADOS
async function cargarProductos() {

    const listaProductos = document.getElementById("lista-productos");

    listaProductos.innerHTML = "Cargando diseños...";

    const { data: productos, error } = await clienteSupabase
        .from("productos")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        listaProductos.textContent = "Error al cargar diseños: " + error.message;
        return;
    }

    listaProductos.innerHTML = "";

    if (productos.length === 0) {
        listaProductos.textContent = "Todavía no hay diseños publicados.";
        return;
    }

    


productos.forEach(function(producto) {

    const tarjeta = document.createElement("div");
    tarjeta.classList.add("tarjeta-producto");

    const imagen = document.createElement("img");
    imagen.src = producto.imagen_url;
    imagen.alt = producto.nombre;

    const nombre = document.createElement("h4");
    nombre.textContent = producto.nombre;

    const categoria = document.createElement("p");
    categoria.textContent = producto.categoria;

    tarjeta.appendChild(imagen);
    tarjeta.appendChild(nombre);
    tarjeta.appendChild(categoria);

    // BOTÓN PARA REEMPLAZAR IMAGEN
    const botonReemplazar = document.createElement("button");
    botonReemplazar.textContent = "Reemplazar imagen";

    const selectorImagen = document.createElement("input");
    selectorImagen.type = "file";
    selectorImagen.accept = "image/*";
    selectorImagen.hidden = true;

    botonReemplazar.addEventListener("click", function() {
        selectorImagen.click();
    });

    selectorImagen.addEventListener("change", function() {
        const archivo = selectorImagen.files[0];

        if (archivo) {
            reemplazarImagen(
                producto.id,
                producto.imagen_path,
                archivo
            );
        }
    });

    tarjeta.appendChild(botonReemplazar);
    tarjeta.appendChild(selectorImagen);

    // BOTÓN PARA ELIMINAR
    const botonEliminar = document.createElement("button");
    botonEliminar.textContent = "Eliminar diseño";
    botonEliminar.classList.add("boton-eliminar");

    botonEliminar.addEventListener("click", function() {
        eliminarProducto(producto.id, producto.imagen_path);
    });

    tarjeta.appendChild(botonEliminar);
    listaProductos.appendChild(tarjeta);

});


}

// REEMPLAZAR LA IMAGEN DE UN PRODUCTO
async function reemplazarImagen(id, imagenPathAnterior, archivo) {

    // Verificar que el archivo sea una imagen
    if (!archivo.type.startsWith("image/")) {
        alert("El archivo seleccionado no es una imagen.");
        return;
    }

    // Obtener la carpeta donde está guardada la imagen anterior
    const categoria = imagenPathAnterior.split("/")[0];

    // Crear un nombre único para la nueva imagen
    const extension = archivo.name.includes(".")
        ? archivo.name.split(".").pop().toLowerCase()
        : "jpg";

    const rutaNueva = categoria + "/" + Date.now() + "-" +
        Math.random().toString(36).slice(2) + "." + extension;

    // Subir la nueva imagen a Supabase Storage
    const { data: imagenNueva, error: errorSubida } =
        await clienteSupabase.storage
            .from("Estampados")
            .upload(rutaNueva, archivo, {
                contentType: archivo.type
            });

    if (errorSubida) {
        alert("Error al subir la nueva imagen: " + errorSubida.message);
        return;
    }

    // Obtener la URL pública de la nueva imagen
    const { data: urlImagen } = clienteSupabase.storage
        .from("Estampados")
        .getPublicUrl(imagenNueva.path);

    // Actualizar los datos del producto en la tabla
    const { error: errorActualizacion } = await clienteSupabase
        .from("productos")
        .update({
            imagen_url: urlImagen.publicUrl,
            imagen_path: imagenNueva.path
        })
        .eq("id", id);

    // Si falla la actualización, eliminar la imagen nueva
    if (errorActualizacion) {
        await clienteSupabase.storage
            .from("Estampados")
            .remove([imagenNueva.path]);

        alert("Error al actualizar el producto: " + errorActualizacion.message);
        return;
    }

    // Eliminar la imagen anterior
    if (imagenPathAnterior) {
        const { error: errorEliminacion } = await clienteSupabase.storage
            .from("Estampados")
            .remove([imagenPathAnterior]);

        if (errorEliminacion) {
            alert("La imagen se reemplazó, pero no se pudo borrar la anterior: " + errorEliminacion.message);
            cargarProductos();
            return;
        }
    }

    alert("¡Imagen reemplazada correctamente!");

    // Actualizar la lista de productos
    cargarProductos();
}

 async function eliminarProducto(id, imagenPath) {

    const confirmar = confirm("¿Seguro que deseas eliminar este diseño?");

    if (!confirmar) {
        return;
    }

    const { error: errorProducto } = await clienteSupabase
        .from("productos")
        .delete()
        .eq("id", id);

    if (errorProducto) {
        alert("Error al eliminar el producto: " + errorProducto.message);
        return;
    }

    // Eliminar también la imagen de Storage
    if (imagenPath) {

        const { error: errorImagen } = await clienteSupabase
            .storage
            .from("Estampados")
            .remove([imagenPath]);

        if (errorImagen) {
            alert("El producto fue eliminado, pero no se pudo borrar su imagen: " + errorImagen.message);
            cargarProductos();
            return;
        }
    }

    alert("¡Diseño eliminado correctamente!");

    cargarProductos();
}



