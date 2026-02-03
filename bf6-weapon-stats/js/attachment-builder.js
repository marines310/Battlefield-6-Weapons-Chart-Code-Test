/**
 * Attachment Builder Module
 * Handles the Pick 100 attachment customization system
 */

const AttachmentBuilder = {
    selectedWeapon: null,
    selectedAttachments: {},
    currentPoints: 0,

    /**
     * Initialize the attachment builder
     */
    init() {
        this.populateWeaponSelect();
        this.renderAttachmentSlots();
        this.renderAttachmentList();
        this.bindEvents();
    },

    /**
     * Populate weapon select dropdown
     */
    populateWeaponSelect() {
        const weapons = DataLoader.getWeapons();
        const select = document.getElementById('attachmentWeaponSelect');

        if (!select) return;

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

        select.innerHTML = `<option value="">Choose a weapon...</option>${optionsHtml}`;
    },

    /**
     * Render attachment slot selectors
     */
    renderAttachmentSlots() {
        const container = document.getElementById('attachmentSlots');
        if (!container) return;

        const slots = DataLoader.getAttachmentSlots();

        container.innerHTML = slots.map(slot => `
            <div class="attachment-slot" data-slot="${slot}">
                <h4>${this.formatSlotName(slot)}</h4>
                <select id="slot-${slot}" disabled>
                    <option value="">None</option>
                </select>
                <div class="points-cost" id="cost-${slot}">0 pts</div>
            </div>
        `).join('');
    },

    /**
     * Format slot name for display
     */
    formatSlotName(slot) {
        const names = {
            optic: 'Optic',
            muzzle: 'Muzzle',
            barrel: 'Barrel',
            underbarrel: 'Underbarrel',
            magazine: 'Magazine',
            ammunition: 'Ammunition',
            laser: 'Laser'
        };
        return names[slot] || slot.charAt(0).toUpperCase() + slot.slice(1);
    },

    /**
     * Bind event listeners
     */
    bindEvents() {
        // Weapon selection
        document.getElementById('attachmentWeaponSelect')?.addEventListener('change', (e) => {
            this.selectedWeapon = e.target.value ? DataLoader.getWeaponById(e.target.value) : null;
            this.selectedAttachments = {};
            this.currentPoints = 0;
            this.updateSlotOptions();
            this.updateStats();
        });

        // Attachment slot changes
        DataLoader.getAttachmentSlots().forEach(slot => {
            document.getElementById(`slot-${slot}`)?.addEventListener('change', (e) => {
                this.selectAttachment(slot, e.target.value);
            });
        });

        // Attachment category filter
        document.querySelectorAll('.att-filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.att-filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.filterAttachmentList(btn.dataset.slot);
            });
        });
    },

    /**
     * Update slot options based on selected weapon
     */
    updateSlotOptions() {
        const slots = DataLoader.getAttachmentSlots();
        const restrictions = this.selectedWeapon ?
            DataLoader.getCategoryRestrictions(this.selectedWeapon.category) : {};

        slots.forEach(slot => {
            const select = document.getElementById(`slot-${slot}`);
            if (!select) return;

            // Check if slot is excluded for this weapon category
            const isExcluded = restrictions.excludedSlots?.includes(slot);

            if (!this.selectedWeapon || isExcluded) {
                select.disabled = true;
                select.innerHTML = '<option value="">None</option>';
                document.getElementById(`cost-${slot}`).textContent = '0 pts';
                return;
            }

            select.disabled = false;
            const attachments = DataLoader.getAttachmentsBySlot(slot);

            // Filter out excluded attachments
            const excludedAttachments = restrictions.excludedAttachments || [];
            const availableAttachments = attachments.filter(a => !excludedAttachments.includes(a.id));

            select.innerHTML = `
                <option value="">None</option>
                ${availableAttachments.map(a => `
                    <option value="${a.id}">${a.name} (${a.pointCost} pts)</option>
                `).join('')}
            `;
        });

        // Update max points display
        const maxPoints = restrictions.maxPoints || DataLoader.getMaxPoints();
        document.getElementById('maxPoints').textContent = maxPoints;
    },

    /**
     * Select an attachment
     */
    selectAttachment(slot, attachmentId) {
        if (attachmentId) {
            const attachment = DataLoader.getAttachmentById(slot, attachmentId);
            this.selectedAttachments[slot] = attachment;
        } else {
            delete this.selectedAttachments[slot];
        }

        this.calculatePoints();
        this.updateStats();
        this.updatePointsCostDisplay(slot);
    },

    /**
     * Calculate total points used
     */
    calculatePoints() {
        this.currentPoints = Object.values(this.selectedAttachments)
            .reduce((total, att) => total + (att?.pointCost || 0), 0);

        const pointsDisplay = document.getElementById('pointsUsed');
        if (pointsDisplay) {
            pointsDisplay.textContent = this.currentPoints;

            const restrictions = this.selectedWeapon ?
                DataLoader.getCategoryRestrictions(this.selectedWeapon.category) : {};
            const maxPoints = restrictions.maxPoints || DataLoader.getMaxPoints();

            pointsDisplay.classList.toggle('over-budget', this.currentPoints > maxPoints);
        }
    },

    /**
     * Update points cost display for a slot
     */
    updatePointsCostDisplay(slot) {
        const costDisplay = document.getElementById(`cost-${slot}`);
        if (costDisplay) {
            const attachment = this.selectedAttachments[slot];
            costDisplay.textContent = attachment ? `${attachment.pointCost} pts` : '0 pts';
        }
    },

    /**
     * Update modified stats display
     */
    updateStats() {
        const container = document.getElementById('modifiedStats');
        if (!container) return;

        if (!this.selectedWeapon) {
            container.innerHTML = '<p class="placeholder">Select a weapon to see stats</p>';
            return;
        }

        const baseStats = this.selectedWeapon.stats;
        const modifiers = this.calculateModifiers();

        const statsToShow = [
            { key: 'damage', label: 'Damage', base: baseStats.damage?.base },
            { key: 'rateOfFire', label: 'Rate of Fire', base: baseStats.rateOfFire, suffix: ' RPM' },
            { key: 'magazineSize', label: 'Magazine Size', base: baseStats.magazineSize, isPercent: true },
            { key: 'bulletVelocity', label: 'Bullet Velocity', base: baseStats.bulletVelocity, suffix: ' m/s', isPercent: true },
            { key: 'reloadTime', label: 'Reload Time', base: baseStats.reloadTime?.tactical, suffix: 's', isPercent: true, inverse: true },
            { key: 'adsTime', label: 'ADS Time', base: 0, suffix: 'ms' },
            { key: 'control', label: 'Control', base: baseStats.control },
            { key: 'precision', label: 'Precision', base: baseStats.precision },
            { key: 'mobility', label: 'Mobility', base: baseStats.mobility },
            { key: 'hipfire', label: 'Hipfire', base: 50 }
        ];

        container.innerHTML = statsToShow.map(stat => {
            const baseVal = stat.base;
            const modifier = modifiers[stat.key] || 0;

            if (baseVal === 'TBD' || baseVal === undefined) {
                return `
                    <div class="stat-row">
                        <span class="stat-label">${stat.label}</span>
                        <span class="stat-modified">TBD</span>
                    </div>
                `;
            }

            let modifiedVal;
            if (stat.isPercent) {
                modifiedVal = baseVal * (1 + modifier / 100);
            } else {
                modifiedVal = baseVal + modifier;
            }

            // For inverse stats like reload time, negative modifier is better
            const isPositive = stat.inverse ? modifier < 0 : modifier > 0;
            const isNegative = stat.inverse ? modifier > 0 : modifier < 0;

            const modifierClass = isPositive ? 'positive' : isNegative ? 'negative' : '';
            const modifierText = modifier !== 0 ?
                `<span class="stat-base">(${modifier > 0 ? '+' : ''}${modifier}${stat.isPercent ? '%' : ''})</span>` : '';

            const suffix = stat.suffix || '';
            const displayVal = typeof modifiedVal === 'number' ?
                (modifiedVal % 1 === 0 ? modifiedVal : modifiedVal.toFixed(1)) : modifiedVal;

            return `
                <div class="stat-row">
                    <span class="stat-label">${stat.label}</span>
                    <span class="stat-modified ${modifierClass}">${displayVal}${suffix} ${modifierText}</span>
                </div>
            `;
        }).join('');
    },

    /**
     * Calculate combined modifiers from all attachments
     */
    calculateModifiers() {
        const combined = {};

        Object.values(this.selectedAttachments).forEach(attachment => {
            if (!attachment?.statModifiers) return;

            Object.entries(attachment.statModifiers).forEach(([stat, value]) => {
                combined[stat] = (combined[stat] || 0) + value;
            });
        });

        return combined;
    },

    /**
     * Render attachment list
     */
    renderAttachmentList(filterSlot = 'all') {
        const container = document.getElementById('attachmentList');
        if (!container) return;

        const allAttachments = DataLoader.getAttachments();
        let attachmentsToShow = [];

        if (filterSlot === 'all') {
            Object.entries(allAttachments).forEach(([slot, attachments]) => {
                attachments.forEach(att => {
                    attachmentsToShow.push({ ...att, slot });
                });
            });
        } else {
            const attachments = allAttachments[filterSlot] || [];
            attachmentsToShow = attachments.map(att => ({ ...att, slot: filterSlot }));
        }

        container.innerHTML = attachmentsToShow.map(att => this.renderAttachmentCard(att)).join('');
    },

    /**
     * Render a single attachment card
     */
    renderAttachmentCard(attachment) {
        const modifiers = Object.entries(attachment.statModifiers || {})
            .map(([stat, value]) => {
                const isPositive = value > 0;
                const sign = isPositive ? '+' : '';
                const className = isPositive ? 'positive' : 'negative';
                return `<span class="att-modifier ${className}">${sign}${value} ${this.formatStatName(stat)}</span>`;
            })
            .join('');

        return `
            <div class="attachment-card">
                <div class="att-header">
                    <span class="att-name">${attachment.name}</span>
                    <span class="att-cost">${attachment.pointCost} pts</span>
                </div>
                <div class="att-slot">${this.formatSlotName(attachment.slot)}</div>
                <div class="att-description">${attachment.description}</div>
                ${modifiers ? `<div class="att-modifiers">${modifiers}</div>` : ''}
            </div>
        `;
    },

    /**
     * Format stat name for display
     */
    formatStatName(stat) {
        const names = {
            adsTime: 'ADS',
            bulletVelocity: 'Velocity',
            control: 'Control',
            precision: 'Precision',
            mobility: 'Mobility',
            hipfire: 'Hipfire',
            magazineSize: 'Mag Size',
            reloadTime: 'Reload',
            verticalRecoil: 'V. Recoil',
            horizontalRecoil: 'H. Recoil',
            visibility: 'Visibility',
            minimapRange: 'Minimap',
            damage: 'Damage',
            headshotMultiplier: 'HS Mult',
            armorDamage: 'Armor Dmg',
            vehicleDamage: 'Vehicle Dmg',
            penetration: 'Penetration',
            deployedRecoil: 'Deployed Recoil',
            deployedPrecision: 'Deployed Precision',
            adsAccuracy: 'ADS Accuracy',
            damageDropoffStart: 'Dropoff Start',
            damageDropoffEnd: 'Dropoff End'
        };
        return names[stat] || stat;
    },

    /**
     * Filter attachment list by slot
     */
    filterAttachmentList(slot) {
        this.renderAttachmentList(slot);
    }
};

// Export for use in other modules
window.AttachmentBuilder = AttachmentBuilder;
