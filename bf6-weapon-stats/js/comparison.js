/**
 * Comparison Module
 * Handles weapon comparison functionality
 */

const Comparison = {
    weapon1: null,
    weapon2: null,
    radarChart: null,
    ttkChart: null,

    /**
     * Initialize comparison module
     */
    init() {
        this.populateSelects();
        this.bindEvents();
    },

    /**
     * Populate weapon select dropdowns
     */
    populateSelects() {
        const weapons = DataLoader.getWeapons();
        const select1 = document.getElementById('weapon1Select');
        const select2 = document.getElementById('weapon2Select');

        if (!select1 || !select2) return;

        // Group weapons by category
        const grouped = {};
        weapons.forEach(w => {
            if (!grouped[w.category]) {
                grouped[w.category] = [];
            }
            grouped[w.category].push(w);
        });

        const optionsHtml = Object.keys(grouped).sort().map(category => `
            <optgroup label="${category}">
                ${grouped[category].map(w => `<option value="${w.id}">${w.name}</option>`).join('')}
            </optgroup>
        `).join('');

        select1.innerHTML = `<option value="">Select a weapon...</option>${optionsHtml}`;
        select2.innerHTML = `<option value="">Select a weapon...</option>${optionsHtml}`;
    },

    /**
     * Bind event listeners
     */
    bindEvents() {
        document.getElementById('weapon1Select')?.addEventListener('change', (e) => {
            this.weapon1 = e.target.value ? DataLoader.getWeaponById(e.target.value) : null;
            this.updateComparison();
        });

        document.getElementById('weapon2Select')?.addEventListener('change', (e) => {
            this.weapon2 = e.target.value ? DataLoader.getWeaponById(e.target.value) : null;
            this.updateComparison();
        });
    },

    /**
     * Update comparison display
     */
    updateComparison() {
        this.renderComparisonTable();
        this.renderRadarChart();
        this.renderTTKChart();
    },

    /**
     * Render comparison table
     */
    renderComparisonTable() {
        const container = document.getElementById('comparisonResults');
        if (!container) return;

        if (!this.weapon1 || !this.weapon2) {
            container.innerHTML = '<p class="placeholder">Select two weapons to compare</p>';
            return;
        }

        const stats = [
            { key: 'damage', label: 'Base Damage', getValue: (w) => w.stats.damage?.base, lowerBetter: false },
            { key: 'rateOfFire', label: 'Rate of Fire (RPM)', getValue: (w) => w.stats.rateOfFire, lowerBetter: false },
            { key: 'magazineSize', label: 'Magazine Size', getValue: (w) => w.stats.magazineSize, lowerBetter: false },
            { key: 'bulletVelocity', label: 'Bullet Velocity (m/s)', getValue: (w) => w.stats.bulletVelocity, lowerBetter: false },
            { key: 'ttk0m', label: 'TTK @ 0m (ms)', getValue: (w) => w.stats.timeToKill?.['0m'], lowerBetter: true },
            { key: 'ttk20m', label: 'TTK @ 20m (ms)', getValue: (w) => w.stats.timeToKill?.['20m'], lowerBetter: true },
            { key: 'ttk35m', label: 'TTK @ 35m (ms)', getValue: (w) => w.stats.timeToKill?.['35m'], lowerBetter: true },
            { key: 'reloadTactical', label: 'Tactical Reload (s)', getValue: (w) => w.stats.reloadTime?.tactical, lowerBetter: true },
            { key: 'reloadEmpty', label: 'Empty Reload (s)', getValue: (w) => w.stats.reloadTime?.empty, lowerBetter: true },
            { key: 'control', label: 'Control', getValue: (w) => w.stats.control, lowerBetter: false },
            { key: 'precision', label: 'Precision', getValue: (w) => w.stats.precision, lowerBetter: false },
            { key: 'mobility', label: 'Mobility', getValue: (w) => w.stats.mobility, lowerBetter: false }
        ];

        let html = `
            <div class="comparison-header" style="display: contents;">
                <div style="font-weight: 600; color: var(--accent-primary); text-align: right; padding: 10px;">${this.weapon1.name}</div>
                <div style="text-align: center; padding: 10px;">Stat</div>
                <div style="font-weight: 600; color: var(--accent-info); padding: 10px;">${this.weapon2.name}</div>
            </div>
        `;

        stats.forEach(stat => {
            const val1 = stat.getValue(this.weapon1);
            const val2 = stat.getValue(this.weapon2);

            let class1 = '', class2 = '';

            if (val1 !== 'TBD' && val2 !== 'TBD' && val1 !== undefined && val2 !== undefined) {
                if (stat.lowerBetter) {
                    if (val1 < val2) { class1 = 'winner'; class2 = 'loser'; }
                    else if (val2 < val1) { class1 = 'loser'; class2 = 'winner'; }
                } else {
                    if (val1 > val2) { class1 = 'winner'; class2 = 'loser'; }
                    else if (val2 > val1) { class1 = 'loser'; class2 = 'winner'; }
                }
            }

            const formatVal = (v) => v === 'TBD' || v === undefined ? 'TBD' : v;

            html += `
                <div class="comparison-stat">
                    <div class="stat-value-1 ${class1}">${formatVal(val1)}</div>
                    <div class="stat-name">${stat.label}</div>
                    <div class="stat-value-2 ${class2}">${formatVal(val2)}</div>
                </div>
            `;
        });

        container.innerHTML = html;
    },

    /**
     * Render radar chart comparison
     */
    renderRadarChart() {
        const ctx = document.getElementById('comparisonRadar');
        if (!ctx) return;

        // Destroy existing chart
        if (this.radarChart) {
            this.radarChart.destroy();
        }

        if (!this.weapon1 || !this.weapon2) {
            return;
        }

        // Normalize values to 0-100 scale for radar chart
        const normalizeValue = (value, min, max) => {
            if (value === 'TBD' || value === undefined) return 0;
            return Math.round(((value - min) / (max - min)) * 100);
        };

        const labels = ['Damage', 'Fire Rate', 'Magazine', 'Velocity', 'Control', 'Precision', 'Mobility'];

        const data1 = [
            normalizeValue(this.weapon1.stats.damage?.base, 0, 100),
            normalizeValue(this.weapon1.stats.rateOfFire, 0, 1200),
            normalizeValue(this.weapon1.stats.magazineSize, 0, 100),
            normalizeValue(this.weapon1.stats.bulletVelocity, 0, 1000),
            normalizeValue(this.weapon1.stats.control, 0, 100),
            normalizeValue(this.weapon1.stats.precision, 0, 100),
            normalizeValue(this.weapon1.stats.mobility, 0, 100)
        ];

        const data2 = [
            normalizeValue(this.weapon2.stats.damage?.base, 0, 100),
            normalizeValue(this.weapon2.stats.rateOfFire, 0, 1200),
            normalizeValue(this.weapon2.stats.magazineSize, 0, 100),
            normalizeValue(this.weapon2.stats.bulletVelocity, 0, 1000),
            normalizeValue(this.weapon2.stats.control, 0, 100),
            normalizeValue(this.weapon2.stats.precision, 0, 100),
            normalizeValue(this.weapon2.stats.mobility, 0, 100)
        ];

        this.radarChart = new Chart(ctx, {
            type: 'radar',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: this.weapon1.name,
                        data: data1,
                        borderColor: '#ff6b35',
                        backgroundColor: 'rgba(255, 107, 53, 0.2)',
                        pointBackgroundColor: '#ff6b35',
                        pointBorderColor: '#fff',
                        pointHoverBackgroundColor: '#fff',
                        pointHoverBorderColor: '#ff6b35'
                    },
                    {
                        label: this.weapon2.name,
                        data: data2,
                        borderColor: '#60a5fa',
                        backgroundColor: 'rgba(96, 165, 250, 0.2)',
                        pointBackgroundColor: '#60a5fa',
                        pointBorderColor: '#fff',
                        pointHoverBackgroundColor: '#fff',
                        pointHoverBorderColor: '#60a5fa'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'top',
                        labels: {
                            color: '#a0a0b0'
                        }
                    }
                },
                scales: {
                    r: {
                        angleLines: {
                            color: '#2a2a3a'
                        },
                        grid: {
                            color: '#2a2a3a'
                        },
                        pointLabels: {
                            color: '#a0a0b0'
                        },
                        ticks: {
                            color: '#606070',
                            backdropColor: 'transparent'
                        },
                        suggestedMin: 0,
                        suggestedMax: 100
                    }
                }
            }
        });
    },

    /**
     * Render TTK comparison chart
     */
    renderTTKChart() {
        const ctx = document.getElementById('ttkChart');
        if (!ctx) return;

        // Destroy existing chart
        if (this.ttkChart) {
            this.ttkChart.destroy();
        }

        if (!this.weapon1 || !this.weapon2) {
            return;
        }

        const ranges = ['0m', '20m', '35m', '75m'];

        const getTTKValues = (weapon) => {
            return ranges.map(r => {
                const val = weapon.stats.timeToKill?.[r];
                return val === 'TBD' || val === undefined ? null : val;
            });
        };

        this.ttkChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ranges,
                datasets: [
                    {
                        label: this.weapon1.name,
                        data: getTTKValues(this.weapon1),
                        backgroundColor: 'rgba(255, 107, 53, 0.8)',
                        borderColor: '#ff6b35',
                        borderWidth: 1
                    },
                    {
                        label: this.weapon2.name,
                        data: getTTKValues(this.weapon2),
                        backgroundColor: 'rgba(96, 165, 250, 0.8)',
                        borderColor: '#60a5fa',
                        borderWidth: 1
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'top',
                        labels: {
                            color: '#a0a0b0'
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: (context) => {
                                const value = context.raw;
                                return value !== null ? `${context.dataset.label}: ${value}ms` : 'TBD';
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: 'Range',
                            color: '#a0a0b0'
                        },
                        grid: {
                            color: '#2a2a3a'
                        },
                        ticks: {
                            color: '#a0a0b0'
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'Time to Kill (ms)',
                            color: '#a0a0b0'
                        },
                        grid: {
                            color: '#2a2a3a'
                        },
                        ticks: {
                            color: '#a0a0b0'
                        },
                        beginAtZero: true
                    }
                }
            }
        });
    }
};

// Export for use in other modules
window.Comparison = Comparison;
