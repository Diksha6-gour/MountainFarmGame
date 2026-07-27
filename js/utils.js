// Utility functions for the Mountain Farm Game

class Utils {
    // Generate random number between min and max
    static randomBetween(min, max) {
        return Math.random() * (max - min) + min;
    }

    // Generate random integer between min and max (inclusive)
    static randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    // Distance between two points
    static distance(x1, y1, x2, y2) {
        return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
    }

    // Check if point is inside rectangle
    static pointInRect(x, y, rectX, rectY, rectWidth, rectHeight) {
        return x >= rectX && x <= rectX + rectWidth && 
               y >= rectY && y <= rectY + rectHeight;
    }

    // Check if point is inside circle
    static pointInCircle(x, y, circleX, circleY, radius) {
        return this.distance(x, y, circleX, circleY) <= radius;
    }

    // Format time in MM:SS format
    static formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    // Format number with commas
    static formatNumber(num) {
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    }

    // Clamp value between min and max
    static clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    }

    // Linear interpolation
    static lerp(start, end, factor) {
        return start + (end - start) * factor;
    }

    // Ease in-out animation
    static easeInOut(t) {
        return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    }

    // Show tooltip
    static showTooltip(x, y, text) {
        const tooltip = document.createElement('div');
        tooltip.className = 'tooltip';
        tooltip.textContent = text;
        tooltip.style.left = x + 'px';
        tooltip.style.top = y + 'px';
        document.body.appendChild(tooltip);

        // Remove tooltip after 2 seconds
        setTimeout(() => {
            if (tooltip.parentNode) {
                tooltip.parentNode.removeChild(tooltip);
            }
        }, 2000);
    }

    // Save to localStorage
    static saveToStorage(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('Failed to save to localStorage:', error);
            return false;
        }
    }

    // Load from localStorage
    static loadFromStorage(key, defaultValue = null) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : defaultValue;
        } catch (error) {
            console.error('Failed to load from localStorage:', error);
            return defaultValue;
        }
    }

    // Create placeholder image (colored rectangle)
    static createPlaceholderImage(width, height, color, text = '') {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        
        // Fill background
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, width, height);
        
        // Add border
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.strokeRect(0, 0, width, height);
        
        // Add text if provided
        if (text) {
            ctx.fillStyle = '#000';
            ctx.font = `${Math.min(width, height) / 4}px Arial`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(text, width / 2, height / 2);
        }
        
        return canvas.toDataURL();
    }

    // Preload images with fallback to placeholders
    static async loadImage(src, placeholderColor, placeholderText, width = 64, height = 64) {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => {
                // Create placeholder image
                const placeholderSrc = this.createPlaceholderImage(width, height, placeholderColor, placeholderText);
                const placeholderImg = new Image();
                placeholderImg.src = placeholderSrc;
                placeholderImg.onload = () => resolve(placeholderImg);
            };
            img.src = src;
        });
    }

    // Load asset with automatic fallback
    static async loadAsset(category, name, placeholderColor, placeholderText, width = 64, height = 64) {
        const assetPaths = {
            crops: 'assets/images/crops/',
            ui: 'assets/images/ui/',
            environment: 'assets/images/environment/',
            buildings: 'assets/images/buildings/',
            effects: 'assets/images/effects/',
            tools: 'assets/images/tools/',
            sustainable: 'assets/images/sustainable/'
        };

        const basePath = assetPaths[category] || 'assets/images/';

        // Build candidate names/paths in order of preference
        const candidates = [];
        const push = (relPath) => candidates.push(`${basePath}${relPath}`);

        if (category === 'ui') {
            push(`${name}.png`);
            push(`icons/${name}.png`);
            push(`seeds/${name}.png`);
            push(`currency/${name}.png`);
            push(`buttons/${name}.png`);
        } else if (category === 'sustainable') {
            // Caller can pass e.g. 'water/drip-controller'
            push(`${name}.png`);
        } else if (category === 'crops') {
            // Accept both with and without dash before stage number
            // e.g., 'wheat-stage1' and 'wheat-stage-1'
            push(`${name}.png`);
            const m = name.match(/^(.*-stage)-?([0-9]+)$/);
            if (m) {
                push(`${m[1]}-${m[2]}.png`);
                push(`${m[1]}${m[2]}.png`);
            }
            // corn ↔ maize synonym support
            if (name.startsWith('corn-')) {
                const maize = name.replace(/^corn-/, 'maize-');
                push(`${maize}.png`);
                const mm = maize.match(/^(.*-stage)-?([0-9]+)$/);
                if (mm) {
                    push(`${mm[1]}-${mm[2]}.png`);
                    push(`${mm[1]}${mm[2]}.png`);
                }
            } else if (name.startsWith('maize-')) {
                const corn = name.replace(/^maize-/, 'corn-');
                push(`${corn}.png`);
                const mc = corn.match(/^(.*-stage)-?([0-9]+)$/);
                if (mc) {
                    push(`${mc[1]}-${mc[2]}.png`);
                    push(`${mc[1]}${mc[2]}.png`);
                }
            }
        } else {
            push(`${name}.png`);
        }

        // Strict image loader (rejects on error) so we can try fallbacks
        const loadStrict = (src) => new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => reject(new Error('Image load failed: ' + src));
            img.src = src;
        });

        for (let i = 0; i < candidates.length; i++) {
            try {
                const img = await loadStrict(candidates[i]);
                return img;
            } catch (e) {
                // try next candidate
            }
        }

        // Final fallback: colored placeholder with the first candidate's dimensions
        return this.loadImage(candidates[0] || `${basePath}${name}.png`, placeholderColor, placeholderText, width, height);
    }

    // Animate value over time
    static animateValue(startValue, endValue, duration, callback, easing = this.easeInOut) {
        const startTime = Date.now();
        
        function animate() {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easedProgress = easing(progress);
            const currentValue = startValue + (endValue - startValue) * easedProgress;
            
            callback(currentValue);
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        }
        
        animate();
    }
}

