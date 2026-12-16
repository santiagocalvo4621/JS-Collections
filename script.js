
// DATOS DE CONEXIÓN CON SUPABASE
const SUPABASE_URL = "https://ypbrquxorocpuoqpzksj.supabase.co";
const SUPABASE_KEY = "sb_publishable_5nKYU9mW0GN_h3Va-i6K4Q_IewnuKrN";

// CREAR CONEXIÓN
const clienteSupabase = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// WHATSAPP DEL EMPRENDIMIENTO
const telefono = "573012814635";


// CARGAR PRODUCTOS DESDE SUPABASE
async function cargarProductosCatalogo() {

     const { data: productos, error } = await clienteSupabase
     .from("productos")
     .select("*")
     .order("created_at", { ascending: true });

    if (error) {
        console.error("Error al cargar productos:", error.message);
        return;
    }

    const contenedorCasuales = document.getElementById("productos-casuales");
    const contenedorNavidenos = document.getElementById("productos-navideños");

    productos.forEach(function(producto) {

        let contenedor;
        let etiqueta;

        if (producto.categoria === "casual") {
            contenedor = contenedorCasuales;
            etiqueta = "COLECCIÓN CASUAL";

        } else if (producto.categoria === "navidad") {
            contenedor = contenedorNavidenos;
            etiqueta = "EDICIÓN NAVIDEÑA";

        } else {
            return;
        }

        // CREAR TARJETA
        const tarjeta = document.createElement("article");
        tarjeta.classList.add("tarjeta-producto");

        // IMAGEN
        const imagen = document.createElement("img");
        imagen.src = producto.imagen_url;
        imagen.alt = producto.nombre;

        // INFORMACIÓN
        const informacion = document.createElement("div");
        informacion.classList.add("informacion-producto");

        const categoria = document.createElement("span");
        categoria.classList.add("categoria");
        categoria.textContent = etiqueta;

        const nombre = document.createElement("h3");
        nombre.textContent = producto.nombre;

        const descripcion = document.createElement("p");
        descripcion.textContent = "Descubre este diseño de nuestra colección.";

        // BOTÓN WHATSAPP
        const boton = document.createElement("button");
        boton.classList.add("boton-consulta");
        boton.dataset.producto = producto.nombre;
        boton.textContent = "Conoce más";

        // UNIR ELEMENTOS
        informacion.appendChild(categoria);
        informacion.appendChild(nombre);
        informacion.appendChild(descripcion);
        informacion.appendChild(boton);

        tarjeta.appendChild(imagen);
        tarjeta.appendChild(informacion);

        contenedor.appendChild(tarjeta);

    });

}


// WHATSAPP PARA TODOS LOS BOTONES
document.addEventListener("click", function(event) {

    const boton = event.target.closest(".boton-consulta");

    if (!boton) {
        return;
    }

    const producto = boton.dataset.producto;

    const mensaje = "Hola, estoy interesado/a en: " + producto +
                    ". ¿Me pueden dar más información?";

    const enlace = "https://wa.me/" + telefono +
                   "?text=" + encodeURIComponent(mensaje);

    window.open(enlace, "_blank");

});


// MOSTRAR AÑO ACTUAL
document.getElementById("anio").textContent =
    new Date().getFullYear();


// INICIAR CARGA DEL CATÁLOGO
cargarProductosCatalogo();
