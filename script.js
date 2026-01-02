// ===== CARBON FOOTPRINT CALCULATOR - ENHANCED VERSION =====

// Emission factors (kg CO2 per unit)
const EMISSION_FACTORS = {
    // Transportation
    CAR_PER_LITER: 2.35,
    SHORT_FLIGHT: 200,
    LONG_FLIGHT: 1100,
    PUBLIC_TRANSIT_PER_KM: 0.087,

    // Energy
    ELECTRICITY_PER_KWH: 0.92,
    NATURAL_GAS_PER_THERM: 5.3,

    // Food
    DIET: {
        'meat-heavy': 3300,
        'average': 2500,
        'low-meat': 1700,
        'vegetarian': 1500,
        'vegan': 1050
    },
    FOOD_WASTE: {
        'high': 1.3,
        'average': 1.15,
        'low': 1.0
    },

    // Consumption
    SHOPPING_PER_8300: 30,
    RECYCLING: {
        'none': 1.0,
        'some': 0.9,
        'most': 0.75,
        'all': 0.6
    },

    // Water
    WATER_PER_1000L: 0.3,
    WATER_HEATING: {
        'electric': 1.2,
        'gas': 0.8,
        'solar': 0.1
    },

    // Waste
    PLASTIC_PER_KG: 6.0,
    EWASTE_PER_DEVICE: 80,

    // Clothing
    CLOTHING_PER_ITEM: {
        'fast': 25,
        'average': 15,
        'sustainable': 5
    },

    // Pets
    PET_ANNUAL: {
        'none': 0,
        'small': 300,
        'medium': 770,
        'large': 2500
    },

    // Digital
    STREAMING_PER_HOUR: 0.055,
    CLOUD_STORAGE_PER_GB: 0.2,
    DEVICE_ANNUAL: 50
};

const GLOBAL_AVERAGE = 4.8;
const SUSTAINABLE_TARGET = 2.0;

// Global chart instances
let breakdownChartInstance = null;
let historyChartInstance = null;

// ===== THEME TOGGLE =====
function toggleTheme() {
    const html = document.documentElement;
    const currentTheme = html.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';

    html.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);

    // Update charts if they exist
    if (breakdownChartInstance) {
        updateChartTheme(breakdownChartInstance);
    }
    if (historyChartInstance) {
        updateChartTheme(historyChartInstance);
    }
}

function updateChartTheme(chart) {
    const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
    const textColor = isDark ? '#f5f5f5' : '#1f2937';
    const gridColor = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';

    chart.options.plugins.legend.labels.color = textColor;
    chart.options.scales.x.ticks.color = textColor;
    chart.options.scales.y.ticks.color = textColor;
    chart.options.scales.x.grid.color = gridColor;
    chart.options.scales.y.grid.color = gridColor;
    chart.update();
}