// Constants for the game
const GAME_CONFIG = {
    CANVAS_WIDTH: 1200,
    CANVAS_HEIGHT: 700,
    
    // Soil types and their properties
    SOIL_TYPES: {
        ALLUVIAL: {
            name: 'Alluvial Soil',
            color: '#8B4513',
            fertility: 0.9,
            waterRetention: 0.8,
            crops: ['rice', 'maize', 'wheat']
        },
        ROCKY: {
            name: 'Rocky Soil',
            color: '#696969',
            fertility: 0.6,
            waterRetention: 0.4,
            crops: ['potato', 'barley']
        },
        FERTILE: {
            name: 'Fertile Soil',
            color: '#654321',
            fertility: 1.0,
            waterRetention: 0.9,
            crops: ['maize', 'wheat', 'tomato', 'carrot']
        },
        MOUNTAIN: {
            name: 'Mountain Soil',
            color: '#A0522D',
            fertility: 0.7,
            waterRetention: 0.5,
            crops: ['potato', 'barley', 'herbs']
        }
    },
    
    // Crop configurations
    CROPS: {
        rice: {
            name: 'Rice',
            growTime: 15000,
            seedCost: 60,
            harvestValue: 20,
            color: '#F5F5DC',
            soilCompatibility: ['ALLUVIAL', 'HILLSIDE']
        },
        maize: {
            name: 'Maize',
            growTime: 15000,
            seedCost: 45,
            harvestValue: 25,
            color: '#FFD700',
            soilCompatibility: ['ALLUVIAL', 'FERTILE', 'HILLSIDE', 'PLATEAU']
        },
        wheat: {
            name: 'Wheat',
            growTime: 15000,
            seedCost: 50,
            harvestValue: 15,
            color: '#DEB887',
            soilCompatibility: ['ALLUVIAL', 'FERTILE', 'PLATEAU']
        },
        potato: {
            name: 'Potato',
            growTime: 15000,
            seedCost: 40,
            harvestValue: 30,
            color: '#DEB887',
            soilCompatibility: ['ROCKY', 'FERTILE', 'MOUNTAIN']
        },
        tea: {
            name: 'Tea',
            growTime: 15000,
            seedCost: 90,
            harvestValue: 250,
            color: '#2F8F5B',
            soilCompatibility: ['HILLSIDE', 'MOUNTAIN']
        },
        terraced_rice: {
            name: 'Terraced Rice',
            growTime: 15000,
            seedCost: 55,
            harvestValue: 28,
            color: '#F5F5DC',
            soilCompatibility: ['HILLSIDE', 'ALLUVIAL']
        },
        hill_maize: {
            name: 'Hill Maize',
            growTime: 15000,
            seedCost: 50,
            harvestValue: 24,
            color: '#FFD24D',
            soilCompatibility: ['HILLSIDE', 'PLATEAU']
        },
        finger_millet: {
            name: 'Finger Millet',
            growTime: 15000,
            seedCost: 42,
            harvestValue: 26,
            color: '#C2A76D',
            soilCompatibility: ['HILLSIDE', 'PLATEAU']
        },
        hill_ginger: {
            name: 'Hill Ginger',
            growTime: 15000,
            seedCost: 65,
            harvestValue: 40,
            color: '#B87333',
            soilCompatibility: ['HILLSIDE', 'MOUNTAIN']
        },
        cardamom: {
            name: 'Cardamom',
            growTime: 15000,
            seedCost: 120,
            harvestValue: 700,
            color: '#7DCEA0',
            soilCompatibility: ['HILLSIDE', 'MOUNTAIN']
        },
        hill_capsicum: {
            name: 'Hill Capsicum',
            growTime: 15000,
            seedCost: 45,
            harvestValue: 35,
            color: '#FF6B6B',
            soilCompatibility: ['HILLSIDE']
        },
        barley: {
            name: 'Barley',
            growTime: 15000,
            seedCost: 40,
            harvestValue: 18,
            color: '#C8A96A',
            soilCompatibility: ['ROCKY', 'FERTILE', 'PLATEAU']
        },
        gram: {
            name: 'Gram',
            growTime: 15000,
            seedCost: 35,
            harvestValue: 16,
            color: '#D2B48C',
            soilCompatibility: ['ROCKY', 'FERTILE', 'PLATEAU']
        },
        sunflower: {
            name: 'Sunflower',
            growTime: 15000,
            seedCost: 55,
            harvestValue: 30,
            color: '#FFDC00',
            soilCompatibility: ['FERTILE', 'PLATEAU']
        },
        cotton: {
            name: 'Cotton',
            growTime: 15000,
            seedCost: 70,
            harvestValue: 38,
            color: '#F8F8FF',
            soilCompatibility: ['FERTILE', 'PLATEAU']
        },
        sorghum: {
            name: 'Sorghum',
            growTime: 15000,
            seedCost: 38,
            harvestValue: 20,
            color: '#D4A373',
            soilCompatibility: ['ROCKY', 'FERTILE', 'PLATEAU']
        },
        buckwheat: {
            name: 'Buckwheat',
            growTime: 15000,
            seedCost: 45,
            harvestValue: 22,
            color: '#A68B5B',
            soilCompatibility: ['ROCKY', 'MOUNTAIN']
        },
        mountain_potato: {
            name: 'Mountain Potato',
            growTime: 15000,
            seedCost: 48,
            harvestValue: 30,
            color: '#C7A47E',
            soilCompatibility: ['ROCKY', 'MOUNTAIN']
        },
        mountain_apple: {
            name: 'Mountain Apple',
            growTime: 15000,
            seedCost: 140,
            harvestValue: 80,
            color: '#E74C3C',
            soilCompatibility: ['MOUNTAIN']
        },
        alpine_herbs: {
            name: 'Alpine Herbs',
            growTime: 15000,
            seedCost: 95,
            harvestValue: 45,
            color: '#6AB04C',
            soilCompatibility: ['MOUNTAIN']
        },
        mountain_peach: {
            name: 'Mountain Peach',
            growTime: 15000,
            seedCost: 125,
            harvestValue: 70,
            color: '#F9A7A7',
            soilCompatibility: ['MOUNTAIN']
        },
        mountain_peas: {
            name: 'Mountain Peas',
            growTime: 15000,
            seedCost: 44,
            harvestValue: 25,
            color: '#8BC34A',
            soilCompatibility: ['MOUNTAIN']
        }
    }
};

