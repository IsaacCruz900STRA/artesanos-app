
describe('Uptime service', () => {
  const fetchOriginal = global.fetch;
  const dateNowOriginal = Date.now;
  const timeoutOriginal = AbortSignal.timeout;

  const obtenerDisponibilidad = require('../services/uptime.service');

  beforeEach(() => {
    global.fetch = jest.fn();
    Date.now = jest.fn().mockReturnValue(1000);
    jest.spyOn(Date.prototype, 'toISOString').mockReturnValue('2026-12-03T18:00:00.000Z');
  });

  afterEach(() => {
    global.fetch = fetchOriginal;
    Date.now = dateNowOriginal;
    AbortSignal.timeout = timeoutOriginal;
    jest.restoreAllMocks();
  });

  test('devuelve disponibilidad cuando Railway responde correctamente', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      status: 200
    });

    const resultado = await obtenerDisponibilidad.obtenerDisponibilidad();

    expect(resultado.disponible).toBe(true);
    expect(resultado.estado).toBe(200);
    expect(resultado.tiempoRespuesta).toBe(0);
    expect(resultado.ultimaComprobacion).toBe('2026-12-03T18:00:00.000Z');
    expect(global.fetch).toHaveBeenCalledWith(
      'https://artesanos-app-production.up.railway.app',
      expect.objectContaining({
        signal: expect.any(AbortSignal)
      })
    );
  });

  test('devuelve no disponible cuando Railway responde con error HTTP', async () => {
    global.fetch.mockResolvedValue({
      ok: false,
      status: 503
    });

    const resultado = await obtenerDisponibilidad.obtenerDisponibilidad();

    expect(resultado.disponible).toBe(false);
    expect(resultado.estado).toBe(503);
    expect(resultado).not.toHaveProperty('error');
  });

  test('maneja errores de conexión', async () => {
    global.fetch.mockRejectedValue(new Error('Error de conexión'));

    const resultado = await obtenerDisponibilidad.obtenerDisponibilidad();

    expect(resultado.disponible).toBe(false);
    expect(resultado.estado).toBeNull();
    expect(resultado.error).toBe('Error de conexión');
  });
});