// ===== CALCULATE FOOTPRINT =====
function calculateFootprint() {
    // Get all form values
    const inputs = {
        // Transportation
        carMiles: parseFloat(document.getElementById('carMiles').value) || 0,
        carEfficiency: parseFloat(document.getElementById('carEfficiency').value) || 25,
        flights: parseFloat(document.getElementById('flights').value) || 0,
        longFlights: parseFloat(document.getElementById('longFlights').value) || 0,
        publicTransit: parseFloat(document.getElementById('publicTransit').value) || 0,

        // Energy
        electricity: parseFloat(document.getElementById('electricity').value) || 0,
        naturalGas: parseFloat(document.getElementById('naturalGas').value) || 0,
        renewableEnergy: parseFloat(document.getElementById('renewableEnergy').value) || 0,

        // Food
        diet: document.getElementById('diet').value,
        localFood: parseFloat(document.getElementById('localFood').value) || 0,
        foodWaste: document.getElementById('foodWaste').value,

        // Consumption
        shopping: parseFloat(document.getElementById('shopping').value) || 0,
        recycling: document.getElementById('recycling').value,
        householdSize: parseFloat(document.getElementById('householdSize').value) || 1,

        // Water
        waterUsage: parseFloat(document.getElementById('waterUsage').value) || 0,
        waterHeating: document.getElementById('waterHeating').value,

        // Waste
        plasticWaste: parseFloat(document.getElementById('plasticWaste').value) || 0,
        eWaste: parseFloat(document.getElementById('eWaste').value) || 0,
        wasteRecycling: parseFloat(document.getElementById('wasteRecycling').value) || 50,

        // Clothing
        clothingPurchases: parseFloat(document.getElementById('clothingPurchases').value) || 0,
        fashionType: document.getElementById('fashionType').value,

        // Pets
        petType: document.getElementById('petType').value,
        petFood: document.getElementById('petFood').value,

        // Digital
        streamingHours: parseFloat(document.getElementById('streamingHours').value) || 0,
        cloudStorage: parseFloat(document.getElementById('cloudStorage').value) || 0,
        devices: parseFloat(document.getElementById('devices').value) || 0
    };

    // Calculate emissions by category (in kg CO2)
    const transportation = calculateTransportation(inputs);
    const energy = calculateEnergy(inputs);
    const food = calculateFood(inputs);
    const consumption = calculateConsumption(inputs);
    const water = calculateWater(inputs);
    const waste = calculateWaste(inputs);
    const clothing = calculateClothing(inputs);
    const pets = calculatePets(inputs);
    const digital = calculateDigital(inputs);

    const breakdown = {
        transportation,
        energy,
        food,
        consumption,
        water,
        waste,
        clothing,
        pets,
        digital
    };

    const totalKg = Object.values(breakdown).reduce((a, b) => a + b, 0);
    const totalTons = totalKg / 1000;
    const perPersonTons = totalTons / inputs.householdSize;

    // Save to history
    saveCalculation(totalTons, perPersonTons, breakdown, inputs);

    // Display results
    displayResults(totalTons, perPersonTons, breakdown, inputs.householdSize);
    generateRecommendations(breakdown, inputs, perPersonTons);

    // Update history display
    displayHistory();

    // Scroll to results
    document.getElementById('results').scrollIntoView({ behavior: 'smooth' });
}

// ===== CALCULATION FUNCTIONS =====
function calculateTransportation(inputs) {
    const carEmissions = (inputs.carMiles / inputs.carEfficiency) * EMISSION_FACTORS.CAR_PER_LITER;
    const flightEmissions = (inputs.flights * EMISSION_FACTORS.SHORT_FLIGHT) +
        (inputs.longFlights * EMISSION_FACTORS.LONG_FLIGHT);
    const publicTransitEmissions = inputs.publicTransit * 52 * EMISSION_FACTORS.PUBLIC_TRANSIT_PER_KM;
    return carEmissions + flightEmissions + publicTransitEmissions;
}

function calculateEnergy(inputs) {
    const electricityEmissions = inputs.electricity * 12 * EMISSION_FACTORS.ELECTRICITY_PER_KWH *
        (1 - inputs.renewableEnergy / 100);
    const gasEmissions = inputs.naturalGas * 12 * EMISSION_FACTORS.NATURAL_GAS_PER_THERM;
    return electricityEmissions + gasEmissions;
}

function calculateFood(inputs) {
    const baseFoodEmissions = EMISSION_FACTORS.DIET[inputs.diet];
    const foodWasteMultiplier = EMISSION_FACTORS.FOOD_WASTE[inputs.foodWaste];
    const localFoodReduction = 1 - (inputs.localFood / 100 * 0.15);
    return baseFoodEmissions * foodWasteMultiplier * localFoodReduction;
}

function calculateConsumption(inputs) {
    const baseConsumptionEmissions = (inputs.shopping * 12 / 8300) * EMISSION_FACTORS.SHOPPING_PER_8300;
    const recyclingMultiplier = EMISSION_FACTORS.RECYCLING[inputs.recycling];
    return baseConsumptionEmissions * recyclingMultiplier;
}

function calculateWater(inputs) {
    const waterEmissions = (inputs.waterUsage * 12 / 1000) * EMISSION_FACTORS.WATER_PER_1000L;
    const heatingMultiplier = EMISSION_FACTORS.WATER_HEATING[inputs.waterHeating];
    return waterEmissions * heatingMultiplier;
}

function calculateWaste(inputs) {
    const plasticEmissions = inputs.plasticWaste * 52 * EMISSION_FACTORS.PLASTIC_PER_KG;
    const eWasteEmissions = inputs.eWaste * EMISSION_FACTORS.EWASTE_PER_DEVICE;
    const recyclingReduction = 1 - (inputs.wasteRecycling / 100 * 0.5);
    return (plasticEmissions + eWasteEmissions) * recyclingReduction;
}