// ============================================
// NOTIFICATION SYSTEM WITH SMOOTH ANIMATIONS
// ============================================

class NotificationManager {
    constructor() {
        this.queue = [];
        this.isProcessing = false;
        this.container = null;
        this.isSidebarMode = false;
        this.sidebarQueue = [];
        this.isSidebarProcessing = false;
        this.maxSidebarQueue = 3;
        this.sidebarRecent = new Map();
        this.sidebarDedupeWindowMs = 4500;
        this.sidebarDisplayMs = 5000;
        this.refreshContainer();
    }

    refreshContainer() {
        const sidebarContainer = document.querySelector('#right-sidebar #notification-container');
        const existing = document.getElementById('notification-container');

        if (sidebarContainer) {
            this.container = sidebarContainer;
            this.isSidebarMode = true;

            // Remove duplicate containers created before DOM finished parsing.
            const allContainers = document.querySelectorAll('#notification-container');
            allContainers.forEach((el) => {
                if (el !== sidebarContainer) {
                    el.remove();
                }
            });
            return;
        }

        if (existing) {
            this.container = existing;
            this.isSidebarMode = false;
            return;
        }

        if (document.readyState !== 'loading') {
            const container = document.createElement('div');
            container.id = 'notification-container';
            document.body.appendChild(container);
            this.container = container;
            this.isSidebarMode = false;
            return;
        }

        this.container = null;
        this.isSidebarMode = false;
    }

