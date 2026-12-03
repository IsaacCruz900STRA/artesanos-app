const githubService = require('../services/github.service');
const sonarService = require('../services/sonar.service');
const uptimeService = require('../services/uptime.service');

const obtenerEjecuciones = async (req, res) => {
  try {
    const datos = await githubService.obtenerEjecuciones();
    res.json(datos);
  } catch (error) {
    console.error('Error al consultar GitHub:', error);
    res.status(500).json({
      error: 'No se pudieron obtener las ejecuciones de GitHub'
    });
  }
};

const obtenerMetricas = async (req, res) => {
  try {
    const datos = await sonarService.obtenerMetricas();
    res.json(datos);
  } catch (error) {
    console.error('Error al consultar SonarCloud:', error);
    res.status(500).json({
      error: 'No se pudieron obtener las métricas de SonarCloud'
    });
  }
};

const obtenerDisponibilidad = async (req, res) => {
  try {
    const datos = await uptimeService.obtenerDisponibilidad();
    res.json(datos);
  } catch (error) {
    console.error('Error al comprobar disponibilidad:', error);
    res.status(500).json({
      error: 'No se pudo comprobar la disponibilidad'
    });
  }
};



module.exports = { obtenerEjecuciones, obtenerMetricas, obtenerDisponibilidad

 };