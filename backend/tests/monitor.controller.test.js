
jest.mock('../services/github.service');
jest.mock('../services/sonar.service');
jest.mock('../services/uptime.service');

const githubService = require('../services/github.service');
const sonarService = require('../services/sonar.service');
const uptimeService = require('../services/uptime.service');

const monitorController = require('../controllers/monitor.controller');

const crearResponse = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe('Monitor controller', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('obtenerEjecuciones', () => {
    test('devuelve las ejecuciones de GitHub', async () => {
      const datos = { total: 1, ejecuciones: [] };
      githubService.obtenerEjecuciones.mockResolvedValue(datos);

      const res = crearResponse();
      await monitorController.obtenerEjecuciones({}, res);

      expect(res.json).toHaveBeenCalledWith(datos);
    });

    test('maneja errores de GitHub', async () => {
      githubService.obtenerEjecuciones.mockRejectedValue(new Error('Error'));

      const res = crearResponse();
      await monitorController.obtenerEjecuciones({}, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        error: 'No se pudieron obtener las ejecuciones de GitHub'
      });
    });
  });

  describe('obtenerMetricas', () => {
    test('devuelve las métricas de SonarCloud', async () => {
      const datos = [{ indicador: 'coverage', valor: '80' }];
      sonarService.obtenerMetricas.mockResolvedValue(datos);

      const res = crearResponse();
      await monitorController.obtenerMetricas({}, res);

      expect(res.json).toHaveBeenCalledWith(datos);
    });

    test('maneja errores de SonarCloud', async () => {
      sonarService.obtenerMetricas.mockRejectedValue(new Error('Error'));

      const res = crearResponse();
      await monitorController.obtenerMetricas({}, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        error: 'No se pudieron obtener las métricas de SonarCloud'
      });
    });
  });

  describe('obtenerDisponibilidad', () => {
    test('devuelve la disponibilidad de Railway', async () => {
      const datos = { disponible: true, estado: 200 };
      uptimeService.obtenerDisponibilidad.mockResolvedValue(datos);

      const res = crearResponse();
      await monitorController.obtenerDisponibilidad({}, res);

      expect(res.json).toHaveBeenCalledWith(datos);
    });

    test('maneja errores de disponibilidad', async () => {
      uptimeService.obtenerDisponibilidad.mockRejectedValue(new Error('Error'));

      const res = crearResponse();
      await monitorController.obtenerDisponibilidad({}, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        error: 'No se pudo comprobar la disponibilidad'
      });
    });
  });
});
