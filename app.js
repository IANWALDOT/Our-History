// =========================================================================
// 1. IMPORTACIONES Y CONFIGURACIÓN DE FIREBASE
// =========================================================================
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.15.0/firebase-app.js";
import { getFirestore, collection, addDoc, getDocs, query, orderBy, deleteDoc, doc } from "https://www.gstatic.com/firebasejs/9.15.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyAUuC3UlEmjqaCF0_DwuEv20bQyGa9ER6Y",
    authDomain: "nuestoespacioseguro.firebaseapp.com",
    projectId: "nuestoespacioseguro",
    storageBucket: "nuestoespacioseguro.firebasestorage.app",
    messagingSenderId: "618854695422",
    appId: "1:618854695422:web:7884113261e0ed590e00af"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Atrapamos los elementos (pueden ser null dependiendo de la página)
const formularioFoto = document.getElementById('formulario-foto');
const galeriaRecuerdos = document.getElementById('galeria-recuerdos');
const formularioCancion = document.getElementById('formulario-cancion');

// =========================================================================
// 2. FUNCIÓN PARA COMPRIMIR FOTOS (Evita errores al subir desde celulares)
// =========================================================================
const ConvertirABase64 = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
        const img = new Image();
        img.src = event.target.result;
        img.onload = () => {
            const canvas = document.createElement('canvas');
            let width = img.width;
            let height = img.height;
            
            const MAX_WIDTH = 800; // Límite de tamaño para no saturar Firebase
            if (width > MAX_WIDTH) {
                height = Math.round(height * (MAX_WIDTH / width));
                width = MAX_WIDTH;
            }

            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);

            // Calidad al 70% para que sea ligera pero se vea bien
            const fotoComprimida = canvas.toDataURL('image/jpeg', 0.7);
            resolve(fotoComprimida);
        };
        img.onerror = (error) => reject(error);
    };
    reader.onerror = (error) => reject(error);
});

// =========================================================================
// 3. LÓGICA DE LA GALERÍA (Solo se ejecuta si existe el div 'galeria-recuerdos')
// =========================================================================
if (galeriaRecuerdos) {
    // Cargamos la galería en cuanto cargue esta página
    cargarGaleria();
}

async function cargarGaleria() {
    galeriaRecuerdos.innerHTML = "<p>Cargando nuestros recuerdos... ⏳</p>"; // Mensaje de espera
    try {
        const q = query(collection(db, "recuerdos"), orderBy("fechaRegistro", "desc"));
        const baseDeDatosSnapshot = await getDocs(q);
        
        galeriaRecuerdos.innerHTML = ""; // Limpiamos el mensaje de espera

        baseDeDatosSnapshot.forEach((documento) => {
            const recuerdo = documento.data();
            const idDoc = documento.id;

            const tarjetaHTML = `
                <div class="tarjeta-recuerdo" id="tarjeta-${idDoc}" style="border: 1px solid #eee; padding: 15px; border-radius: 8px; margin-top: 15px; text-align: center; background: white;">
                    <img src="${recuerdo.fotoUrl}" alt="Nuestro Momento Juntos" style="width:100%; border-radius:8px; max-height: 400px; object-fit: cover;">
                    <p style="margin-top:10px; font-style:italic;">"${recuerdo.texto}"</p>
                    <button class="btn-eliminar" data-id="${idDoc}" style="background:#ff4d4d; color: white; border: none; margin-top:10px; padding:6px 12px; font-size:12px; border-radius:4px; cursor:pointer; font-weight:bold;">
                        Eliminar momento ❌
                    </button>
                </div>
            `;
            galeriaRecuerdos.innerHTML += tarjetaHTML;
        });

        configurarBotonesEliminar();
    } catch (error) {
        console.error("Error al cargar la galería:", error);
        galeriaRecuerdos.innerHTML = "<p>Hubo un error al cargar las fotos.</p>";
    }
}

function configurarBotonesEliminar() {
    const botones = document.querySelectorAll('.btn-eliminar');
    botones.forEach(boton => {
        boton.addEventListener('click', async (e) => {
            const idDocumento = e.currentTarget.getAttribute('data-id');
            const confirmar = confirm("¿Estás seguro de que quieres borrar este recuerdo para siempre? 🥺");
            if (confirmar) {
                try {
                    await deleteDoc(doc(db, "recuerdos", idDocumento));
                    alert("Momento eliminado correctamente. ✨");
                    cargarGaleria();
                } catch (error) {
                    console.error("Error al eliminar:", error);
                }
            }
        });
    });
}

// =========================================================================
// 4. LÓGICA DE SUBIR FOTO (Solo se ejecuta si existe 'formulario-foto')
// =========================================================================
if (formularioFoto) {
    formularioFoto.addEventListener('submit', async function(evento) {
        evento.preventDefault();

        const archivo = document.getElementById('input-archivo').files[0];
        const descripcion = document.getElementById('texto-descripcion').value;
        const botonSubir = document.getElementById('btn-subir');

        if (!archivo) return;

        try {
            botonSubir.textContent = "Subiendo nuestro momento... ⏳";
            botonSubir.disabled = true;

            const fotoConvertidaEnTexto = await ConvertirABase64(archivo);

            await addDoc(collection(db, "recuerdos"), {
                fotoUrl: fotoConvertidaEnTexto,
                texto: descripcion,
                fechaRegistro: Date.now()
            });

            alert("¡Momento guardado! Ya puedes verlo en la galería. 🥰");
            formularioFoto.reset();
            
            // Opcional: Redirigir automáticamente a la galería después de subir
            // window.location.href = "galeria.html";

        } catch (error) {
            console.error("Error al subir:", error);
            alert("Hubo un error al guardar el recuerdo.");
        } finally {
            botonSubir.textContent = "Subir Recuerdo ❤️";
            botonSubir.disabled = false;
        }
    });
}

// =========================================================================
// 5. LÓGICA DE EMAILJS (Solo se ejecuta si existe 'formulario-cancion')
// =========================================================================
if (formularioCancion) {
    formularioCancion.addEventListener('submit', function(evento) {
        evento.preventDefault();
        
        const nombreCancion = document.getElementById('cancion-nombre').value;
        const mensajeCancion = document.getElementById('cancion-mensaje').value;

        emailjs.send("ianwld2227", "template_kelb0uu", {
            cancion: nombreCancion,
            dedicatoria: mensajeCancion
        })
        .then(() => {
            alert("¡Sugerencia enviada por correo! 🎵❤️");
            formularioCancion.reset();
        })
        .catch((error) => console.error(error));
    });
}

const botonMenu = document.getElementById('boton-menu');
const menuDesplegable = document.getElementById('menu-desplegable');

// Escuchamos el clic en la imagen del menú
botonMenu.addEventListener('click', () => {
    // toggle pone la clase si no está, y la quita si ya está puesta
    menuDesplegable.classList.toggle('activo');
    
    // Opcional: Un pequeño efecto de rotación a la imagen al abrirse
    botonMenu.style.transform = menuDesplegable.classList.contains('activo') 
        ? 'rotate(180deg)' 
        : 'rotate(0deg)';
});