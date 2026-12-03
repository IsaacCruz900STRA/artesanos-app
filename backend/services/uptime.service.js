const obtenerDisponibilidad = async () => {
  const inicio = Date.now();

  try {
    const respuesta = await fetch(
      'https://artesanos-app-production.up.railway.app',
      { signal: AbortSignal.timeout(10000) }
    );

    return {
      disponible: respuesta.ok,
      estado: respuesta.status,
      tiempoRespuesta: Date.now() - inicio,
      ultimaComprobacion: new Date().toISOString()
    };
  } catch (error) {
    return {
      disponible: false,
      estado: null,
      tiempoRespuesta: Date.now() - inicio,
      ultimaComprobacion: new Date().toISOString(),
      error: error.message
    };
  }
};

module.exports = { obtenerDisponibilidad };