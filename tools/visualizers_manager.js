/*
 * Versión: v1.2 (Fix - Sketch Visualizers)
 * Reseña de Cambios:
 * - Corregidos los sketch visualizers para ángulo, posición y cónico
 * - Añadidos estilos CSS dinámicos para los visualizadores
 * - Mejorada la inicialización de los overlays
 */
(function() {
    'use strict';
    window.GradiantTools = window.GradiantTools || {};

    class VisualizersManager {
        constructor(stateManager, shadowRoot) {
            this.shadowRoot = shadowRoot;
            this.stateManager = stateManager;
            
            this.dom = {
                angleLineOverlay: this.shadowRoot.getElementById('angle-line-overlay'),
                sketchOverlay: this.shadowRoot.getElementById('position-sketch-overlay'),
                conicSketchOverlay: this.shadowRoot.getElementById('conic-sketch-overlay'),
            };
            
            this.layer = null;
            this.isSketchBuilt = false;
            this.isConicSketchBuilt = false;
            
            this.positionMap = {
                'top left': '0% 0%', 'top': '50% 0%', 'top right': '100% 0%',
                'left': '0% 50%', 'center': '50% 50%', 'right': '100% 50%',
                'bottom left': '0% 100%', 'bottom': '50% 100%', 'bottom right': '100% 100%'
            };

            // Añadir estilos para los visualizadores
            this._injectStyles();
        }

        _injectStyles() {
            const styles = `
                #angle-line-overlay .angle-line {
                    position: absolute;
                    top: 50%;
                    left: 0;
                    right: 0;
                    height: 2px;
                    background: #007bff;
                    transform-origin: center;
                    pointer-events: none;
                }
                
                #angle-line-overlay .angle-line::before {
                    content: '';
                    position: absolute;
                    top: -3px;
                    right: 0;
                    width: 8px;
                    height: 8px;
                    background: #007bff;
                    border-radius: 50%;
                }
                
                .sketch-grid {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    pointer-events: none;
                }
                
                .sketch-grid-line {
                    position: absolute;
                    background: rgba(0, 123, 255, 0.3);
                }
                
                .sketch-grid-line.vertical {
                    top: 0;
                    bottom: 0;
                    width: 1px;
                }
                
                .sketch-grid-line.horizontal {
                    left: 0;
                    right: 0;
                    height: 1px;
                }
                
                .sketch-point {
                    position: absolute;
                    width: 12px;
                    height: 12px;
                    background: #007bff;
                    border: 2px solid white;
                    border-radius: 50%;
                    transform: translate(-50%, -50%);
                    pointer-events: none;
                    box-shadow: 0 0 4px rgba(0,0,0,0.5);
                }
                
                .sketch-point.active {
                    background: #ff4444;
                }
                
                #conic-sketch-overlay .angle-line {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    width: 40%;
                    height: 2px;
                    background: #007bff;
                    transform-origin: left center;
                    pointer-events: none;
                }
            `;
            
            const styleEl = document.createElement('style');
            styleEl.textContent = styles;
            this.shadowRoot.appendChild(styleEl);
        }

        update(layer) {
            this.layer = layer;
            this.updateAngleVisualizer();
            this.updatePositionVisualizer();
            this.updateConicVisualizer();
        }

        updateAngleVisualizer() {
            if (this.layer && this.dom.angleLineOverlay && this.dom.angleLineOverlay.classList.contains('visible')) {
                // Crear la línea del ángulo si no existe
                if (!this.dom.angleLineOverlay.querySelector('.angle-line')) {
                    const angleLine = document.createElement('div');
                    angleLine.className = 'angle-line';
                    this.dom.angleLineOverlay.appendChild(angleLine);
                }
                
                const angleLine = this.dom.angleLineOverlay.querySelector('.angle-line');
                if (angleLine) {
                    angleLine.style.transform = `rotate(${this.layer.angle - 90}deg)`;
                }
            }
        }

        updatePositionVisualizer() {
            if (!this.layer || !this.dom.sketchOverlay || !this.dom.sketchOverlay.classList.contains('visible')) return;
            
            const point = this.dom.sketchOverlay.querySelector('.sketch-point');
            if (!point) return;
            
            let positionString = (this.layer.position || 'center').trim().toLowerCase();
            if (this.positionMap[positionString]) {
                positionString = this.positionMap[positionString];
            }
            
            const [x, y] = positionString.split(' ');
            point.style.left = x || '50%';
            point.style.top = y || '50%';
        }
        
        updateConicVisualizer() {
            if (!this.layer || !this.dom.conicSketchOverlay || !this.dom.conicSketchOverlay.classList.contains('visible')) return;
            
            const point = this.dom.conicSketchOverlay.querySelector('.sketch-point');
            const line = this.dom.conicSketchOverlay.querySelector('.angle-line');
            if (!point || !line) return;
            
            let positionString = (this.layer.position || 'center').trim().toLowerCase();
            if (this.positionMap[positionString]) {
                positionString = this.positionMap[positionString];
            }
            
            const [x, y] = positionString.split(' ');
            point.style.left = x || '50%';
            point.style.top = y || '50%';
            line.style.left = x || '50%';
            line.style.top = y || '50%';
            line.style.transform = `rotate(${this.layer.angle}deg)`;
        }

        toggleAngle(show) {
            if (!this.dom.angleLineOverlay) return;
            
            this.dom.angleLineOverlay.classList.toggle('visible', show);
            if (show) {
                this.updateAngleVisualizer();
            }
        }
        
        togglePosition(show) {
            if (!this.dom.sketchOverlay) return;
            
            this.dom.sketchOverlay.classList.toggle('visible', show);
            if (show && !this.isSketchBuilt) {
                this.dom.sketchOverlay.innerHTML = '';
                
                // Crear grid
                const grid = document.createElement('div');
                grid.className = 'sketch-grid';
                
                // Líneas verticales
                ['33.33%', '66.66%'].forEach(pos => {
                    const vLine = document.createElement('div');
                    vLine.className = 'sketch-grid-line vertical';
                    vLine.style.left = pos;
                    grid.appendChild(vLine);
                });
                
                // Líneas horizontales
                ['33.33%', '66.66%'].forEach(pos => {
                    const hLine = document.createElement('div');
                    hLine.className = 'sketch-grid-line horizontal';
                    hLine.style.top = pos;
                    grid.appendChild(hLine);
                });
                
                this.dom.sketchOverlay.appendChild(grid);
                
                // Punto de posición
                const point = document.createElement('div');
                point.className = 'sketch-point active';
                this.dom.sketchOverlay.appendChild(point);
                
                this.isSketchBuilt = true;
            }
            if (show) this.updatePositionVisualizer();
        }

        toggleConic(show) {
            if (!this.dom.conicSketchOverlay) return;
            
            this.dom.conicSketchOverlay.classList.toggle('visible', show);
            if (show && !this.isConicSketchBuilt) {
                this.dom.conicSketchOverlay.innerHTML = '';
                
                const point = document.createElement('div');
                point.className = 'sketch-point active';
                
                const line = document.createElement('div');
                line.className = 'angle-line';
                
                this.dom.conicSketchOverlay.append(point, line);
                this.isConicSketchBuilt = true;
            }
            if (show) this.updateConicVisualizer();
        }
    }

    window.GradiantTools.VisualizersManager = VisualizersManager;
})();