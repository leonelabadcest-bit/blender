let nombreUsuario = "";
let puntajeFinal = 0;
let puntajeMaximo = 10;

// 1. Validar el nombre antes de iniciar la evaluación.
function iniciarEvaluacion() {
  const campoNombre = document.getElementById("nombreEstudiante");
  const inputNombre = campoNombre ? campoNombre.value.trim() : "";

  if (!inputNombre) {
    alert("Por favor, ingresa tu nombre completo antes de continuar.");
    if (campoNombre) campoNombre.focus();
    return;
  }

  nombreUsuario = inputNombre;

  const inicio = document.getElementById("inicio-evaluacion");
  if (inicio) inicio.style.display = "none";
}

// 2. Mostrar la calificación final y preparar el certificado.
function finalizarEvaluacion(aciertos, totalPreguntas) {
  puntajeFinal = aciertos;
  puntajeMaximo = totalPreguntas;

  const resultadoFinal = document.getElementById("resultado-final");
  const nombreFinal = document.getElementById("nombre-final");
  const calificacionFinal = document.getElementById("calificacion-final");
  const estadoFinal = document.getElementById("estado-final");

  if (nombreFinal) {
    nombreFinal.textContent = "Estudiante: " + nombreUsuario;
  }

  if (calificacionFinal) {
    calificacionFinal.textContent =
      `Calificación: ${puntajeFinal} / ${puntajeMaximo}`;
  }

  const notaSobreDiez = puntajeMaximo > 0
    ? (puntajeFinal / puntajeMaximo) * 10
    : 0;

  const aprobado = notaSobreDiez >= 7;

  if (estadoFinal) {
    estadoFinal.textContent = aprobado ? "¡Aprobado!" : "No aprobado";
  }

  if (resultadoFinal) {
    resultadoFinal.style.display = "block";
  }

  // Enviar aviso por correo.
  enviarAvisoCorreo(nombreUsuario, puntajeFinal, puntajeMaximo);
}

// 3. Generar y descargar el certificado en PDF.
function descargarCertificado() {
  if (!nombreUsuario) {
    alert("Primero debes completar la evaluación.");
    return;
  }

  if (!window.jspdf || !window.jspdf.jsPDF) {
    alert("No se pudo cargar jsPDF. Comprueba que la biblioteca esté incluida en el HTML.");
    return;
  }

  const { jsPDF } = window.jspdf;

  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4"
  });

  const fecha = new Date().toLocaleDateString("es-EC");

  // Marco decorativo.
  doc.setLineWidth(2);
  doc.setDrawColor(232, 125, 13);
  doc.rect(10, 10, 277, 190);

  // Título.
  doc.setFont("helvetica", "bold");
  doc.setFontSize(28);

  doc.text(
    "CERTIFICADO DE EVALUACIÓN",
    148.5,
    45,
    { align: "center" }
  );

  // Texto de reconocimiento.
  doc.setFont("helvetica", "normal");
  doc.setFontSize(16);

  doc.text(
    "Se otorga el presente reconocimiento a:",
    148.5,
    70,
    { align: "center" }
  );

  // Nombre del estudiante.
  doc.setFont("helvetica", "bold");
  doc.setFontSize(24);
  doc.setTextColor(232, 125, 13);

  doc.text(
    nombreUsuario.toUpperCase(),
    148.5,
    90,
    { align: "center" }
  );

  // Calificación.
  doc.setTextColor(0, 0, 0);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(15);

  doc.text(
    "Por haber completado la evaluación de BlenderLab 3D",
    148.5,
    112,
    { align: "center" }
  );

  doc.text(
    `Calificación obtenida: ${puntajeFinal} / ${puntajeMaximo}`,
    148.5,
    125,
    { align: "center" }
  );

  // Fecha.
  doc.setFontSize(12);

  doc.text(
    `Fecha de emisión: ${fecha}`,
    148.5,
    155,
    { align: "center" }
  );

  // Descargar archivo.
  const nombreArchivo = nombreUsuario.trim().replace(/\s+/g, "_");

  doc.save(`Certificado_BlenderLab_${nombreArchivo}.pdf`);
}

