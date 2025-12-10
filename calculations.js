// =============================================
// FUNCIONES DE INTERPOLACIÓN
// =============================================

/**
 * Interpolación de Lagrange
 * @param {number} x - Punto a interpolar
 * @param {number[]} xi - Puntos x conocidos
 * @param {number[]} yi - Puntos y conocidos
 * @returns {number} - Valor interpolado
 */
function lagrangeInterpolation(x, xi, yi) {
    let result = 0;
    const n = xi.length;
    
    for (let i = 0; i < n; i++) {
        let term = yi[i];
        for (let j = 0; j < n; j++) {
            if (j !== i) {
                term *= (x - xi[j]) / (xi[i] - xi[j]);
            }
        }
        result += term;
    }
    return result;
}

/**
 * Interpolación de Newton
 * @param {number} x - Punto a interpolar
 * @param {number[]} xi - Puntos x conocidos
 * @param {number[]} yi - Puntos y conocidos
 * @returns {number} - Valor interpolado
 */
function newtonInterpolation(x, xi, yi) {
    const n = xi.length;
    const f = [...yi];
    
    // Calcular diferencias divididas
    for (let j = 1; j < n; j++) {
        for (let i = n - 1; i >= j; i--) {
            f[i] = (f[i] - f[i-1]) / (xi[i] - xi[i-j]);
        }
    }
    
    // Evaluar polinomio
    let result = f[n-1];
    for (let i = n-2; i >= 0; i--) {
        result = result * (x - xi[i]) + f[i];
    }
    
    return result;
}

/**
 * Interpolación por Spline Cúbico
 * @param {number} x - Punto a interpolar
 * @param {number[]} xi - Puntos x conocidos
 * @param {number[]} yi - Puntos y conocidos
 * @returns {number} - Valor interpolado
 */
function cubicSplineInterpolation(x, xi, yi) {
    const n = xi.length;
    
    // Coeficientes para spline cúbico natural
    const h = new Array(n-1);
    const alpha = new Array(n-1);
    const l = new Array(n);
    const mu = new Array(n);
    const z = new Array(n);
    const c = new Array(n);
    const b = new Array(n-1);
    const d = new Array(n-1);
    
    // Paso 1
    for (let i = 0; i < n-1; i++) {
        h[i] = xi[i+1] - xi[i];
    }
    
    // Paso 2
    for (let i = 1; i < n-1; i++) {
        alpha[i] = (3/h[i])*(yi[i+1] - yi[i]) - (3/h[i-1])*(yi[i] - yi[i-1]);
    }
    
    // Paso 3
    l[0] = 1;
    mu[0] = 0;
    z[0] = 0;
    
    // Paso 4
    for (let i = 1; i < n-1; i++) {
        l[i] = 2*(xi[i+1] - xi[i-1]) - h[i-1]*mu[i-1];
        mu[i] = h[i] / l[i];
        z[i] = (alpha[i] - h[i-1]*z[i-1]) / l[i];
    }
    
    // Paso 5
    l[n-1] = 1;
    z[n-1] = 0;
    c[n-1] = 0;
    
    // Paso 6
    for (let j = n-2; j >= 0; j--) {
        c[j] = z[j] - mu[j]*c[j+1];
        b[j] = (yi[j+1] - yi[j])/h[j] - h[j]*(c[j+1] + 2*c[j])/3;
        d[j] = (c[j+1] - c[j])/(3*h[j]);
    }
    
    // Encontrar intervalo
    let i = 0;
    while (i < n-1 && x > xi[i+1]) {
        i++;
    }
    
    // Evaluar spline
    const dx = x - xi[i];
    return yi[i] + b[i]*dx + c[i]*dx*dx + d[i]*dx*dx*dx;
}

// =============================================
// FUNCIONES DE ECUACIONES DIFERENCIALES
// =============================================

/**
 * Ecuación diferencial del cohete: dv/dt = 9.8 - 0.1*v²
 * @param {number} t - Tiempo actual
 * @param {number} v - Velocidad actual
 * @returns {number} - Derivada dv/dt
 */
