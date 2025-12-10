// =============================================
// VARIABLES GLOBALES Y CONFIGURACIÓN
// =============================================

// Variables para gráficos
let interpolationChart = null;
let methodsChart = null;
let differentialChart = null;
let comparisonChart = null;
let integrationChart = null;
let integrationMethodsChart = null;

// Datos iniciales
const initialData = {
    // Interpolación: temperatura vs hora
    interpolation: {
        hours: [6, 8, 12, 16, 20],
        temperatures: [45, 52, 65, 70, 58]
    },
    // EDO: datos del cohete
    differential: {
        initialTime: 0,
        initialVelocity: 100,
        totalTime: 10,
        stepSize: 0.5
    },
    // Integración: datos del río
    integration: {
        riverWidth: 20,
        depth: 3,
        nPoints: 9
    }
};

// =============================================
// FUNCIONES DE INTERFAZ - INTERPOLACIÓN
// =============================================

/**
 * Calcula todos los métodos de interpolación
 */
function calculateInterpolation() {
    // Obtener datos del formulario
    const hourToInterpolate = parseFloat(document.getElementById('hour').value);
    
    // Validar entrada
    if (isNaN(hourToInterpolate) || hourToInterpolate < 0 || hourToInterpolate > 24) {
        alert('Por favor ingresa una hora válida (0-24)');
        return;
    }
    
    // Calcular interpolaciones
    const lagrangeResult = lagrangeInterpolation(
        hourToInterpolate,
        initialData.interpolation.hours,
        initialData.interpolation.temperatures
    );
    
    const newtonResult = newtonInterpolation(
        hourToInterpolate,
        initialData.interpolation.hours,
        initialData.interpolation.temperatures
    );
    
    const splineResult = cubicSplineInterpolation(
        hourToInterpolate,
        initialData.interpolation.hours,
        initialData.interpolation.temperatures
    );
    
    // Calcular errores relativos (usando spline como referencia)
    const reference = splineResult;
    const lagrangeError = calculateRelativeError(lagrangeResult, reference);
    const newtonError = calculateRelativeError(newtonResult, reference);
    const splineError = 0; // Es la referencia
    
    // Actualizar resultados en la interfaz
    document.getElementById('lagrange-result').textContent = `${lagrangeResult.toFixed(2)}°C`;
    document.getElementById('newton-result').textContent = `${newtonResult.toFixed(2)}°C`;
    document.getElementById('spline-result').textContent = `${splineResult.toFixed(2)}°C`;
    
    document.getElementById('lagrange-hour').textContent = hourToInterpolate;
    document.getElementById('newton-hour').textContent = hourToInterpolate;
    document.getElementById('spline-hour').textContent = hourToInterpolate;
    
    document.getElementById('lagrange-precision').innerHTML = 
        `<span style="color: ${lagrangeError < 1 ? '#4CAF50' : '#FF9800'}">${getAccuracyLevel(lagrangeError)}</span>`;
    document.getElementById('newton-precision').innerHTML = 
        `<span style="color: ${newtonError < 1 ? '#4CAF50' : '#FF9800'}">${getAccuracyLevel(newtonError)}</span>`;
    document.getElementById('spline-precision').innerHTML = 
        `<span style="color: #4CAF50">${getAccuracyLevel(splineError)}</span>`;
    
    // Mostrar sección de resultados
    document.getElementById('interpolation-results').style.display = 'block';
    document.getElementById('interpolation-status').textContent = 'Calculado ✓';
    document.getElementById('interpolation-status').className = 'badge badge-success';
    
    // Crear gráficos
    createInterpolationCharts(hourToInterpolate, lagrangeResult, newtonResult, splineResult);
    
    // Resaltar resultados
    highlightResult('interpolation-results');
}

/**
 * Crea gráficos para interpolación
 */
