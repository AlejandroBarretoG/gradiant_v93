/*
 * Versión: v1.3 (Refactor - Cleanup)
 * Reseña de Cambios: Eliminado botón redundante 'generatePaletteBtn'.
 * - Eliminada la referencia al botón del DOM y su event listener, ya que
 * la paleta se regenera automáticamente al cambiar los inputs.
 * - (v1.1) Refactorizado para Inyección de Dependencias (DI).
 */
// tools/color_picker.js
(function() {
    'use strict';
    window.GradiantTools = window.GradiantTools || {};

    class ColorPicker {
        constructor(stateManager, shadowRoot) {
            this.shadowRoot = shadowRoot;
            this.stateManager = stateManager;

            this.dom = {
                colorPicker: this.shadowRoot.getElementById('color-picker'),
                pickerHandle: this.shadowRoot.getElementById('picker-handle'),
                lightnessSlider: this.shadowRoot.getElementById('lightness-slider'),
                lightnessHandle: this.shadowRoot.getElementById('lightness-handle'),
                hueSlider: this.shadowRoot.getElementById('hue-slider'),
                hueHandle: this.shadowRoot.getElementById('hue-handle'),
                alphaSlider: this.shadowRoot.getElementById('alpha-slider'),
                alphaHandle: this.shadowRoot.getElementById('alpha-handle'),
                blurSlider: this.shadowRoot.getElementById('blur-slider'),
                blurHandle: this.shadowRoot.getElementById('blur-handle'),
                inputR: this.shadowRoot.getElementById('input-r'),
                inputG: this.shadowRoot.getElementById('input-g'),
                inputB: this.shadowRoot.getElementById('input-b'),
                inputA: this.shadowRoot.getElementById('input-a'),
                inputHex: this.shadowRoot.getElementById('input-hex'),
                nativeColorInput: this.shadowRoot.getElementById('native-color-input'),
                nativePickerBtn: this.shadowRoot.getElementById('native-picker-btn'),
                websafePaletteSwatches: this.shadowRoot.getElementById('websafe-palette'),
                rowsInput: this.shadowRoot.getElementById('rowsInput'),
                colsInput: this.shadowRoot.getElementById('colsInput'),
                // generatePaletteBtn: ELIMINADO
                inputStartPercent: this.shadowRoot.getElementById('input-start-percent'),
                inputEndPercent: this.shadowRoot.getElementById('input-end-percent'),
                customPaletteSwatches: this.shadowRoot.getElementById('custom-palette'),
                addToPaletteBtn: this.shadowRoot.getElementById('add-to-palette-btn'),
            };

            this.color = { r: 0, g: 0, b: 0, a: 1 };
            this.hsv = { h: 0, s: 0, v: 0 };
            this.customPalette = this._loadCustomPalette();
            this.blurPx = 0;

            this._initEventListeners();

            this._renderWebsafePalette();
            this._renderCustomPalette();
        }

        update(newColor, blurPx = 0) {
           // ... (Sin cambios) ...
           this.color = { ...newColor };
           this.hsv = window.GradiantTools.rgbToHsv(this.color.r, this.color.g, this.color.b);
           this.blurPx = blurPx;
           this.render();
        }

        render() {
           // ... (Sin cambios) ...
           const { r, g, b, a } = this.color;
           const { h, s, v } = this.hsv;
           const { rgbToHex, hsvToRgb } = window.GradiantTools;

           this.dom.inputR.value = r;
           this.dom.inputG.value = g;
           this.dom.inputB.value = b;
           this.dom.inputA.value = Math.round(a * 100);
           this.dom.inputHex.value = rgbToHex(r, g, b);

           const pureHue = hsvToRgb(h, 100, 100);
           this.dom.colorPicker.style.background = `linear-gradient(to top, black, transparent), linear-gradient(to right, white, rgb(${pureHue.r}, ${pureHue.g}, ${pureHue.b}))`;
           this.dom.pickerHandle.style.left = `${s}%`;
           this.dom.pickerHandle.style.top = `${100 - v}%`;

           this.dom.lightnessSlider.style.background = `linear-gradient(to right, white, rgb(${pureHue.r}, ${pureHue.g}, ${pureHue.b}), black)`;
           let lightnessPercent = v / 100;
           this.dom.lightnessHandle.style.left = `${lightnessPercent * 100}%`;
           this.dom.lightnessHandle.textContent = Math.round(v);

           this.dom.hueHandle.style.left = `${h / 3.6}%`;
           this.dom.hueHandle.textContent = Math.round(h);

           this.dom.alphaHandle.style.left = `${a * 100}%`;
           this.dom.alphaHandle.textContent = Math.round(a * 100);
           this.dom.alphaSlider.style.background = `linear-gradient(to right, rgba(${r}, ${g}, ${b}, 0), rgba(${r}, ${g}, ${b}, 1)), repeating-linear-gradient(45deg, #ccc, #ccc 4px, #fff 4px, #fff 8px)`;

           const blurPercent = (this.blurPx / 25) * 100;
           this.dom.blurHandle.style.left = `${blurPercent}%`;
           this.dom.blurHandle.textContent = this.blurPx.toFixed(1);
        }

        _loadCustomPalette() {
           // ... (Sin cambios) ...
           try {
               const savedPalette = localStorage.getItem('gradiantCustomPalette');
               return savedPalette ? JSON.parse(savedPalette) : [];
           } catch (e) {
               console.error("Error loading custom palette from localStorage", e);
               return [];
           }
        }

        _addCustomColor(color) {
           // ... (Sin cambios) ...
           const colorForStorage = { r: color.r, g: color.g, b: color.b, a: 1 };
           if (this.customPalette.length >= 60) {
                this.customPalette.shift();
           }
           this.customPalette.push(colorForStorage);
           localStorage.setItem('gradiantCustomPalette', JSON.stringify(this.customPalette));
           this._renderCustomPalette();
        }

        _removeCustomColor(colorToRemove) {
           // ... (Sin cambios) ...
            const index = this.customPalette.findIndex(c =>
                c.r === colorToRemove.r &&
                c.g === colorToRemove.g &&
                c.b === colorToRemove.b
            );
            if (index > -1) {
                this.customPalette.splice(index, 1);
                localStorage.setItem('gradiantCustomPalette', JSON.stringify(this.customPalette));
                this._renderCustomPalette();
            }
        }

        _renderCustomPalette() {
           // ... (Sin cambios) ...
            if (!this.dom.customPaletteSwatches) return;
            this.dom.customPaletteSwatches.innerHTML = '';
            this.customPalette.forEach(color => this._createSwatch(color, this.dom.customPaletteSwatches));
        }

        _renderWebsafePalette() {
           // ... (Sin cambios) ...
            if (!this.dom.websafePaletteSwatches) return;
            const rows = parseInt(this.dom.rowsInput?.value, 10) || 10;
            const cols = parseInt(this.dom.colsInput?.value, 10) || 24;
            const startPercent = parseInt(this.dom.inputStartPercent?.value, 10) || 0;
            const endPercent = parseInt(this.dom.inputEndPercent?.value, 10) || 100;
            const finalStartPercent = Math.max(0, Math.min(100, startPercent));
            const finalEndPercent = Math.max(0, Math.min(100, endPercent));
            this.dom.websafePaletteSwatches.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
            const palette = window.GradiantTools.generateWebsafePalette(rows, cols, finalStartPercent, finalEndPercent);
            this.dom.websafePaletteSwatches.innerHTML = '';
            palette.forEach(color => this._createSwatch(color, this.dom.websafePaletteSwatches));
        }

        _initEventListeners() {
            this.dom.inputR.addEventListener('change', () => this._handleRGBChange());
            this.dom.inputG.addEventListener('change', () => this._handleRGBChange());
            this.dom.inputB.addEventListener('change', () => this._handleRGBChange());
            this.dom.inputA.addEventListener('change', e => this._handleAlphaChange(parseInt(e.target.value, 10)));
            this.dom.inputHex.addEventListener('change', e => this._handleHexChange(e.target.value));

            if (this.dom.nativePickerBtn) {
                this.dom.nativePickerBtn.addEventListener('click', () => this.dom.nativeColorInput.click());
                this.dom.nativeColorInput.addEventListener('input', e => this._handleHexChange(e.target.value));
            }

            if (this.dom.addToPaletteBtn) {
                this.dom.addToPaletteBtn.addEventListener('click', () => this._addCustomColor(this.color));
            }

            this.dom.colorPicker.addEventListener('mousedown', e => this._handleSaturationValueDrag(e));
            this.dom.hueSlider.addEventListener('mousedown', e => this._handleSliderDrag(this.dom.hueSlider, percent => this._handleHueChange(percent * 3.6), e));
            this.dom.alphaSlider.addEventListener('mousedown', e => this._handleSliderDrag(this.dom.alphaSlider, percent => this._handleAlphaChange(percent), e));
            this.dom.lightnessSlider.addEventListener('mousedown', e => this._handleSliderDrag(this.dom.lightnessSlider, percent => this._handleLightnessChange(percent), e));

            if (this.dom.blurSlider) {
                this.dom.blurSlider.addEventListener('mousedown', e => this._handleSliderDrag(this.dom.blurSlider, percent => this._handleBlurChange(percent), e));
            }

            if (this.dom.websafePaletteSwatches) {
                this.dom.websafePaletteSwatches.addEventListener('click', e => {
                    const swatch = e.target.closest('.palette-swatch');
                    if (!swatch) return;
                    const r = parseInt(swatch.dataset.r, 10);
                    const g = parseInt(swatch.dataset.g, 10);
                    const b = parseInt(swatch.dataset.b, 10);
                    const colorSelection = { r, g, b, a: this.color.a };
                    const colorForStorage = { r, g, b, a: 1 };
                    if (e.detail === 2) {
                        this._addCustomColor(colorForStorage);
                    } else {
                        this._notifyChange(colorSelection);
                    }
                });
            }

            if (this.dom.customPaletteSwatches) {
                this.dom.customPaletteSwatches.addEventListener('click', e => {
                    const swatch = e.target.closest('.palette-swatch');
                    if (!swatch) return;
                    const r = parseInt(swatch.dataset.r, 10);
                    const g = parseInt(swatch.dataset.g, 10);
                    const b = parseInt(swatch.dataset.b, 10);
                    const colorForRemoval = { r, g, b, a: 1 };
                    const colorForSelection = { r, g, b, a: this.color.a };
                    if (e.detail === 2) {
                         this._removeCustomColor(colorForRemoval);
                    } else {
                         this._notifyChange(colorForSelection);
                    }
                });
            }

            // Listener del botón ELIMINADO
            // if (this.dom.generatePaletteBtn) { ... }

            // Listeners automáticos en los inputs de configuración de paleta
            if (this.dom.rowsInput) this.dom.rowsInput.addEventListener('change', () => this._renderWebsafePalette());
            if (this.dom.colsInput) this.dom.colsInput.addEventListener('change', () => this._renderWebsafePalette());
            if (this.dom.inputStartPercent) this.dom.inputStartPercent.addEventListener('change', () => this._renderWebsafePalette());
            if (this.dom.inputEndPercent) this.dom.inputEndPercent.addEventListener('change', () => this._renderWebsafePalette());
        }

        _createSwatch(color, container) {
           // ... (Sin cambios) ...
           const swatchEl = document.createElement('div');
           swatchEl.className = 'palette-swatch';
           swatchEl.style.backgroundColor = `rgb(${color.r}, ${color.g}, ${color.b})`;
           swatchEl.dataset.r = color.r;
           swatchEl.dataset.g = color.g;
           swatchEl.dataset.b = color.b;
           container.appendChild(swatchEl);
        }

        _handleRGBChange() {
           // ... (Sin cambios) ...
           const newColor = {
               r: parseInt(this.dom.inputR.value, 10) || 0, // Añadir fallback
               g: parseInt(this.dom.inputG.value, 10) || 0,
               b: parseInt(this.dom.inputB.value, 10) || 0,
           };
           this._notifyChange(newColor);
        }

        _handleAlphaChange(percent) {
           // ... (Sin cambios) ...
           this._notifyChange({ a: (percent || 0) / 100 }); // Añadir fallback
        }

        _handleHexChange(hexValue) {
           // ... (Sin cambios) ...
           this._notifyChange(window.GradiantTools.hexToRgb(hexValue));
        }

        _handleHueChange(newHue) {
           // ... (Sin cambios) ...
           const newColor = window.GradiantTools.hsvToRgb(newHue, this.hsv.s, this.hsv.v);
           this._notifyChange(newColor);
        }

        _handleLightnessChange(percent) {
           // ... (Sin cambios) ...
           let newV = Math.max(0, Math.min(100, percent || 0)); // Añadir fallback
           const newColor = window.GradiantTools.hsvToRgb(this.hsv.h, this.hsv.s, newV);
           this._notifyChange(newColor);
        }

        _handleBlurChange(percent) {
           // ... (Sin cambios) ...
           const maxBlur = 25;
           const rawBlur = ((percent || 0) / 100) * maxBlur; // Añadir fallback
           const newBlur = Math.round(rawBlur * 10) / 10;

           if (this.dom.blurHandle) {
               this.dom.blurHandle.textContent = newBlur.toFixed(1);
           }

           const event = new CustomEvent('settingChange', {
               detail: { setting: 'blurpx', value: newBlur },
               bubbles: true,
               cancelable: true,
           });
           this.shadowRoot.querySelector('.gradient-generator').dispatchEvent(event);
        }

        _handleSaturationValueDrag(e) {
            // ... (Sin cambios) ...
             const onMouseMove = moveEvent => {
                 const rect = this.dom.colorPicker.getBoundingClientRect();
                 let s = Math.max(0, Math.min(100, ((moveEvent.clientX - rect.left) / rect.width) * 100));
                 let v = Math.max(0, Math.min(100, 100 - ((moveEvent.clientY - rect.top) / rect.height) * 100));
                 const newColor = window.GradiantTools.hsvToRgb(this.hsv.h, s, v);
                 this._notifyChange(newColor);
             };
             document.addEventListener('mousemove', onMouseMove);
             document.addEventListener('mouseup', () => document.removeEventListener('mousemove', onMouseMove), { once: true });
             onMouseMove(e); // Actualizar al hacer clic inicial
        }

        _handleSliderDrag(slider, callback, e) {
            // ... (Sin cambios) ...
            const onMouseMove = moveEvent => {
                const rect = slider.getBoundingClientRect();
                let percent = (moveEvent.clientX - rect.left) / rect.width;
                percent = Math.max(0, Math.min(1, percent));
                callback(percent * 100);
            };
            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', () => document.removeEventListener('mousemove', onMouseMove), { once: true });

            // Ejecutar callback con la posición inicial del clic
            const initialRect = slider.getBoundingClientRect();
            let initialPercent = (e.clientX - initialRect.left) / initialRect.width;
            callback(Math.max(0, Math.min(1, initialPercent)) * 100);
        }

        _notifyChange(newColorData) {
           // ... (Sin cambios) ...
            const finalColor = { ...this.color, ...newColorData };
            if (newColorData.a === undefined) {
                 finalColor.a = this.color.a;
            }

            const event = new CustomEvent('colorChange', {
                detail: { color: finalColor },
                bubbles: true,
                cancelable: true,
            });
             // Asegurar que el bus de eventos exista
             const eventBus = this.shadowRoot.querySelector('.gradient-generator');
             if (eventBus) {
                 eventBus.dispatchEvent(event);
             }
        }
    }

    window.GradiantTools.ColorPicker = ColorPicker;
})();