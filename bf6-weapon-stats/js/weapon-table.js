/**
 * Weapon Table Module
 * Handles rendering and interaction with the weapon stats table
 */

const WeaponTable = {
    currentSort: { column: 'name', ascending: true },
    currentFilter: 'all',
    currentSearch: '',

    /**
     * Initialize the weapon table
     */
    init() {
        this.bindEvents();
        this.render();
    },

    /**
     * Bind event listeners
     */
    bindEvents() {
        // Category filter
        document.getElementById('categoryFilter')?.addEventListener('change', (e) => {
            this.currentFilter = e.target.value;
            this.render();
        });

        // Sort select
        document.getElementById('sortBy')?.addEventListener('change', (e) => {
            this.currentSort.column = e.target.value;
            this.render();
        });

        // Search input
        document.getElementById('searchWeapon')?.addEventListener('input', (e) => {
            this.currentSearch = e.target.value;
            this.render();
        });

        // Table header sorting
        document.querySelectorAll('.weapon-table th[data-sort]').forEach(th => {
            th.addEventListener('click', () => {
                const column = th.dataset.sort;
                if (this.currentSort.column === column) {
                    this.currentSort.ascending = !this.currentSort.ascending;
                } else {
                    this.currentSort.column = column;
                    this.currentSort.ascending = true;
                }
                this.updateSortIndicators();
                this.render();
            });
        });
    },

    /**
     * Update sort indicators in table headers
     */
    updateSortIndicators() {
        document.querySelectorAll('.weapon-table th').forEach(th => {
            th.classList.remove('sorted-asc', 'sorted-desc');
            if (th.dataset.sort === this.currentSort.column) {
                th.classList.add(this.currentSort.ascending ? 'sorted-asc' : 'sorted-desc');
            }
        });
    },

    /**
     * Get filtered and sorted weapons
     */
    getDisplayWeapons() {
        let weapons = DataLoader.getWeapons();

        // Apply category filter
        if (this.currentFilter !== 'all') {
            weapons = weapons.filter(w => w.category === this.currentFilter);
        }

        // Apply search filter
        if (this.currentSearch) {
            const query = this.currentSearch.toLowerCase();
            weapons = weapons.filter(w =>
                w.name.toLowerCase().includes(query) ||
                w.category.toLowerCase().includes(query)
            );
        }

        // Apply sorting
        weapons = DataLoader.sortWeapons(weapons, this.currentSort.column, this.currentSort.ascending);

        return weapons;
    },

    /**
     * Render the weapon table
     */
    render() {
        const tbody = document.getElementById('weaponTableBody');
        if (!tbody) return;

        const weapons = this.getDisplayWeapons();

        if (weapons.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="11" class="placeholder">No weapons found matching your criteria</td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = weapons.map(weapon => this.renderRow(weapon)).join('');

        // Bind row events
        tbody.querySelectorAll('.action-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const weaponId = btn.dataset.weaponId;
                this.showWeaponDetail(weaponId);
            });
        });
    },

    /**
     * Render a single table row
     */
    renderRow(weapon) {
        const stats = weapon.stats;
        const categoryClass = DataLoader.getCategoryClass(weapon.category);

        const getValue = (val) => {
            if (val === 'TBD' || val === undefined || val === null) {
                return '<span class="stat-value tbd">TBD</span>';
            }
            return `<span class="stat-value">${val}</span>`;
        };

        const ttk0m = stats.timeToKill?.['0m'];
        const ttk20m = stats.timeToKill?.['20m'];
        const reloadTactical = stats.reloadTime?.tactical;

        return `
            <tr>
                <td><span class="weapon-name">${weapon.name}</span></td>
                <td><span class="category-badge ${categoryClass}">${weapon.category}</span></td>
                <td>${getValue(stats.damage?.base)}</td>
                <td>${getValue(stats.rateOfFire)}</td>
                <td>${getValue(stats.magazineSize)}</td>
                <td>${getValue(ttk0m !== 'TBD' ? `${ttk0m}ms` : ttk0m)}</td>
                <td>${getValue(ttk20m !== 'TBD' ? `${ttk20m}ms` : ttk20m)}</td>
                <td>${getValue(stats.bulletVelocity !== 'TBD' ? `${stats.bulletVelocity} m/s` : stats.bulletVelocity)}</td>
                <td>${getValue(reloadTactical !== 'TBD' ? `${reloadTactical}s` : reloadTactical)}</td>
                <td><span class="stat-value">Lvl ${weapon.unlockLevel}</span></td>
                <td>
                    <button class="action-btn" data-weapon-id="${weapon.id}">Details</button>
                </td>
            </tr>
        `;
    },

    /**
     * Show weapon detail modal
     */
    showWeaponDetail(weaponId) {
        const weapon = DataLoader.getWeaponById(weaponId);
        if (!weapon) return;

        const modal = document.getElementById('weaponModal');
        const content = document.getElementById('modalContent');

        content.innerHTML = this.renderWeaponDetail(weapon);
        modal.classList.add('active');

        // Render damage dropoff chart
        this.renderDamageDropoffChart(weapon);

        // Close modal events
        modal.querySelector('.close-modal').addEventListener('click', () => {
            modal.classList.remove('active');
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    },

    /**
     * Render weapon detail content
     */
    renderWeaponDetail(weapon) {
        const stats = weapon.stats;
        const categoryClass = DataLoader.getCategoryClass(weapon.category);

        const getValue = (val, suffix = '') => {
            if (val === 'TBD' || val === undefined || val === null) return 'TBD';
            return `${val}${suffix}`;
        };

        return `
            <div class="weapon-detail">
                <div class="weapon-detail-header">
                    <div>
                        <h2>${weapon.name}</h2>
                        <span class="category-badge ${categoryClass}">${weapon.category}</span>
                        <span style="margin-left: 10px; color: var(--text-muted);">Unlock: Level ${weapon.unlockLevel}</span>
                    </div>
                </div>

                <div class="weapon-detail-stats">
                    <div class="detail-stat">
                        <div class="label">Damage</div>
                        <div class="value">${getValue(stats.damage?.base)}</div>
                    </div>
                    <div class="detail-stat">
                        <div class="label">Rate of Fire</div>
                        <div class="value">${getValue(stats.rateOfFire, ' RPM')}</div>
                    </div>
                    <div class="detail-stat">
                        <div class="label">Magazine</div>
                        <div class="value">${getValue(stats.magazineSize)}</div>
                    </div>
                    <div class="detail-stat">
                        <div class="label">Velocity</div>
                        <div class="value">${getValue(stats.bulletVelocity, ' m/s')}</div>
                    </div>
                    <div class="detail-stat">
                        <div class="label">Reload (Tactical)</div>
                        <div class="value">${getValue(stats.reloadTime?.tactical, 's')}</div>
                    </div>
                    <div class="detail-stat">
                        <div class="label">Reload (Empty)</div>
                        <div class="value">${getValue(stats.reloadTime?.empty, 's')}</div>
                    </div>
                </div>

                <h3 style="margin-top: 20px;">Time to Kill</h3>
                <div class="weapon-detail-stats">
                    <div class="detail-stat">
                        <div class="label">0m</div>
                        <div class="value">${getValue(stats.timeToKill?.['0m'], 'ms')}</div>
                    </div>
                    <div class="detail-stat">
                        <div class="label">20m</div>
                        <div class="value">${getValue(stats.timeToKill?.['20m'], 'ms')}</div>
                    </div>
                    <div class="detail-stat">
                        <div class="label">35m</div>
                        <div class="value">${getValue(stats.timeToKill?.['35m'], 'ms')}</div>
                    </div>
                    <div class="detail-stat">
                        <div class="label">75m</div>
                        <div class="value">${getValue(stats.timeToKill?.['75m'], 'ms')}</div>
                    </div>
                </div>

                <h3 style="margin-top: 20px;">Bullets to Kill</h3>
                <div class="weapon-detail-stats">
                    <div class="detail-stat">
                        <div class="label">0m</div>
                        <div class="value">${getValue(stats.bulletsToKill?.['0m'])}</div>
                    </div>
                    <div class="detail-stat">
                        <div class="label">20m</div>
                        <div class="value">${getValue(stats.bulletsToKill?.['20m'])}</div>
                    </div>
                    <div class="detail-stat">
                        <div class="label">35m</div>
                        <div class="value">${getValue(stats.bulletsToKill?.['35m'])}</div>
                    </div>
                    <div class="detail-stat">
                        <div class="label">75m</div>
                        <div class="value">${getValue(stats.bulletsToKill?.['75m'])}</div>
                    </div>
                </div>

                <h3 style="margin-top: 20px;">Accuracy & Handling</h3>
                <div class="weapon-detail-stats">
                    <div class="detail-stat">
                        <div class="label">Control</div>
                        <div class="value">${getValue(stats.control)}</div>
                    </div>
                    <div class="detail-stat">
                        <div class="label">Precision</div>
                        <div class="value">${getValue(stats.precision)}</div>
                    </div>
                    <div class="detail-stat">
                        <div class="label">Mobility</div>
                        <div class="value">${getValue(stats.mobility)}</div>
                    </div>
                    <div class="detail-stat">
                        <div class="label">Recoil Direction</div>
                        <div class="value" style="font-size: 1rem;">${getValue(stats.recoilDirection)}</div>
                    </div>
                    <div class="detail-stat">
                        <div class="label">Headshot Mult</div>
                        <div class="value">${getValue(stats.damage?.headshotMultiplier, 'x')}</div>
                    </div>
                </div>

                <div class="damage-dropoff-chart">
                    <h3 style="margin-top: 20px;">Damage Dropoff</h3>
                    <canvas id="damageDropoffChart"></canvas>
                </div>

                ${weapon.attachments?.unlocks?.length > 0 ? `
                    <h3 style="margin-top: 20px;">Attachment Unlocks</h3>
                    <div class="attachment-unlock-list">
                        ${weapon.attachments.unlocks.map(att => `
                            <div class="attachment-unlock-item" style="display: flex; justify-content: space-between; padding: 8px; background: var(--bg-tertiary); border-radius: 4px; margin-bottom: 4px;">
                                <span>${att.name}</span>
                                <span style="color: var(--text-muted);">Level ${att.level} | ${att.pointCost} pts</span>
                            </div>
                        `).join('')}
                    </div>
                ` : ''}
            </div>
        `;
    },

    /**
     * Render damage dropoff chart in modal
     */
    renderDamageDropoffChart(weapon) {
        const ctx = document.getElementById('damageDropoffChart');
        if (!ctx) return;

        const stats = weapon.stats;
        const baseDamage = stats.damage?.base || 0;
        const minDamage = stats.damage?.minDamage || baseDamage * 0.5;
        const dropoffStart = stats.damage?.dropoffStart || 10;
        const dropoffEnd = stats.damage?.dropoffEnd || 50;

        // Generate data points
        const ranges = [0, dropoffStart, dropoffEnd, 100];
        const damages = [
            baseDamage,
            baseDamage,
            minDamage,
            minDamage
        ];

        new Chart(ctx, {
            type: 'line',
            data: {
                labels: ranges.map(r => `${r}m`),
                datasets: [{
                    label: 'Damage',
                    data: damages,
                    borderColor: '#ff6b35',
                    backgroundColor: 'rgba(255, 107, 53, 0.1)',
                    fill: true,
                    tension: 0,
                    pointRadius: 4,
                    pointBackgroundColor: '#ff6b35'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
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
                            text: 'Damage',
                            color: '#a0a0b0'
                        },
                        min: 0,
                        max: Math.ceil(baseDamage * 1.2),
                        grid: {
                            color: '#2a2a3a'
                        },
                        ticks: {
                            color: '#a0a0b0'
                        }
                    }
                }
            }
        });
    }
};

// Export for use in other modules
window.WeaponTable = WeaponTable;
