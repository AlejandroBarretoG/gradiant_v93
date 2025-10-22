/*
 * Versión: v1.1 (Refactor)
 * Reseña de Cambios: Refactorizado para Inyección de Dependencias (DI).
 * - El constructor ahora acepta '(stateManager, shadowRoot)'.
 * - El 'container' (anteriormente 'stop-list') ahora se
 * busca internamente usando 'this.shadowRoot.getElementById'.
 * - El evento 'stopListAction' ahora se despacha sobre
 * 'this.container' (que está encapsulado).
 */
// tools/stop_list_manager.js
(function() {
    'use strict';
    window.GradiantTools = window.GradiantTools || {};

    class StopListManager {
        constructor(stateManager, shadowRoot) {
            this.shadowRoot = shadowRoot;
            this.stateManager = stateManager;
            
            // El 'container' de este manager es el elemento 'stop-list' en sí
            this.container = this.shadowRoot.getElementById('stop-list');
            this.layer = null;
            this._draggedIndex = null;
            
            // _createUI ahora solo añade clases, no busca en el DOM global
            this._createUI();
            this._initEventListeners();
        }

        _createUI() {
            // this.container ya está definido
            this.container.classList.add('stops-section'); 
            
            // El HTML interno se añade, pero el contenedor principal ya existe.
            this.container.innerHTML = `
                <p class="section-title">PARADAS</p>
                <div class="stop-list"></div>
            `;
            this.listContainer = this.container.querySelector('.stop-list');
        }

        update(layer) {
            // ... (Sin cambios) ...
            this.layer = layer;
            this.render();
        }

        render() {
            // ... (Sin cambios) ...
            if (!this.layer) return;
            const { rgbToHex } = window.GradiantTools;
            this.listContainer.innerHTML = '';
            const isSolidType = this.layer.type === 'solid';
            const isImageType = this.layer.type === 'image';
            const isPatternType = this.layer.type === 'pattern';
            const isSimplifiedType = isSolidType || isImageType || isPatternType;
            this.container.classList.toggle('disabled', isSimplifiedType);
            let stopsToRender = this.layer.stops;
            if (isSimplifiedType) {
                stopsToRender = [];
                if (this.layer.stops.length > 0) {
                    if (isSolidType || isImageType) {
                        stopsToRender.push({ ...this.layer.stops[0], position: 0 });
                    }
                    else if (isPatternType) { 
                        stopsToRender.push({ ...this.layer.stops[0], position: 0 });
                        const lastStop = this.layer.stops[this.layer.stops.length - 1];
                        if (this.layer.stops.length > 1) {
                            stopsToRender.push({ ...lastStop, position: 100 });
                        } else {
                            stopsToRender.push({ ...lastStop, position: 100 });
                        }
                    }
                }
            }
            stopsToRender.forEach((stop, index) => {
                const itemEl = document.createElement('div');
                itemEl.className = 'stop-item';
                itemEl.dataset.index = index;
                itemEl.draggable = !isSimplifiedType;
                if (index === this.layer.activeStopIndex || (isPatternType && index === 1 && this.layer.activeStopIndex === this.layer.stops.length - 1)) {
                    itemEl.classList.add('active');
                }
                const colorPreview = document.createElement('div');
                colorPreview.className = 'stop-color-preview';
                colorPreview.style.backgroundColor = `rgba(${stop.color.r}, ${stop.color.g}, ${stop.color.b}, ${stop.color.a})`;
                let contentInput;
                if (isImageType) {
                    contentInput = document.createElement('span');
                    contentInput.className = 'stop-image-url';
                    const url = this.layer.imageUrl || '';
                    if (url.startsWith('data:')) {
                         contentInput.textContent = '[Archivo Local Cargado]';
                    } else if (url.length > 30) {
                         contentInput.textContent = url.substring(0, 30) + '...';
                    } else {
                         contentInput.textContent = url || 'No URL';
                    }
                    colorPreview.style.visibility = 'hidden'; 
                } else {
                    contentInput = document.createElement('input');
                    contentInput.type = 'text';
                    contentInput.value = rgbToHex(stop.color.r, stop.color.g, stop.color.b);
                    contentInput.dataset.index = index;
                    contentInput.disabled = isSimplifiedType;
                }
                const posInput = document.createElement('input');
                posInput.type = 'number';
                posInput.value = stop.position;
                posInput.dataset.index = index;
                posInput.disabled = isSimplifiedType;
                const deleteBtn = document.createElement('button');
                deleteBtn.className = 'delete-stop';
                deleteBtn.innerHTML = '&times;';
                deleteBtn.dataset.index = index;
                deleteBtn.disabled = isSimplifiedType;
                if (this.layer.stops.length <= 2 || isSimplifiedType) {
                    deleteBtn.style.visibility = 'hidden';
                }
                if (isSolidType || isImageType || isPatternType) {
                    posInput.style.display = 'none';
                }
                itemEl.append(colorPreview, contentInput, posInput, deleteBtn);
                this.listContainer.appendChild(itemEl);
            });
        }

        _initEventListeners() {
            // ... (Sin cambios, el listener se adjunta a this.container) ...
            this.container.addEventListener('click', e => {
                const item = e.target.closest('.stop-item');
                const isClickDisabledType = this.layer.type === 'image' || this.layer.type === 'solid';
                if (!item || isClickDisabledType) return;
                const index = parseInt(item.dataset.index, 10);
                if (e.target.classList.contains('delete-stop')) {
                    this._dispatchEvent('stopListAction', { type: 'delete', index });
                } else {
                    this._dispatchEvent('stopListAction', { type: 'select', index });
                }
            });
            this.container.addEventListener('change', e => {
                if (!e.target.dataset.index) return;
                const isSimplifiedType = this.layer.type === 'pattern' || this.layer.type === 'image' || this.layer.type === 'solid';
                const index = parseInt(e.target.dataset.index, 10);
                if (e.target.type === 'text') {
                    const color = window.GradiantTools.hexToRgb(e.target.value);
                    if (isSimplifiedType && this.layer.stops.length > 0) {
                         let targetIndex = 0;
                         if (this.layer.type === 'pattern' && index === 1) {
                             targetIndex = this.layer.stops.length - 1;
                         }
                         this._dispatchEvent('stopListAction', { type: 'changeColor', index: targetIndex, color });
                    }
                    else if(color) {
                        this._dispatchEvent('stopListAction', { type: 'changeColor', index, color });
                    }
                } else if (e.target.type === 'number' && !isSimplifiedType) {
                    const position = parseInt(e.target.value, 10);
                    this._dispatchEvent('stopListAction', { type: 'changePosition', index, position });
                }
            });
            this.listContainer.addEventListener('dragstart', e => {
                const isSimplifiedType = this.layer.type === 'pattern' || this.layer.type === 'image' || this.layer.type === 'solid';
                if (isSimplifiedType) return;
                if (e.target.classList.contains('stop-item')) {
                    this._draggedIndex = parseInt(e.target.dataset.index, 10);
                    e.target.classList.add('dragging');
                }
            });
            this.listContainer.addEventListener('dragend', e => {
                if (e.target.classList.contains('stop-item')) {
                    e.target.classList.remove('dragging');
                    this._draggedIndex = null;
                }
            });
            this.listContainer.addEventListener('dragover', e => {
                e.preventDefault();
                const targetItem = e.target.closest('.stop-item');
                if (targetItem && parseInt(targetItem.dataset.index, 10) !== this._draggedIndex) {
                }
            });
            this.listContainer.addEventListener('drop', e => {
                e.preventDefault();
                const isSimplifiedType = this.layer.type === 'pattern' || this.layer.type === 'image' || this.layer.type === 'solid';
                if (isSimplifiedType) return;
                const targetItem = e.target.closest('.stop-item');
                if (targetItem) {
                    const droppedOnIndex = parseInt(targetItem.dataset.index, 10);
                    if (this._draggedIndex !== null && this._draggedIndex !== droppedOnIndex) {
                        this._dispatchEvent('stopListAction', { 
                            type: 'reorder', 
                            fromIndex: this._draggedIndex, 
                            toIndex: droppedOnIndex 
                        });
                    }
                }
            });
        }

        _dispatchEvent(eventName, detail) {
            // ... (Sin cambios, el evento se despacha sobre this.container) ...
            const event = new CustomEvent(eventName, { detail, bubbles: true, cancelable: true });
            this.container.dispatchEvent(event);
        }
    }

    window.GradiantTools.StopListManager = StopListManager;
})();