// 4. Enviar el aviso por correo mediante EmailJS.
function enviarAvisoCorreo(nombre, nota, total) {
  const estadoFinal = document.getElementById("estado-final");

  // Sustituye estos valores por los datos reales de EmailJS.
  const serviceID = "TU_SERVICE_ID";
  const templateID = "TU_TEMPLATE_ID";

  if (
    !window.emailjs ||
    serviceID === "TU_SERVICE_ID" ||
    templateID === "TU_TEMPLATE_ID"
  ) {
    if (estadoFinal) {
      estadoFinal.textContent +=
        " | Correo no enviado: configura EmailJS para activar las notificaciones.";
    }
    return;
  }

  const parametros = {
    estudiante: nombre,
    calificacion: `${nota} / ${total}`,
    fecha: new Date().toLocaleString("es-EC")
  };

  emailjs.send(serviceID, templateID, parametros)
    .then(() => {
      if (estadoFinal) {
        estadoFinal.textContent +=
          " | Notificación enviada correctamente.";
      }
    })
    .catch((error) => {
      console.error("Error al enviar correo:", error);

      if (estadoFinal) {
        estadoFinal.textContent +=
          " | No se pudo enviar la notificación por correo.";
      }
    });
}


// ======================================================
// FUNCIONALIDADES PRINCIPALES DE LA PÁGINA
// ======================================================

