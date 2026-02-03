/**
 * Export Module
 * Handles exporting data to CSV format
 */

const Export = {
    /**
     * Initialize export functionality
     */
    init() {
        document.getElementById('exportCsvBtn')?.addEventListener('click', () => {
            this.exportToCSV();
        });
    },

    /**
     * Export all weapon data to CSV
     */
    exportToCSV() {
        const weapons = DataLoader.getWeapons();

        // Define columns
        const columns = [
            { key: 'name', header: 'Weapon Name' },
            { key: 'category', header: 'Category' },
            { key: 'unlockLevel', header: 'Unlock Level' },
            { key: 'damage.base', header: 'Base Damage' },
            { key: 'damage.minDamage', header: 'Min Damage' },
            { key: 'damage.headshotMultiplier', header: 'Headshot Multiplier' },
            { key: 'damage.dropoffStart', header: 'Dropoff Start (m)' },
            { key: 'damage.dropoffEnd', header: 'Dropoff End (m)' },
            { key: 'rateOfFire', header: 'Rate of Fire (RPM)' },
            { key: 'magazineSize', header: 'Magazine Size' },
            { key: 'reloadTime.tactical', header: 'Tactical Reload (s)' },
            { key: 'reloadTime.empty', header: 'Empty Reload (s)' },
            { key: 'bulletVelocity', header: 'Bullet Velocity (m/s)' },
            { key: 'adsTime', header: 'ADS Time (ms)' },
            { key: 'recoilDirection', header: 'Recoil Direction' },
            { key: 'control', header: 'Control' },
            { key: 'precision', header: 'Precision' },
            { key: 'mobility', header: 'Mobility' },
            { key: 'bulletsToKill.0m', header: 'BTK @ 0m' },
            { key: 'bulletsToKill.20m', header: 'BTK @ 20m' },
            { key: 'bulletsToKill.35m', header: 'BTK @ 35m' },
            { key: 'bulletsToKill.75m', header: 'BTK @ 75m' },
            { key: 'timeToKill.0m', header: 'TTK @ 0m (ms)' },
            { key: 'timeToKill.20m', header: 'TTK @ 20m (ms)' },
            { key: 'timeToKill.35m', header: 'TTK @ 35m (ms)' },
            { key: 'timeToKill.75m', header: 'TTK @ 75m (ms)' },
            { key: 'accuracy.burst', header: 'Accuracy (Burst)' },
            { key: 'accuracy.closeQuarters', header: 'Accuracy (CQB)' },
            { key: 'accuracy.longRange', header: 'Accuracy (Long Range)' }
        ];

        // Get nested value from object
        const getValue = (obj, path) => {
            const parts = path.split('.');
            let value = obj;

            for (const part of parts) {
                if (value === undefined || value === null) return '';

                // Handle stats prefix
                if (part === 'damage' || part === 'reloadTime' || part === 'bulletsToKill' ||
                    part === 'timeToKill' || part === 'accuracy') {
                    value = value.stats?.[part];
                } else if (['rateOfFire', 'magazineSize', 'bulletVelocity', 'adsTime',
                    'recoilDirection', 'control', 'precision', 'mobility'].includes(part)) {
                    value = value.stats?.[part];
                } else {
                    value = value[part];
                }
            }

            if (value === 'TBD' || value === undefined || value === null) return 'TBD';
            return value;
        };

        // Build CSV content
        const headers = columns.map(c => `"${c.header}"`).join(',');
        const rows = weapons.map(weapon => {
            return columns.map(col => {
                const value = getValue(weapon, col.key);
                // Escape quotes and wrap in quotes
                const escaped = String(value).replace(/"/g, '""');
                return `"${escaped}"`;
            }).join(',');
        });

        const csvContent = [headers, ...rows].join('\n');

        // Download file
        this.downloadFile(csvContent, 'bf6-weapon-stats.csv', 'text/csv');
    },

    /**
     * Export comparison data to CSV
     */
    exportComparisonToCSV(weapon1, weapon2) {
        if (!weapon1 || !weapon2) {
            alert('Please select two weapons to compare first.');
            return;
        }

        const stats = [
            'Base Damage', 'Min Damage', 'Headshot Multiplier',
            'Rate of Fire', 'Magazine Size', 'Tactical Reload', 'Empty Reload',
            'Bullet Velocity', 'Control', 'Precision', 'Mobility',
            'TTK @ 0m', 'TTK @ 20m', 'TTK @ 35m', 'TTK @ 75m',
            'BTK @ 0m', 'BTK @ 20m', 'BTK @ 35m', 'BTK @ 75m'
        ];

        const getValue = (weapon, stat) => {
            const s = weapon.stats;
            switch (stat) {
                case 'Base Damage': return s.damage?.base;
                case 'Min Damage': return s.damage?.minDamage;
                case 'Headshot Multiplier': return s.damage?.headshotMultiplier;
                case 'Rate of Fire': return s.rateOfFire;
                case 'Magazine Size': return s.magazineSize;
                case 'Tactical Reload': return s.reloadTime?.tactical;
                case 'Empty Reload': return s.reloadTime?.empty;
                case 'Bullet Velocity': return s.bulletVelocity;
                case 'Control': return s.control;
                case 'Precision': return s.precision;
                case 'Mobility': return s.mobility;
                case 'TTK @ 0m': return s.timeToKill?.['0m'];
                case 'TTK @ 20m': return s.timeToKill?.['20m'];
                case 'TTK @ 35m': return s.timeToKill?.['35m'];
                case 'TTK @ 75m': return s.timeToKill?.['75m'];
                case 'BTK @ 0m': return s.bulletsToKill?.['0m'];
                case 'BTK @ 20m': return s.bulletsToKill?.['20m'];
                case 'BTK @ 35m': return s.bulletsToKill?.['35m'];
                case 'BTK @ 75m': return s.bulletsToKill?.['75m'];
                default: return 'N/A';
            }
        };

        const headers = ['Stat', weapon1.name, weapon2.name, 'Difference'].map(h => `"${h}"`).join(',');
        const rows = stats.map(stat => {
            const val1 = getValue(weapon1, stat);
            const val2 = getValue(weapon2, stat);

            let diff = '';
            if (typeof val1 === 'number' && typeof val2 === 'number') {
                diff = val1 - val2;
                if (diff > 0) diff = `+${diff}`;
            }

            return [stat, val1 ?? 'TBD', val2 ?? 'TBD', diff].map(v => `"${v}"`).join(',');
        });

        const csvContent = [headers, ...rows].join('\n');
        const filename = `bf6-comparison-${weapon1.name}-vs-${weapon2.name}.csv`.replace(/\s+/g, '-');

        this.downloadFile(csvContent, filename, 'text/csv');
    },

    /**
     * Export attachment build to CSV
     */
    exportBuildToCSV(weapon, attachments, totalPoints) {
        if (!weapon) {
            alert('Please select a weapon first.');
            return;
        }

        const headers = ['Slot', 'Attachment', 'Point Cost', 'Stat Modifiers'].map(h => `"${h}"`).join(',');

        const slots = ['optic', 'muzzle', 'barrel', 'underbarrel', 'magazine', 'ammunition', 'laser'];
        const rows = slots.map(slot => {
            const att = attachments[slot];
            if (!att) {
                return ['Slot: ' + slot, 'None', '0', ''].map(v => `"${v}"`).join(',');
            }

            const modifiers = Object.entries(att.statModifiers || {})
                .map(([stat, value]) => `${stat}: ${value > 0 ? '+' : ''}${value}`)
                .join('; ');

            return [slot, att.name, att.pointCost, modifiers].map(v => `"${v}"`).join(',');
        });

        // Add summary row
        rows.push('');
        rows.push(`"Total Points","${totalPoints}","",""`);
        rows.push(`"Weapon","${weapon.name}","",""`);

        const csvContent = [headers, ...rows].join('\n');
        const filename = `bf6-build-${weapon.name}.csv`.replace(/\s+/g, '-');

        this.downloadFile(csvContent, filename, 'text/csv');
    },

    /**
     * Download a file
     */
    downloadFile(content, filename, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url);
    },

    /**
     * Export data as JSON
     */
    exportToJSON() {
        const data = {
            metadata: DataLoader.getMetadata(),
            weapons: DataLoader.getWeapons(),
            attachments: DataLoader.getAttachments()
        };

        const jsonContent = JSON.stringify(data, null, 2);
        this.downloadFile(jsonContent, 'bf6-weapon-data.json', 'application/json');
    }
};

// Export for use in other modules
window.Export = Export;
