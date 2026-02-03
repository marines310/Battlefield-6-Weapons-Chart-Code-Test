/**
 * Main Application Module
 * Initializes and coordinates all modules
 */

const App = {
    /**
     * Initialize the application
     */
    async init() {
        try {
            // Show loading state
            this.showLoading(true);

            // Load data
            await DataLoader.loadAll();

            // Hide loading state (restore DOM first)
            this.showLoading(false);

            // Update last updated display
            this.updateLastUpdated();

            // Initialize all modules (after DOM is restored)
            WeaponTable.init();
            Comparison.init();
            AttachmentBuilder.init();
            Charts.init();
            Export.init();

            // Set up tab navigation
            this.setupTabs();

            console.log('BF6 Weapon Stats App initialized successfully');

        } catch (error) {
            console.error('Failed to initialize app:', error);
            this.showError('Failed to load weapon data. Please refresh the page.');
        }
    },

    /**
     * Set up tab navigation
     */
    setupTabs() {
        const tabs = document.querySelectorAll('.tab');
        const contents = document.querySelectorAll('.tab-content');

        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const targetId = tab.dataset.tab;

                // Update tab active states
                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');

                // Update content visibility
                contents.forEach(content => {
                    content.classList.remove('active');
                    if (content.id === `${targetId}-tab`) {
                        content.classList.add('active');
                    }
                });

                // Re-render charts when switching to charts tab
                if (targetId === 'charts') {
                    Charts.init();
                }
            });
        });
    },

    /**
     * Update last updated display
     */
    updateLastUpdated() {
        const metadata = DataLoader.getMetadata();
        const lastUpdated = metadata.weapons?.lastUpdated || 'Unknown';

        const element = document.getElementById('lastUpdated');
        if (element) {
            element.textContent = `Data updated: ${lastUpdated}`;
        }
    },

    originalContent: null,

    /**
     * Show/hide loading state
     */
    showLoading(isLoading) {
        const mainContent = document.querySelector('.main-content');
        if (!mainContent) return;

        if (isLoading) {
            // Save original content
            this.originalContent = mainContent.innerHTML;
            mainContent.innerHTML = `
                <div class="loading-state" style="text-align: center; padding: 100px 20px;">
                    <div class="loading-spinner" style="
                        width: 50px;
                        height: 50px;
                        border: 3px solid var(--border-color);
                        border-top-color: var(--accent-primary);
                        border-radius: 50%;
                        animation: spin 1s linear infinite;
                        margin: 0 auto 20px;
                    "></div>
                    <p style="color: var(--text-secondary);">Loading weapon data...</p>
                </div>
                <style>
                    @keyframes spin {
                        to { transform: rotate(360deg); }
                    }
                </style>
            `;
        } else {
            // Restore original content
            if (this.originalContent) {
                mainContent.innerHTML = this.originalContent;
            }
        }
    },

    /**
     * Show error message
     */
    showError(message) {
        const mainContent = document.querySelector('.main-content');
        if (!mainContent) return;

        mainContent.innerHTML = `
            <div class="error-state" style="text-align: center; padding: 100px 20px;">
                <div style="font-size: 3rem; margin-bottom: 20px;">⚠️</div>
                <h2 style="color: var(--accent-danger); margin-bottom: 10px;">Error</h2>
                <p style="color: var(--text-secondary);">${message}</p>
                <button onclick="location.reload()" class="btn btn-primary" style="margin-top: 20px;">
                    Refresh Page
                </button>
            </div>
        `;
    },

    /**
     * Get category statistics
     */
    getCategoryStats() {
        const weapons = DataLoader.getWeapons();
        const stats = {};

        weapons.forEach(weapon => {
            if (!stats[weapon.category]) {
                stats[weapon.category] = {
                    count: 0,
                    avgDamage: 0,
                    avgRPM: 0,
                    avgVelocity: 0,
                    totalDamage: 0,
                    totalRPM: 0,
                    totalVelocity: 0
                };
            }

            const cat = stats[weapon.category];
            cat.count++;

            if (weapon.stats.damage?.base) {
                cat.totalDamage += weapon.stats.damage.base;
            }
            if (weapon.stats.rateOfFire) {
                cat.totalRPM += weapon.stats.rateOfFire;
            }
            if (weapon.stats.bulletVelocity && weapon.stats.bulletVelocity !== 'TBD') {
                cat.totalVelocity += weapon.stats.bulletVelocity;
            }
        });

        // Calculate averages
        Object.values(stats).forEach(cat => {
            if (cat.count > 0) {
                cat.avgDamage = Math.round(cat.totalDamage / cat.count);
                cat.avgRPM = Math.round(cat.totalRPM / cat.count);
                cat.avgVelocity = Math.round(cat.totalVelocity / cat.count);
            }
        });

        return stats;
    }
};

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});

// Export for use in console/debugging
window.App = App;