function createInterpolationCharts(hour, lagrange, newton, spline) {
    const ctx1 = document.getElementById('interpolationChart').getContext('2d');
    const ctx2 = document.getElementById('methodsChart').getContext('2d');
    
    // Datos para gráfico 1: Temperatura vs Hora
    const hoursDetailed = [];
    const lagrangeCurve = [];
    const newtonCurve = [];
    const splineCurve = [];
    
    // Generar puntos para curvas suaves
    for (let h = 5; h <= 21; h += 0.5) {
        hoursDetailed.push(h);
        lagrangeCurve.push(lagrangeInterpolation(h, initialData.interpolation.hours, initialData.interpolation.temperatures));
        newtonCurve.push(newtonInterpolation(h, initialData.interpolation.hours, initialData.interpolation.temperatures));
        splineCurve.push(cubicSplineInterpolation(h, initialData.interpolation.hours, initialData.interpolation.temperatures));
    }
    
    // Destruir gráficos existentes
    if (interpolationChart) interpolationChart.destroy();
    if (methodsChart) methodsChart.destroy();
    
    // Gráfico 1: Comparación de métodos
    interpolationChart = new Chart(ctx1, {
        type: 'line',
        data: {
            labels: hoursDetailed,
            datasets: [
                {
                    label: 'Lagrange',
                    data: lagrangeCurve,
                    borderColor: '#4CAF50',
                    backgroundColor: 'rgba(76, 175, 80, 0.1)',
                    tension: 0.4,
                    fill: true
                },
                {
                    label: 'Newton',
                    data: newtonCurve,
                    borderColor: '#FF9800',
                    backgroundColor: 'rgba(255, 152, 0, 0.1)',
                    tension: 0.4
                },
                {
                    label: 'Spline Cúbico',
                    data: splineCurve,
                    borderColor: '#2196F3',
                    backgroundColor: 'rgba(33, 150, 243, 0.1)',
                    tension: 0.1
                },
                {
                    label: 'Datos Originales',
                    data: initialData.interpolation.temperatures,
                    backgroundColor: '#F44336',
                    borderColor: '#F44336',
                    pointRadius: 8,
                    pointHoverRadius: 10,
                    showLine: false
                }
            ]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: 'Comparación de Métodos de Interpolación',
                    font: { size: 16 }
                },
                tooltip: {
                    mode: 'index',
                    intersect: false
                }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Hora del día'
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'Temperatura (°C)'
                    }
                }
            }
        }
    });
    
    // Gráfico 2: Valores interpolados
    methodsChart = new Chart(ctx2, {
        type: 'bar',
        data: {
            labels: ['Lagrange', 'Newton', 'Spline Cúbico'],
            datasets: [{
                label: `Temperatura a las ${hour} horas`,
                data: [lagrange, newton, spline],
                backgroundColor: ['#4CAF50', '#FF9800', '#2196F3'],
                borderColor: ['#388E3C', '#F57C00', '#1976D2'],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: 'Resultados por Método',
                    font: { size: 16 }
                },
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Temperatura (°C)'
                    }
                }
            }
        }
    });
}

/**
 * Restablece interpolación
 */
function resetInterpolation() {
    document.getElementById('hour').value = 10.5;
    document.getElementById('interpolation-results').style.display = 'none';
    
    if (interpolationChart) {
        interpolationChart.destroy();
        interpolationChart = null;
    }
    if (methodsChart) {
        methodsChart.destroy();
        methodsChart = null;
    }
}

// =============================================
// FUNCIONES DE INTERFAZ - ECUACIONES DIFERENCIALES
// =============================================

/**
 * Calcula solución de EDO
 */
