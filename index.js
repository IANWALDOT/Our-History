const book = document.getElementById('myBook');
const leaf1 = document.getElementById('leaf1');
const leaf2 = document.getElementById('leaf2');
const leaf3 = document.getElementById('leaf3');
const leaf4 = document.getElementById('leaf4'); // <- Agregamos leaf4

let step = 0;

book.addEventListener('click', () => {
  step++;

  if (step === 1) {
    leaf1.classList.add('flipped');
  } 
  else if (step === 2) {
    leaf2.classList.add('flipped');
  } 
  else if (step === 3) {
    leaf3.classList.add('flipped');
  } 
  else if (step === 4) {
    // Click 4: Cierra el libro
    leaf1.classList.remove('flipped');
    leaf2.classList.remove('flipped');
    leaf3.classList.remove('flipped');
    leaf4.classList.remove('flipped');
    step = 0; 
  }
});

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


// 1. Inicializamos EmailJS
(function() {
    emailjs.init("AoZCfeJWxn0Kmes0p"); 
})();

// 2. Nueva alerta de ingreso
window.addEventListener('load', () => {
    // Nota: El ID de tu plantilla está en la URL de la imagen que me pasaste: g0rtenu
    emailjs.send("ianwld2227", "template_zoaxmyh", {
        message: "Aviso de ingreso" // Enviamos al menos un campo vacío para activar la plantilla
    })
    .then((response) => {
        console.log("¡Éxito!", response.status, response.text);
    })
    .catch((error) => {
        console.error("Error al enviar:", error);
    });
});