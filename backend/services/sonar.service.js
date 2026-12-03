const obtenerMetricas = async () => {
  const parametros = new URLSearchParams({
    component: 'IsaacCruz900STRA_artesanos-app',
    metricKeys: 'coverage,duplicated_lines_density,bugs,vulnerabilities,code_smells,ncloc'
  });

  const respuesta = await fetch(
    `https://sonarcloud.io/api/measures/component?${parametros}`,
    {
      headers: {
        Authorization: `Bearer ${process.env.SONAR_TOKEN}`
      }
    }
  );

  if (!respuesta.ok) {
    throw new Error(`SonarCloud API: ${respuesta.status}`);
  }

  const datos = await respuesta.json();

  return datos.component.measures.map(metrica => ({
    indicador: metrica.metric,
    valor: metrica.value
  }));
};

module.exports = { obtenerMetricas };