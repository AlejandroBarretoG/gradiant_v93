/*
 * Versión: v1.1 (Refactor - CORREGIDO)
 * Reseña de Cambios: Refactorizado para Inyección de Dependencias (DI).
 * - El constructor ahora acepta '(stateManager, shadowRoot)'.
 * - El 'previewElement' ahora se busca internamente usando 'this.shadowRoot.getElementById'.
 * - El evento 'previewInteraction' ahora se despacha sobre 'this.previewElement'.
 * - Asegura que la clase correcta 'PreviewManager' sea definida y exportada.
 */
// tools/preview_manager.js
(function() {
    'use strict';
    // Asegura que el objeto global exista
    window.GradiantTools = window.GradiantTools || {};

    class PreviewManager {
        constructor(stateManager, shadowRoot) {
            this.shadowRoot = shadowRoot;
            this.stateManager = stateManager;

            this.previewElement = this.shadowRoot.getElementById('gradient-preview');

            // Validar que el elemento preview existe
            if (!this.previewElement) {
                console.error("PreviewManager: No se encontró '#gradient-preview' en el Shadow DOM.");
                return; // Detener si el elemento esencial falta
            }

            this.layer = null;
            this._initEventListeners();
        }

        update(layer) {
            this.layer = layer;
            // La lógica de renderizado del preview está en gradiant-tool.js (updateUI)
        }

        _initEventListeners() {
            // El previewElement fue validado en el constructor
            this.previewElement.addEventListener('mousedown', e => {
                 // Bloquear si no hay capa o si es un tipo no interactivo como 'pattern' o 'solid'
                 if (!this.layer || this.layer.type === 'pattern' || this.layer.type === 'solid') return;

                const rect = this.previewElement.getBoundingClientRect();

                if (this.layer.type === 'linear') {
                    const onAngleDrag = (moveEvent) => {
                        const centerX = rect.left + rect.width / 2;
                        const centerY = rect.top + rect.height / 2;
                        const angleRad = Math.atan2(moveEvent.clientY - centerY, moveEvent.clientX - centerX);
                        let angleDeg = Math.round(angleRad * 180 / Math.PI) + 90; // Ajuste para que 0 sea arriba
                        if (angleDeg < 0) angleDeg += 360;
                        this._dispatchEvent('previewInteraction', { type: 'angle', value: angleDeg });
                    };
                    document.addEventListener('mousemove', onAngleDrag);
                    document.addEventListener('mouseup', () => document.removeEventListener('mousemove', onAngleDrag), { once: true });
                    onAngleDrag(e); // Ejecutar una vez al inicio
                }
                else if (this.layer.type === 'radial') {
                    if (e.ctrlKey) { // Drag size
                        const startX = e.clientX;
                        const startY = e.clientY;
                        // Leer tamaño inicial del estado para drag relativo
                        const initialSize = (this.layer.shapeSize || '50% 50%').split(' ').map(s => parseFloat(s) || 50);

                        const onSizeDrag = (moveEvent) => {
                            const dx = moveEvent.clientX - startX;
                            const dy = moveEvent.clientY - startY;
                            let widthPercent, heightPercent;

                            if (moveEvent.shiftKey) { // Mantener proporción con Shift
                                // Calcular el cambio basado en la mayor distancia (X o Y)
                                const distance = Math.max(Math.abs(dx), Math.abs(dy));
                                const sign = Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : Math.sign(dy);
                                // Aplicar cambio proporcional a ambas dimensiones desde el inicio
                                const changePercent = (distance / Math.min(rect.width, rect.height)) * 100 * sign;
                                widthPercent = Math.max(0, initialSize[0] + changePercent);
                                heightPercent = Math.max(0, initialSize[1] + changePercent);

                            } else {
                                // Aplicar cambio relativo e independiente
                                widthPercent = Math.max(0, initialSize[0] + (dx / rect.width) * 100);
                                heightPercent = Math.max(0, initialSize[1] + (dy / rect.height) * 100);
                            }
                            // Limitar a un máximo razonable
                            widthPercent = Math.min(200, widthPercent);
                            heightPercent = Math.min(200, heightPercent);

                            const value = `${Math.round(widthPercent)}% ${Math.round(heightPercent)}%`;
                            this._dispatchEvent('previewInteraction', { type: 'shapeSize', value });
                        };
                        document.addEventListener('mousemove', onSizeDrag);
                        document.addEventListener('mouseup', () => document.removeEventListener('mousemove', onSizeDrag), { once: true });
                        // No llamar onSizeDrag(e) al inicio para drag relativo correcto
                    }
                    else { // Drag position
                        const onPositionDrag = (moveEvent) => {
                            let x = Math.round((moveEvent.clientX - rect.left) / rect.width * 100);
                            let y = Math.round((moveEvent.clientY - rect.top) / rect.height * 100);
                            x = Math.max(0, Math.min(100, x));
                            y = Math.max(0, Math.min(100, y));
                            const value = `${x}% ${y}%`;
                            this._dispatchEvent('previewInteraction', { type: 'position', value });
                        };
                        document.addEventListener('mousemove', onPositionDrag);
                        document.addEventListener('mouseup', () => document.removeEventListener('mousemove', onPositionDrag), { once: true });
                        onPositionDrag(e); // Ejecutar una vez al inicio
                    }
                } else if (this.layer.type === 'conic') {
                    if (e.ctrlKey) { // Arrastrar ángulo para Cónico
                        const onAngleDrag = (moveEvent) => {
                             let [centerXPercent, centerYPercent] = (this.layer.position || '50% 50%').split(' ').map(val => parseFloat(val) || 50);
                             const centerX = rect.left + (rect.width * centerXPercent / 100);
                             const centerY = rect.top + (rect.height * centerYPercent / 100);
                             const angleRad = Math.atan2(moveEvent.clientY - centerY, moveEvent.clientX - centerX);
                             let angleDeg = Math.round(angleRad * 180 / Math.PI); // Ángulo matemático estándar
                             // Ajustar para coincidir con la convención 'from Xdeg' de CSS conic-gradient (0deg es arriba)
                             angleDeg = (angleDeg + 90 + 360) % 360;
                             this._dispatchEvent('previewInteraction', { type: 'angle', value: angleDeg });
                        };
                        document.addEventListener('mousemove', onAngleDrag);
                        document.addEventListener('mouseup', () => document.removeEventListener('mousemove', onAngleDrag), { once: true });
                        onAngleDrag(e); // Ejecutar una vez al inicio
                    } else { // Arrastrar posición para Cónico
                        const onPositionDrag = (moveEvent) => {
                            let x = Math.round((moveEvent.clientX - rect.left) / rect.width * 100);
                            let y = Math.round((moveEvent.clientY - rect.top) / rect.height * 100);
                            x = Math.max(0, Math.min(100, x));
                            y = Math.max(0, Math.min(100, y));
                            const value = `${x}% ${y}%`;
                            this._dispatchEvent('previewInteraction', { type: 'position', value });
                        };
                        document.addEventListener('mousemove', onPositionDrag);
                        document.addEventListener('mouseup', () => document.removeEventListener('mousemove', onPositionDrag), { once: true });
                        onPositionDrag(e); // Ejecutar una vez al inicio
                    }
                }
                else if (this.layer.type === 'image') {
                     const onPositionDrag = (moveEvent) => {
                        let x = Math.round((moveEvent.clientX - rect.left) / rect.width * 100);
                        // background-position Y: 0% es arriba, 100% es abajo
                        let y = Math.round((moveEvent.clientY - rect.top) / rect.height * 100);

                        x = Math.max(0, Math.min(100, x));
                        y = Math.max(0, Math.min(100, y));

                        this._dispatchEvent('previewInteraction', { type: 'imagePosition', value: { x, y } });
                    };
                    document.addEventListener('mousemove', onPositionDrag);
                    document.addEventListener('mouseup', () => document.removeEventListener('mousemove', onPositionDrag), { once: true });
                    onPositionDrag(e); // Ejecutar una vez al inicio
                }
            });
        }

        _dispatchEvent(eventName, detail) {
            // El previewElement existe (validado en constructor)
            const event = new CustomEvent(eventName, { detail, bubbles: true, cancelable: true });
            this.previewElement.dispatchEvent(event);
        }
    }

    // Asegura que la clase CORRECTA se adjunte correctamente al objeto global
    window.GradiantTools.PreviewManager = PreviewManager;
})();