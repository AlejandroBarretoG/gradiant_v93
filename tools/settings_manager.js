/*
 * Versión: v1.1 (Refactor)
 * Reseña de Cambios: Refactorizado para Inyección de Dependencias (DI).
 * - El constructor ahora acepta '(stateManager, shadowRoot)'.
 * - Todas las búsquedas del DOM (document.querySelector/getElementById) 
 * han sido migradas a 'this.shadowRoot.querySelector/getElementById'.
 * - El evento 'settingChange' ahora se despacha sobre
 * 'this.dom.settingsContainer' (que está encapsulado).
 */
// tools/settings_manager.js
(function() {
    'use strict';
    window.GradiantTools = window.GradiantTools || {};

    class SettingsManager {
        constructor(stateManager, shadowRoot) {
            this.shadowRoot = shadowRoot;
            this.stateManager = stateManager;
            
            this.dom = {
                settingsContainer: this.shadowRoot.querySelector('.settings-container'),
                gradientType: this.shadowRoot.getElementById('gradient-type'),
                inputAngle: this.shadowRoot.getElementById('input-angle'),
                radialPosition: this.shadowRoot.getElementById('radial-position'),
                ellipseX: this.shadowRoot.getElementById('ellipse-x'),
                ellipseY: this.shadowRoot.getElementById('ellipse-y'),
                posX: this.shadowRoot.getElementById('pos-x'),
                posY: this.shadowRoot.getElementById('pos-y'),
                patternType: this.shadowRoot.getElementById('pattern-type'),
                patternSize: this.shadowRoot.getElementById('input-pattern-size'),
                inputImageUrl: this.shadowRoot.getElementById('input-image-url'),
                imageRepeat: this.shadowRoot.getElementById('image-repeat'),
                imageSize: this.shadowRoot.getElementById('image-size'),
                imgSizeX: this.shadowRoot.getElementById('img-size-x'),
                imgSizeY: this.shadowRoot.getElementById('img-size-y'),
                imgPosX: this.shadowRoot.getElementById('img-pos-x'), 
                imgPosY: this.shadowRoot.getElementById('img-pos-y'),
                imageUploadInput: this.shadowRoot.getElementById('image-upload-input'),
                imageUploadBtn: this.shadowRoot.getElementById('image-upload-btn'),
            };
            this.layer = null;
            this._initEventListeners();
        }

        update(layer) {
            // ... (Sin cambios) ...
            this.layer = layer;
            this.render();
        }

        render() {
            // ... (Sin cambios) ...
            if (!this.layer || !this.dom.gradientType) return;
            this.dom.gradientType.value = this.layer.type;
            this.dom.inputAngle.value = this.layer.angle;
            this.dom.patternType.value = this.layer.patternType || 'stripes';
            this.dom.patternSize.value = this.layer.patternSize || 20;
            if (this.layer.type === 'image') {
                this.dom.inputImageUrl.value = (this.layer.imageUrl && this.layer.imageUrl.length > 200 && this.layer.imageUrl.startsWith('data:')) ? 
                    '[Local file loaded...]' : 
                    (this.layer.imageUrl || 'https://picsum.photos/300/200');
                this.dom.imageRepeat.value = this.layer.imageRepeat || 'repeat';
                this.dom.imageSize.value = this.layer.imageSize || 'auto';
                this.dom.imgSizeX.value = this.layer.imageSizeCustomX || 100;
                this.dom.imgSizeY.value = this.layer.imageSizeCustomY || 100;
                this.dom.imgPosX.value = this.layer.imagePositionX || 50; 
                this.dom.imgPosY.value = this.layer.imagePositionY || 50;
            }
            const [shapeX, shapeY] = (this.layer.shapeSize || '50% 50%').split(' ').map(s => parseFloat(s) || 50);
            this.dom.ellipseX.value = shapeX;
            this.dom.ellipseY.value = shapeY;
            if ((this.layer.position || 'center').includes('%')) {
                this.dom.radialPosition.value = 'custom';
                const [x, y] = this.layer.position.split(' ');
                this.dom.posX.value = parseFloat(x) || 50;
                this.dom.posY.value = parseFloat(y) || 50;
            } else {
                this.dom.radialPosition.value = this.layer.position;
            }
        }

        _initEventListeners() {
            // ... (Sin cambios, el listener se adjunta a this.dom.settingsContainer) ...
            if (this.dom.settingsContainer) {
                this.dom.settingsContainer.addEventListener('change', e => {
                    const target = e.target;
                    let value = target.value;
                    let setting = '';
                    const idToSettingMap = {
                        'gradient-type': 'gradienttype',
                        'input-angle': 'angle',
                        'radial-position': 'radialposition',
                        'pattern-type': 'patterntype',
                        'input-pattern-size': 'patternsize',
                        'input-image-url': 'imageurl',
                        'image-repeat': 'imagerepeat',
                        'image-size': 'imagesize',
                    };
                    setting = idToSettingMap[target.id];
                    if (setting === 'radialposition' && value === 'custom' && this.dom.posX && this.dom.posY) {
                        value = `${this.dom.posX.value}% ${this.dom.posY.value}%`;
                    }
                    if(setting) {
                        this._dispatchEvent('settingChange', { setting, value });
                    }
                });
            }
            const handleCustomInput = (e) => {
                const isRadialSize = e.target.id === 'ellipse-x' || e.target.id === 'ellipse-y';
                const isRadialPos = e.target.id === 'pos-x' || e.target.id === 'pos-y';
                const isImageSize = e.target.id === 'img-size-x' || e.target.id === 'img-size-y';
                const isImagePos = e.target.id === 'img-pos-x' || e.target.id === 'img-pos-y'; 
                if(isRadialSize && this.dom.ellipseX && this.dom.ellipseY){
                    const sizeValue = `${this.dom.ellipseX.value}% ${this.dom.ellipseY.value}%`;
                    this._dispatchEvent('settingChange', { setting: 'radialsize', value: sizeValue });
                }
                if (isRadialPos && this.dom.radialPosition && this.dom.radialPosition.value === 'custom' && this.dom.posX && this.dom.posY) {
                    const posValue = `${this.dom.posX.value}% ${this.dom.posY.value}%`;
                    this._dispatchEvent('settingChange', { setting: 'radialposition', value: posValue });
                }
                if (isImageSize && this.dom.imageSize && this.dom.imageSize.value === 'custom' && this.dom.imgSizeX && this.dom.imgSizeY) {
                    const sizeValue = `${this.dom.imgSizeX.value}% ${this.dom.imgSizeY.value}%`;
                    this._dispatchEvent('settingChange', { setting: 'imagesizecustom', value: sizeValue });
                }
                if (isImagePos && this.dom.imgPosX && this.dom.imgPosY) { 
                    const settingX = e.target.id === 'img-pos-x' ? 'imagepositionx' : 'imagepositiony';
                    this._dispatchEvent('settingChange', { setting: settingX, value: e.target.value });
                }
            };
            if (this.dom.ellipseX) this.dom.ellipseX.addEventListener('input', handleCustomInput);
            if (this.dom.ellipseY) this.dom.ellipseY.addEventListener('input', handleCustomInput);
            if (this.dom.posX) this.dom.posX.addEventListener('input', handleCustomInput);
            if (this.dom.posY) this.dom.posY.addEventListener('input', handleCustomInput);
            if (this.dom.imgSizeX) this.dom.imgSizeX.addEventListener('input', handleCustomInput);
            if (this.dom.imgSizeY) this.dom.imgSizeY.addEventListener('input', handleCustomInput);
            if (this.dom.imgPosX) this.dom.imgPosX.addEventListener('input', handleCustomInput);
            if (this.dom.imgPosY) this.dom.imgPosY.addEventListener('input', handleCustomInput);
            if (this.dom.imageUploadBtn && this.dom.imageUploadInput) {
                this.dom.imageUploadBtn.addEventListener('click', () => {
                    this.dom.imageUploadInput.click();
                });
                this.dom.imageUploadInput.addEventListener('change', (e) => {
                    this._handleImageUpload(e.target.files);
                });
            }
        }
        
        _handleImageUpload(files) {
            // ... (Sin cambios) ...
            if (files.length === 0) return;
            const file = files[0];
            const reader = new FileReader();
            reader.onload = (e) => {
                const dataUrl = e.target.result;
                this._dispatchEvent('settingChange', { setting: 'imageurl', value: dataUrl });
                this.dom.imageUploadInput.value = null;
            };
            reader.readAsDataURL(file);
        }

        _dispatchEvent(eventName, detail) {
            // ... (Sin cambios, el evento se despacha sobre settingsContainer) ...
            if (!this.dom.settingsContainer) return;
            const event = new CustomEvent(eventName, { detail, bubbles: true, cancelable: true });
            this.dom.settingsContainer.dispatchEvent(event);
        }
    }

    window.GradiantTools.SettingsManager = SettingsManager;
})();