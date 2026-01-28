import { 
    auth, db, signOut, onAuthStateChanged, 
    collection, addDoc, getDocs, query, where, deleteDoc, doc, updateDoc 
} from "./js/firebase.js";


const mesAnterior = document.getElementById("mesAnterior");
const mesAno = document.getElementById("mesAno");
const mesSiguiente = document.getElementById("mesSiguiente");
const cuerpoDelCalendario = document.getElementById("cuerpoDelCalendario");
const btnLogout = document.getElementById("btn-logout");

const modal = document.getElementById("modal");
const notaDeEvento = document.getElementById("notaDeEvento");
const saveButton = document.getElementById("saveButton");
const notasLista = document.getElementById("notasLista");
const closeButton = document.getElementById("closeButton");

let diaSeleccionado = null;
let fechaActual = new Date();
let eventos = {};
let editandoIndex = null; 
let editandoFecha = null; 

const mesesNombres = [
    "ENERO", "FEBRERO", "MARZO", "ABRIL", "MAYO", "JUNIO",
    "JULIO", "AGOSTO", "SEPTIEMBRE", "OCTUBRE", "NOVIEMBRE", "DICIEMBRE"
];
const diasNombres = ["DOM", "LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB"];


onAuthStateChanged(auth, async (user) => {
    if (user) {
        console.log("Sesión activa:", user.email);
        await cargarEventosFirestore(user.uid);
        renderCalendar(fechaActual);
        renderListaEventos();
        actualizarReporte();
    } else {
        window.location.href = "formulario.html"; 
    }
});

async function cargarEventosFirestore(uid) {
    eventos = {}; 
    try {
        const q = query(collection(db, "eventos"), where("userId", "==", uid));
        const querySnapshot = await getDocs(q);
        
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            if (!eventos[data.fecha]) eventos[data.fecha] = [];
            eventos[data.fecha].push({ id: doc.id, texto: data.texto });
        });
    } catch (error) {
        console.error("Error al cargar eventos:", error);
    }
}

// Variable global para el gráfico
let miGrafico;

function actualizarReporte() {
    const conteoPorMes = Array(12).fill(0);
    let totalGlobal = 0;
    const fechaHoy = new Date();
    const mesActualIndex = fechaHoy.getMonth(); // 0-11

    for (const fecha in eventos) {
        const partes = fecha.split('-');
        const mesIndex = parseInt(partes[1]) - 1; 
        if (!isNaN(mesIndex)) {
            const cantidad = eventos[fecha].length;
            conteoPorMes[mesIndex] += cantidad;
            totalGlobal += cantidad;
        }
    }

    // Cálculos estadísticos
    const eventosMesActual = conteoPorMes[mesActualIndex];
    const mesesConDatos = conteoPorMes.filter(q => q > 0).length || 1;
    const promedio = (totalGlobal / mesesConDatos).toFixed(2);

    let maxEventos = Math.max(...conteoPorMes);
    let minEventos = Math.min(...conteoPorMes.filter(q => q > 0)); 
    if (minEventos === Infinity) minEventos = 0;

    const mesMaxNombre = mesesNombres[conteoPorMes.indexOf(maxEventos)];
    const mesMinNombre = mesesNombres[conteoPorMes.lastIndexOf(minEventos)];

    // Actualizar Interfaz
    document.getElementById('total-eventos').innerText = totalGlobal;
    document.getElementById('eventos-mes-actual').innerText = eventosMesActual;
    document.getElementById('promedio-eventos').innerText = promedio;
    document.getElementById('mes-maximo').innerText = maxEventos > 0 ? `${mesMaxNombre} (${maxEventos})` : "-";
    document.getElementById('mes-minimo').innerText = minEventos > 0 ? `${mesMinNombre} (${minEventos})` : "-";

    // Guardar datos para el PDF (usando un objeto global o variables)
    window.datosReporte = { totalGlobal, eventosMesActual, promedio, mesMaxNombre, maxEventos, mesMinNombre, minEventos };
}

function renderCalendar(date) {
    if (!cuerpoDelCalendario) return;
    cuerpoDelCalendario.innerHTML = "";
    
    const ano = date.getFullYear();
    const mes = date.getMonth();
    mesAno.textContent = `${mesesNombres[mes]} ${ano}`;

    diasNombres.forEach(dia => {
        const diaElemento = document.createElement("div");
        diaElemento.classList.add("EncabezadoDeDias");
        diaElemento.textContent = dia;
        cuerpoDelCalendario.appendChild(diaElemento);
    });

    const primerDia = new Date(ano, mes, 1);
    const ultimoDia = new Date(ano, mes + 1, 0);
    const diaComienzo = primerDia.getDay();

    for (let i = 0; i < diaComienzo; i++) {
        cuerpoDelCalendario.appendChild(document.createElement("div"));
    }

    for (let i = 1; i <= ultimoDia.getDate(); i++) {
        const diaCelda = document.createElement("div");
        diaCelda.classList.add("Dia");
        diaCelda.textContent = i;

        const fechaClave = `${ano}-${mes + 1}-${i}`;
        if (eventos[fechaClave]) {
            eventos[fechaClave].forEach(evento => {
                const divEv = document.createElement("div");
                divEv.classList.add("evento");
                divEv.textContent = evento.texto;
                diaCelda.appendChild(divEv);
            });
        }
        
        diaCelda.addEventListener("click", () => { 
            diaSeleccionado = fechaClave;
            editandoIndex = null;
            document.querySelector(".contenido-modal h3").textContent = "Agrega el Evento";
            modal.style.display = "flex";
        });
        cuerpoDelCalendario.appendChild(diaCelda);
    }
}

