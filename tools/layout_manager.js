(function() {
    'use strict';
    window.GradiantTools = window.GradiantTools || {};

    class LayoutManager {
        constructor() {
            this.dom = {
                toggleLayoutBtn: document.getElementById('toggle-layout-btn'),
                wrapper: document.querySelector('.preview-picker-wrapper'),
                resizer: document.getElementById('resizer'),
                previewSection: document.getElementById('preview-section'),
                pickerSection: document.getElementById('picker-section'),
            };
            this._initEventListeners();
        }

        _initEventListeners() {
            const iconExpand = this.dom.toggleLayoutBtn.querySelector('.icon-expand');
            const iconCollapse = this.dom.toggleLayoutBtn.querySelector('.icon-collapse');

            this.dom.toggleLayoutBtn.addEventListener('click', () => {
                this.dom.wrapper.classList.toggle('vertical-layout');
                const isVertical = this.dom.wrapper.classList.contains('vertical-layout');
                iconExpand.style.display = isVertical ? 'none' : 'block';
                iconCollapse.style.display = isVertical ? 'block' : 'none';
            });

            this.dom.resizer.addEventListener('mousedown', e => {
                let startX = e.clientX;
                let startWidthPreview = this.dom.previewSection.offsetWidth;
                let startWidthPicker = this.dom.pickerSection.offsetWidth;
                
                const onMouseMove = (moveEvent) => {
                    const dx = moveEvent.clientX - startX;
                    this.dom.previewSection.style.flexBasis = (startWidthPreview + dx) + 'px';
                    this.dom.pickerSection.style.flexBasis = (startWidthPicker - dx) + 'px';
                };

                document.addEventListener('mousemove', onMouseMove);
                document.addEventListener('mouseup', () => document.removeEventListener('mousemove', onMouseMove), { once: true });
            });
        }
    }

    window.GradiantTools.LayoutManager = LayoutManager;
})();
