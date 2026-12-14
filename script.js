
// ======================================================
// VARIABLES GLOBALES
// ======================================================

let nombreUsuario = "";
let puntajeFinal = 0;
let puntajeMaximo = 10;
let evaluacionIniciada = false;
let evaluacionTerminada = false;


// ======================================================
// 1. INICIAR EVALUACIÓN
// ======================================================

function iniciarEvaluacion() {

    const campoNombre = document.getElementById("nombreEstudiante");
    const inicio = document.getElementById("inicio-evaluacion");
    const formulario = document.getElementById("form-evaluacion");

    const nombre = campoNombre.value.trim();

    if (nombre.length < 3) {
        alert("Por favor, ingresa tu nombre completo.");
        campoNombre.focus();
        return;
    }

    nombreUsuario = nombre;
    evaluacionIniciada = true;
    evaluacionTerminada = false;

    inicio.hidden = true;
    formulario.hidden = false;

    formulario.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


// ======================================================
// 2. MOSTRAR RESULTADO FINAL
// ======================================================

function finalizarEvaluacion(aciertos, totalPreguntas) {

    if (!evaluacionIniciada) {
        alert("Primero debes ingresar tu nombre e iniciar la evaluación.");
        return;
    }

    puntajeFinal = aciertos;
    puntajeMaximo = totalPreguntas;
    evaluacionTerminada = true;

    const resultadoFinal = document.getElementById("resultado-final");

    const nombreFinal = document.getElementById("nombre-final");

    const calificacionFinal = document.getElementById("calificacion-final");

    const estadoFinal = document.getElementById("estado-final");

    const notaSobreDiez = (aciertos / totalPreguntas) * 10;

    const aprobado = notaSobreDiez >= 7;

    // Mostrar nombre.
    nombreFinal.textContent = "Estudiante: " + nombreUsuario;

    // Mostrar calificación.
    calificacionFinal.textContent =
        `Calificación: ${aciertos} / ${totalPreguntas} (${notaSobreDiez.toFixed(1)}/10)`;

    // Mostrar estado.
    estadoFinal.textContent = aprobado
        ? "¡Felicidades! Has aprobado la evaluación."
        : "No has aprobado. Sigue practicando y vuelve a intentarlo.";

    // Mostrar resultado.
    resultadoFinal.hidden = false;

    resultadoFinal.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

    // Desactivar preguntas para evitar modificar la nota.
    document.querySelectorAll(
        '#form-evaluacion input[type="radio"]'
    ).forEach(input => {
        input.disabled = true;
    });

    // Enviar notificación.
    enviarAvisoCorreo(nombreUsuario, aciertos, totalPreguntas);
}


// ======================================================
// 3. GENERAR CERTIFICADO PDF
// ======================================================

function descargarCertificado() {

    if (!evaluacionTerminada) {
        alert("Primero debes finalizar la evaluación.");
        return;
    }

    if (!window.jspdf || !window.jspdf.jsPDF) {
        alert("No se pudo cargar la biblioteca jsPDF.");
        return;
    }

    const { jsPDF } = window.jspdf;

    const doc = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4"
    });

    const fecha = new Date().toLocaleDateString("es-EC");

    const notaSobreDiez =
        (puntajeFinal / puntajeMaximo) * 10;

    const aprobado = notaSobreDiez >= 7;

    // Fondo blanco.
    doc.setFillColor(255, 255, 255);
    doc.rect(0, 0, 297, 210, "F");

    // Marco exterior.
    doc.setLineWidth(2);
    doc.setDrawColor(232, 125, 13);
    doc.rect(10, 10, 277, 190);

    // Marco interior.
    doc.setLineWidth(0.5);
    doc.setDrawColor(30, 64, 100);
    doc.rect(15, 15, 267, 180);

    // Encabezado.
    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    doc.setTextColor(30, 64, 100);

    doc.text("BLENDERLAB 3D", 148.5, 35, {
        align: "center"
    });

    // Título.
    doc.setFontSize(28);
    doc.setTextColor(232, 125, 13);

    doc.text("CERTIFICADO DE EVALUACIÓN", 148.5, 55, {
        align: "center"
    });

    // Texto.
    doc.setFont("helvetica", "normal");
    doc.setFontSize(16);
    doc.setTextColor(0, 0, 0);

    doc.text(
        "Se otorga el presente reconocimiento a:",
        148.5,
        78,
        { align: "center" }
    );

    // Nombre del estudiante.
    doc.setFont("helvetica", "bold");
    doc.setFontSize(25);
    doc.setTextColor(30, 64, 100);

    const nombrePDF = doc.splitTextToSize(
        nombreUsuario.toUpperCase(),
        240
    );

    doc.text(nombrePDF, 148.5, 98, {
        align: "center"
    });

    // Descripción.
    doc.setFont("helvetica", "normal");
    doc.setFontSize(15);
    doc.setTextColor(0, 0, 0);

    doc.text(
        "Por haber completado la evaluación de fundamentos de modelado 3D en Blender.",
        148.5,
        120,
        { align: "center" }
    );

    // Calificación.
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);

    doc.text(
        `Calificación: ${puntajeFinal} / ${puntajeMaximo}`,
        148.5,
        140,
        { align: "center" }
    );

    // Estado.
    doc.setFontSize(15);

    doc.text(
        aprobado ? "ESTADO: APROBADO" : "ESTADO: NO APROBADO",
        148.5,
        153,
        { align: "center" }
    );

    // Fecha.
    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);

    doc.text(
        `Fecha de emisión: ${fecha}`,
        148.5,
        173,
        { align: "center" }
    );

    // Firma.
    doc.setFontSize(11);

    doc.text(
        "BlenderLab 3D - Plataforma Educativa",
        148.5,
        185,
        { align: "center" }
    );

    // Descargar.
    const nombreArchivo = nombreUsuario
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
        .replace(/\s+/g, "_")
        .replace(/[^a-zA-Z0-9_-]/g, "");

    doc.save(`Certificado_BlenderLab_${nombreArchivo}.pdf`);
}


