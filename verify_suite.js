
(function runVerificationSuite() {
    console.log("Starting Carbon Footprint Calculator Verification Suite...");

    const testCases = [
        {
            name: "1. Average User (Defaults)",
            inputs: {
                carMiles: 0,
                motorbike: 5000,
                autoRickshaw: 1000,
                flights: 0,
                longFlights: 0,
                publicTransit: 0,
                electricity: 900,
                naturalGas: 40,
                renewableEnergy: 0,
                diet: 'average',
                localFood: 0,
                foodWaste: 'average',
                shopping: 10000,
                recycling: 'some',
                householdSize: 4,
                bathMethod: 'bucket',
                waterHeating: 'electric',
                plasticWaste: 1,
                eWaste: 1,
                wasteRecycling: 50,
                clothingPurchases: 2,
                fashionType: 'average',
                petType: 'none',
                streamingHours: 2,
                cloudStorage: 50,
                devices: 2
            },
            // Expected values are approximate estimates based on formulas
            // We mainly check for anomalies or NaNs
        },
        {
            name: "2. Eco Warrior (Minimal)",
            inputs: {
                carMiles: 0,
                motorbike: 0,
                electricity: 100,
                naturalGas: 0,
                diet: 'vegan',
                shopping: 1000,
                recycling: 'all',
                householdSize: 1,
                bathMethod: 'bucket',
                waterHeating: 'solar',
                plasticWaste: 0,
                eWaste: 0,
                clothingPurchases: 0,
                streamingHours: 0,
                devices: 1
            }
        },
        {
            name: "3. High Flyer (Max Transport)",
            inputs: {
                carMiles: 20000,
                flights: 10,
                longFlights: 5,
                diet: 'meat-heavy',
                electricity: 2000,
                householdSize: 1
            }
        },
        {
            name: "4. Water Usage Check",
            inputs: {
                // Isolate Water
                electricity: 0, naturalGas: 0, shopping: 0, carMiles: 0,
                bathMethod: 'long-shower',
                waterHeating: 'electric'
            }
        },
        {
            name: "5. Kitchen Sink (All Inputs)",
            inputs: {
                carMiles: 1000, carEfficiency: 10, motorbike: 1000, autoRickshaw: 500,
                flights: 2, longFlights: 1, publicTransit: 1000,
                electricity: 500, naturalGas: 50, renewableEnergy: 20,
                diet: 'meat-heavy', localFood: 50, foodWaste: 'low',
                shopping: 5000, recycling: 'most', householdSize: 2,
                bathMethod: 'shower', waterHeating: 'electric',
                plasticWaste: 5, eWaste: 2, wasteRecycling: 25,
                clothingPurchases: 5, fashionType: 'fast',
                petType: 'medium', petFood: 'premium',
                streamingHours: 10, cloudStorage: 100, devices: 3
            }
        }
    ];

    const results = [];

    async function runTest(testCase) {
        console.log(`Running Test: ${testCase.name}`);

        // Reset form
        document.querySelectorAll('input, select').forEach(el => {
            if (el.type === 'number') el.value = 0;
            // Select defaults? easier to just set explicit values
        });

        // Set Inputs
        for (const [id, value] of Object.entries(testCase.inputs)) {
            const el = document.getElementById(id);
            if (el) {
                el.value = value;
                el.dispatchEvent(new Event('change'));
            } else {
                console.warn(`Input element not found: ${id}`);
            }
        }

        // Click Calculate
        try {
            document.querySelector('button.btn-calculate').click();
            await new Promise(r => setTimeout(r, 500)); // Wait for animation/render

            // Capture Result
            const total = parseFloat(document.getElementById('totalFootprint').textContent);
            const perPerson = parseFloat(document.getElementById('perPerson').textContent);

            // Validate
            let status = 'PASS';
            let remarks = [];

            if (isNaN(total) || isNaN(perPerson)) {
                status = 'FAIL';
                remarks.push('Result is NaN');
            }
            if (total < 0) {
                status = 'FAIL';
                remarks.push('Negative footprint');
            }

            // Specific Logic Checks based on inputs
            if (testCase.name.includes("High Flyer") && total < 10) {
                status = 'WARN';
                remarks.push('Total seems low for high flyer inputs');
            }

            results.push({
                test: testCase.name,
                status,
                totalTons: total,
                perPersonTons: perPerson,
                remarks: remarks.join(', ')
            });

        } catch (e) {
            results.push({
                test: testCase.name,
                status: 'ERROR',
                remarks: e.message
            });
        }
    }

    // Sequence runner
    (async () => {
        for (const test of testCases) {
            await runTest(test);
        }
        console.table(results);
        // Expose results for text retrieval
        window.VERIFICATION_RESULTS = JSON.stringify(results, null, 2);
    })();
})();
