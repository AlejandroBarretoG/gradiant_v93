/*
 * Versión: v1.3 (Fix - Gradient Bar Loading)
 * Reseña de Cambios:
 * - Corregido el problema de carga del gradient bar
 * - Añadida validación de stops
 * - Mejorado el manejo de tipos restringidos
 */
(function() {
    'use strict';
    window.GradiantTools = window.GradiantTools || {};

    class GradientSlider {
        constructor(stateManager, shadowRoot) {
            this.shadowRoot = shadowRoot;
            this.stateManager = stateManager;
            
            this.gradientBar = this.shadowRoot.getElementById('gradient-bar');
            this.stopInputsContainer = this.shadowRoot.getElementById('stop-inputs');
            
            this.stops = [];
            this.activeStopIndex = 0;
            this.layer = null;

            // Inicializar después de que el DOM esté listo
            setTimeout(() => {
                this._initEventListeners();
            }, 100);
        }

        update(layer) {
            if (!layer) {
                console.warn("GradientSlider.update() recibió un layer nulo o indefinido.");
                this.layer = null;
                this.render();
                return;
            }
            
            this.layer = layer;
            this.stops = Array.isArray(layer.stops) ? layer.stops : [];
            this.activeStopIndex = layer.activeStopIndex || 0;
            
            // Determinar si es tipo restringido
            this.layer.isRestrictedType = ['image', 'solid', 'pattern'].includes(this.layer.type);
            
            this.render();
        }

        render() {
            if (!this.layer || !this.gradientBar || !this.stopInputsContainer) {
                 if(this.gradientBar) this.gradientBar.innerHTML = '';
                 if(this.stopInputsContainer) this.stopInputsContainer.innerHTML = '';
                 return;
            }

            // Limpiar contenedores
            this.gradientBar.innerHTML = '';
            this.stopInputsContainer.innerHTML = '';
            
            // Generar y aplicar el gradiente
            const gradientCss = window.GradiantTools.generateSingleGradientCss(this.layer);
            if (gradientCss) {
                this.gradientBar.style.background = gradientCss;
            }
            
            this.gradientBar.classList.toggle('is-no-stops', this.layer.isRestrictedType);
            
            // Renderizar stops
            const stopsToRender = this.stops;
            
            stopsToRender.forEach((stop, index) => {
                // Crear elemento de stop en la barra
                const stopEl = document.createElement('div');
                stopEl.className = 'color-stop';
                stopEl.style.left = `${stop.position}%`;
                stopEl.style.backgroundColor = `rgba(${stop.color.r}, ${stop.color.g}, ${stop.color.b}, ${stop.color.a})`;
                stopEl.dataset.index = index;
                
                if (index === this.activeStopIndex) {
                    stopEl.classList.add('active');
                }
                
                this.gradientBar.appendChild(stopEl);
                
                // Crear input para el stop
                const inputEl = document.createElement('input');
                inputEl.type = 'number';
                inputEl.min = '0';
                inputEl.max = '100';
                inputEl.value = stop.position;
                inputEl.dataset.index = index;
                
                if (index === this.activeStopIndex) {
                    inputEl.classList.add('active');
                }
                
                this.stopInputsContainer.appendChild(inputEl);
            });
        }

        _initEventListeners() {
            if (!this.gradientBar || !this.stopInputsContainer) {
                console.warn('GradientSlider: Elementos del DOM no encontrados');
                return;
            }

            this.gradientBar.addEventListener('mousedown', e => {
                if (!this.layer) return;
                
                if (e.target.classList.contains('color-stop')) {
                    this._handleStopMouseDown(e);
                } else {
                    this._handleBarMouseDown(e);
                }
            });
            
            this.stopInputsContainer.addEventListener('change', e => {
                if (!this.layer) return;
                const target = e.target;
                if (target.type === 'number' && target.dataset.index) {
                    if (this.layer.isRestrictedType) return;
                    
                    const index = parseInt(target.dataset.index, 10);
                    let position = parseInt(target.value, 10);
                    position = Math.round(Math.max(0, Math.min(100, position)));
                    
                    this._dispatchEvent('stopMove', { index, position });
                }
            });
        }

        _handleStopMouseDown(e) {
            if (!this.layer) return;
            
            const index = parseInt(e.target.dataset.index, 10);
            this._dispatchEvent('stopSelect', { index });
            
            if (e.detail === 2) {
                if (this.stops && this.stops.length > 2 && !this.layer.isRestrictedType) {
                    this._dispatchEvent('stopRemove', { index });
                }
                return;
            }
            
            if (this.layer.isRestrictedType) return;
            
            const onMouseMove = (moveEvent) => {
                const rect = this.gradientBar.getBoundingClientRect();
                let percent = (moveEvent.clientX - rect.left) / rect.width * 100;
                percent = Math.round(Math.max(0, Math.min(100, percent)));
                this._dispatchEvent('stopMove', { index, position: percent });
            };
            
            const onMouseUp = () => {
                document.removeEventListener('mousemove', onMouseMove);
                document.removeEventListener('mouseup', onMouseUp);
            };
            
            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', onMouseUp, { once: true });
        }

        _handleBarMouseDown(e) {
            if (!this.layer) return;
            if (this.layer.isRestrictedType) return;
            
            const rect = this.gradientBar.getBoundingClientRect();
            const position = Math.round((e.clientX - rect.left) / rect.width * 100);
            this._dispatchEvent('stopAdd', { position });
        }
        
        _dispatchEvent(eventName, detail) {
            if (!this.gradientBar) return;
            
            const event = new CustomEvent(eventName, {
                detail,
                bubbles: true,
                cancelable: true
            });
            this.gradientBar.dispatchEvent(event);
        }
    }

    window.GradiantTools.GradientSlider = GradientSlider;
})();