function calculateDifferential() {
    // Obtener parámetros
    const totalTime = parseFloat(document.getElementById('time-interval').value);
    const stepSize = parseFloat(document.getElementById('step-size').value);
    const initialVelocity = parseFloat(document.getElementById('initial-velocity').value);
    
    // Validaciones
    if (stepSize <= 0 || totalTime <= 0) {
        alert('Los valores de tiempo y paso deben ser positivos');
        return;
    }
    
    const nSteps = Math.floor(totalTime / stepSize);
    
    // Calcular con diferentes métodos
    const eulerResults = eulerMethod(0, initialVelocity, stepSize, nSteps);
    const rkResults = rungeKutta4(0, initialVelocity, stepSize, nSteps);
    const midpointResults = midpointMethod(0, initialVelocity, stepSize, nSteps);
    
    // Obtener velocidades finales
    const eulerFinal = eulerResults.velocities[eulerResults.velocities.length - 1];
    const rkFinal = rkResults.velocities[rkResults.velocities.length - 1];
    const midpointFinal = midpointResults.velocities[midpointResults.velocities.length - 1];
    
    // Calcular errores (usando RK4 como referencia)
    const reference = rkFinal;
    const eulerError = calculateRelativeError(eulerFinal, reference);
    const rkError = 0; // Es la referencia
    const midpointError = calculateRelativeError(midpointFinal, reference);
    
    // Actualizar resultados
    updateDifferentialResults(eulerFinal, rkFinal, midpointFinal, eulerError, rkError, midpointError, nSteps);
    
    // Mostrar sección de resultados
    document.getElementById('differential-results').style.display = 'block';
    document.getElementById('differential-status').textContent = 'Resuelto ✓';
    document.getElementById('differential-status').className = 'badge badge-success';
    
    // Crear gráficos
    createDifferentialCharts(eulerResults, rkResults, midpointResults);
    
    // Actualizar tabla
    updateResultsTable(eulerResults, rkResults, midpointResults);
}

/**
 * Actualiza resultados de EDO
 */
function updateDifferentialResults(eulerFinal, rkFinal, midpointFinal, eulerError, rkError, midpointError, iterations) {
    // Método de Euler
    document.getElementById('euler-result').textContent = `v = ${eulerFinal.toFixed(2)} m/s`;
    document.getElementById('euler-velocity').textContent = eulerFinal.toFixed(2);
    document.getElementById('euler-error').innerHTML = 
        `<span style="color: ${eulerError < 1 ? '#4CAF50' : eulerError < 5 ? '#FF9800' : '#F44336'}">${eulerError.toFixed(2)}%</span>`;
    document.getElementById('euler-iterations').textContent = iterations;
    
    // Runge-Kutta
    document.getElementById('rk-result').textContent = `v = ${rkFinal.toFixed(2)} m/s`;
    document.getElementById('rk-velocity').textContent = rkFinal.toFixed(2);
    document.getElementById('rk-error').innerHTML = 
        `<span style="color: #4CAF50">${rkError.toFixed(2)}%</span>`;
    document.getElementById('rk-iterations').textContent = iterations;
    
    // Punto Medio
    document.getElementById('midpoint-result').textContent = `v = ${midpointFinal.toFixed(2)} m/s`;
    document.getElementById('midpoint-velocity').textContent = midpointFinal.toFixed(2);
    document.getElementById('midpoint-error').innerHTML = 
        `<span style="color: ${midpointError < 1 ? '#4CAF50' : midpointError < 5 ? '#FF9800' : '#F44336'}">${midpointError.toFixed(2)}%</span>`;
    document.getElementById('midpoint-iterations').textContent = iterations;
}

/**
 * Crea gráficos para EDO
 */
