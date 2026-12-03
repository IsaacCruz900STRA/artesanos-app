
const https = require('https');
const { EventEmitter } = require('events');

jest.mock('https');

const { obtenerEjecuciones } = require('../services/github.service');

describe('GitHub service', () => {
  let solicitud;
  let respuesta;

  beforeEach(() => {
    solicitud = new EventEmitter();
    solicitud.destroy = jest.fn(error => {
      solicitud.emit('error', error);
    });

    respuesta = new EventEmitter();
    respuesta.statusCode = 200;

    https.get.mockImplementation((opciones, callback) => {
      callback(respuesta);
      return solicitud;
    });

    process.env.GITHUB_TOKEN = 'token-prueba';
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('obtiene correctamente las ejecuciones de GitHub', async () => {
    const datos = {
      total_count: 1,
      workflow_runs: [{
        id: 123,
        name: 'CI',
        run_number: 5,
        status: 'completed',
        conclusion: 'success',
        head_branch: 'main',
        head_sha: 'abcdef123456',
        run_started_at: '2026-12-03T10:00:00Z',
        updated_at: '2026-12-03T10:05:00Z',
        html_url: 'https://github.com/prueba'
      }]
    };

    const promesa = obtenerEjecuciones();

    respuesta.emit('data', JSON.stringify(datos));
    respuesta.emit('end');

    await expect(promesa).resolves.toEqual({
      total: 1,
      ejecuciones: [{
        id: 123,
        nombre: 'CI',
        numero: 5,
        estado: 'completed',
        resultado: 'success',
        rama: 'main',
        commit: 'abcdef1',
        inicio: '2026-12-03T10:00:00Z',
        actualizacion: '2026-12-03T10:05:00Z',
        url: 'https://github.com/prueba'
      }]
    });

    expect(https.get).toHaveBeenCalledWith(
      expect.objectContaining({
        hostname: 'api.github.com',
        timeout: 15000
      }),
      expect.any(Function)
    );
  });

  test('rechaza cuando GitHub responde con error HTTP', async () => {
    respuesta.statusCode = 500;

    const promesa = obtenerEjecuciones();

    respuesta.emit('data', 'Error interno');
    respuesta.emit('end');

    await expect(promesa).rejects.toThrow(
      'GitHub API: 500 - Error interno'
    );
  });

  test('rechaza cuando la respuesta contiene JSON inválido', async () => {
    const promesa = obtenerEjecuciones();

    respuesta.emit('data', '{json-invalido');
    respuesta.emit('end');

    await expect(promesa).rejects.toThrow();
  });

  test('rechaza cuando ocurre un error de conexión', async () => {
    const promesa = obtenerEjecuciones();

    solicitud.emit('error', new Error('Error de conexión'));

    await expect(promesa).rejects.toThrow('Error de conexión');
  });

  test('maneja el tiempo de espera agotado', async () => {
    const promesa = obtenerEjecuciones();

    solicitud.emit('timeout');

    await expect(promesa).rejects.toThrow(
      'Tiempo de espera agotado al conectar con GitHub'
    );
  });
});
