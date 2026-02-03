/**
 * Data Loader Module
 * Handles loading and caching of weapon and attachment data
 */

const DataLoader = {
    weaponsData: null,
    attachmentsData: null,
    isLoaded: false,

    /**
     * Load all data files
     */
    async loadAll() {
        try {
            const [weapons, attachments] = await Promise.all([
                this.loadWeapons(),
                this.loadAttachments()
            ]);

            this.weaponsData = weapons;
            this.attachmentsData = attachments;
            this.isLoaded = true;

            console.log('Data loaded successfully:', {
                weapons: weapons.weapons.length,
                attachmentSlots: Object.keys(attachments.attachments).length
            });

            return { weapons, attachments };
        } catch (error) {
            console.error('Failed to load data:', error);
            throw error;
        }
    },

    /**
     * Load weapons data
     */
    async loadWeapons() {
        const response = await fetch('data/weapons.json');
        if (!response.ok) {
            throw new Error(`Failed to load weapons: ${response.status}`);
        }
        return response.json();
    },

    /**
     * Load attachments data
     */
    async loadAttachments() {
        const response = await fetch('data/attachments.json');
        if (!response.ok) {
            throw new Error(`Failed to load attachments: ${response.status}`);
        }
        return response.json();
    },

    /**
     * Get all weapons
     */
    getWeapons() {
        return this.weaponsData?.weapons || [];
    },

    /**
     * Get weapon by ID
     */
    getWeaponById(id) {
        return this.getWeapons().find(w => w.id === id);
    },

    /**
     * Get weapons by category
     */
    getWeaponsByCategory(category) {
        if (category === 'all') {
            return this.getWeapons();
        }
        return this.getWeapons().filter(w => w.category === category);
    },

    /**
     * Get all categories
     */
    getCategories() {
        const categories = new Set(this.getWeapons().map(w => w.category));
        return Array.from(categories).sort();
    },

    /**
     * Get attachments data
     */
    getAttachments() {
        return this.attachmentsData?.attachments || {};
    },

    /**
     * Get attachments by slot
     */
    getAttachmentsBySlot(slot) {
        return this.attachmentsData?.attachments[slot] || [];
    },

    /**
     * Get attachment by ID
     */
    getAttachmentById(slot, id) {
        const slotAttachments = this.getAttachmentsBySlot(slot);
        return slotAttachments.find(a => a.id === id);
    },

    /**
     * Get max points
     */
    getMaxPoints() {
        return this.attachmentsData?.maxPoints || 100;
    },

    /**
     * Get all attachment slots
     */
    getAttachmentSlots() {
        return this.attachmentsData?.attachmentSlots || [];
    },

    /**
     * Get category restrictions
     */
    getCategoryRestrictions(category) {
        return this.attachmentsData?.categoryRestrictions?.[category] || {};
    },

    /**
     * Get metadata
     */
    getMetadata() {
        return {
            weapons: this.weaponsData?.metadata,
            attachments: this.attachmentsData?.metadata
        };
    },

    /**
     * Format stat value for display
     */
    formatStatValue(value, statKey) {
        if (value === 'TBD' || value === undefined || value === null) {
            return 'TBD';
        }

        // Format based on stat type
        switch (statKey) {
            case 'rateOfFire':
                return `${value} RPM`;
            case 'bulletVelocity':
                return `${value} m/s`;
            case 'reloadTime':
            case 'tactical':
            case 'empty':
                return `${value}s`;
            case 'magazineSize':
                return `${value}`;
            case 'damage':
            case 'base':
                return `${value}`;
            case 'headshotMultiplier':
                return `${value}x`;
            default:
                if (typeof value === 'number') {
                    return value % 1 === 0 ? value.toString() : value.toFixed(2);
                }
                return value.toString();
        }
    },

    /**
     * Get category color class
     */
    getCategoryClass(category) {
        const classMap = {
            'Assault Rifle': 'assault-rifle',
            'Carbine': 'carbine',
            'SMG': 'smg',
            'LMG': 'lmg',
            'DMR': 'dmr',
            'Sniper Rifle': 'sniper-rifle',
            'Shotgun': 'shotgun',
            'Pistol': 'pistol'
        };
        return classMap[category] || 'default';
    },

    /**
     * Search weapons by name
     */
    searchWeapons(query) {
        if (!query) return this.getWeapons();

        const lowerQuery = query.toLowerCase();
        return this.getWeapons().filter(w =>
            w.name.toLowerCase().includes(lowerQuery) ||
            w.category.toLowerCase().includes(lowerQuery)
        );
    },

    /**
     * Sort weapons by a specific stat
     */
    sortWeapons(weapons, sortBy, ascending = true) {
        return [...weapons].sort((a, b) => {
            let valueA, valueB;

            switch (sortBy) {
                case 'name':
                    valueA = a.name.toLowerCase();
                    valueB = b.name.toLowerCase();
                    break;
                case 'category':
                    valueA = a.category.toLowerCase();
                    valueB = b.category.toLowerCase();
                    break;
                case 'damage':
                    valueA = a.stats.damage?.base || 0;
                    valueB = b.stats.damage?.base || 0;
                    break;
                case 'rateOfFire':
                    valueA = a.stats.rateOfFire || 0;
                    valueB = b.stats.rateOfFire || 0;
                    break;
                case 'ttk0m':
                    valueA = a.stats.timeToKill?.['0m'] || 9999;
                    valueB = b.stats.timeToKill?.['0m'] || 9999;
                    break;
                case 'velocity':
                    valueA = a.stats.bulletVelocity || 0;
                    valueB = b.stats.bulletVelocity || 0;
                    break;
                case 'magazineSize':
                    valueA = a.stats.magazineSize || 0;
                    valueB = b.stats.magazineSize || 0;
                    break;
                case 'unlockLevel':
                    valueA = a.unlockLevel || 0;
                    valueB = b.unlockLevel || 0;
                    break;
                default:
                    valueA = a.name.toLowerCase();
                    valueB = b.name.toLowerCase();
            }

            // Handle TBD values
            if (valueA === 'TBD') valueA = ascending ? Infinity : -Infinity;
            if (valueB === 'TBD') valueB = ascending ? Infinity : -Infinity;

            if (typeof valueA === 'string') {
                return ascending ? valueA.localeCompare(valueB) : valueB.localeCompare(valueA);
            }

            return ascending ? valueA - valueB : valueB - valueA;
        });
    }
};

// Export for use in other modules
window.DataLoader = DataLoader;