function createDifferentialCharts(eulerResults, rkResults, midpointResults) {
    const ctx1 = document.getElementById('differentialChart').getContext('2d');
    const ctx2 = document.getElementById('comparisonChart').getContext('2d');
    
    // Destruir gráficos existentes
    if (differentialChart) differentialChart.destroy();
    if (comparisonChart) comparisonChart.destroy();
    
    // Gráfico 1: Velocidad vs Tiempo
    differentialChart = new Chart(ctx1, {
        type: 'line',
        data: {
            labels: eulerResults.times.map(t => t.toFixed(1)),
            datasets: [
                {
                    label: 'Método de Euler',
                    data: eulerResults.velocities,
                    borderColor: '#F44336',
                    backgroundColor: 'rgba(244, 67, 54, 0.1)',
                    tension: 0.1,
                    fill: true
                },
                {
                    label: 'Runge-Kutta 4',
                    data: rkResults.velocities,
                    borderColor: '#4CAF50',
                    backgroundColor: 'rgba(76, 175, 80, 0.1)',
                    tension: 0.4
                },
                {
                    label: 'Punto Medio',
                    data: midpointResults.velocities,
                    borderColor: '#2196F3',
                    backgroundColor: 'rgba(33, 150, 243, 0.1)',
                    tension: 0.4
                }
            ]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: 'Evolución de la Velocidad del Cohete',
                    font: { size: 16 }
                }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Tiempo (s)'
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'Velocidad (m/s)'
                    }
                }
            }
        }
    });
    
    // Gráfico 2: Comparación final
    const finalVelocities = [
        eulerResults.velocities[eulerResults.velocities.length - 1],
        rkResults.velocities[rkResults.velocities.length - 1],
        midpointResults.velocities[midpointResults.velocities.length - 1]
    ];
    
    comparisonChart = new Chart(ctx2, {
        type: 'bar',
        data: {
            labels: ['Euler', 'Runge-Kutta', 'Punto Medio'],
            datasets: [{
                label: 'Velocidad Final (m/s)',
                data: finalVelocities,
                backgroundColor: ['#F44336', '#4CAF50', '#2196F3'],
                borderColor: ['#D32F2F', '#388E3C', '#1976D2'],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: 'Comparación de Velocidades Finales',
                    font: { size: 16 }
                },
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Velocidad (m/s)'
                    }
                }
            }
        }
    });
}

/**
 * Actualiza tabla de resultados
 */
function updateResultsTable(eulerResults, rkResults, midpointResults) {
    const tbody = document.getElementById('results-body');
    tbody.innerHTML = '';
    
    // Mostrar cada 5 resultados para no saturar
    const step = Math.max(1, Math.floor(eulerResults.times.length / 10));
    
    for (let i = 0; i < eulerResults.times.length; i += step) {
        const row = document.createElement('tr');
        
        row.innerHTML = `
            <td>${eulerResults.times[i].toFixed(2)}</td>
            <td>${eulerResults.velocities[i].toFixed(2)}</td>
            <td>${rkResults.velocities[i].toFixed(2)}</td>
            <td>${midpointResults.velocities[i].toFixed(2)}</td>
        `;
        
        tbody.appendChild(row);
    }
}

/**
 * Restablece EDO
 */
function resetDifferential() {
    document.getElementById('time-interval').value = 10;
    document.getElementById('step-size').value = 0.5;
    document.getElementById('initial-velocity').value = 100;
    document.getElementById('differential-results').style.display = 'none';
    
    if (differentialChart) {
        differentialChart.destroy();
        differentialChart = null;
    }
    if (comparisonChart) {
        comparisonChart.destroy();
        comparisonChart = null;
    }
    
    document.getElementById('results-body').innerHTML = '';
}

// =============================================
// FUNCIONES DE INTERFAZ - INTEGRACIÓN
// =============================================

/**
 * Calcula integración numérica
 */
