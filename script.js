// ===== CARBON FOOTPRINT CALCULATOR - INDIAN CONTEXT ENHANCED =====

// Emission factors (kg CO2 per unit)
const EMISSION_FACTORS = {
    // Transportation
    CAR_PER_LITER: 2.30,
    BIKE_PER_KM: 0.04, // Efficient 2-wheelers
    AUTO_PER_KM: 0.06, // Auto Rickshaws
    SHORT_FLIGHT: 200,
    LONG_FLIGHT: 1100,
    PUBLIC_TRANSIT_PER_KM: 0.05, // Efficient Metro/Bus networks

    // Energy
    ELECTRICITY_PER_KWH: 0.82, // India specific grid avg
    NATURAL_GAS_PER_THERM: 5.3,

    // Food
    DIET: {
        'meat-heavy': 2800,
        'average': 2200,
        'indian-veg': 1600, // Vegetarian but heavy dairy
        'low-meat': 1500,
        'vegetarian': 1400,
        'vegan': 1000
    },
    FOOD_WASTE: {
        'high': 1.3,
        'average': 1.15,
        'low': 1.0
    },

    // Consumption
    SHOPPING_PER_8300: 25,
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
    // Bathing Impact Multipliers (relative to avg shower)
    BATH_METHOD: {
        'bucket': 0.4, // Uses ~20L
        'shower': 1.0, // Uses ~50-60L
        'long-shower': 2.0 // Uses ~100L+
    },

    // Waste
    PLASTIC_PER_KG: 6.0,
    EWASTE_PER_DEVICE: 80,

    // Clothing
    CLOTHING_PER_ITEM: {
        'fast': 20,
        'average': 12,
        'sustainable': 4
    },

    // Pets
    PET_ANNUAL: {
        'none': 0,
        'small': 250,
        'medium': 700,
        'large': 2200
    },

    // Digital
    STREAMING_PER_HOUR: 0.05,
    CLOUD_STORAGE_PER_GB: 0.2,
    DEVICE_ANNUAL: 45
};

const GLOBAL_AVERAGE = 4.8;
const INDIAN_AVERAGE = 2.5; // Indian Reference
const SUSTAINABLE_TARGET = 1.5;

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
        carEfficiency: parseFloat(document.getElementById('carEfficiency').value) || 12,
        motorbike: parseFloat(document.getElementById('motorbike').value) || 0,
        autoRickshaw: parseFloat(document.getElementById('autoRickshaw').value) || 0,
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
        // No explicit liters input for simple mode, can estimate or use if provided
        // We will default to avg per person based on bath method if input 0
        waterUsage: 0, // Calculated below
        bathMethod: document.getElementById('bathMethod').value,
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

    // calculate water usage based on method if not provided manually (optional enhancement for accuracy)
    let dailyWater = 135; // Indian Urban Avg Liters/Day
    if (inputs.bathMethod === 'bucket') dailyWater = 100;
    if (inputs.bathMethod === 'long-shower') dailyWater = 200;
    inputs.waterUsage = dailyWater * 30; // Monthly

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
    renderBadge(perPersonTons); // Show gamification badge

    // Update history display
    displayHistory();

    // Scroll to results
    document.getElementById('results').scrollIntoView({ behavior: 'smooth' });
}

// ===== CALCULATION FUNCTIONS =====
function calculateTransportation(inputs) {
    const carEmissions = (inputs.carMiles / inputs.carEfficiency) * EMISSION_FACTORS.CAR_PER_LITER;
    const bikeEmissions = inputs.motorbike * EMISSION_FACTORS.BIKE_PER_KM;
    const autoEmissions = inputs.autoRickshaw * EMISSION_FACTORS.AUTO_PER_KM;

    const flightEmissions = (inputs.flights * EMISSION_FACTORS.SHORT_FLIGHT) +
        (inputs.longFlights * EMISSION_FACTORS.LONG_FLIGHT);
    const publicTransitEmissions = inputs.publicTransit * 52 * EMISSION_FACTORS.PUBLIC_TRANSIT_PER_KM;

    return carEmissions + bikeEmissions + autoEmissions + flightEmissions + publicTransitEmissions;
}

