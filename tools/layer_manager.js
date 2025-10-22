/*
 * Versión: v1.1 (Refactor)
 * Reseña de Cambios: Refactorizado para Inyección de Dependencias (DI).
 * - El constructor ahora acepta '(stateManager, shadowRoot)'.
 * - Los elementos del DOM (pasados como 'options' anteriormente)
 * ahora se buscan internamente usando 'this.shadowRoot.getElementById'.
 */
// tools/layer_manager.js
(function() {
    'use strict';
    window.GradiantTools = window.GradiantTools || {};

    class LayerManager {
        constructor(stateManager, shadowRoot) {
            this.shadowRoot = shadowRoot;
            this.stateManager = stateManager;
            
            this.dom = {
                layerList: this.shadowRoot.getElementById('layer-list'),
                addLayerBtn: this.shadowRoot.getElementById('add-layer-btn'),
                deleteLayerBtn: this.shadowRoot.getElementById('delete-layer-btn'),
                duplicateLayerBtn: this.shadowRoot.getElementById('duplicate-layer-btn'),
                moveLayerUpBtn: this.shadowRoot.getElementById('move-layer-up-btn'),
                moveLayerDownBtn: this.shadowRoot.getElementById('move-layer-down-btn'),
            };

            this.layers = [];
            this.activeLayerIndex = 0;

            this._initEventListeners();
        }

        update(layers, activeLayerIndex) {
            // ... (Sin cambios) ...
            this.layers = layers;
            this.activeLayerIndex = activeLayerIndex;
            this.render();
        }

        render() {
            // ... (Sin cambios) ...
            this.dom.layerList.innerHTML = '';
            this.layers.forEach((layer, index) => {
                const item = document.createElement('li');
                item.className = 'layer-item';
                item.dataset.index = index;
                if (index === this.activeLayerIndex) item.classList.add('active');
                if (!layer.visible) item.classList.add('hidden');
                
                const visibilityBtn = document.createElement('button');
                visibilityBtn.className = 'layer-visibility-btn';
                visibilityBtn.title = 'Toggle visibility';
                visibilityBtn.innerHTML = layer.visible 
                    ? `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`
                    : `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`;

                const preview = document.createElement('div');
                preview.className = 'layer-preview';
                preview.style.background = window.GradiantTools.generateSingleGradientCss(layer);

                const name = document.createElement('span');
                name.className = 'layer-name';
                name.textContent = `Capa ${index + 1}`;

                const sketchBtn = document.createElement('button');
                sketchBtn.className = 'layer-visualizer-btn sketch-toggle-btn';
                sketchBtn.title = 'Visualizar Sketch';
                sketchBtn.innerHTML = `<span class="material-symbols-outlined">grid_3x3</span>`;
                sketchBtn.classList.toggle('active', !!layer.isSketchActive);

                const blendModeSelect = document.createElement('select');
                blendModeSelect.className = 'layer-blend-mode';
                blendModeSelect.innerHTML = `<option value="normal">Normal</option><option value="multiply">Multiply</option><option value="screen">Screen</option><option value="overlay">Overlay</option><option value="darken">Darken</option><option value="lighten">Lighten</option><option value="color-dodge">Color Dodge</option><option value="color-burn">Color Burn</option><option value="hard-light">Hard Light</option><option value="soft-light">Soft Light</option><option value="difference">Difference</option><option value="exclusion">Exclusion</option><option value="hue">Hue</option><option value="saturation">Saturation</option><option value="color">Color</option><option value="luminosity">Luminosity</option>`;
                blendModeSelect.value = layer.blendMode;
                blendModeSelect.dataset.index = index;

                item.append(visibilityBtn, preview, name, sketchBtn, blendModeSelect);
                this.dom.layerList.appendChild(item);
            });

            this.dom.moveLayerUpBtn.disabled = this.activeLayerIndex === 0;
            this.dom.moveLayerDownBtn.disabled = this.activeLayerIndex === this.layers.length - 1;
            this.dom.deleteLayerBtn.disabled = this.layers.length <= 1;
        }

        _initEventListeners() {
            // ... (Sin cambios, los listeners se adjuntan a los elementos del DOM interno) ...
            this.dom.addLayerBtn.addEventListener('click', () => this._dispatchEvent('layerAction', { type: 'add' }));
            this.dom.deleteLayerBtn.addEventListener('click', () => this._dispatchEvent('layerAction', { type: 'delete' }));
            this.dom.duplicateLayerBtn.addEventListener('click', () => this._dispatchEvent('layerAction', { type: 'duplicate' }));
            this.dom.moveLayerUpBtn.addEventListener('click', () => this._dispatchEvent('layerAction', { type: 'moveUp' }));
            this.dom.moveLayerDownBtn.addEventListener('click', () => this._dispatchEvent('layerAction', { type: 'moveDown' }));

            this.dom.layerList.addEventListener('click', e => {
                const layerItem = e.target.closest('.layer-item');
                if (!layerItem) return;
                const index = parseInt(layerItem.dataset.index, 10);
                if (e.target.closest('.layer-visibility-btn')) {
                    this._dispatchEvent('layerAction', { type: 'toggleVisibility', index });
                } else if (e.target.closest('.sketch-toggle-btn')) {
                    this._dispatchEvent('layerAction', { type: 'toggleSketchVisualizer', index });
                } else if (!e.target.closest('.layer-blend-mode')) {
                    this._dispatchEvent('layerAction', { type: 'select', index });
                }
            });

            this.dom.layerList.addEventListener('change', e => {
                if (e.target.classList.contains('layer-blend-mode')) {
                    const index = parseInt(e.target.dataset.index, 10);
                    const blendMode = e.target.value;
                    this._dispatchEvent('layerAction', { type: 'changeBlendMode', index, blendMode });
                }
            });
        }

        _dispatchEvent(eventName, detail) {
            // ... (Sin cambios, el evento se despacha sobre layerList, que está encapsulado) ...
            const event = new CustomEvent(eventName, { detail, bubbles: true, cancelable: true });
            this.dom.layerList.dispatchEvent(event);
        }
    }

    window.GradiantTools.LayerManager = LayerManager;
})();