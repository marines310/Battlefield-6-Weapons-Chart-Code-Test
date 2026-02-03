/**
 * Charts Module
 * Handles visualization of weapon statistics
 */

const Charts = {
    damageRpmChart: null,
    ttkRangeChart: null,
    velocityChart: null,
    magReloadChart: null,

    // Category colors
    categoryColors: {
        'Assault Rifle': '#ff6b35',
        'Carbine': '#f7c45f',
        'SMG': '#4ade80',
        'LMG': '#60a5fa',
        'DMR': '#a78bfa',
        'Sniper Rifle': '#f472b6',
        'Shotgun': '#fb923c',
        'Pistol': '#94a3b8'
    },

    /**
     * Initialize all charts
     */
    init() {
        this.renderDamageRpmChart();
        this.renderTTKRangeChart();
        this.renderVelocityChart();
        this.renderMagReloadChart();
    },

    /**
     * Render Damage vs Rate of Fire scatter chart
     */
    renderDamageRpmChart() {
        const ctx = document.getElementById('damageRpmChart');
        if (!ctx) return;

        if (this.damageRpmChart) {
            this.damageRpmChart.destroy();
        }

        const weapons = DataLoader.getWeapons();
        const categories = DataLoader.getCategories();

        const datasets = categories.map(category => {
            const categoryWeapons = weapons.filter(w => w.category === category);
            return {
                label: category,
                data: categoryWeapons
                    .filter(w => w.stats.damage?.base && w.stats.rateOfFire)
                    .map(w => ({
                        x: w.stats.rateOfFire,
                        y: w.stats.damage.base,
                        name: w.name
                    })),
                backgroundColor: this.categoryColors[category] || '#666',
                borderColor: this.categoryColors[category] || '#666',
                pointRadius: 8,
                pointHoverRadius: 12
            };
        });

        this.damageRpmChart = new Chart(ctx, {
            type: 'scatter',
            data: { datasets },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'top',
                        labels: { color: '#a0a0b0' }
                    },
                    tooltip: {
                        callbacks: {
                            label: (context) => {
                                const point = context.raw;
                                return `${point.name}: ${point.y} DMG @ ${point.x} RPM`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        title: { display: true, text: 'Rate of Fire (RPM)', color: '#a0a0b0' },
                        grid: { color: '#2a2a3a' },
                        ticks: { color: '#a0a0b0' }
                    },
                    y: {
                        title: { display: true, text: 'Base Damage', color: '#a0a0b0' },
                        grid: { color: '#2a2a3a' },
                        ticks: { color: '#a0a0b0' }
                    }
                }
            }
        });
    },

    /**
     * Render TTK by Range line chart
     */
    renderTTKRangeChart() {
        const ctx = document.getElementById('ttkRangeChart');
        if (!ctx) return;

        if (this.ttkRangeChart) {
            this.ttkRangeChart.destroy();
        }

        const weapons = DataLoader.getWeapons();
        const ranges = ['0m', '20m', '35m', '75m'];

        // Get top 10 weapons by TTK at 0m
        const sortedWeapons = weapons
            .filter(w => w.stats.timeToKill?.['0m'] && w.stats.timeToKill['0m'] !== 'TBD')
            .sort((a, b) => a.stats.timeToKill['0m'] - b.stats.timeToKill['0m'])
            .slice(0, 10);

        const datasets = sortedWeapons.map((weapon, index) => {
            const hue = (index * 36) % 360;
            const color = `hsl(${hue}, 70%, 60%)`;

            return {
                label: weapon.name,
                data: ranges.map(r => {
                    const val = weapon.stats.timeToKill?.[r];
                    return val === 'TBD' || val === undefined ? null : val;
                }),
                borderColor: color,
                backgroundColor: 'transparent',
                tension: 0.3,
                pointRadius: 4,
                pointBackgroundColor: color
            };
        });

        this.ttkRangeChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ranges,
                datasets
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'right',
                        labels: { color: '#a0a0b0', boxWidth: 15, font: { size: 10 } }
                    },
                    tooltip: {
                        callbacks: {
                            label: (context) => `${context.dataset.label}: ${context.raw}ms`
                        }
                    }
                },
                scales: {
                    x: {
                        title: { display: true, text: 'Range', color: '#a0a0b0' },
                        grid: { color: '#2a2a3a' },
                        ticks: { color: '#a0a0b0' }
                    },
                    y: {
                        title: { display: true, text: 'Time to Kill (ms)', color: '#a0a0b0' },
                        grid: { color: '#2a2a3a' },
                        ticks: { color: '#a0a0b0' },
                        beginAtZero: true
                    }
                }
            }
        });
    },

    /**
     * Render Bullet Velocity by Category bar chart
     */
    renderVelocityChart() {
        const ctx = document.getElementById('velocityChart');
        if (!ctx) return;

        if (this.velocityChart) {
            this.velocityChart.destroy();
        }

        const weapons = DataLoader.getWeapons();
        const categories = DataLoader.getCategories();

        // Calculate average velocity per category
        const categoryData = categories.map(category => {
            const categoryWeapons = weapons.filter(w =>
                w.category === category &&
                w.stats.bulletVelocity &&
                w.stats.bulletVelocity !== 'TBD'
            );

            if (categoryWeapons.length === 0) return { category, avg: 0, min: 0, max: 0 };

            const velocities = categoryWeapons.map(w => w.stats.bulletVelocity);
            const avg = velocities.reduce((a, b) => a + b, 0) / velocities.length;
            const min = Math.min(...velocities);
            const max = Math.max(...velocities);

            return { category, avg: Math.round(avg), min, max };
        }).filter(d => d.avg > 0);

        this.velocityChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: categoryData.map(d => d.category),
                datasets: [{
                    label: 'Average Velocity (m/s)',
                    data: categoryData.map(d => d.avg),
                    backgroundColor: categoryData.map(d => this.categoryColors[d.category] + 'cc'),
                    borderColor: categoryData.map(d => this.categoryColors[d.category]),
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            afterLabel: (context) => {
                                const data = categoryData[context.dataIndex];
                                return `Range: ${data.min} - ${data.max} m/s`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        grid: { color: '#2a2a3a' },
                        ticks: { color: '#a0a0b0', maxRotation: 45 }
                    },
                    y: {
                        title: { display: true, text: 'Velocity (m/s)', color: '#a0a0b0' },
                        grid: { color: '#2a2a3a' },
                        ticks: { color: '#a0a0b0' },
                        beginAtZero: true
                    }
                }
            }
        });
    },

    /**
     * Render Magazine Size vs Reload Time scatter chart
     */
    renderMagReloadChart() {
        const ctx = document.getElementById('magReloadChart');
        if (!ctx) return;

        if (this.magReloadChart) {
            this.magReloadChart.destroy();
        }

        const weapons = DataLoader.getWeapons();
        const categories = DataLoader.getCategories();

        const datasets = categories.map(category => {
            const categoryWeapons = weapons.filter(w => w.category === category);
            return {
                label: category,
                data: categoryWeapons
                    .filter(w =>
                        w.stats.magazineSize &&
                        w.stats.reloadTime?.tactical &&
                        w.stats.reloadTime.tactical !== 'TBD'
                    )
                    .map(w => ({
                        x: w.stats.magazineSize,
                        y: w.stats.reloadTime.tactical,
                        name: w.name
                    })),
                backgroundColor: this.categoryColors[category] || '#666',
                borderColor: this.categoryColors[category] || '#666',
                pointRadius: 8,
                pointHoverRadius: 12
            };
        });

        this.magReloadChart = new Chart(ctx, {
            type: 'scatter',
            data: { datasets },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'top',
                        labels: { color: '#a0a0b0' }
                    },
                    tooltip: {
                        callbacks: {
                            label: (context) => {
                                const point = context.raw;
                                return `${point.name}: ${point.x} rounds, ${point.y}s reload`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        title: { display: true, text: 'Magazine Size', color: '#a0a0b0' },
                        grid: { color: '#2a2a3a' },
                        ticks: { color: '#a0a0b0' }
                    },
                    y: {
                        title: { display: true, text: 'Tactical Reload (s)', color: '#a0a0b0' },
                        grid: { color: '#2a2a3a' },
                        ticks: { color: '#a0a0b0' },
                        beginAtZero: true
                    }
                }
            }
        });
    }
};

// Export for use in other modules
window.Charts = Charts;
