const API_URL = "https://findic.cl/api/";
const montoInput = document.getElementById("monto");
const monedaSelect = document.getElementById("moneda");
const btnConvert = document.getElementById("btnConvert");
const resultadoP = document.getElementById("resultado");
const errorP = document.getElementById("error");
const ctxEl = document.getElementById("chart");

let chart;

async function fetchData() {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error(`API no disponible (status ${res.status})`);
    const data = await res.json();
    if (!data) throw new Error("La API no devolvió datos");
    
    // Registrar los datos para debug
    console.log("Datos recibidos:", data);
    return data;
  } catch (err) {
    console.error("Error fetchData:", err);
    errorP.textContent = "Error al obtener datos: " + err.message;
    return null;
  }
}

function formatResult(value, moneda) {
  if (moneda === "bitcoin") return value.toFixed(8);
  return value.toFixed(2);
}

btnConvert.addEventListener("click", async function () {
  // Reset mensajes y UI
  errorP.textContent = "";
  resultadoP.textContent = "Procesando...";
  btnConvert.disabled = true;

  try {
    const datos = await fetchData();
    if (!datos) {
      resultadoP.textContent = "—";
      return;
    }

    const moneda = monedaSelect.value;
    const monto = parseFloat(montoInput.value);

    if (isNaN(monto) || monto <= 0) {
      resultadoP.textContent = "Ingresa un monto válido";
      return;
    }

    // Validar datos de la moneda
    if (!datos[moneda] || !datos[moneda].valor) {
      throw new Error(`No hay datos disponibles para ${moneda}`);
    }

    const valorMoneda = parseFloat(datos[moneda].valor);
    if (isNaN(valorMoneda) || valorMoneda <= 0) {
      throw new Error(`Valor no válido para ${moneda}`);
    }

    // Para dólar y euro, dividimos el monto por el valor
    // Para bitcoin, multiplicamos por el valor del dólar y dividimos por el valor del bitcoin
    let convertido;
    if (moneda === "bitcoin") {
      const valorDolar = parseFloat(datos.dolar.valor);
      convertido = (monto / valorDolar) / valorMoneda;
    } else {
      convertido = monto / valorMoneda;
    }

    const nombreMoneda = datos[moneda].nombre || moneda.toUpperCase();
    resultadoP.textContent = `Resultado: ${formatResult(convertido, moneda)} ${moneda.toUpperCase()}`;

    // Para el gráfico, como no tenemos serie histórica, mostraremos el valor actual
    if (chart) {
      try {
        chart.destroy();
      } catch (e) {
        console.warn("Error al limpiar gráfico anterior:", e);
      }
    }

    // Crear gráfico con el valor actual
    // Formatear el valor para mejor legibilidad
    const valorFormateado = new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      maximumFractionDigits: 0
    }).format(valorMoneda);

    chart = new Chart(ctxEl.getContext("2d"), {
      type: "bar",
      data: {
        labels: ["Valor Actual"],
        datasets: [{
          label: `${valorFormateado}`,
          data: [valorMoneda],
          backgroundColor: "#00aaff",
          borderColor: "#0088cc",
          borderWidth: 2,
          barThickness: 80 // Hacer la barra más ancha
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: {
          padding: {
            top: 10,
            right: 15,
            bottom: 15,
            left: 15
          }
        },
        plugins: {
          title: {
            display: true,
            text: `${nombreMoneda}`,
            color: '#333',
            font: {
              size: 18,
              weight: 'bold'
            },
            padding: 15
          },
          subtitle: {
            display: true,
            text: datos[moneda].fecha,
            color: '#666',
            font: {
              size: 16
            },
            padding: 10
          },
          legend: {
            display: true,
            position: 'top',
            labels: {
              font: {
                size: 16,
                weight: 'bold'
              },
              padding: 20,
              boxWidth: 15
            }
          },
          tooltip: {
            titleFont: {
              size: 16
            },
            bodyFont: {
              size: 16
            },
            padding: 12,
            displayColors: false
          }
        },
        scales: {
          y: {
            beginAtZero: false,
            ticks: {
              color: '#333',
              font: {
                size: 15,
                weight: '500'
              },
              padding: 8,
              callback: function(value) {
                return new Intl.NumberFormat('es-CL', {
                  style: 'currency',
                  currency: 'CLP',
                  maximumFractionDigits: 0
                }).format(value);
              }
            },
            grid: {
              color: '#e0e0e0',
              lineWidth: 0.5
            }
          },
          x: {
            ticks: {
              color: '#333',
              font: {
                size: 15,
                weight: 'bold'
              },
              padding: 8
            },
            grid: {
              display: false
            }
          }
        }
      }
    });

  } catch (err) {
    console.error("Error en conversión:", err);
    errorP.textContent = err.message || "Error inesperado";
    resultadoP.textContent = "—";
  } finally {
    btnConvert.disabled = false;
  }
});