function renderListaEventos() {
    if (!notasLista) return;
    notasLista.innerHTML = ""; 

    for (const fecha in eventos) {
        eventos[fecha].forEach((evento, index) => {
            const li = document.createElement("li");
            li.style.marginBottom = "10px";
            li.innerHTML = `
                <span><strong>${fecha}:</strong> ${evento.texto}</span>
                <div class="botones-evento">
                    <button class="edit-btn" onclick="prepararEdicion('${fecha}', ${index})">Editar</button>
                    <button class="delete-btn" onclick="eliminarEvento('${fecha}', ${index})">Borrar</button>
                </div>
            `;
            notasLista.appendChild(li);
        });
    }
}


saveButton?.addEventListener("click", async () => {
    const eventoTexto = notaDeEvento.value.trim();
    const user = auth.currentUser;

    if (eventoTexto !== "" && user) {
        try {
            if (editandoIndex !== null) {
                const idDoc = eventos[editandoFecha][editandoIndex].id;
                await updateDoc(doc(db, "eventos", idDoc), {
                    texto: eventoTexto
                });
                editandoIndex = null;
                editandoFecha = null;
            } else {
                await addDoc(collection(db, "eventos"), {
                    userId: user.uid,
                    fecha: diaSeleccionado,
                    texto: eventoTexto,
                    timestamp: new Date()
                });
            }

            notaDeEvento.value = "";
            modal.style.display = "none";
            await cargarEventosFirestore(user.uid);
            renderCalendar(fechaActual);
            renderListaEventos();
            actualizarReporte();
        } catch (error) {
            console.error("Error al guardar:", error);
        }
    }
});

window.eliminarEvento = async function(fecha, index) {
    if (confirm("¿Borrar este evento permanentemente?")) {
        try {
            const idDoc = eventos[fecha][index].id;
            await deleteDoc(doc(db, "eventos", idDoc));
            
            await cargarEventosFirestore(auth.currentUser.uid);
            renderCalendar(fechaActual);
            renderListaEventos();
            actualizarReporte();
        } catch (error) {
            console.error("Error al borrar:", error);
        }
    }
};

window.prepararEdicion = function(fecha, index) {
    diaSeleccionado = fecha;
    editandoFecha = fecha;
    editandoIndex = index;
    notaDeEvento.value = eventos[fecha][index].texto;
    document.querySelector(".contenido-modal h3").textContent = "Editar Evento";
    modal.style.display = "flex";
};

mesAnterior?.addEventListener("click", () => {
    fechaActual.setMonth(fechaActual.getMonth() - 1);
    renderCalendar(fechaActual);
});

mesSiguiente?.addEventListener("click", () => {
    fechaActual.setMonth(fechaActual.getMonth() + 1);
    renderCalendar(fechaActual);
});

closeButton?.addEventListener("click", () => {
    modal.style.display = "none";
    notaDeEvento.value = "";
});

btnLogout?.addEventListener("click", async () => {
    if (confirm("¿Cerrar sesión?")) {
        try {
            await signOut(auth);
            localStorage.clear();
            window.location.href = "formulario.html"; 
        } catch (error) {
            console.error("Error al cerrar sesión:", error);
        }
    }
});

document.getElementById('btn-pdf')?.addEventListener('click', () => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const d = window.datosReporte;

    // Encabezado
    doc.setFontSize(22);
    doc.setTextColor(44, 62, 80);
    doc.text("REPORTE ESTADÍSTICO DE CALENDARIO", 20, 20);
    
    doc.setFontSize(10);
    doc.text(`Generado el: ${new Date().toLocaleString()}`, 20, 28);
    doc.line(20, 32, 190, 32);

    // Bloque de Estadísticas
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Resumen General", 20, 45);

    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text(`- Total de eventos registrados: ${d.totalGlobal}`, 25, 55);
    doc.text(`- Eventos en el mes actual (${mesesNombres[new Date().getMonth()]}): ${d.eventosMesActual}`, 25, 65);
    doc.text(`- Promedio mensual: ${d.promedio} eventos`, 25, 75);
    doc.text(`- Mes con mayor actividad: ${d.mesMaxNombre} (${d.maxEventos} eventos)`, 25, 85);
    doc.text(`- Mes con menor actividad: ${d.mesMinNombre} (${d.minEventos} eventos)`, 25, 95);

    doc.line(20, 105, 190, 105);

    // Listado detallado
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Detalle Cronológico", 20, 115);

    let y = 125;
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");

    for (const fecha in eventos) {
        if (y > 275) { doc.addPage(); y = 20; }
        const lista = eventos[fecha].map(e => e.texto || e).join(", ");
        doc.text(`${fecha}: ${lista}`, 20, y);
        y += 7;
    }

    doc.save("Reporte_Actividades_Calendario.pdf");
});