    // Show notification with smooth animation
    show(message, type = 'success', duration = 3000) {
        this.refreshContainer();
        if (!this.container) {
            this.queue.push({ message, type, duration });
            return;
        }

        // On soil pages, render as a sidebar activity log to avoid popup distraction.
        if (this.isSidebarMode) {
            this.enqueueSidebarMessage(message, type, duration);
            return;
        }
        this.queue.push({ message, type, duration });
        if (!this.isProcessing) {
            this.processQueue();
        }
    }

    shouldSuppressSidebarMessage(message) {
        const msg = String(message || '').toLowerCase();
        const weatherNoise = /gentle monsoon rain|hillside drizzle|warm dry plateau wind|light snowfall on the mountain farm|strong mountain winds|beautiful mountain sunshine/;
        return weatherNoise.test(msg);
    }

    enqueueSidebarMessage(message, type = 'info', duration = 3000) {
        if (!this.container) return;
        if (this.shouldSuppressSidebarMessage(message)) return;

        const normalized = String(message || '').trim().toLowerCase();
        const now = Date.now();
        const lastAt = this.sidebarRecent.get(normalized) || 0;
        if (now - lastAt < this.sidebarDedupeWindowMs) {
            return;
        }
        this.sidebarRecent.set(normalized, now);

        // Cleanup stale dedupe entries.
        this.sidebarRecent.forEach((stamp, key) => {
            if (now - stamp > 20000) {
                this.sidebarRecent.delete(key);
            }
        });

        if (this.sidebarQueue.length >= this.maxSidebarQueue) {
            this.sidebarQueue.shift();
        }

        this.sidebarQueue.push({
            message,
            type,
            duration: this.sidebarDisplayMs
        });

        if (!this.isSidebarProcessing) {
            this.processSidebarQueue();
        }
    }