function calculateIntegration() {
    // Obtener parámetros
    const riverWidth = parseFloat(document.getElementById('river-width').value);
    const nPoints = parseInt(document.getElementById('measurement-points').value);
    const depth = parseFloat(document.getElementById('river-depth').value);
    
    // Validaciones
    if (riverWidth <= 0 || nPoints < 3 || depth <= 0) {
        alert('Valores inválidos. Verifica los parámetros.');
        return;
    }
    
    // Generar datos del río
    const riverData = generateRiverData(riverWidth, nPoints);
    const { positions, velocities } = riverData;
    
    // Calcular integrales
    const trapezoidIntegral = trapezoidalRule(positions, velocities);
    const simpsonIntegral = simpsonRule(positions, velocities);
    const rectanglesIntegral = rectangleMethod(positions, velocities);
    
    // Calcular caudales
    const trapezoidFlow = calculateFlowRate(trapezoidIntegral, depth);
    const simpsonFlow = calculateFlowRate(simpsonIntegral, depth);
    const rectanglesFlow = calculateFlowRate(rectanglesIntegral, depth);
    
    // Calcular errores (usando Simpson como referencia)
    const reference = simpsonFlow;
    const trapezoidError = calculateRelativeError(trapezoidFlow, reference);
    const simpsonError = 0; // Es la referencia
    const rectanglesError = calculateRelativeError(rectanglesFlow, reference);
    
    // Actualizar resultados
    updateIntegrationResults(trapezoidFlow, simpsonFlow, rectanglesFlow, 
                           trapezoidError, simpsonError, rectanglesError,
                           trapezoidIntegral, simpsonIntegral, rectanglesIntegral);
    
    // Mostrar sección de resultados
    document.getElementById('integration-results').style.display = 'block';
    document.getElementById('integration-status').textContent = 'Calculado ✓';
    document.getElementById('integration-status').className = 'badge badge-success';
    
    // Crear gráficos
    createIntegrationCharts(positions, velocities, trapezoidIntegral, simpsonIntegral, rectanglesIntegral);
    
    // Actualizar tabla de mediciones
    updateMeasurementsTable(positions, velocities, depth);
    
    // Calcular estadísticas
    calculateStatistics(trapezoidFlow, simpsonFlow, rectanglesFlow, 
                       trapezoidError, simpsonError, rectanglesError);
}

/**
 * Actualiza resultados de integración
 */
function updateIntegrationResults(trapezoidFlow, simpsonFlow, rectanglesFlow,
                                 trapezoidError, simpsonError, rectanglesError,
                                 trapezoidIntegral, simpsonIntegral, rectanglesIntegral) {
    
    // Regla del Trapecio
    document.getElementById('trapezoid-result').textContent = `${trapezoidIntegral.toFixed(4)} m²/s`;
    document.getElementById('trapezoid-flow').textContent = trapezoidFlow.toFixed(2);
    document.getElementById('trapezoid-error').innerHTML = 
        `<span style="color: ${trapezoidError < 1 ? '#4CAF50' : trapezoidError < 5 ? '#FF9800' : '#F44336'}">${trapezoidError.toFixed(2)}%</span>`;
    document.getElementById('trapezoid-accuracy').innerHTML = 
        `<span style="color: ${trapezoidError < 1 ? '#4CAF50' : trapezoidError < 5 ? '#FF9800' : '#F44336'}">${getAccuracyLevel(trapezoidError)}</span>`;
    
    // Regla de Simpson
    document.getElementById('simpson-result').textContent = `${simpsonIntegral.toFixed(4)} m²/s`;
    document.getElementById('simpson-flow').textContent = simpsonFlow.toFixed(2);
    document.getElementById('simpson-error').innerHTML = 
        `<span style="color: #4CAF50">${simpsonError.toFixed(2)}%</span>`;
    document.getElementById('simpson-accuracy').innerHTML = 
        `<span style="color: #4CAF50">${getAccuracyLevel(simpsonError)}</span>`;
    
    // Método de Rectángulos
    document.getElementById('rectangles-result').textContent = `${rectanglesIntegral.toFixed(4)} m²/s`;
    document.getElementById('rectangles-flow').textContent = rectanglesFlow.toFixed(2);
    document.getElementById('rectangles-error').innerHTML = 
        `<span style="color: ${rectanglesError < 1 ? '#4CAF50' : rectanglesError < 5 ? '#FF9800' : '#F44336'}">${rectanglesError.toFixed(2)}%</span>`;
    document.getElementById('rectangles-accuracy').innerHTML = 
        `<span style="color: ${rectanglesError < 1 ? '#4CAF50' : rectanglesError < 5 ? '#FF9800' : '#F44336'}">${getAccuracyLevel(rectanglesError)}</span>`;
}

