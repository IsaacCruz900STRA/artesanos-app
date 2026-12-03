
const API = '/api/monitor';

const elemento = (id) => document.getElementById(id);

const mostrarMensaje = (mensaje, tipo = 'info') => {
    const alerta = elemento('mensaje');
    alerta.className = `alert alert-${tipo}`;
    alerta.textContent = mensaje;
};

const obtenerMetricas = async () => {
    const respuesta = await fetch(`${API}/sonar`);
    if (!respuesta.ok) throw new Error('Error al consultar SonarCloud');
    return respuesta.json();
};

const obtenerEjecuciones = async () => {
    const respuesta = await fetch(`${API}/github`);
    if (!respuesta.ok) throw new Error('Error al consultar GitHub');
    return respuesta.json();
};

const obtenerDisponibilidad = async () => {
    const respuesta = await fetch(`${API}/uptime`);
    if (!respuesta.ok) throw new Error('Error al comprobar Railway');
    return respuesta.json();
};

const cargarDashboard = async () => {
    mostrarMensaje('Actualizando indicadores...');

    const resultados = await Promise.allSettled([
        obtenerEjecuciones(),
        obtenerMetricas(),
        obtenerDisponibilidad()
    ]);

    const [github, sonar, uptime] = resultados;

    if (github.status === 'fulfilled') {
        mostrarGitHub(github.value);
    } else {
        elemento('pipeline').textContent = 'Error';
        elemento('pipelineDetalle').textContent = 'No se pudo consultar GitHub';
    }

    if (sonar.status === 'fulfilled') {
        mostrarSonar(sonar.value);
    } else {
        elemento('calidad').textContent = 'No se pudieron obtener las métricas';
    }

    if (uptime.status === 'fulfilled') {
        mostrarUptime(uptime.value);
    } else {
        elemento('disponibilidad').textContent = 'Error';
        elemento('tiempoRespuesta').textContent = 'No se pudo consultar Railway';
    }

    const errores = resultados.filter(r => r.status === 'rejected').length;

    if (errores === 0) {
        mostrarMensaje('Indicadores actualizados correctamente.', 'success');
    } else {
        mostrarMensaje(`${errores} fuente(s) de monitoreo no respondieron.`, 'warning');
    }
};

const mostrarGitHub = (datos) => {
    const ultima = datos.ejecuciones[0];

    if (!ultima) {
        elemento('pipeline').textContent = 'Sin datos';
        return;
    }

    elemento('pipeline').textContent =
        ultima.resultado?.toUpperCase() || ultima.estado.toUpperCase();

    elemento('pipelineDetalle').textContent =
        `Ejecución #${ultima.numero} · ${ultima.rama}`;

    const filas = datos.ejecuciones.map(run => {
        const inicio = run.inicio ? new Date(run.inicio).getTime() : null;
        const fin = run.actualizacion ? new Date(run.actualizacion).getTime() : null;
        const duracion = inicio && fin
            ? `${Math.max(0, Math.round((fin - inicio) / 1000))} s`
            : '--';

        const resultado = run.resultado || 'En proceso';
        const color = resultado === 'success' ? 'success'
            : resultado === 'failure' ? 'danger' : 'secondary';

        return `
            <tr>
                <td>#${run.numero}</td>
                <td>${run.rama}</td>
                <td>${run.commit}</td>
                <td>${run.estado}</td>
                <td><span class="badge bg-${color}">${resultado}</span></td>
                <td>${duracion}</td>
                <td><a href="${run.url}" target="_blank" rel="noopener">Ver</a></td>
            </tr>
        `;
    }).join('');

    elemento('tablaEjecuciones').innerHTML =
        filas || '<tr><td colspan="7">No hay ejecuciones</td></tr>';
};

const mostrarSonar = (metricas) => {
    const buscar = (nombre) =>
        metricas.find(m => m.indicador === nombre)?.valor;

    const cobertura = buscar('coverage');
    const duplicacion = buscar('duplicated_lines_density');

    elemento('cobertura').textContent =
        cobertura !== undefined ? `${Number(cobertura).toFixed(1)}%` : '--';

    elemento('duplicacion').textContent =
        duplicacion !== undefined ? `${Number(duplicacion).toFixed(1)}%` : '--';

    const nombres = {
        bugs: 'Errores',
        vulnerabilities: 'Vulnerabilidades',
        code_smells: 'Problemas de mantenimiento',
        ncloc: 'Líneas de código'
    };

    elemento('calidad').innerHTML = metricas
        .filter(m => nombres[m.indicador])
        .map(m => `<p class="mb-2">${nombres[m.indicador]}: <strong>${m.valor}</strong></p>`)
        .join('') || 'No hay métricas disponibles';
};

const mostrarUptime = (datos) => {
    elemento('disponibilidad').textContent =
        datos.disponible ? 'ONLINE' : 'OFFLINE';

    elemento('disponibilidad').className =
        `metric-value ${datos.disponible ? 'text-success' : 'text-danger'}`;

    elemento('tiempoRespuesta').textContent =
        `Tiempo de respuesta: ${datos.tiempoRespuesta} ms`;

    elemento('ultimaComprobacion').textContent =
        new Date(datos.ultimaComprobacion).toLocaleString('es-MX');
};

elemento('btnActualizar').addEventListener('click', cargarDashboard);

cargarDashboard();