    createSidebarEntry(message, type = 'info') {
        if (!this.container) return;
        const notification = document.createElement('div');
        notification.className = `notification ${type} sidebar-entry`;

        const icons = {
            success: 'OK',
            error: 'ERR',
            info: 'INFO',
            warning: 'WARN'
        };

        const now = new Date();
        const hh = String(now.getHours()).padStart(2, '0');
        const mm = String(now.getMinutes()).padStart(2, '0');

        notification.innerHTML = `
            <span class="notification-icon">${icons[type] || icons.info}</span>
            <span class="notification-text">${message}</span>
            <span class="notification-time">${hh}:${mm}</span>
        `;

        return notification;
    }

    async processSidebarQueue() {
        this.refreshContainer();
        if (!this.container) {
            this.isSidebarProcessing = false;
            return;
        }

        if (this.sidebarQueue.length === 0) {
            this.isSidebarProcessing = false;
            return;
        }

        this.isSidebarProcessing = true;
        const current = this.sidebarQueue.shift();
        const notification = this.createSidebarEntry(current.message, current.type);
        if (!notification) {
            this.isSidebarProcessing = false;
            return;
        }

        this.container.innerHTML = '';
        this.container.appendChild(notification);

        requestAnimationFrame(() => {
            notification.classList.add('show');
        });

        await new Promise(resolve => setTimeout(resolve, this.sidebarDisplayMs));

        notification.classList.remove('show');
        notification.classList.add('hide');

        setTimeout(() => {
            if (this.container && this.container.contains(notification)) {
                notification.remove();
            }
            this.processSidebarQueue();
        }, 260);
    }

    // Process notification queue one by one
    async processQueue() {
        this.refreshContainer();
        if (!this.container) {
            this.isProcessing = false;
            return;
        }

        if (this.isSidebarMode) {
            while (this.queue.length > 0) {
                const { message, type, duration } = this.queue.shift();
                this.enqueueSidebarMessage(message, type, duration);
            }
            this.isProcessing = false;
            return;
        }

        if (this.queue.length === 0) {
            this.isProcessing = false;
            return;
        }

        this.isProcessing = true;
        const { message, type, duration } = this.queue.shift();

        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        
        // Add icon based on type
        const icons = {
            success: '✓',
            error: '✗',
            info: 'ℹ️',
            warning: '⚠️'
        };
        
        notification.innerHTML = `
            <span class="notification-icon">${icons[type] || icons.success}</span>
            <span class="notification-text">${message}</span>
        `;

        // Add to container
        this.container.appendChild(notification);

        // Trigger slide-in animation
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);

        // Wait for display duration
        await new Promise(resolve => setTimeout(resolve, duration));

        // Trigger slide-out animation
        notification.classList.remove('show');
        notification.classList.add('hide');

        // Remove from DOM after animation
        setTimeout(() => {
            notification.remove();
            this.processQueue(); // Process next notification
        }, 400);
    }

    // Success notification
    success(message, duration = 3000) {
        this.show(message, 'success', duration);
    }

    // Error notification
    error(message, duration = 3000) {
        this.show(message, 'error', duration);
    }

    // Info notification
    info(message, duration = 3000) {
        this.show(message, 'info', duration);
    }

    // Warning notification
    warning(message, duration = 3000) {
        this.show(message, 'warning', duration);
    }
}

// Initialize global notification instance on DOM ready
document.addEventListener('DOMContentLoaded', function() {
    if (!window.notify) {
        window.notify = new NotificationManager();
        console.log('✓ Notification system initialized');
    } else {
        window.notify.refreshContainer();
        if (window.notify.isSidebarMode && window.notify.queue.length > 0) {
            while (window.notify.queue.length > 0) {
                const { message, type, duration } = window.notify.queue.shift();
                window.notify.enqueueSidebarMessage(message, type, duration);
            }
            window.notify.isProcessing = false;
        } else if (!window.notify.isProcessing && window.notify.queue.length > 0) {
            window.notify.processQueue();
        }
    }
});

// Fallback for immediate usage
if (!window.notify) {
    window.notify = new NotificationManager();
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { Utils, GAME_CONFIG, NotificationManager };
}