/**
 * Crea gráficos para integración
 */
function createIntegrationCharts(positions, velocities, trapezoidInt, simpsonInt, rectanglesInt) {
    const ctx1 = document.getElementById('integrationChart').getContext('2d');
    const ctx2 = document.getElementById('integrationMethodsChart').getContext('2d');
    
    // Destruir gráficos existentes
    if (integrationChart) integrationChart.destroy();
    if (integrationMethodsChart) integrationMethodsChart.destroy();
    
    // Gráfico 1: Perfil de velocidad
    integrationChart = new Chart(ctx1, {
        type: 'line',
        data: {
            labels: positions.map(p => p.toFixed(1)),
            datasets: [{
                label: 'Velocidad del agua',
                data: velocities,
                borderColor: '#2196F3',
                backgroundColor: 'rgba(33, 150, 243, 0.2)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: 'Perfil de Velocidad del Río',
                    font: { size: 16 }
                },
                annotation: {
                    annotations: {
                        area: {
                            type: 'polygon',
                            backgroundColor: 'rgba(76, 175, 80, 0.3)',
                            borderColor: 'rgba(76, 175, 80, 0.8)',
                            borderWidth: 2,
                            label: {
                                content: `Área = ${simpsonInt.toFixed(2)} m²/s`,
                                display: true,
                                position: 'center'
                            }
                        }
                    }
                }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Distancia desde la orilla (m)'
                    }
                },
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Velocidad (m/s)'
                    }
                }
            }
        }
    });
    
    // Gráfico 2: Comparación de métodos
    integrationMethodsChart = new Chart(ctx2, {
        type: 'bar',
        data: {
            labels: ['Trapecio', 'Simpson', 'Rectángulos'],
            datasets: [
                {
                    label: 'Área Integrada (m²/s)',
                    data: [trapezoidInt, simpsonInt, rectanglesInt],
                    backgroundColor: ['#FF9800', '#4CAF50', '#2196F3'],
                    borderColor: ['#F57C00', '#388E3C', '#1976D2'],
                    borderWidth: 2,
                    yAxisID: 'y'
                },
                {
                    label: 'Error Relativo (%)',
                    data: [
                        calculateRelativeError(trapezoidInt, simpsonInt),
                        0,
                        calculateRelativeError(rectanglesInt, simpsonInt)
                    ],
                    type: 'line',
                    borderColor: '#F44336',
                    backgroundColor: 'rgba(244, 67, 54, 0.1)',
                    yAxisID: 'y1'
                }
            ]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: 'Comparación de Métodos de Integración',
                    font: { size: 16 }
                }
            },
            scales: {
                y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    title: {
                        display: true,
                        text: 'Área (m²/s)'
                    }
                },
                y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    title: {
                        display: true,
                        text: 'Error (%)'
                    },
                    grid: {
                        drawOnChartArea: false
                    }
                }
            }
        }
    });
}

/**
 * Actualiza tabla de mediciones
 */
function updateMeasurementsTable(positions, velocities, depth) {
    const tbody = document.getElementById('measurements-body');
    tbody.innerHTML = '';
    
    for (let i = 0; i < positions.length; i++) {
        const row = document.createElement('tr');
        
        // Calcular caudal parcial (aproximación trapezoidal)
        let partialFlow = 0;
        if (i > 0) {
            const width = positions[i] - positions[i-1];
            const avgVelocity = (velocities[i] + velocities[i-1]) / 2;
            partialFlow = width * avgVelocity * depth;
        }
        
        row.innerHTML = `
            <td>${positions[i].toFixed(1)}</td>
            <td>${velocities[i].toFixed(2)}</td>
            <td>${(positions[i] - (i > 0 ? positions[i-1] : 0)).toFixed(1)}</td>
            <td>${partialFlow.toFixed(2)}</td>
        `;
        
        tbody.appendChild(row);
    }
}