// ======================================================
// 4. ENVIAR NOTIFICACIÓN POR CORREO
// ======================================================

function enviarAvisoCorreo(nombre, nota, total) {

    const estadoFinal = document.getElementById("estado-final");

    const serviceID = "TU_SERVICE_ID";
    const templateID = "TU_TEMPLATE_ID";

    // Comprobar configuración.
    if (
        !window.emailjs ||
        serviceID === "TU_SERVICE_ID" ||
        templateID === "TU_TEMPLATE_ID"
    ) {
        console.log("EmailJS todavía no está configurado.");
        return;
    }

    const parametros = {
        estudiante: nombre,
        calificacion: `${nota} / ${total}`,
        fecha: new Date().toLocaleString("es-EC")
    };

    emailjs.send(serviceID, templateID, parametros)

        .then(() => {

            estadoFinal.textContent +=
                " Notificación enviada correctamente.";

        })

        .catch(error => {

            console.error("Error al enviar correo:", error);

            estadoFinal.textContent +=
                " No se pudo enviar la notificación por correo.";

        });
}


// ======================================================
// 5. FUNCIONALIDADES GENERALES
// ======================================================

document.addEventListener("DOMContentLoaded", () => {

    // --------------------------------------------------
    // INICIO Y REINICIO DE EVALUACIÓN
    // --------------------------------------------------

    const btnIniciar = document.getElementById("btn-iniciar-eval");

    const inicioEvaluacion = document.getElementById("inicio-evaluacion");

    const formEvaluacion = document.getElementById("form-evaluacion");

    if (formEvaluacion) {
        formEvaluacion.hidden = true;
    }

    if (btnIniciar) {
        btnIniciar.addEventListener("click", iniciarEvaluacion);
    }


    // --------------------------------------------------
    // BARRA DE PROGRESO
    // --------------------------------------------------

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


    // --------------------------------------------------
    // MODO CLARO / OSCURO
    // --------------------------------------------------

    const btnTema = document.getElementById("btn-tema");

    if (btnTema) {

        btnTema.addEventListener("click", () => {

            document.body.classList.toggle("oscuro");

        });

    }


    // --------------------------------------------------
    // MENÚ RESPONSIVE
    // --------------------------------------------------

    const btnMenu = document.getElementById("btn-menu");

    const menuPrincipal = document.getElementById("menu-principal");

    if (btnMenu && menuPrincipal) {

        btnMenu.addEventListener("click", () => {

            menuPrincipal.classList.toggle("abierto");

        });

        menuPrincipal.querySelectorAll("a").forEach(enlace => {

            enlace.addEventListener("click", () => {

                menuPrincipal.classList.remove("abierto");

            });

        });

    }


    // ==================================================
    // 6. SIMULADOR DE TRANSFORMACIONES 3D
    // ==================================================

    const ctrlX = document.getElementById("ctrl-x");
    const ctrlY = document.getElementById("ctrl-y");
    const ctrlR = document.getElementById("ctrl-r");
    const ctrlS = document.getElementById("ctrl-s");

    const valX = document.getElementById("val-x");
    const valY = document.getElementById("val-y");
    const valR = document.getElementById("val-r");
    const valS = document.getElementById("val-s");

    const cubo = document.getElementById("cubo-interactivo");

    const estadoSimulador = document.getElementById("estado-simulador");

    const mensajeReto = document.getElementById("mensaje-reto");

    const btnReto = document.getElementById("btn-reto");

    const btnReiniciarSim = document.getElementById("btn-reiniciar-sim");

    let retoActivo = false;

    const simuladorDisponible =
        ctrlX && ctrlY && ctrlR && ctrlS &&
        valX && valY && valR && valS &&
        cubo && estadoSimulador &&
        mensajeReto && btnReto && btnReiniciarSim;


    if (simuladorDisponible) {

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

            if (retoActivo) {

                const cumplido =
                    Math.abs(x - 60) <= 10 &&
                    Math.abs(r - 45) <= 10 &&
                    Math.abs(s - 1.5) <= 0.1;

                if (cumplido) {

                    mensajeReto.textContent =
                        "¡Reto completado! Has realizado correctamente las transformaciones.";

                    cubo.style.borderColor = "#22c55e";

                    retoActivo = false;
                }

            }

        }


        [ctrlX, ctrlY, ctrlR, ctrlS].forEach(input => {

            input.addEventListener("input", actualizarTransformacion);

        });


        btnReto.addEventListener("click", () => {

            retoActivo = true;

            cubo.style.borderColor = "#fed7aa";

            mensajeReto.textContent =
                "Reto: X = 60, R = 45° y S = 1.5x.";

            actualizarTransformacion();

        });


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


    // ==================================================
    // 7. PREGUNTAS DE LA EVALUACIÓN
    // ==================================================

    const preguntas = [

        {
            texto: "1. ¿Qué tipo de licencia posee Blender?",
            opciones: [
                "Software propietario de pago mensual",
                "Software libre y de código abierto (gratuito)",
                "Versión de prueba por 30 días"
            ],
            correcta: 1,
            explicacion: "Blender es gratuito y de código abierto, mantenido por la Blender Foundation."
        },

        {
            texto: "2. ¿Qué acción del ratón permite rotar la vista alrededor de un objeto?",
            opciones: [
                "Clic izquierdo y arrastrar",
                "Mantener presionado el botón central y mover el ratón",
                "Doble clic derecho"
            ],
            correcta: 1,
            explicacion: "El botón central permite orbitar la vista 3D."
        },

        {
            texto: "3. ¿Qué eje representa la altura en Blender?",
            opciones: [
                "Eje X",
                "Eje Y",
                "Eje Z"
            ],
            correcta: 2,
            explicacion: "El eje Z representa la altura o movimiento vertical."
        },

        {
            texto: "4. ¿Cuál es el atajo para agregar una nueva malla primitiva?",
            opciones: [
                "Ctrl + N",
                "Shift + A",
                "Alt + M"
            ],
            correcta: 1,
            explicacion: "Shift + A abre el menú Agregar."
        },

        {
            texto: "5. ¿Qué tecla activa la herramienta de rotación?",
            opciones: [
                "G",
                "S",
                "R"
            ],
            correcta: 2,
            explicacion: "R significa Rotate (Rotar)."
        },

        {
            texto: "6. ¿Qué tecla permite alternar entre Modo Objeto y Modo Edición?",
            opciones: [
                "Tab",
                "Barra espaciadora",
                "Esc"
            ],
            correcta: 0,
            explicacion: "Tab permite cambiar entre ambos modos."
        },

        {
            texto: "7. Verdadero o Falso: En Modo Objeto es posible editar vértices individuales.",
            opciones: [
                "Verdadero",
                "Falso"
            ],
            correcta: 1,
            explicacion: "Para modificar vértices individuales debes utilizar el Modo Edición."
        },

        {
            texto: "8. ¿Cuál NO es un componente básico de una malla poligonal?",
            opciones: [
                "Vértice",
                "Arista",
                "Píxel"
            ],
            correcta: 2,
            explicacion: "Los componentes de una malla son vértices, aristas y caras."
        },

        {
            texto: "9. ¿Qué comando se ejecuta al presionar E en Modo Edición?",
            opciones: [
                "Eliminar objeto",
                "Extruir geometría",
                "Esconder malla"
            ],
            correcta: 1,
            explicacion: "E activa Extrude, que permite crear nueva geometría."
        },

        {
            texto: "10. ¿En qué panel se muestra la lista de objetos de la escena?",
            opciones: [
                "Outliner",
                "Timeline",
                "Barra de estado"
            ],
            correcta: 0,
            explicacion: "El Outliner muestra los objetos, cámaras, luces y colecciones."
        }

    ];


    // ==================================================
    // 8. GENERAR PREGUNTAS DINÁMICAMENTE
    // ==================================================

    const contenedorPreguntas =
        document.getElementById("contenedor-preguntas");

    const errorValidacion =
        document.getElementById("error-validacion");

    const resultadoEval =
        document.getElementById("resultado-eval");

    const btnReiniciarEval =
        document.getElementById("btn-reiniciar-eval");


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


    // ==================================================
    // 9. CALIFICAR EVALUACIÓN
    // ==================================================

    if (
        contenedorPreguntas &&
        formEvaluacion &&
        errorValidacion &&
        resultadoEval &&
        btnReiniciarEval
    ) {

        renderizarPreguntas();

        formEvaluacion.addEventListener("submit", (e) => {

            e.preventDefault();

            if (!evaluacionIniciada) {
                alert("Debes ingresar tu nombre antes de responder.");
                return;
            }

            if (evaluacionTerminada) {
                alert("Esta evaluación ya fue calificada.");
                return;
            }

            errorValidacion.hidden = true;

            const respuestasUsuario = [];


            // Comprobar respuestas.
            for (let i = 0; i < preguntas.length; i++) {

                const seleccionada = formEvaluacion.querySelector(
                    `input[name="preg_${i}"]:checked`
                );

                if (!seleccionada) {

                    errorValidacion.textContent =
                        `Debes responder todas las preguntas. Falta la pregunta ${i + 1}.`;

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
                        `Correcto. ${preg.explicacion}`;

                } else {

                    retro.className = "retro-pregunta incorrecta";

                    retro.textContent =
                        `Incorrecto. Respuesta correcta: ${preg.opciones[preg.correcta]}. ${preg.explicacion}`;

                }

            });


            // Mensaje de retroalimentación.
            let mensajeFinal = "";

            if (puntaje >= 9) {

                mensajeFinal = "Excelente. Dominas los fundamentos de Blender.";

            } else if (puntaje >= 7) {

                mensajeFinal = "Muy bien. Has comprendido los principales conceptos.";

            } else if (puntaje >= 5) {

                mensajeFinal = "Debes reforzar algunos contenidos.";

            } else {

                mensajeFinal = "Revisa los contenidos y vuelve a intentarlo.";

            }


            // Mostrar resultado de la evaluación.
            resultadoEval.hidden = false;

            resultadoEval.innerHTML = `
                <h3>Resultado de la evaluación</h3>
                <h2>${puntaje} / ${preguntas.length} puntos</h2>
                <p>${mensajeFinal}</p>
            `;

            // Mostrar nombre y calificación final.
            finalizarEvaluacion(puntaje, preguntas.length);

        });


        // ==================================================
        // 10. REINICIAR EVALUACIÓN COMPLETAMENTE
        // ==================================================

        btnReiniciarEval.addEventListener("click", () => {

            // Limpiar formulario.
            formEvaluacion.reset();

            // Limpiar nombre.
            document.getElementById("nombreEstudiante").value = "";

            // Reiniciar variables.
            nombreUsuario = "";
            puntajeFinal = 0;
            puntajeMaximo = preguntas.length;

            evaluacionIniciada = false;
            evaluacionTerminada = false;

            // Ocultar formularios y resultados.
            formEvaluacion.hidden = true;

            inicioEvaluacion.hidden = false;

            errorValidacion.hidden = true;

            resultadoEval.hidden = true;

            document.getElementById("resultado-final").hidden = true;

            // Limpiar retroalimentación.
            preguntas.forEach((_, i) => {

                const retro = document.getElementById(`retro_${i}`);

                retro.hidden = true;
                retro.textContent = "";

            });

            // Regresar al inicio de evaluación.
            inicioEvaluacion.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

        });

    }

});
