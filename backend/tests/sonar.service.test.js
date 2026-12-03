
const { obtenerMetricas } = require('../services/sonar.service');

describe('Sonar service', () => {
  const fetchOriginal = global.fetch;

  beforeEach(() => {
    process.env.SONAR_TOKEN = 'token-prueba';
  });

  afterEach(() => {
    global.fetch = fetchOriginal;
    jest.clearAllMocks();
  });

  test('obtiene correctamente las métricas de SonarCloud', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue({
        component: {
          measures: [
            { metric: 'coverage', value: '85.5' },
            { metric: 'bugs', value: '0' },
            { metric: 'vulnerabilities', value: '0' }
          ]
        }
      })
    });

    await expect(obtenerMetricas()).resolves.toEqual([
      { indicador: 'coverage', valor: '85.5' },
      { indicador: 'bugs', valor: '0' },
      { indicador: 'vulnerabilities', valor: '0' }
    ]);

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('sonarcloud.io/api/measures/component'),
      expect.objectContaining({
        headers: {
          Authorization: 'Bearer token-prueba'
        }
      })
    );
  });

  test('rechaza cuando SonarCloud responde con error HTTP', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 401
    });

    await expect(obtenerMetricas()).rejects.toThrow(
      'SonarCloud API: 401'
    );
  });

  test('rechaza cuando ocurre un error de conexión', async () => {
    global.fetch = jest.fn().mockRejectedValue(
      new Error('Error de conexión')
    );

    await expect(obtenerMetricas()).rejects.toThrow(
      'Error de conexión'
    );
  });

  test('rechaza cuando la respuesta JSON es inválida', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: jest.fn().mockRejectedValue(
        new Error('JSON inválido')
      )
    });

    await expect(obtenerMetricas()).rejects.toThrow(
      'JSON inválido'
    );
  });

  test('rechaza cuando faltan los datos de las métricas', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue({})
    });

    await expect(obtenerMetricas()).rejects.toThrow();
  });
});
