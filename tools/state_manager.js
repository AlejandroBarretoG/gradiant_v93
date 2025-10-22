/*
 * Versión: v1.1 (Restaurado)
 * Reseña de Cambios: Restaurada la versión v1.1.
 * - Incluye la propiedad 'targetSelector' en el estado inicial,
 * necesaria para la funcionalidad de "Edición en Vivo" en
 * 'gradiant-tool.js (v2.1)'.
 */
// tools/state_manager.js
(function() {
    'use strict';
    window.GradiantTools = window.GradiantTools || {};

    class GradiantStateManager {
        constructor() {
            // Estado inicial migrado de app.js
            this.state = {
                layers: [{
                    visible: true,
                    type: 'linear',
                    blendMode: 'normal',
                    angle: 90,
                    shapeSize: '50% 50%',
                    position: 'center',
                    patternType: 'stripes',
                    patternSize: 20,
                    imageUrl: 'https://picsum.photos/300/200',
                    imageRepeat: 'repeat',
                    imageSize: 'auto',
                    imageSizeCustomX: 100,
                    imageSizeCustomY: 100,
                    imagePositionX: 50, 
                    imagePositionY: 50,
                    stops: [
                        { color: { r: 131, g: 58, b: 180, a: 1 }, position: 0 },
                        { color: { r: 253, g: 29, b: 29, a: 1 }, position: 50 },
                        { color: { r: 252, g: 176, b: 69, a: 1 }, position: 100 }
                    ],
                    activeStopIndex: 1,
                    isSketchActive: false,
                    blurPx: 0, 
                }],
                activeLayerIndex: 0,
                showTransparencyPattern: false,
                targetSelector: null, // [NUEVO v1.1] Para Edición en Vivo
            };
        }

        getState() { 
            return this.state; 
        }

        updateState(newStatePart) {
            this.state = { ...this.state, ...newStatePart };
            // Despacha un evento global que el componente escuchará
            this._dispatchEvent('stateChange', { state: this.state });
        }

        _dispatchEvent(eventName, detail) {
            // Usamos 'document' para el evento, siguiendo el patrón de contour-tool
            document.dispatchEvent(new CustomEvent(eventName, { detail, bubbles: true }));
        }
    }

    window.GradiantTools.GradiantStateManager = GradiantStateManager;
})();