function rocketODE(t, v) {
    return 9.8 - 0.1 * v * v;
}

/**
 * Método de Euler para resolver EDO
 * @param {number} t0 - Tiempo inicial
 * @param {number} v0 - Velocidad inicial
 * @param {number} h - Tamaño de paso
 * @param {number} n - Número de pasos
 * @returns {Object} - Tiempos y velocidades calculadas
 */
function eulerMethod(t0, v0, h, n) {
    const times = [t0];
    const velocities = [v0];
    
    let t = t0;
    let v = v0;
    
    for (let i = 0; i < n; i++) {
        v = v + h * rocketODE(t, v);
        t = t + h;
        
        times.push(t);
        velocities.push(v);
    }
    
    return { times, velocities };
}

/**
 * Método de Runge-Kutta de 4to orden
 * @param {number} t0 - Tiempo inicial
 * @param {number} v0 - Velocidad inicial
 * @param {number} h - Tamaño de paso
 * @param {number} n - Número de pasos
 * @returns {Object} - Tiempos y velocidades calculadas
 */
function rungeKutta4(t0, v0, h, n) {
    const times = [t0];
    const velocities = [v0];
    
    let t = t0;
    let v = v0;
    
    for (let i = 0; i < n; i++) {
        const k1 = h * rocketODE(t, v);
        const k2 = h * rocketODE(t + h/2, v + k1/2);
        const k3 = h * rocketODE(t + h/2, v + k2/2);
        const k4 = h * rocketODE(t + h, v + k3);
        
        v = v + (k1 + 2*k2 + 2*k3 + k4) / 6;
        t = t + h;
        
        times.push(t);
        velocities.push(v);
    }
    
    return { times, velocities };
}

/**
 * Método del Punto Medio
 * @param {number} t0 - Tiempo inicial
 * @param {number} v0 - Velocidad inicial
 * @param {number} h - Tamaño de paso
 * @param {number} n - Número de pasos
 * @returns {Object} - Tiempos y velocidades calculadas
 */
function midpointMethod(t0, v0, h, n) {
    const times = [t0];
    const velocities = [v0];
    
    let t = t0;
    let v = v0;
    
    for (let i = 0; i < n; i++) {
        const k1 = h * rocketODE(t, v);
        const k2 = h * rocketODE(t + h/2, v + k1/2);
        
        v = v + k2;
        t = t + h;
        
        times.push(t);
        velocities.push(v);
    }
    
    return { times, velocities };
}

// =============================================
// FUNCIONES DE INTEGRACIÓN NUMÉRICA
// =============================================

/**
 * Genera datos de velocidad para el río
 * @param {number} width - Ancho del río
 * @param {number} nPoints - Número de puntos
 * @returns {Object} - Posiciones y velocidades
 */
function generateRiverData(width, nPoints) {
    const positions = [];
    const velocities = [];
    
    // Distribución parabólica de velocidades
    for (let i = 0; i < nPoints; i++) {
        const x = (width * i) / (nPoints - 1);
        // Velocidad máxima en el centro, cero en los bordes
        const v = 2.5 * Math.sin(Math.PI * x / width);
        positions.push(x);
        velocities.push(v);
    }
    
    return { positions, velocities };
}

/**
 * Regla del Trapecio para integración
 * @param {number[]} x - Posiciones
 * @param {number[]} y - Velocidades
 * @returns {number} - Integral aproximada
 */
function trapezoidalRule(x, y) {
    let sum = 0;
    const n = x.length;
    
    for (let i = 0; i < n-1; i++) {
        sum += (x[i+1] - x[i]) * (y[i] + y[i+1]) / 2;
    }
    
    return sum;
}

/**
 * Regla de Simpson 1/3 para integración
 * @param {number[]} x - Posiciones
 * @param {number[]} y - Velocidades
 * @returns {number} - Integral aproximada
 */