/**
 * Calcula estadísticas
 */
function calculateStatistics(trapezoidFlow, simpsonFlow, rectanglesFlow, 
                            trapezoidError, simpsonError, rectanglesError) {
    
    // Caudal promedio
    const averageFlow = (trapezoidFlow + simpsonFlow + rectanglesFlow) / 3;
    document.getElementById('average-flow').textContent = averageFlow.toFixed(2);
    
    // Método más preciso
    const errors = {
        'Trapecio': trapezoidError,
        'Simpson': simpsonError,
        'Rectángulos': rectanglesError
    };
    const bestMethod = findBestMethod(errors);
    document.getElementById('best-method').textContent = bestMethod;
    
    // Error máximo
    const maxError = Math.max(trapezoidError, simpsonError, rectanglesError);
    document.getElementById('max-error').textContent = maxError.toFixed(2);
    
    // Volumen por hora
    const hourlyVolume = averageFlow * 3600; // m³/h
    document.getElementById('hourly-volume').textContent = hourlyVolume.toFixed(0);
}

/**
 * Restablece integración
 */
function resetIntegration() {
    document.getElementById('river-width').value = 20;
    document.getElementById('measurement-points').value = 9;
    document.getElementById('river-depth').value = 3;
    document.getElementById('integration-results').style.display = 'none';
    
    if (integrationChart) {
        integrationChart.destroy();
        integrationChart = null;
    }
    if (integrationMethodsChart) {
        integrationMethodsChart.destroy();
        integrationMethodsChart = null;
    }
    
    document.getElementById('measurements-body').innerHTML = '';
}

// =============================================
// FUNCIONES AUXILIARES DE INTERFAZ
// =============================================

/**
 * Cambia entre pestañas
 */
function switchTab(tabName) {
    // Ocultar todas las secciones
    document.querySelectorAll('.content').forEach(section => {
        section.classList.remove('active');
    });
    
    // Desactivar todos los botones
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Mostrar sección seleccionada
    document.getElementById(tabName).classList.add('active');
    
    // Activar botón seleccionado
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
}

/**
 * Resalta elemento temporalmente
 */
function highlightResult(elementId) {
    const element = document.getElementById(elementId);
    element.classList.add('highlight');
    
    setTimeout(() => {
        element.classList.remove('highlight');
    }, 2000);
}

// =============================================
// INICIALIZACIÓN
// =============================================

document.addEventListener('DOMContentLoaded', function() {
    // Configurar eventos de pestañas
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            switchTab(btn.dataset.tab);
        });
    });
    
    // Configurar eventos de entrada
    document.querySelectorAll('input, select').forEach(input => {
        input.addEventListener('change', () => {
            // Opcional: validación en tiempo real
            if (input.value < 0) {
                input.value = 0;
            }
        });
    });
    
    // Calcular inicialmente para mostrar datos de ejemplo
    calculateInterpolation();
    calculateDifferential();
    calculateIntegration();
    
    // Ocultar resultados inicialmente
    setTimeout(() => {
        document.getElementById('interpolation-results').style.display = 'none';
        document.getElementById('differential-results').style.display = 'none';
        document.getElementById('integration-results').style.display = 'none';
    }, 100);
});

// =============================================
// EXPORTAR FUNCIONES GLOBALES
// =============================================

window.calculateInterpolation = calculateInterpolation;
window.resetInterpolation = resetInterpolation;
window.calculateDifferential = calculateDifferential;
window.resetDifferential = resetDifferential;
window.calculateIntegration = calculateIntegration;
window.resetIntegration = resetIntegration;
window.switchTab = switchTab;