//  SONIDOS 
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playClickSound() {
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime); 
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1); 
    oscillator.type = "triangle"; 
    oscillator.frequency.setValueAtTime(800, audioCtx.currentTime); 
    oscillator.start(audioCtx.currentTime);
    oscillator.stop(audioCtx.currentTime + 0.1); 
}


function playDoorSound() {
    const bufferSize = audioCtx.sampleRate * 0.4; 
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1; 
    }
    const source = audioCtx.createBufferSource();
    source.buffer = buffer;
    source.loop = true; 
    const gainNode = audioCtx.createGain();
    source.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    const now = audioCtx.currentTime;
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(0.05, now + 0.1); 
    gainNode.gain.linearRampToValueAtTime(0.0, now + 0.5); 
    source.start(now);
    source.stop(now + 0.5);
}
// REGLAS DEL AUTOMATA 
// Solo una variable de estado
let estadoActual = "q0"; 
// La palabra se guarda en una pila (arreglo)
let palabra = [];

// REFERENCIAS
const elevadorVisual = document.getElementById("elevador");
const displayPalabra = document.getElementById("displayPalabra");
const estadoDisplay = document.getElementById("estado-actual-display");
const overlay = document.getElementById("overlay");
const pantallaVictoria = document.getElementById("pantalla-victoria");
const pantallaDerrota = document.getElementById("pantalla-derrota");
const estadoDerrotaInfo = document.getElementById("estado-derrota-info"); 
const botonesOcultar = document.querySelectorAll(".btn-ocultar"); 
const audioMotor = document.getElementById("audio-motor");
const audioVictoria = document.getElementById("audio-victoria");
const audioDerrota = document.getElementById("audio-derrota");
const btnPiso1 = document.getElementById("btnPiso1");
const btnPiso2 = document.getElementById("btnPiso2");
const btnAbrir = document.getElementById("btnAbrir");
const btnCerrar = document.getElementById("btnCerrar");
const btnIniciar = document.getElementById("btnIniciar");
const btnLimpiar = document.getElementById("btnLimpiar");

// Lógica para construir la palabra 
function actualizarDisplay() {
    // Muestra la "pila" en la barra de display
    displayPalabra.textContent = palabra.join(" → ");
}

btnPiso1.addEventListener("click", () => {
    playClickSound();
    palabra.push("piso 1");
    actualizarDisplay();
});
btnPiso2.addEventListener("click", () => {
    playClickSound();
    palabra.push("piso 2");
    actualizarDisplay();
});
btnAbrir.addEventListener("click", () => {
    playClickSound();
    palabra.push("abrir puerta");
    actualizarDisplay();
});
btnCerrar.addEventListener("click", () => {
    playClickSound();
    palabra.push("cerrar puerta");
    actualizarDisplay();
});

btnLimpiar.addEventListener("click", () => {
    playClickSound();
    palabra = [];
    estadoActual = "q0"; // Resetea el estado
    actualizarDisplay();
    actualizarVisualizacion(estadoActual, estadoActual); 
    ocultarPantallasFinales();
});

// PROCESAR LA PALABRA AL FINALIZAR 
btnIniciar.addEventListener("click", () => {
    procesarPalabra();
});

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}


async function procesarPalabra() {
    let estadoPrevio = "q0"; 
    estadoActual = "q0";
    actualizarVisualizacion(estadoActual, estadoPrevio); 
    await sleep(500);

    for (const simbolo of palabra) {
        estadoPrevio = estadoActual; 
        transicion(simbolo); 
        actualizarVisualizacion(estadoActual, estadoPrevio); 
        await sleep(2100);
    }

    if (estadoActual === "q3") {
        audioVictoria.currentTime = 0;
        audioVictoria.play();
        mostrarPantallaFinal(pantallaVictoria);
    } else {
        audioDerrota.currentTime = 0;
        audioDerrota.play();
        estadoDerrotaInfo.textContent = estadoActual; 
        mostrarPantallaFinal(pantallaDerrota);
    }
}

// LÓGICA DEL AUTÓMATA FINITO (Grafo) 
function transicion(simbolo) {
    // Esta función solo modifica la variable "estadoActual"
    switch (estadoActual) {
        case "q0": // Piso 1, Abierto
            if (simbolo === "cerrar puerta") {
                estadoActual = "q1";
            }
            // Los bucles (piso 1, piso 2, abrir) no cambian el estado
            break;

        case "q1": // Piso 1, Cerrado
            if (simbolo === "abrir puerta") {
                estadoActual = "q0";
            } else if (simbolo === "piso 2") {
                estadoActual = "q2";
            }
            // Los bucles (piso 1, cerrar) no cambian el estado
            break;

        case "q2": // Piso 2, Cerrado
            if (simbolo === "abrir puerta") {
                estadoActual = "q3";
            } else if (simbolo === "piso 1") {
                estadoActual = "q1";
            }
            // Los bucles (piso 2, cerrar) no cambian el estado
            break;

        case "q3": // Piso 2, Abierto (Final)
            if (simbolo === "cerrar puerta") {
                estadoActual = "q2";
            }
            // Los bucles (piso 1, piso 2, abrir) no cambian el estado
            break;
    }
}

// FUNCIÓN DE VISUALIZACIÓN 
function actualizarVisualizacion(nuevoEstado,estadoPrevio) {
   
    if (nuevoEstado !== estadoPrevio) {
      
        if ( (estadoPrevio === "q0" && nuevoEstado === "q1") || 
             (estadoPrevio === "q1" && nuevoEstado === "q0") || 
             (estadoPrevio === "q2" && nuevoEstado === "q3") || 
             (estadoPrevio === "q3" && nuevoEstado === "q2") )  
        {
            playDoorSound();
        }

        
        else if ( (estadoPrevio === "q1" && nuevoEstado === "q2") || 
                  (estadoPrevio === "q2" && nuevoEstado === "q1") )  
        {
            audioMotor.currentTime = 0; 
            audioMotor.play(); 
           
        setTimeout(function() {
            audioMotor.pause(); 
            audioMotor.currentTime = 0; 
        }, 2000); 
        }
    }

    
    estadoDisplay.textContent = "Estado actual: " + nuevoEstado;
    elevadorVisual.className = ""; 

    switch (nuevoEstado) {
        case "q0":
            elevadorVisual.classList.add("piso1", "puertas-abiertas");
            break;
        case "q1":
            elevadorVisual.classList.add("piso1", "puertas-cerradas");
            break;
        case "q2":
            elevadorVisual.classList.add("piso2", "puertas-cerradas");
            break;
        case "q3":
            elevadorVisual.classList.add("piso2", "puertas-abiertas");
            break;
    }
}

function mostrarPantallaFinal(pantalla) {
    overlay.classList.remove("oculto"); 
    pantalla.classList.remove("oculto"); 
}

function ocultarPantallasFinales() {
    overlay.classList.add("oculto"); 
    pantallaVictoria.classList.add("oculto"); 
    pantallaDerrota.classList.add("oculto"); 
}


botonesOcultar.forEach(button => {
    button.addEventListener("click", () => {
        playClickSound(); 
        ocultarPantallasFinales();
    });
});