function calculateClothing(inputs) {
    const clothingEmissions = inputs.clothingPurchases * 12 *
        EMISSION_FACTORS.CLOTHING_PER_ITEM[inputs.fashionType];
    return clothingEmissions;
}

function calculatePets(inputs) {
    return EMISSION_FACTORS.PET_ANNUAL[inputs.petType];
}

function calculateDigital(inputs) {
    const streamingEmissions = inputs.streamingHours * 365 * EMISSION_FACTORS.STREAMING_PER_HOUR;
    const cloudEmissions = inputs.cloudStorage * EMISSION_FACTORS.CLOUD_STORAGE_PER_GB;
    const deviceEmissions = inputs.devices * EMISSION_FACTORS.DEVICE_ANNUAL;
    return streamingEmissions + cloudEmissions + deviceEmissions;
}

// ===== DISPLAY RESULTS =====
function displayResults(totalTons, perPersonTons, breakdown, householdSize) {
    const resultsDiv = document.getElementById('results');
    resultsDiv.style.display = 'block';

    document.getElementById('totalFootprint').textContent = totalTons.toFixed(2);
    document.getElementById('perPerson').textContent = perPersonTons.toFixed(2);

    const vsTarget = ((perPersonTons - SUSTAINABLE_TARGET) / SUSTAINABLE_TARGET * 100);
    const vsTargetElement = document.getElementById('vsTarget');
    if (vsTarget > 0) {
        vsTargetElement.textContent = `${vsTarget.toFixed(0)}%`;
        vsTargetElement.parentElement.querySelector('.result-unit').textContent = 'above target';
    } else {
        vsTargetElement.textContent = `${Math.abs(vsTarget).toFixed(0)}%`;
        vsTargetElement.parentElement.querySelector('.result-unit').textContent = 'below target';
    }

    const comparisonElement = document.getElementById('comparison');
    const vsAverage = ((perPersonTons / GLOBAL_AVERAGE - 1) * 100);
    if (vsAverage > 0) {
        comparisonElement.innerHTML = `${vsAverage.toFixed(0)}% above global average`;
    } else {
        comparisonElement.innerHTML = `${Math.abs(vsAverage).toFixed(0)}% below global average`;
    }

    // Create pie chart
    createBreakdownChart(breakdown);
}

