
const https = require('https');

const obtenerEjecuciones = () => {
    return new Promise((resolve, reject) => {
        const opciones = {
            hostname: 'api.github.com',
            path: '/repos/IsaacCruz900STRA/artesanos-app/actions/runs?per_page=10',
            method: 'GET',
            headers: {
                Accept: 'application/vnd.github+json',
                Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
                'X-GitHub-Api-Version': '2022-11-28',
                'User-Agent': 'artesanos-monitor'
            },
            timeout: 15000
        };

        const solicitud = https.get(opciones, respuesta => {
            let cuerpo = '';

            respuesta.on('data', fragmento => {
                cuerpo += fragmento;
            });

            respuesta.on('end', () => {
                if (respuesta.statusCode < 200 || respuesta.statusCode >= 300) {
                    return reject(
                        new Error(`GitHub API: ${respuesta.statusCode} - ${cuerpo}`)
                    );
                }

                try {
                    const datos = JSON.parse(cuerpo);

                    resolve({
                        total: datos.total_count,
                        ejecuciones: datos.workflow_runs.map(run => ({
                            id: run.id,
                            nombre: run.name,
                            numero: run.run_number,
                            estado: run.status,
                            resultado: run.conclusion,
                            rama: run.head_branch,
                            commit: run.head_sha.substring(0, 7),
                            inicio: run.run_started_at,
                            actualizacion: run.updated_at,
                            url: run.html_url
                        }))
                    });
                } catch (error) {
                    reject(error);
                }
            });
        });

        solicitud.on('timeout', () => {
            solicitud.destroy(new Error('Tiempo de espera agotado al conectar con GitHub'));
        });

        solicitud.on('error', reject);
    });
};

module.exports = { obtenerEjecuciones };