function simpsonRule(x, y) {
    const n = x.length;
    if (n % 2 === 0) n--; // Asegurar número impar de puntos
    
    let sum = y[0] + y[n-1];
    
    for (let i = 1; i < n-1; i++) {
        if (i % 2 === 0) {
            sum += 2 * y[i];
        } else {
            sum += 4 * y[i];
        }
    }
    
    return (x[n-1] - x[0]) * sum / (3 * (n-1));
}

/**
 * Método de Rectángulos (punto medio)
 * @param {number[]} x - Posiciones
 * @param {number[]} y - Velocidades
 * @returns {number} - Integral aproximada
 */
function rectangleMethod(x, y) {
    let sum = 0;
    const n = x.length;
    
    for (let i = 0; i < n-1; i++) {
        const midpoint = (x[i] + x[i+1]) / 2;
        const midpointIndex = Math.floor((i + (i+1)) / 2);
        sum += (x[i+1] - x[i]) * y[midpointIndex];
    }
    
    return sum;
}

/**
 * Calcula caudal considerando profundidad
 * @param {number} integral - Integral de velocidad
 * @param {number} depth - Profundidad del río
 * @returns {number} - Caudal en m³/s
 */
function calculateFlowRate(integral, depth) {
    return integral * depth;
}

/**
 * Calcula error relativo entre métodos
 * @param {number} approx - Valor aproximado
 * @param {number} reference - Valor de referencia
 * @returns {number} - Error relativo porcentual
 */
function calculateRelativeError(approx, reference) {
    return Math.abs((approx - reference) / reference) * 100;
}

// =============================================
// FUNCIONES AUXILIARES
// =============================================

/**
 * Formatea números con unidades
 * @param {number} value - Valor a formatear
 * @param {string} unit - Unidad de medida
 * @param {number} decimals - Decimales a mostrar
 * @returns {string} - Texto formateado
 */
function formatNumber(value, unit = "", decimals = 4) {
    if (isNaN(value) || !isFinite(value)) return "--";
    return `${value.toFixed(decimals)} ${unit}`;
}

/**
 * Calcula precisión en base al error
 * @param {number} error - Error porcentual
 * @returns {string} - Nivel de precisión
 */
function getAccuracyLevel(error) {
    if (error < 0.1) return "Muy Alta 🟢";
    if (error < 1) return "Alta 🟡";
    if (error < 5) return "Media 🟠";
    if (error < 10) return "Baja 🔴";
    return "Muy Baja ⚫";
}

/**
 * Encuentra el método más preciso
 * @param {Object} errors - Errores de cada método
 * @returns {string} - Nombre del método más preciso
 */
function findBestMethod(errors) {
    const methods = Object.keys(errors);
    let bestMethod = methods[0];
    let minError = errors[bestMethod];
    
    for (const method of methods) {
        if (errors[method] < minError) {
            minError = errors[method];
            bestMethod = method;
        }
    }
    
    return bestMethod;
}

/**
 * Genera colores para gráficos
 * @param {number} n - Número de colores
 * @returns {string[]} - Array de colores
 */
function generateColors(n) {
    const colors = [];
    for (let i = 0; i < n; i++) {
        // Colores del tema verde
        const hue = (120 + i * 30) % 360; // Variaciones de verde
        colors.push(`hsl(${hue}, 70%, 50%)`);
    }
    return colors;
}

// Exportar funciones para uso en app.js
window.lagrangeInterpolation = lagrangeInterpolation;
window.newtonInterpolation = newtonInterpolation;
window.cubicSplineInterpolation = cubicSplineInterpolation;
window.rocketODE = rocketODE;
window.eulerMethod = eulerMethod;
window.rungeKutta4 = rungeKutta4;
window.midpointMethod = midpointMethod;
window.generateRiverData = generateRiverData;
window.trapezoidalRule = trapezoidalRule;
window.simpsonRule = simpsonRule;
window.rectangleMethod = rectangleMethod;
window.calculateFlowRate = calculateFlowRate;
window.calculateRelativeError = calculateRelativeError;
window.formatNumber = formatNumber;
window.getAccuracyLevel = getAccuracyLevel;
window.findBestMethod = findBestMethod;
window.generateColors = generateColors;