// ===== CHART.JS FUNCTIONS =====
function createBreakdownChart(breakdown) {
    const ctx = document.getElementById('breakdownChart');
    if (!ctx) return;

    const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
    const textColor = isDark ? '#f5f5f5' : '#1f2937';

    const categories = [
        { name: 'Transportation', value: breakdown.transportation, color: 'hsl(142, 76%, 36%)' },
        { name: 'Home Energy', value: breakdown.energy, color: 'hsl(200, 100%, 45%)' },
        { name: 'Food & Diet', value: breakdown.food, color: 'hsl(45, 100%, 51%)' },
        { name: 'Consumption', value: breakdown.consumption, color: 'hsl(280, 70%, 50%)' },
        { name: 'Water', value: breakdown.water, color: 'hsl(190, 70%, 50%)' },
        { name: 'Waste', value: breakdown.waste, color: 'hsl(0, 70%, 50%)' },
        { name: 'Clothing', value: breakdown.clothing, color: 'hsl(300, 70%, 50%)' },
        { name: 'Pets', value: breakdown.pets, color: 'hsl(30, 70%, 50%)' },
        { name: 'Digital', value: breakdown.digital, color: 'hsl(220, 70%, 50%)' }
    ].filter(cat => cat.value > 0);

    if (breakdownChartInstance) {
        breakdownChartInstance.destroy();
    }

    breakdownChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: categories.map(c => c.name),
            datasets: [{
                data: categories.map(c => (c.value / 1000).toFixed(2)),
                backgroundColor: categories.map(c => c.color),
                borderWidth: 2,
                borderColor: isDark ? '#1f2937' : '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: textColor,
                        padding: 15,
                        font: { size: 12 }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            const label = context.label || '';
                            const value = context.parsed;
                            const total = context.dataset.data.reduce((a, b) => parseFloat(a) + parseFloat(b), 0);
                            const percentage = ((value / total) * 100).toFixed(1);
                            return `${label}: ${value} tons CO₂ (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

// ===== LOCAL STORAGE FUNCTIONS =====
function saveCalculation(totalTons, perPersonTons, breakdown, inputs) {
    const history = JSON.parse(localStorage.getItem('carbonHistory') || '[]');

    const calculation = {
        date: new Date().toISOString(),
        totalTons,
        perPersonTons,
        breakdown,
        inputs
    };

    history.push(calculation);

    // Keep only last 20 calculations
    if (history.length > 20) {
        history.shift();
    }

    localStorage.setItem('carbonHistory', JSON.stringify(history));
}

function displayHistory() {
    const history = JSON.parse(localStorage.getItem('carbonHistory') || '[]');

    // Filter out invalid entries
    const validHistory = history.filter(calc =>
        calc &&
        calc.perPersonTons !== null &&
        calc.perPersonTons !== undefined &&
        !isNaN(calc.perPersonTons) &&
        calc.date
    );

    if (validHistory.length === 0) {
        document.querySelector('.history-section').style.display = 'none';
        return;
    }

    document.querySelector('.history-section').style.display = 'block';

    // Create line chart
    createHistoryChart(validHistory);

    // Display history list
    const historyList = document.getElementById('historyList');
    historyList.innerHTML = validHistory.slice(-5).reverse().map(calc => {
        const date = new Date(calc.date).toLocaleDateString();
        return `
            <div class="history-item" style="padding: var(--spacing-sm); margin-bottom: var(--spacing-sm); background: var(--color-bg); border-radius: var(--radius-md); border: 1px solid var(--color-border);">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <span style="color: var(--color-text-secondary);">${date}</span>
                    <span style="font-weight: 700; color: var(--color-primary-light);">${calc.perPersonTons.toFixed(2)} tons CO₂</span>
                </div>
            </div>
        `;
    }).join('');
}

function createHistoryChart(history) {
    const ctx = document.getElementById('historyChart');
    if (!ctx || history.length === 0) return;

    const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
    const textColor = isDark ? '#f5f5f5' : '#1f2937';
    const gridColor = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';

    if (historyChartInstance) {
        historyChartInstance.destroy();
    }

    historyChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: history.map(h => new Date(h.date).toLocaleDateString()),
            datasets: [{
                label: 'Carbon Footprint (tons CO₂/year)',
                data: history.map(h => h.perPersonTons),
                borderColor: 'hsl(142, 76%, 36%)',
                backgroundColor: 'hsla(142, 76%, 36%, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    labels: { color: textColor }
                }
            },
            scales: {
                x: {
                    ticks: { color: textColor },
                    grid: { color: gridColor }
                },
                y: {
                    ticks: { color: textColor },
                    grid: { color: gridColor },
                    beginAtZero: true
                }
            }
        }
    });
}

function clearHistory() {
    if (confirm('Are you sure you want to clear all calculation history?')) {
        localStorage.removeItem('carbonHistory');
        document.querySelector('.history-section').style.display = 'none';
        if (historyChartInstance) {
            historyChartInstance.destroy();
            historyChartInstance = null;
        }
    }
}

// ===== RECOMMENDATIONS (Enhanced) =====
function generateRecommendations(breakdown, inputs, perPersonTons) {
    const recommendationsDiv = document.getElementById('recommendations');
    const recommendations = [];

    let impactLevel = 'low';
    let impactClass = 'impact-low';
    let impactMessage = 'Great job! Your footprint is below the sustainable target.';

    if (perPersonTons > SUSTAINABLE_TARGET && perPersonTons <= GLOBAL_AVERAGE) {
        impactLevel = 'medium';
        impactClass = 'impact-medium';
        impactMessage = 'Your footprint is moderate. Small changes can make a big difference.';
    } else if (perPersonTons > GLOBAL_AVERAGE && perPersonTons <= GLOBAL_AVERAGE * 1.5) {
        impactLevel = 'high';
        impactClass = 'impact-high';
        impactMessage = 'Your footprint is above average. Focus on the recommendations below.';
    } else if (perPersonTons > GLOBAL_AVERAGE * 1.5) {
        impactLevel = 'very-high';
        impactClass = 'impact-very-high';
        impactMessage = 'Your footprint is significantly high. Immediate action recommended.';
    }

    // Transportation
    if (inputs.carMiles > 16093) {
        recommendations.push({
            title: 'Reduce Car Usage',
            description: `You drive ${inputs.carMiles.toLocaleString()} km/year. Consider carpooling, public transit, or working from home 2 days/week.`,
            impact: `Save up to ${(inputs.carMiles * 0.4 / inputs.carEfficiency * EMISSION_FACTORS.CAR_PER_LITER / 1000).toFixed(2)} tons CO₂/year`
        });
    }

    // Energy
    if (inputs.electricity > 900) {
        recommendations.push({
            title: 'Reduce Electricity Usage',
            description: `You use ${inputs.electricity} kWh/month. Switch to LED bulbs, use programmable thermostats, and unplug devices.`,
            impact: `Save up to ${(inputs.electricity * 12 * 0.25 * EMISSION_FACTORS.ELECTRICITY_PER_KWH / 1000).toFixed(2)} tons CO₂/year`
        });
    }

    // Water
    if (inputs.waterUsage > 15000) {
        recommendations.push({
            title: 'Reduce Water Consumption',
            description: `You use ${inputs.waterUsage} L/month. Fix leaks, take shorter showers, and install low-flow fixtures.`,
            impact: `Save up to ${((inputs.waterUsage - 15000) * 12 / 1000 * EMISSION_FACTORS.WATER_PER_1000L * EMISSION_FACTORS.WATER_HEATING[inputs.waterHeating] / 1000).toFixed(2)} tons CO₂/year`
        });
    }

    // Waste
    if (inputs.plasticWaste > 2) {
        recommendations.push({
            title: 'Reduce Plastic Waste',
            description: `You generate ${inputs.plasticWaste} kg/week of plastic waste. Use reusable bags, bottles, and containers.`,
            impact: `Save up to ${(inputs.plasticWaste * 52 * 0.5 * EMISSION_FACTORS.PLASTIC_PER_KG / 1000).toFixed(2)} tons CO₂/year`
        });
    }

    // Clothing
    if (inputs.clothingPurchases > 2) {
        recommendations.push({
            title: 'Buy Less Clothing',
            description: `You buy ${inputs.clothingPurchases} items/month. Choose quality over quantity and consider secondhand options.`,
            impact: `Save up to ${(inputs.clothingPurchases * 12 * 0.5 * EMISSION_FACTORS.CLOTHING_PER_ITEM[inputs.fashionType] / 1000).toFixed(2)} tons CO₂/year`
        });
    }

    // Digital
    if (inputs.streamingHours > 3) {
        recommendations.push({
            title: 'Reduce Streaming',
            description: `You stream ${inputs.streamingHours} hours/day. Download content for offline viewing and reduce video quality.`,
            impact: `Save up to ${(inputs.streamingHours * 365 * 0.5 * EMISSION_FACTORS.STREAMING_PER_HOUR / 1000).toFixed(2)} tons CO₂/year`
        });
    }

    recommendations.sort((a, b) => {
        const impactA = parseFloat(a.impact.match(/[\d.]+/)[0]);
        const impactB = parseFloat(b.impact.match(/[\d.]+/)[0]);
        return impactB - impactA;
    });

    recommendationsDiv.innerHTML = `
        <h3>Personalized Recommendations</h3>
        <div class="impact-level ${impactClass}">
            Impact Level: ${impactLevel.toUpperCase().replace('-', ' ')}
        </div>
        <p style="margin-bottom: var(--spacing-lg); color: var(--color-text-secondary);">
            ${impactMessage}
        </p>
        <div class="recommendation-grid">
            ${recommendations.slice(0, 6).map(rec => `
                <div class="recommendation-card">
                    <h4>${rec.title}</h4>
                    <p>${rec.description}</p>
                    <div class="recommendation-impact">💚 ${rec.impact}</div>
                </div>
            `).join('')}
        </div>
        ${recommendations.length === 0 ? `
            <div class="recommendation-card">
                <h4>Excellent Work!</h4>
                <p>Your carbon footprint is already very low. Continue your sustainable practices and inspire others!</p>
            </div>
        ` : ''}
    `;
}

// ===== RESET CALCULATOR =====
function resetCalculator() {
    document.getElementById('results').style.display = 'none';
    window.scrollTo({ top: document.getElementById('calculator').offsetTop - 100, behavior: 'smooth' });
}

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
    // Load saved theme
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);

    // Load history on page load
    displayHistory();

    // Smooth scroll for navigation
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    // Update active nav link on scroll
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            if (window.pageYOffset >= sectionTop - 200) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });
});