function calculateEnergy(inputs) {
    const electricityEmissions = inputs.electricity * 12 * EMISSION_FACTORS.ELECTRICITY_PER_KWH *
        (1 - inputs.renewableEnergy / 100);
    const gasEmissions = inputs.naturalGas * 12 * EMISSION_FACTORS.NATURAL_GAS_PER_THERM;
    return electricityEmissions + gasEmissions;
}

function calculateFood(inputs) {
    if (inputs.diet === 'none') return 0;
    const baseFoodEmissions = EMISSION_FACTORS.DIET[inputs.diet] || 0;
    const foodWasteMultiplier = inputs.foodWaste === 'none' ? 0 : (EMISSION_FACTORS.FOOD_WASTE[inputs.foodWaste] || 1);
    const localFoodReduction = 1 - (inputs.localFood / 100 * 0.15);
    return baseFoodEmissions * foodWasteMultiplier * localFoodReduction;
}

function calculateConsumption(inputs) {
    const baseConsumptionEmissions = (inputs.shopping * 12 / 8300) * EMISSION_FACTORS.SHOPPING_PER_8300;
    if (inputs.recycling === 'none') return baseConsumptionEmissions;
    const recyclingMultiplier = EMISSION_FACTORS.RECYCLING[inputs.recycling] || 1;
    return baseConsumptionEmissions * recyclingMultiplier;
}

function calculateWater(inputs) {
    // 1. Supply & Treatment Emissions
    // Factor: ~0.3 kg CO2 per cubic meter (1000L) for supply/treatment
    const waterSupplyEmissions = (inputs.waterUsage * 12 / 1000) * EMISSION_FACTORS.WATER_PER_1000L;

    // 2. Heating Emissions
    if (inputs.bathMethod === 'none' || inputs.waterHeating === 'none') return waterSupplyEmissions;

    // Assume heating is needed for bathing if not using bucket (bucket usually mixed/less)
    // Energy to heat water = Volume * TempDiff * SpecificHeat
    // Let's assume 50% of total usage is hot water for shower users, 30% for others
    let hotWaterFraction = 0.3;
    if (inputs.bathMethod === 'shower' || inputs.bathMethod === 'long-shower') {
        hotWaterFraction = 0.5;
    }

    const hotWaterVolumeLiters = inputs.waterUsage * 12 * hotWaterFraction;

    // Energy needed approx: 1 kWh heats ~30 Liters by 25-30 degree C (simplified)
    const kwhRequired = hotWaterVolumeLiters / 30;

    let heatingFactor = 0;
    if (inputs.waterHeating === 'electric') {
        heatingFactor = EMISSION_FACTORS.ELECTRICITY_PER_KWH; // ~0.82
    } else if (inputs.waterHeating === 'gas') {
        // 1 Therm approx 29.3 kWh. Factor is 5.3 kg/Therm -> ~0.18 kg/kWh
        // Gas heating efficiency is lower than electric resistance (usually), but simpler to use per kWh equivalent
        heatingFactor = 0.2;
    } else {
        heatingFactor = 0; // Solar
    }

    const heatingEmissions = kwhRequired * heatingFactor;

    return waterSupplyEmissions + heatingEmissions;
}

function calculateWaste(inputs) {
    const plasticEmissions = inputs.plasticWaste * 52 * EMISSION_FACTORS.PLASTIC_PER_KG;
    const eWasteEmissions = inputs.eWaste * EMISSION_FACTORS.EWASTE_PER_DEVICE;
    const recyclingReduction = 1 - (inputs.wasteRecycling / 100 * 0.5);
    return (plasticEmissions + eWasteEmissions) * recyclingReduction;
}

