/*
 * Versión: v1.1 (Refactor - Verificado)
 * Reseña de Cambios: Refactorizado para Inyección de Dependencias (DI).
 * - El constructor ahora acepta '(stateManager, shadowRoot)'.
 * - Todas las búsquedas del DOM (document.querySelector) han sido
 * migradas a 'this.shadowRoot.querySelector' para operar
 * dentro del encapsulamiento del Shadow DOM.
 * - El evento 'presetSelected' ahora se despacha sobre
 * 'this.dom.presetsContainer' (que está encapsulado).
 */
// tools/presets_manager.js
(function() {
    'use strict';
    // Asegura que el objeto global exista ANTES de intentar añadirle propiedades.
    window.GradiantTools = window.GradiantTools || {};

    class PresetsManager {
        constructor(stateManager, shadowRoot) {
            this.shadowRoot = shadowRoot;
            this.stateManager = stateManager;

            // Búsqueda DOM encapsulada
            this.dom = {
                presetsContainer: this.shadowRoot.querySelector('.presets-container'),
                presets: this.shadowRoot.querySelectorAll('.presets-container .preset-swatch'),
            };
            
            // Validar que los elementos DOM existen antes de añadir listeners
            if (!this.dom.presetsContainer) {
                console.warn("PresetsManager: No se encontró '.presets-container' en el Shadow DOM.");
                return; // Evita errores si el contenedor no está
            }
            
            this._initEventListeners();
        }

        _initEventListeners() {
            // El contenedor ya fue validado en el constructor
            if (this.dom.presets.length === 0) {
                 console.warn("PresetsManager: No se encontraron '.preset-swatch' dentro de '.presets-container'.");
                 // Puede continuar, pero no habrá presets interactivos.
            }

            this.dom.presets.forEach(presetElement => {
                presetElement.addEventListener('click', () => {
                    // Validar dataset antes de parsear
                    if (!presetElement.dataset || !presetElement.dataset.stops) {
                        console.error("Error en preset: falta 'data-stops'.", presetElement);
                        return;
                    }
                    try {
                        const stopsData = JSON.parse(presetElement.dataset.stops);
                        // Asegurarse de que stopsData es un array
                        if (Array.isArray(stopsData)) {
                             this._dispatchEvent('presetSelected', { stops: stopsData });
                        } else {
                            console.error("Error en preset: 'data-stops' no es un array JSON válido.", presetElement.dataset.stops);
                        }
                    } catch (error) {
                        console.error("Error al parsear 'data-stops' del preajuste:", error, presetElement.dataset.stops);
                    }
                });
            });
        }

        _dispatchEvent(eventName, detail) {
            // El contenedor existe (validado en constructor)
            const event = new CustomEvent(eventName, { detail, bubbles: true, cancelable: true });
            this.dom.presetsContainer.dispatchEvent(event);
        }
    }

    // Asegura que la clase se adjunte correctamente al objeto global
    window.GradiantTools.PresetsManager = PresetsManager;
})();