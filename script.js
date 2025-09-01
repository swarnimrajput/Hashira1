// Convert a number from any base to decimal
function baseToDecimal(value, base) {
    const digits = '0123456789abcdefghijklmnopqrstuvwxyz';
    let result = 0;
    value = value.toLowerCase();
    
    for (let i = 0; i < value.length; i++) {
        const digitValue = digits.indexOf(value[i]);
        if (digitValue >= base) {
            throw new Error(`Invalid digit '${value[i]}' for base ${base}`);
        }
        result = result * base + digitValue;
    }
    return result;
}

// Lagrange interpolation to find polynomial value at x = 0
function lagrangeInterpolation(points) {
    let result = 0;
    const n = points.length;
    
    for (let i = 0; i < n; i++) {
        let term = points[i].y;
        
        for (let j = 0; j < n; j++) {
            if (i !== j) {
                term = term * (0 - points[j].x) / (points[i].x - points[j].x);
            }
        }
        
        result += term;
    }
    
    return Math.round(result);
}

// Load JSON test case file
async function loadTestCase(filename) {
    try {
        const response = await fetch(filename);
        if (!response.ok) throw new Error(`Failed to load ${filename}`);
        const data = await response.json();
        document.getElementById('jsonInput').value = JSON.stringify(data, null, 4);
        solve();
    } catch (err) {
        document.getElementById('results').innerHTML = `<div class="error">${err.message}</div>`;
    }
}

function clearInput() {
    document.getElementById('jsonInput').value = '';
    document.getElementById('results').innerHTML = '';
}

function solve() {
    const input = document.getElementById('jsonInput').value.trim();
    const resultsDiv = document.getElementById('results');
    
    if (!input) {
        resultsDiv.innerHTML = '<div class="error">Please enter JSON data</div>';
        return;
    }
    
    try {
        const data = JSON.parse(input);
        const n = data.keys.n;
        const k = data.keys.k;
        
        let html = `<h3>Analysis:</h3>`;
        html += `<p><strong>Total roots provided (n):</strong> ${n}</p>`;
        html += `<p><strong>Minimum roots required (k):</strong> ${k}</p>`;
        
        const points = [];
        let pointsHtml = `<h4>Points (x, y):</h4>`;
        
        for (let i = 1; i <= n; i++) {
            if (data[i]) {
                const base = parseInt(data[i].base);
                const value = data[i].value;
                const decimalValue = baseToDecimal(value, base);
                
                points.push({ x: i, y: decimalValue });
                
                pointsHtml += `<div class="point">Point ${i}: (${i}, ${decimalValue}) - Base ${base} value "${value}"</div>`;
            }
        }
        
        const selectedPoints = points.slice(0, k);
        html += pointsHtml;
        html += `<p><strong>Using first ${k} points for interpolation</strong></p>`;
        
        const secret = lagrangeInterpolation(selectedPoints);
        
        html += `<div class="secret">🎯 The Secret (constant term): ${secret}</div>`;
        
        if (points.length > k) {
            const verificationSecret = lagrangeInterpolation(points);
            html += `<p><strong>Verification with all ${points.length} points:</strong> ${verificationSecret}</p>`;
            
            if (Math.abs(secret - verificationSecret) < 1) {
                html += `<p style="color: green;">✅ Verification successful! Results match.</p>`;
            } else {
                html += `<p style="color: red;">⚠️ Verification shows different result. This might indicate inconsistent data.</p>`;
            }
        }
        
        resultsDiv.innerHTML = `<div class="results">${html}</div>`;
        
    } catch (error) {
        resultsDiv.innerHTML = `<div class="error">Error: ${error.message}</div>`;
    }
}

// Load testcase1.json by default
loadTestCase('testcase1.json');