document.addEventListener("DOMContentLoaded", () => {

  // 1. BARRA DE PROGRESO DE LECTURA.
  const barraProgreso = document.getElementById("barra-progreso");

  if (barraProgreso) {
    window.addEventListener("scroll", () => {
      const scrollTop = window.scrollY;

      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;

      const porcentaje = docHeight > 0
        ? (scrollTop / docHeight) * 100
        : 0;

      barraProgreso.style.width = `${porcentaje}%`;
    });
  }


  // 2. MODO CLARO / OSCURO.
  const btnTema = document.getElementById("btn-tema");

  if (btnTema) {
    btnTema.addEventListener("click", () => {
      document.body.classList.toggle("oscuro");
    });
  }


  // 3. MENÚ MÓVIL RESPONSIVE.
  const btnMenu = document.getElementById("btn-menu");
  const menuPrincipal = document.getElementById("menu-principal");

  if (btnMenu && menuPrincipal) {
    btnMenu.addEventListener("click", () => {
      menuPrincipal.classList.toggle("abierto");
    });
  }

  if (menuPrincipal) {
    menuPrincipal.querySelectorAll("a").forEach(enlace => {
      enlace.addEventListener("click", () => {
        menuPrincipal.classList.remove("abierto");
      });
    });
  }


  // ======================================================
  // 4. SIMULADOR DE TRANSFORMACIONES 3D.
  // ======================================================

  const ctrlX = document.getElementById("ctrl-x");
  const ctrlY = document.getElementById("ctrl-y");
  const ctrlR = document.getElementById("ctrl-r");
  const ctrlS = document.getElementById("ctrl-s");

  const valX = document.getElementById("val-x");
  const valY = document.getElementById("val-y");
  const valR = document.getElementById("val-r");
  const valS = document.getElementById("val-s");

  const cubo = document.getElementById("cubo-interactivo");

  const estadoSimulador =
    document.getElementById("estado-simulador");

  const mensajeReto =
    document.getElementById("mensaje-reto");

  const btnReto = document.getElementById("btn-reto");

  const btnReiniciarSim =
    document.getElementById("btn-reiniciar-sim");

  let retoActivo = false;

  const simuladorDisponible =
    ctrlX && ctrlY && ctrlR && ctrlS &&
    valX && valY && valR && valS &&
    cubo && estadoSimulador && mensajeReto &&
    btnReto && btnReiniciarSim;


  // Actualizar transformaciones.
  function actualizarTransformacion() {

    const x = Number(ctrlX.value);
    const y = Number(ctrlY.value);
    const r = Number(ctrlR.value);
    const s = Number(ctrlS.value);

    valX.textContent = x;
    valY.textContent = y;
    valR.textContent = r;
    valS.textContent = s.toFixed(1);

    cubo.style.transform =
      `translate(${x}px, ${-y}px) rotate(${r}deg) scale(${s})`;

    estadoSimulador.textContent =
      `X: ${x} | Y: ${y} | R: ${r}° | S: ${s.toFixed(1)}x`;


    // Comprobar si se completó el reto.
    if (retoActivo) {

      const cumplido =
        Math.abs(x - 60) <= 10 &&
        Math.abs(r - 45) <= 10 &&
        Math.abs(s - 1.5) <= 0.1;

      if (cumplido) {

        mensajeReto.textContent =
          "✅ ¡Reto completado! Has posicionado, rotado y escalado el cubo con precisión.";

        cubo.style.borderColor = "#22c55e";
      }
    }
  }


  // Activar eventos del simulador.
  if (simuladorDisponible) {

    [ctrlX, ctrlY, ctrlR, ctrlS].forEach(input => {
      input.addEventListener("input", actualizarTransformacion);
    });


    // Activar reto.
    btnReto.addEventListener("click", () => {

      retoActivo = true;

      cubo.style.borderColor = "#fed7aa";

      mensajeReto.textContent =
        "🎯 Reto: Mueve el cubo a X ≈ 60, rótalo a R ≈ 45° y escálalo a S = 1.5x.";
    });


    // Reiniciar simulador.
    btnReiniciarSim.addEventListener("click", () => {

      ctrlX.value = 0;
      ctrlY.value = 0;
      ctrlR.value = 0;
      ctrlS.value = 1;

      retoActivo = false;

      mensajeReto.textContent = "";

      cubo.style.borderColor = "#fed7aa";

      actualizarTransformacion();
    });

    actualizarTransformacion();
  }


  // ======================================================
  // 5. EVALUACIÓN DE CONOCIMIENTOS: 10 PREGUNTAS.
  // ======================================================

  const preguntas = [

    {
      texto: "1. ¿Qué tipo de licencia posee Blender?",
      opciones: [
        "Software propietario de pago mensual",
        "Software libre y de código abierto (gratuito)",
        "Versión de prueba por 30 días"
      ],
      correcta: 1,
      explicacion:
        "Blender es gratuito y de código abierto mantenido por la Blender Foundation."
    },

    {
      texto: "2. ¿Qué acción del ratón permite rotar (orbitar) la vista alrededor de un objeto en el espacio 3D?",
      opciones: [
        "Clic izquierdo y arrastrar",
        "Mantener presionado el botón central (rueda) y mover el ratón",
        "Doble clic derecho"
      ],
      correcta: 1,
      explicacion:
        "El botón central del ratón permite orbitar libremente la vista 3D."
    },

    {
      texto: "3. En el sistema de coordenadas de Blender, ¿qué eje representa la altura (arriba y abajo)?",
      opciones: [
        "Eje X (Rojo)",
        "Eje Y (Verde)",
        "Eje Z (Azul)"
      ],
      correcta: 2,
      explicacion:
        "En Blender, el eje Z (azul) corresponde al eje vertical de altura."
    },

    {
      texto: "4. ¿Cuál es el atajo de teclado para agregar una nueva malla primitiva (cubo, esfera, cilindro) a la escena?",
      opciones: [
        "Ctrl + N",
        "Shift + A",
        "Alt + M"
      ],
      correcta: 1,
      explicacion:
        "Shift + A abre el menú Agregar (Add) en la Vista 3D."
    },

    {
      texto: "5. ¿Qué tecla activa la herramienta de rotación de un objeto?",
      opciones: [
        "Tecla G",
        "Tecla S",
        "Tecla R"
      ],
      correcta: 2,
      explicacion:
        "R corresponde a Rotate (Rotar), G a Grab (Mover) y S a Scale (Escalar)."
    },

    {
      texto: "6. ¿Qué tecla permite alternar rápidamente entre el Modo Objeto y el Modo Edición?",
      opciones: [
        "Tab",
        "Barra espaciadora",
        "Esc"
      ],
      correcta: 0,
      explicacion:
        "La tecla Tab cambia entre Modo Objeto y Modo Edición."
    },

    {
      texto: "7. Verdadero o Falso: En el Modo Objeto es posible seleccionar y mover vértices individuales de una malla.",
      opciones: [
        "Verdadero",
        "Falso"
      ],
      correcta: 1,
      explicacion:
        "Falso. Para editar vértices, aristas o caras individuales debes cambiar al Modo Edición."
    },

    {
      texto: "8. ¿Cuál de los siguientes NO es un componente básico de una malla poligonal?",
      opciones: [
        "Vértice",
        "Arista",
        "Píxel"
      ],
      correcta: 2,
      explicacion:
        "Las mallas 3D se componen de vértices, aristas y caras; los píxeles pertenecen a imágenes 2D."
    },

    {
      texto: "9. ¿Qué comando se ejecuta al presionar la tecla E dentro del Modo Edición?",
      opciones: [
        "Eliminar objeto",
        "Extruir geometría",
        "Esconder malla"
      ],
      correcta: 1,
      explicacion:
        "La tecla E ejecuta Extrude (Extruir) para generar nueva geometría a partir de una selección."
    },

    {
      texto: "10. ¿En qué panel de la interfaz de Blender se visualiza la lista jerárquica de todos los objetos de la escena?",
      opciones: [
        "Outliner (Esquema)",
        "Línea de Tiempo (Timeline)",
        "Barra de estado"
      ],
      correcta: 0,
      explicacion:
        "El Outliner muestra todos los objetos, luces, cámaras y colecciones presentes en la escena."
    }

  ];


  // Elementos HTML de la evaluación.
  const contenedorPreguntas =
    document.getElementById("contenedor-preguntas");

  const formEvaluacion =
    document.getElementById("form-evaluacion");

  const errorValidacion =
    document.getElementById("error-validacion");

  const resultadoEval =
    document.getElementById("resultado-eval");

  const btnReiniciarEval =
    document.getElementById("btn-reiniciar-eval");


  // Crear preguntas dinámicamente.
  function renderizarPreguntas() {

    contenedorPreguntas.innerHTML = "";

    preguntas.forEach((preg, idx) => {

      const div = document.createElement("div");

      div.className = "pregunta-item";

      div.innerHTML = `
        <p class="pregunta-titulo">${preg.texto}</p>

        ${preg.opciones.map((op, opIdx) => `
          <label class="opcion-label">
            <input
              type="radio"
              name="preg_${idx}"
              value="${opIdx}"
            >
            ${op}
          </label>
        `).join("")}

        <p
          id="retro_${idx}"
          class="retro-pregunta"
          hidden
        ></p>
      `;

      contenedorPreguntas.appendChild(div);
    });
  }


  // Comprobar que existan los elementos de evaluación.
  if (
    contenedorPreguntas &&
    formEvaluacion &&
    errorValidacion &&
    resultadoEval &&
    btnReiniciarEval
  ) {

    renderizarPreguntas();


    // ==================================================
    // FINALIZAR Y CALIFICAR LA EVALUACIÓN.
    // ==================================================

    formEvaluacion.addEventListener("submit", (e) => {

      e.preventDefault();

      errorValidacion.hidden = true;

      const respuestasUsuario = [];


      // Validar que todas las preguntas estén respondidas.
      for (let i = 0; i < preguntas.length; i++) {

        const seleccionada = formEvaluacion.querySelector(
          `input[name="preg_${i}"]:checked`
        );

        if (!seleccionada) {

          errorValidacion.textContent =
            `⚠️ Por favor responde todas las preguntas antes de finalizar (falta la pregunta ${i + 1}).`;

          errorValidacion.hidden = false;

          return;
        }

        respuestasUsuario.push(Number(seleccionada.value));
      }


      // Calcular puntaje.
      let puntaje = 0;

      preguntas.forEach((preg, i) => {

        const retro = document.getElementById(`retro_${i}`);

        retro.hidden = false;

        if (respuestasUsuario[i] === preg.correcta) {

          puntaje++;

          retro.className = "retro-pregunta correcta";

          retro.textContent =
            `✔ Correcto. ${preg.explicacion}`;

        } else {

          retro.className = "retro-pregunta incorrecta";

          retro.textContent =
            `✘ Incorrecto. Respuesta correcta: "${preg.opciones[preg.correcta]}". ${preg.explicacion}`;
        }

      });


      // Mensaje según la calificación.
      let mensajeFinal = "";

      if (puntaje >= 9) {

        mensajeFinal =
          "Excelente. Dominas los fundamentos de Blender.";

      } else if (puntaje >= 7) {

        mensajeFinal =
          "Muy bien. Has comprendido los principales conceptos.";

      } else if (puntaje >= 5) {

        mensajeFinal =
          "Debes reforzar algunos contenidos.";

      } else {

        mensajeFinal =
          "Revisa los contenidos y vuelve a intentarlo.";
      }


      // Mostrar resultado de la evaluación.
      resultadoEval.hidden = false;

      resultadoEval.innerHTML = `
        <h3>Calificación Final: ${puntaje} / 10 puntos</h3>
        <p>${mensajeFinal}</p>
      `;


      // Actualizar los datos del estudiante y del certificado.
      finalizarEvaluacion(puntaje, preguntas.length);

    });


    // ==================================================
    // REINICIAR LA EVALUACIÓN.
    // ==================================================

    btnReiniciarEval.addEventListener("click", () => {

      formEvaluacion.reset();

      errorValidacion.hidden = true;

      resultadoEval.hidden = true;

      // Ocultar el resultado final.
      const resultadoFinal =
        document.getElementById("resultado-final");

      if (resultadoFinal) {
        resultadoFinal.style.display = "none";
      }

      // Reiniciar calificación.
      puntajeFinal = 0;

      puntajeMaximo = preguntas.length;

      // Ocultar retroalimentación.
      preguntas.forEach((_, i) => {

        const retro = document.getElementById(`retro_${i}`);

        if (retro) {
          retro.hidden = true;
        }

      });

    });

  }

});
