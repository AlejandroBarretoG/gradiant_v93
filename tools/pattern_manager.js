/*
 * Versión: v1.1 (Refactor)
 * Reseña de Cambios: Refactorizado para Inyección de Dependencias (DI).
 * - El constructor ahora acepta '(stateManager, shadowRoot)'.
 * - Todas las búsquedas del DOM (document.querySelector) han sido
 * migradas a 'this.shadowRoot.querySelector' para operar
 * dentro del encapsulamiento del Shadow DOM.
 * - El evento 'patternSelected' ahora se despacha sobre
 * 'this.dom.patternsContainer' (que está encapsulado).
 */
// tools/pattern_manager.js
(function() {
    'use strict';
    window.GradiantTools = window.GradiantTools || {};

    class PatternManager {
        constructor(stateManager, shadowRoot) {
            this.shadowRoot = shadowRoot;
            this.stateManager = stateManager;
            
            this.dom = {
                patternsContainer: this.shadowRoot.querySelector('.patterns-container'),
            };
            this._initEventListeners();
        }

        _initEventListeners() {
            if (!this.dom.patternsContainer) return;

            this.dom.patternsContainer.addEventListener('click', (e) => {
                const patternElement = e.target.closest('.pattern-swatch');
                if (patternElement) {
                    try {
                        const cssBackground = patternElement.style.background;
                        this._dispatchEvent('patternSelected', { css: cssBackground });
                    } catch (error) {
                        console.error("Error al procesar el patrón:", error);
                    }
                }
            });
        }

        _dispatchEvent(eventName, detail) {
            const event = new CustomEvent(eventName, { detail, bubbles: true, cancelable: true });
            this.dom.patternsContainer.dispatchEvent(event);
        }
    }

    window.GradiantTools.PatternManager = PatternManager;
})();