function calculateClothing(inputs) {
    if (inputs.fashionType === 'none') return 0;
    const clothingEmissions = inputs.clothingPurchases * 12 *
        (EMISSION_FACTORS.CLOTHING_PER_ITEM[inputs.fashionType] || 0);
    return clothingEmissions;
}

function calculatePets(inputs) {
    if (inputs.petType === 'none') return 0;
    return EMISSION_FACTORS.PET_ANNUAL[inputs.petType] || 0;
}

function calculateDigital(inputs) {
    const streamingEmissions = inputs.streamingHours * 365 * EMISSION_FACTORS.STREAMING_PER_HOUR;
    const cloudEmissions = inputs.cloudStorage * EMISSION_FACTORS.CLOUD_STORAGE_PER_GB;
    const deviceEmissions = inputs.devices * EMISSION_FACTORS.DEVICE_ANNUAL;
    return streamingEmissions + cloudEmissions + deviceEmissions;
}

// ===== BAMIFICATION: BADGES =====
function renderBadge(perPersonTons) {
    const container = document.getElementById('sustainabilityBadge');
    let badgeHTML = '';

    if (perPersonTons <= 1.5) {
        badgeHTML = `<div class="sustainability-badge badge-hero">🏆 Eco-Warrior (Indian Hero)</div>`;
    } else if (perPersonTons <= 2.5) {
        badgeHTML = `<div class="sustainability-badge badge-protector">🛡️ Planet Protector</div>`;
    } else if (perPersonTons <= 4.0) {
        badgeHTML = `<div class="sustainability-badge badge-neutral">⚖️ Balanced Citizen</div>`;
    } else {
        badgeHTML = `<div class="sustainability-badge badge-risk">⚠️ Carbon Risk</div>`;
    }

    container.innerHTML = badgeHTML;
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
        vsTargetElement.parentElement.querySelector('.result-unit').textContent = 'above Target';
        vsTargetElement.style.color = 'var(--color-danger, #ef4444)'; // Red for above
    } else {
        vsTargetElement.textContent = `${Math.abs(vsTarget).toFixed(0)}%`;
        vsTargetElement.parentElement.querySelector('.result-unit').textContent = 'below Target';
        vsTargetElement.style.color = 'var(--color-success, #10b981)'; // Green for below
    }

    const comparisonElement = document.getElementById('comparison');
    const vsAverage = ((perPersonTons / GLOBAL_AVERAGE - 1) * 100);
    // Showing comparison to Global Average here as secondary info
    if (vsAverage > 0) {
        comparisonElement.innerHTML = `${vsAverage.toFixed(0)}% above global avg`;
    } else {
        comparisonElement.innerHTML = `${Math.abs(vsAverage).toFixed(0)}% below global avg`;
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
    let impactMessage = 'Great job! Your footprint is low compared to the Indian Average.';

    if (perPersonTons > SUSTAINABLE_TARGET && perPersonTons <= INDIAN_AVERAGE) {
        impactLevel = 'medium';
        impactClass = 'impact-medium';
        impactMessage = 'Your footprint is moderate. Small changes can make a big difference.';
    } else if (perPersonTons > INDIAN_AVERAGE && perPersonTons <= INDIAN_AVERAGE * 1.5) {
        impactLevel = 'high';
        impactClass = 'impact-high';
        impactMessage = 'Your footprint is above the Indian Average. Focus on the recommendations below.';
    } else if (perPersonTons > INDIAN_AVERAGE * 1.5) {
        impactLevel = 'very-high';
        impactClass = 'impact-very-high';
        impactMessage = 'Your footprint is significantly high. Immediate action recommended.';
    }

    // Transportation
    if (inputs.motorbike > 5000) {
        recommendations.push({
            title: 'Optimize Two-Wheeler Use',
            description: `You drive ${inputs.motorbike.toLocaleString()} km/year. Ensure regular servicing to maintain mileage. Consider an Electric Scooter.`,
            impact: `Save up to ${(inputs.motorbike * 0.2 * EMISSION_FACTORS.BIKE_PER_KM / 1000).toFixed(2)} tons CO₂/year`
        });
    }

    if (inputs.carMiles > 10000) {
        recommendations.push({
            title: 'Shift to Public Transit',
            description: `Car usage is high. Metros and buses in India are 90% more carbon efficient per km than single-occupancy cars.`,
            impact: `Save up to ${(inputs.carMiles * 0.5 * (EMISSION_FACTORS.CAR_PER_LITER / inputs.carEfficiency - EMISSION_FACTORS.PUBLIC_TRANSIT_PER_KM) / 1000).toFixed(2)} tons CO₂/year`
        });
    }

    // Energy
    if (inputs.electricity > 300) { // Lower threshold for India
        recommendations.push({
            title: 'Reduce Electricity Usage',
            description: `You use ${inputs.electricity} kWh/month. Switch to LED bulbs (save 50%). Use natural ventilation instead of AC where possible.`,
            impact: `Save up to ${(inputs.electricity * 12 * 0.20 * EMISSION_FACTORS.ELECTRICITY_PER_KWH / 1000).toFixed(2)} tons CO₂/year`
        });
    }

    // Water
    if (inputs.bathMethod === 'shower' || inputs.bathMethod === 'long-shower') {
        recommendations.push({
            title: 'Try Bucket Baths',
            description: `Switching to a traditional bucket bath can save 40-70 liters of water per bath compared to showers.`,
            impact: `Save huge amounts of water & energy heating it.`
        });
    }

    // Waste
    if (inputs.plasticWaste > 2) {
        recommendations.push({
            title: 'Reduce Plastic Waste',
            description: `You generate ${inputs.plasticWaste} kg/week of plastic waste. Use cloth bags for market shopping.`,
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
        // Simple sort, prioritise explicit CO2 savings if available
        return 0;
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
        ${recommendations.length === 0 ? (impactLevel === 'low' ? `
            <div class="recommendation-card">
                <h4>Excellent Work!</h4>
                <p>Your carbon footprint is already very low. Continue your sustainable practices and inspire others!</p>
                <div class="recommendation-impact">💚 Keep it up!</div>
            </div>
        ` : `
            <div class="recommendation-card">
                <h4>Reduce Your Impact</h4>
                <p>Your footprint is above average, but specific recommendations were not triggered. Try checking your inputs or reducing overall consumption.</p>
                <div class="recommendation-impact">💚 Every step matters</div>
            </div>
        `) : ''}
    `;
}

// ===== PDF GENERATION =====
function generatePDFReport() {
    const element = document.getElementById('results');
    const opt = {
        margin: 1,
        filename: 'my-carbon-footprint-report.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
    };

    // Use html2pdf library
    html2pdf().set(opt).from(element).save();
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

    // Initialize Tracker
    initTracker();
});

// ===== DAILY TRACKER SYSTEM =====
function initTracker() {
    const today = new Date().toDateString();
    const lastTracked = localStorage.getItem('lastTrackedDate');
    let streak = parseInt(localStorage.getItem('trackerStreak') || '0');

    // Reset if new day
    if (lastTracked !== today) {
        // Check if streak is broken (missed yesterday)
        if (lastTracked) {
            const lastDate = new Date(lastTracked);
            const diffTime = Math.abs(new Date(today) - lastDate);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            if (diffDays > 1) {
                streak = 0; // Streak broken
            }
        }

        // Clear checkboxes for new day
        document.querySelectorAll('.habit-item input').forEach(cb => cb.checked = false);
        localStorage.setItem('dailyHabits', JSON.stringify({}));
    } else {
        // Load today's progress
        const habits = JSON.parse(localStorage.getItem('dailyHabits') || '{}');
        Object.keys(habits).forEach(id => {
            const el = document.getElementById(id);
            if (el) el.checked = habits[id];
        });
    }

    // Update UI
    document.getElementById('trackerDate').textContent = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
    document.getElementById('streakCount').textContent = streak;
    updateTracker(false); // Calc total without saving date yet
}

function updateTracker(saveDate = true) {
    const habits = {
        'habit-transport': 2.5,
        'habit-veg': 1.5,
        'habit-energy': 3.0,
        'habit-plastic': 0.1,
        'habit-water': 0.5 // Converted water to CO2 equiv roughly
    };

    let totalSaved = 0;
    const habitState = {};
    let anyChecked = false;

    Object.keys(habits).forEach(id => {
        const el = document.getElementById(id);
        if (el && el.checked) {
            totalSaved += habits[id];
            habitState[id] = true;
            anyChecked = true;
        }
    });

    document.getElementById('dailySaved').textContent = totalSaved.toFixed(1);

    // Save State
    localStorage.setItem('dailyHabits', JSON.stringify(habitState));

    if (saveDate && anyChecked) {
        const today = new Date().toDateString();
        const lastTracked = localStorage.getItem('lastTrackedDate');

        // If first time tracking today, increment streak
        if (lastTracked !== today) {
            let streak = parseInt(localStorage.getItem('trackerStreak') || '0');
            streak++;
            localStorage.setItem('trackerStreak', streak);
            localStorage.setItem('lastTrackedDate', today);

            // Animate badge
            const badge = document.querySelector('.streak-badge');
            badge.style.transform = 'scale(1.2)';
            setTimeout(() => badge.style.transform = 'scale(1)', 300);
            document.getElementById('streakCount').textContent = streak;
        }
    }
}

// ===== EVENT CALCULATOR =====
function calculateEventFootprint() {
    const guests = parseFloat(document.getElementById('eventGuests').value) || 0;
    const foodType = document.getElementById('eventFood').value;
    const genHours = parseFloat(document.getElementById('eventGenHours').value) || 0;

    // Factors
    const foodFactors = {
        'veg': 0.8,   // kg CO2 per plate
        'mix': 1.8,
        'rich': 3.5
    };

    // Emissions
    const foodEmissions = guests * foodFactors[foodType];
    const genEmissions = genHours * 15; // Approx 15kg CO2 per hour for industrial gen
    const transportEmissions = guests * 4; // Avg 4kg per guest (travel)
    const wasteEmissions = guests * 0.5; // Food waste/disposables

    const total = (foodEmissions + genEmissions + transportEmissions + wasteEmissions) / 1000; // tons

    const resultDiv = document.getElementById('eventResult');
    resultDiv.style.display = 'block';

    // Animate Value
    animateValue(document.getElementById('eventCo2'), 0, total, 1000);
}

// ===== SOLAR ROI ESTIMATOR =====
function calculateSolarROI() {
    const bill = parseFloat(document.getElementById('solarBill').value) || 0;

    if (bill === 0) return;

    // Assumptions for India
    const unitRate = 8; // Rs per unit
    const monthlyUnits = bill / unitRate;
    const yearlyUnits = monthlyUnits * 12;

    // Solar Potential
    const systemSize = yearlyUnits / 1400; // 1kW generates ~1400 units
    const annualSavings = yearlyUnits * unitRate;
    const co2Saved = (yearlyUnits * 0.82) / 1000; // 0.82 kg/kWh grid intentisty

    const resultDiv = document.getElementById('solarResult');
    resultDiv.style.display = 'block';

    document.getElementById('solarSavings').textContent = '₹' + Math.round(annualSavings).toLocaleString('en-IN');
    document.getElementById('solarCo2').textContent = co2Saved.toFixed(2);
}

function animateValue(obj, start, end, duration) {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        obj.innerHTML = (progress * (end - start) + start).toFixed(2);
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}

