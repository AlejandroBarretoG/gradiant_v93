/*
 * Versión: v2.1 (Reintegrado)
 * Reseña de Cambios:
 * - Reintegrada la lógica de "Edición en Vivo" (Live Editing) y
 * "Inspector de Elementos" de la versión original v2.1.
 * - Reintegrado el panel "CSS Resultante" con botón de copiado.
 * - Reintegrada la función "Exportar HTML".
 * - El estado ahora incluye 'targetSelector' (requiere state_manager v1.1).
 * - La función updateUI() ahora aplica los estilos al 'targetSelector'
 * en el DOM anfitrión usando '_applyStylesToHostTarget'.
 * - Añadidas las claves de i18n correspondientes (requiere i18n_manager v2.1).
 * - Mantenida la base estable de UI Shell (v2.0) y la corrección
 * en gradient_slider.js (v1.2).
 */
// gradiant-tool.js
(function() {
    'use strict';

// --- INICIO: Contenido Incrustado ---

// [NUEVO v2.1] Estilos para el modo Inspector (de contour-tool.js)
const INSPECTOR_STYLES = `
    body.gdt-inspector-active,
    body.gdt-inspector-active * {
        cursor: crosshair !important;
    }
    body.gdt-inspector-active *:hover {
        outline: 2px solid #007bff !important;
        outline-offset: -2px;
    }
    /* El propio componente no debe ser seleccionable */
    body.gdt-inspector-active gradiant-tool *:hover {
        outline: none !important;
    }
`;


const COMPONENT_CSS = `
/* [NUEVO v1.2] Importa la fuente CORRECTAMENTE dentro del Shadow DOM */
@import url('https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200');

/* --- Global Styles & Variables (v2.0 Base) --- */
:host {
    /* ... (Tokens v2.0) ... */
    --purple: #833ab4;
    --red: #fd1d1d;
    --red-rgb: 253, 29, 29;
    --yellow: #fcb045;
    --border-color: #e0e0e0;
    --background-color: #f8f9fa;
    --card-background: #ffffff;
    --text-primary: #333;
    --text-secondary: #888;
    --active-blue: #007bff;
    --slider-border: #4A5568;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    user-select: none;
    box-sizing: border-box;
    display: block;
    --fbt-color-gray-200: #f5f5f5;
    --fbt-color-gray-300: #f0f0f0;
    --fbt-color-gray-400: #e0e0e0;
    --fbt-color-gray-600: #888;
    --fbt-text-on-accent: #ffffff;
    --fbt-radius-sm: 4px;
    --fbt-radius-lg: 12px;
    --fbt-spacing-xs: 2px;
    --fbt-spacing-md: 8px;
    --fbt-spacing-lg: 12px;
    --fbt-spacing-xxxl: 24px;
}
/* ... (Estilos CSS de v2.0: .material-symbols-outlined, .gradient-generator, header, .settings-wrapper, .preview-section, etc.) ... */
.material-symbols-outlined {
    font-family: 'Material Symbols Outlined';
    font-weight: normal;
    font-style: normal;
    font-size: 24px;
    line-height: 1;
    letter-spacing: normal;
    text-transform: none;
    display: inline-block;
    white-space: nowrap;
    word-wrap: normal;
    direction: ltr;
    -webkit-font-feature-settings: 'liga';
    -webkit-font-smoothing: antialiased;
    font-feature-settings: 'liga';
    vertical-align: middle;
}
.section-title {
    font-size: 11px;
    color: var(--text-secondary);
    font-weight: 500;
    margin-bottom: 8px;
    text-transform: uppercase;
}
input[type="number"], input[type="text"], select {
    border: 1px solid var(--border-color);
    border-radius: 4px;
    padding: 6px 8px;
    font-size: 13px;
    background-color: var(--card-background);
    width: 100%;
    box-sizing: border-box;
    text-align: center;
}
input[type="text"] {
     text-align: left;
}
input:focus, select:focus {
    outline: none;
    border-color: var(--active-blue);
    box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.2);
}
.gradient-generator {
    background-color: var(--card-background);
    border-radius: 12px;
    padding: 0; 
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.1);
    width: 100%;
    max-width: 450px;
    display: flex;
    flex-direction: column;
    box-sizing: border-box; 
    height: 100%;
}
.gradient-generator header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    position: relative;
    background-color: var(--fbt-color-gray-200);
    margin: 0;
    padding: var(--fbt-spacing-md) var(--fbt-spacing-lg);
    padding-left: var(--fbt-spacing-xxxl);
    border-bottom: 1px solid var(--border-color);
    border-radius: var(--fbt-radius-lg) var(--fbt-radius-lg) 0 0;
}
:host([mode="floating"]) .gradient-generator header {
    cursor: move;
}
.fbt-drag-title {
    font-size: 14px;
    font-weight: 600;
    color: var(--text-primary);
    margin: 0;
    padding: 0;
    pointer-events: none;
}
#fbt-toggle-floating {
    background: none;
    border: none;
    padding: 0;
    margin: 0;
    cursor: pointer;
    color: var(--text-secondary);
    display: none;
    line-height: 0;
}
:host([mode="floating"]) #fbt-toggle-floating {
    display: inline-flex;
    padding: 0;
    background: var(--fbt-color-gray-300);
    border: none;
    border-radius: var(--fbt-radius-sm);
    width: 24px;
    height: 24px;
    align-items: center;
    justify-content: center;
}
:host([mode="floating"]) #fbt-toggle-floating:hover {
    background: var(--fbt-color-gray-400);
}
#fbt-toggle-floating .material-symbols-outlined {
    font-size: 24px;
    transition: transform 0.3s ease;
}
:host([mode="floating"]) #fbt-toggle-floating .material-symbols-outlined {
    font-size: 20px;
}
:host([mode="embeded"]) .gradient-generator header {
    border-radius: 0;
    padding-left: var(--fbt-spacing-lg);
}
:host([mode="sidebar-right"]) .gradient-generator header {
    border-radius: var(--fbt-radius-lg) 0 0 0;
    padding-left: var(--fbt-spacing-lg);
}
:host([mode="sidebar-left"]) .gradient-generator header {
    border-radius: 0 var(--fbt-radius-lg) 0 0;
}
.settings-wrapper {
    display: flex;
    flex-direction: column;
    /* [MODIFICADO v2.1] Reducido gap para acomodar más paneles */
    gap: 12px; 
    padding: 0; /* El padding ahora lo gestionan los grupos */
    flex-grow: 1;
    overflow-y: auto;
    min-height: 0;
}
.preview-section {
    height: 190px;
    display: flex;
    flex-direction: column;
    position: relative;
}
.color-picker-area {
    display: flex;
    flex-direction: column;
    gap: 16px;
}
.settings-container { display: flex; flex-direction: column; gap: 12px; }
.setting-row { display: flex; align-items: center; gap: 8px; }
/* [NUEVO v2.1] Alineación de inputs y botones (de contour-tool.js) */
.setting-row.stretch { align-items: stretch; }
.setting-row label { font-size: 13px; color: var(--text-primary); flex-basis: 90px; flex-shrink: 0; }
.setting-row.stretch label { padding-top: 6px; }

/* ... (Resto de estilos v2.0: .gradient-preview, .gradient-bar, .layer-item, etc.) ... */
.custom-select { position: relative; flex-grow: 1; }
.custom-select select { -webkit-appearance: none; -moz-appearance: none; appearance: none; padding-right: 30px; }
.custom-select::after { content: ''; position: absolute; right: 12px; top: 50%; transform: translateY(-50%); border: 5px solid transparent; border-top-color: var(--text-secondary); pointer-events: none; }
.gradient-preview {
    width: 100%;
    height: 150px;
    background: linear-gradient(90deg, var(--purple) 0%, var(--red) 50%, var(--yellow) 100%);
    border-radius: 8px;
    position: absolute;
    top: 36px;
    left: 0;
    z-index: 2;
    overflow: hidden;
    box-shadow: 0 0 0 1px var(--border-color);
    isolation: isolate;
}
.preview-section {
    position: relative;
    height: 190px;
}
.gradient-preview.is-draggable { cursor: crosshair; }
.transparency-pattern {
    position: absolute;
    top: 36px;
    left: 0;
    width: 100%;
    height: 150px;
    z-index: 1;
    border-radius: 8px;
    background-image: repeating-linear-gradient(45deg, #ccc 25%, transparent 25%, transparent 75%, #ccc 75%, #ccc 100%),
                      repeating-linear-gradient(45deg, #ccc 25%, #fff 25%, #fff 75%, #ccc 75%, #ccc 100%);
    background-size: 16px 16px;
    background-position: 0 0, 8px 8px;
    opacity: 0;
    transition: opacity 0.3s ease;
    box-shadow: 0 0 0 1px var(--border-color);
}
.transparency-pattern.visible {
    opacity: 1;
}
#position-sketch-overlay, #angle-line-overlay, #conic-sketch-overlay {
    position: absolute;
    top: 0; left: 0; right: 0; bottom: 0;
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.2s ease-in-out;
}
#position-sketch-overlay.visible, #angle-line-overlay.visible, #conic-sketch-overlay.visible {
    opacity: 1;
}
.gradient-slider-container { margin-top: 10px; }
.gradient-bar { width: 100%; height: 22px; background: linear-gradient(90deg, var(--purple) 0%, var(--red) 50%, var(--yellow) 100%); border-radius: 999px; position: relative; margin-bottom: 20px; border: 2px solid var(--slider-border); box-sizing: border-box; cursor: pointer; }
.color-stop { width: 12px; height: 26px; border-radius: 7px; border: 3px solid white; box-shadow: 0 0 0 2px var(--slider-border); position: absolute; top: 50%; transform: translate(-50%, -50%); cursor: pointer; background-color: #777; }
.color-stop.active { box-shadow: 0 0 0 2px var(--red); }
.stop-inputs { display: flex; justify-content: space-between; position: relative; }
.stop-inputs::before { content: ''; position: absolute; left: 25px; right: 25px; top: 50%; height: 1px; background-color: var(--border-color); z-index: 0; }
.stop-inputs input { width: 65px; border-radius: 8px; border: 1px solid var(--border-color); position: relative; z-index: 1; text-align: center; }
.stop-inputs input.active { border: 2px solid var(--slider-border); font-weight: 500; }
.color-picker { width: 100%; min-height: 150px; flex-grow: 1; position: relative; background: linear-gradient(to top, black, transparent), linear-gradient(to right, white, var(--red)); border-radius: 8px; cursor: crosshair; }
.picker-handle { position: absolute; width: 16px; height: 16px; border: 2px solid white; border-radius: 50%; box-shadow: 0 0 5px rgba(0,0,0,0.5); transform: translate(-50%, -50%); top: 25%; left: 75%; pointer-events: none; }
.color-values { display: flex; flex-direction: column; gap: 12px; margin-top: 16px; }
.rgba-inputs { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
.input-group { display: flex; align-items: center; gap: 8px; }
.input-group label { font-size: 13px; color: var(--text-primary); flex-shrink: 0; margin-bottom: 0; }
.input-group input { flex-grow: 1; }
.hex-container label { text-transform: uppercase; }
.stop-list { display: flex; flex-direction: column; gap: 8px; } 
.stop-item { display: flex; align-items: center; gap: 8px; padding: 6px; border-radius: 6px; cursor: pointer; }
.stop-item.active { background-color: #e9f4ff; }
.stop-color-preview { width: 24px; height: 24px; border-radius: 4px; border: 1px solid var(--border-color); flex-shrink: 0; }
.stop-item input[type="text"] { width: 90px; text-align: left; flex-grow: 1;}
.stop-item input[type="number"] { width: 50px; text-align: center;}
.stop-item .delete-stop { margin-left: auto; cursor: pointer; color: var(--text-secondary); font-size: 20px; border: none; background: none; padding: 0 5px; }
.presets { display: flex; flex-wrap: wrap; gap: 6px; }
.preset-swatch { width: 28px; height: 28px; border-radius: 50%; border: 2px solid var(--border-color); cursor: pointer; transition: transform 0.2s; flex-shrink: 0; }
.preset-swatch:hover { transform: scale(1.1); }
.standalone-sliders { display: flex; flex-direction: column; gap: 16px; width: 100%; margin-top: 16px; }
.standalone-lightness-slider, .standalone-hue-slider, .standalone-alpha-slider, .standalone-blur-slider { width: 100%; height: 14px; border-radius: 999px; position: relative; cursor: pointer; }
.standalone-lightness-slider { background: linear-gradient(to right, white, var(--red), black); }
.standalone-hue-slider { background: linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00); }
.standalone-alpha-slider { background: linear-gradient(to right, rgba(var(--red-rgb), 0), rgba(var(--red-rgb), 1)), repeating-linear-gradient(45deg, #ccc, #ccc 4px, #fff 4px, #fff 8px); background-size: 16px 16px; }
.standalone-blur-slider {
    background: linear-gradient(to right, #ffffff, #833ab4);
    box-shadow: 0 0 0 1px #4A5568 inset;
}
.standalone-lightness-slider .slider-handle, .standalone-hue-slider .slider-handle, .standalone-alpha-slider .slider-handle, .standalone-blur-slider .slider-handle { width: 24px; height: 24px; border-radius: 6px; background-color: #f0f0f0; border: 1px solid #b0b0b0; position: absolute; top: 50%; transform: translate(-50%, -50%); display: flex; justify-content: center; align-items: center; font-size: 10px; font-weight: bold; color: var(--slider-border); box-shadow: 0 2px 4px rgba(0,0,0,0.15); pointer-events: none; }
.section-header { display: flex; justify-content: space-between; align-items: center; }
.header-buttons { display: flex; gap: 8px; align-items: center; }
#native-picker-btn { background: none; border: none; padding: 4px; cursor: pointer; line-height: 0; opacity: 0.6; transition: opacity 0.2s; }
#native-picker-btn:hover { opacity: 1; }
#native-picker-btn svg { width: 14px; height: 14px; color: var(--text-secondary); }
.layers-container { border: 1px solid var(--border-color); border-radius: 6px; }
.layer-list { list-style: none; padding: 0; margin: 0; max-height: 150px; overflow-y: auto; }
.layer-item { display: flex; align-items: center; gap: 8px; padding: 8px; border-bottom: 1px solid var(--border-color); cursor: pointer; }
.layer-item:last-child { border-bottom: none; }
.layer-item.active { background-color: #e9f4ff; }
.layer-preview { width: 40px; height: 20px; border-radius: 4px; border: 1px solid #ccc; flex-shrink: 0; }
.layer-name { flex-grow: 1; font-size: 13px; }
.layer-visibility-btn { background: none; border: none; cursor: pointer; padding: 4px; opacity: 0.5; }
.layer-visibility-btn:hover { opacity: 1; }
.layer-visibility-btn svg { width: 16px; height: 16px; }
.layer-item.hidden .layer-preview, .layer-item.hidden .layer-name { opacity: 0.5; }
.layer-blend-mode { font-size: 11px; padding: 2px 4px; margin-left: auto; width: auto; flex-shrink: 0; }
.layer-visualizer-btn { padding: 2px; border: 1px solid transparent; border-radius: 4px; background: none; cursor: pointer; line-height: 0; opacity: 0.5; }
.layer-visualizer-btn:hover { opacity: 1; background-color: #f0f0f0; }
.layer-visualizer-btn.active { opacity: 1; background-color: var(--active-blue); border-color: var(--active-blue); color: white; }
.layer-visualizer-btn.active .material-symbols-outlined { color: white; }
.layer-visualizer-btn.disabled { display: none; }
.layer-controls { display: flex; justify-content: center; gap: 8px; padding: 8px; background-color: #f9f9f9; border-top: 1px solid var(--border-color); }
.layer-controls button { border: none; background: none; cursor: pointer; padding: 4px; opacity: 0.7; }
.layer-controls button:hover { opacity: 1; }
.layer-controls button:disabled { opacity: 0.3; cursor: not-allowed; }
.layer-controls button svg { width: 16px; height: 16px; }
.help-tooltip {
    position: relative;
    display: inline-block;
    cursor: pointer;
}
.help-tooltip .material-symbols-outlined {
    font-size: 18px;
    color: var(--text-secondary);
}
.help-tooltip .tooltip-content {
    visibility: hidden;
    width: 240px;
    background-color: #333;
    color: #fff;
    text-align: left;
    border-radius: 6px;
    padding: 10px;
    position: absolute;
    z-index: 10;
    bottom: 125%;
    right: 50%;
    transform: translateX(50%);
    opacity: 0;
    transition: opacity 0.2s;
    font-size: 12px;
    line-height: 1.5;
}
.help-tooltip .tooltip-content::after {
    content: "";
    position: absolute;
    top: 100%;
    left: 50%;
    margin-left: -5px;
    border-width: 5px;
    border-style: solid;
    border-color: #333 transparent transparent transparent;
}
.help-tooltip:hover .tooltip-content {
    visibility: visible;
    opacity: 1;
}
.patterns-container {
    margin-top: 10px;
}
.patterns {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
}
.pattern-swatch {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    border: 2px solid var(--border-color);
    cursor: pointer;
    transition: transform 0.2s;
    flex-shrink: 0;
}
.pattern-swatch:hover {
    transform: scale(1.1);
}
.websafe-palette-container {
    padding-top: 16px;
    margin-top: 4px;
    border-top: 1px solid var(--border-color);
}
.palette-swatches {
    display: grid;
    gap: 1px;
    border: 1px solid var(--border-color);
    border-radius: 4px;
    overflow: hidden;
}
.palette-swatch {
    width: 100%;
    padding-bottom: 100%;
    position: relative;
    cursor: pointer;
    border: 1px solid transparent;
    transition: transform 0.1s, border-color 0.1s;
    box-sizing: border-box;
}
.palette-swatch:hover {
    transform: scale(1.1);
    z-index: 2;
    border-color: var(--active-blue);
    box-shadow: 0 0 4px rgba(0, 123, 255, 0.5);
}
.input-with-button {
    display: flex;
    align-items: center;
    width: 100%;
    flex-grow: 1;
}
.input-with-button input[type="text"] {
    border-top-right-radius: 0;
    border-bottom-right-radius: 0;
    flex-grow: 1;
    height: 33px;
    box-sizing: border-box;
}
.input-with-button button {
    background-color: var(--active-blue);
    color: white;
    border: 1px solid var(--active-blue);
    border-left: none;
    border-radius: 0 4px 4px 0;
    padding: 0 10px;
    cursor: pointer;
    transition: background-color 0.2s;
    line-height: 0;
    flex-shrink: 0;
    height: 33px;
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
}
.input-with-button button:hover {
    background-color: #0056b3;
}
.percent-inputs-row {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 12px;
    margin-top: 8px;
}
.percent-inputs-row .input-group {
    display: flex;
    align-items: center;
    gap: 4px;
}
.percent-inputs-row input {
    text-align: center;
    flex-grow: 1;
}
.percent-inputs-row label {
    font-size: 13px;
    color: var(--text-primary);
    flex-shrink: 0;
    font-weight: 500;
}
.stops-section.disabled {
    opacity: 0.5;
    pointer-events: none;
}
#stop-list .stop-list {
     margin-top: 8px;
}


/* --- [NUEVO v2.0] Estilos para Panel Colapsable (de contour_v44) --- */
.fbt-setting-group {
    /* [MODIFICADO v2.1] Ajuste de padding/margin para el wrapper */
    margin: 0; 
    padding: 0 var(--fbt-spacing-xxxl); /* Padding lateral para todos los grupos */
    border-bottom: 1px solid var(--border-color);
}
.fbt-setting-group:first-child {
     padding-top: var(--fbt-spacing-lg); /* Espacio superior para el primer grupo */
}
.fbt-setting-group:last-of-type {
    border-bottom: none;
    padding-bottom: var(--fbt-spacing-xxxl); /* Espacio inferior para el último grupo */
}
.fbt-collapsible-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    cursor: pointer;
    padding: var(--fbt-spacing-lg) 0;
}
.fbt-collapsible-header .section-title {
    margin-bottom: 0;
    font-size: 13px;
    font-weight: 600;
    color: var(--text-primary);
    text-transform: none;
}
.fbt-collapse-btn {
    background: var(--fbt-color-gray-300);
    border: none;
    border-radius: var(--fbt-radius-sm);
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    padding: 0;
    color: var(--fbt-color-gray-600);
}
.fbt-collapse-btn:hover {
    background: var(--fbt-color-gray-400);
}
.fbt-collapse-btn .material-symbols-outlined {
    font-size: 20px;
    transition: transform 0.3s ease;
}
.fbt-collapsible-content {
    padding: 0 0 var(--fbt-spacing-lg) 0;
    transition: all 0.3s ease-out;
    overflow: hidden;
}
/* Estado Colapsado */
.fbt-setting-group.is-collapsed .fbt-collapsible-content {
    display: none;
    padding-top: 0;
    padding-bottom: 0;
}
.fbt-setting-group.is-collapsed .fbt-collapse-btn .material-symbols-outlined {
    transform: rotate(-90deg);
}
/* Ajuste para el header de Idioma */
.fbt-collapsible-header.lang-header {
    padding-top: 0;
}


/* --- [NUEVO v2.1] Estilos para Live Edit y CSS Output (de contour_v44) --- */
#gdt-target-selector {
    border-radius: var(--fbt-radius-sm) 0 0 var(--fbt-radius-sm);
    border-right: none;
    flex-grow: 1;
}
#gdt-select-element-btn {
    border-radius: 0 var(--fbt-radius-sm) var(--fbt-radius-sm) 0;
    border: 1px solid var(--border-color);
    border-left: none;
    background: var(--card-background);
    padding: 0 var(--fbt-spacing-md);
    flex-shrink: 0;
    line-height: 0;
    /* Hereda estilos de .layer-visualizer-btn */
}
#gdt-select-element-btn:hover {
    background-color: var(--fbt-color-gray-300);
}
#gdt-select-element-btn.active {
    background-color: var(--active-blue);
    color: var(--fbt-text-on-accent);
    border-color: var(--active-blue);
}
/* Asegura que la fila no tenga gap */
#gdt-live-edit-section .setting-row {
    gap: 0;
}
#gdt-export-html-btn {
    color: #00b300; /* Verde */
}

/* Panel CSS Output */
.fbt-css-output-box {
    position: relative;
    background-color: var(--fbt-color-gray-200);
    border: 1px solid var(--border-color);
    border-radius: var(--fbt-radius-sm);
}
.fbt-css-output-box .fbt-css-code {
    display: block;
    padding: var(--fbt-spacing-lg) 48px var(--fbt-spacing-lg) var(--fbt-spacing-lg);
    font-family: 'SF Mono', 'Fira Code', 'Fira Mono', 'Roboto Mono', monospace;
    font-size: 13px;
    color: var(--text-primary);
    white-space: pre-wrap;
    word-break: break-all;
    max-height: 200px; /* Límite de altura */
    overflow-y: auto;
}
.fbt-css-output-box .fbt-copy-btn {
    position: absolute;
    top: var(--fbt-spacing-md);
    right: var(--fbt-spacing-md);
    background-color: transparent;
    border: 1px solid transparent;
    border-radius: var(--fbt-radius-sm);
    color: var(--text-secondary);
    font-size: 12px;
    padding: var(--fbt-spacing-xs) var(--fbt-spacing-md);
    cursor: pointer;
    opacity: 0.6;
    transition: all 0.2s ease-in-out;
}
.fbt-css-output-box:hover .fbt-copy-btn {
    opacity: 1;
    background-color: var(--fbt-color-gray-400);
}
.fbt-copy-btn:hover {
    background-color: #c0c0c0 !important;
}


/* --- [NUEVO v2.0] Estilos de Modo de Visualización (de contour_v44) --- */
/* ... (Estilos de :host[...] sin cambios desde v2.0) ... */
:host([mode="floating"]) {
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 10000;
    max-height: calc(100vh - 40px);
    transition: opacity 0.3s ease;
    display: flex;
    flex-direction: column;
}
:host([mode="floating"]) .gradient-generator {
    padding-bottom: 0;
    flex-shrink: 1;
    min-height: 0;
}
:host([mode="floating"].is-collapsed) .gradient-generator {
    gap: 0;
}
:host([mode="floating"].is-collapsed) > .gradient-generator > *:not(header) {
    display: none;
}
:host([mode="floating"].is-collapsed) #fbt-toggle-floating .material-symbols-outlined {
    transform: rotate(180deg);
}
:host([mode="embeded"]) .gradient-generator {
    max-width: 100%;
    box-shadow: none;
    border-radius: 0;
    border: 1px solid var(--border-color);
}
:host([mode="sidebar-right"]) {
    position: fixed;
    top: 0;
    right: 0;
    bottom: 0;
    z-index: 9999;
    transition: transform 0.3s ease-out;
    display: flex;
    flex-direction: column;
}
:host([mode="sidebar-right"]) .gradient-generator {
    height: 100%;
    max-width: 450px;
    border-radius: var(--fbt-radius-lg) 0 0 var(--fbt-radius-lg);
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.1);
}
:host([mode="sidebar-right"].is-collapsed) {
    transform: translateX(100%);
}
:host([mode="sidebar-right"]) .fbt-toggle-btn {
    left: -20px;
    border-right: none;
    border-radius: 8px 0 0 8px;
    box-shadow: -4px 4px 10px rgba(0,0,0,0.05);
}
:host([mode="sidebar-right"].is-collapsed) .fbt-toggle-btn .material-symbols-outlined {
    transform: rotate(180deg);
}
:host([mode="sidebar-left"]) {
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    z-index: 9999;
    transition: transform 0.3s ease-out;
    display: flex;
    flex-direction: column;
}
:host([mode="sidebar-left"]) .gradient-generator {
    height: 100%;
    max-width: 450px;
    border-radius: 0 var(--fbt-radius-lg) var(--fbt-radius-lg) 0;
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.1);
}
:host([mode="sidebar-left"].is-collapsed) {
    transform: translateX(-100%);
}
:host([mode="sidebar-left"]) .fbt-toggle-btn {
    left: auto;
    right: -20px;
    border-right: 1px solid var(--border-color);
    border-left: none;
    border-radius: 0 8px 8px 0;
    box-shadow: 4px 4px 10px rgba(0,0,0,0.05);
}
:host([mode="sidebar-left"]) .fbt-toggle-btn .material-symbols-outlined {
    transform: rotate(180deg);
}
:host([mode="sidebar-left"].is-collapsed) .fbt-toggle-btn .material-symbols-outlined {
    transform: rotate(0deg);
}
.fbt-toggle-btn {
    position: absolute;
    top: 10px;
    background: var(--card-background);
    border: 1px solid var(--border-color);
    padding: 8px 4px 8px 8px;
    cursor: pointer;
    z-index: -1;
    display: none;
}
:host([mode="sidebar-left"]) .fbt-toggle-btn,
:host([mode="sidebar-right"]) .fbt-toggle-btn {
    display: flex;
    align-items: center;
    justify-content: center;
}
`;

const COMPONENT_HTML = `
<main class="gradient-generator">
    <header>
        <div style="flex-grow: 1;">
            <p class="fbt-drag-title">Gradiant Tool</p>
        </div>
        <button id="fbt-toggle-floating" title="Colapsar Panel">
            <span class="material-symbols-outlined">expand_more</span>
        </button>
        <button id="fbt-toggle-sidebar" class="fbt-toggle-btn" title="Colapsar Panel">
            <span class="material-symbols-outlined">chevron_right</span>
        </button>
    </header>

    <div class="settings-wrapper">

        <div class="fbt-setting-group">
            <div class="fbt-collapsible-header lang-header">
                <p class="section-title" data-i18n="LANGUAGE_SETTINGS">Idioma</p>
                <button class="fbt-collapse-btn" title="Colapsar">
                    <span class="material-symbols-outlined">expand_more</span>
                </button>
            </div>
            <div class="fbt-collapsible-content">
                <div class="setting-row" style="padding-top: 8px;">
                    <label for="language-selector" style="flex-basis: auto;">Idioma:</label>
                    <div class="custom-select">
                        <select id="language-selector">
                            <option value="es">Español</option>
                            <option value="en">English</option>
                        </select>
                    </div>
                </div>
            </div>
        </div>
        
        <div id="gdt-live-edit-section" class="fbt-setting-group">
            <div class="fbt-collapsible-header">
                <p class="section-title" data-i18n="LIVE_EDITING">Edición en Vivo</p>
                <button class="fbt-collapse-btn" title="Colapsar">
                    <span class="material-symbols-outlined">expand_more</span>
                </button>
            </div>
            <div class="fbt-collapsible-content">
                <div class="setting-row stretch" style="margin-bottom: 0;">
                    <label for="gdt-target-selector" data-i18n="TARGET_SELECTOR_LABEL" style="flex-basis: 110px;">Selector:</label>
                    <input type="text" id="gdt-target-selector" data-i18n-placeholder="TARGET_SELECTOR_PLACEHOLDER" placeholder="Ej: #mi-div, .mi-clase" style="text-align: left;">
                    <button id="gdt-select-element-btn" class="layer-visualizer-btn" data-i18n-title="SELECT_ELEMENT">
                        <span class="material-symbols-outlined">target</span>
                    </button>
                </div>
            </div>
        </div>

        <div class="fbt-setting-group">
            <div class="fbt-collapsible-header">
                <p class="section-title" data-i18n="PREVIEW">MUESTRA</p>
                <button class="fbt-collapse-btn" title="Colapsar">
                    <span class="material-symbols-outlined">expand_more</span>
                </button>
            </div>
            <div class="fbt-collapsible-content">
                <div class="preview-section" id="preview-section">
                    <div class="section-header" style="padding: 0;">
                        <div class="header-buttons">
                            <button id="gdt-export-html-btn" class="layer-visualizer-btn" data-i18n-title="EXPORT_HTML" title="Exportar HTML">
                                <span class="material-symbols-outlined">download</span>
                            </button>
                            <button id="toggle-transparency-btn" class="layer-visualizer-btn" data-i18n-title="TOGGLE_TRANSPARENCY" title="Mostrar/Ocultar patrón de transparencia">
                                <span class="material-symbols-outlined">grid_on</span>
                            </button>
                            <div class="help-tooltip">
                                <span class="material-symbols-outlined">help_outline</span>
                                <div class="tooltip-content">
                                     <b data-i18n="HELP_TITLE">Controles del Mouse:</b>
                                     <ul>
                                        <li data-i18n="DRAG"><b>Arrastrar:</b> Mover ángulo (Lineal) o posición (Radial/Cónico).</li>
                                        <li data-i18n="CTRL_DRAG"><b>Ctrl + Arrastrar:</b> Mover tamaño (Radial) o ángulo (Cónico).</li>
                                        <li data-i18n="DOUBLE_CLICK"><b>Doble Clic (Stop):</b> Eliminar stop de color.</li>
                                     </ul>
                                 </div>
                            </div>
                        </div>
                    </div>
                    <div class="transparency-pattern" id="transparency-pattern"></div>
                    <div class="gradient-preview" id="gradient-preview">
                        <div id="position-sketch-overlay"></div>
                        <div id="angle-line-overlay"><div class="angle-line"></div></div>
                        <div id="conic-sketch-overlay"></div>
                    </div>
                </div>
            </div>
        </div>
        
        <div class="fbt-setting-group">
             <div class="fbt-collapsible-header">
                <p class="section-title" data-i18n="SETTINGS">AJUSTES</p>
                <button class="fbt-collapse-btn" title="Colapsar">
                    <span class="material-symbols-outlined">expand_more</span>
                </button>
            </div>
            <div class="fbt-collapsible-content">
                <div class="settings-container">
                    <div class="setting-row">
                        <label for="gradient-type" data-i18n="TYPE">Tipo:</label>
                        <div class="custom-select">
                            <select id="gradient-type">
                                <option value="solid">Sólido</option>
                                <option value="linear">Lineal</option>
                                <option value="radial">Radial</option>
                                <option value="conic">Cónico</option>
                                <option value="pattern">Patrón</option>
                                <option value="image">Imagen</option>
                            </select>
                        </div>
                    </div>
                    <div class="setting-row" id="angle-row">
                        <label for="input-angle" data-i18n="ANGLE">Ángulo:</label>
                        <div class="angle-input">
                            <input type="number" id="input-angle" value="90">
                            <span>°</span> </div>
                    </div>
                    <div class="setting-row" id="radial-size-row" style="display: none;">
                        <label data-i18n="SIZE">Tamaño:</label>
                        <div class="input-pair-container">
                            <div><label for="ellipse-x" data-i18n="X">X:</label><input type="number" id="ellipse-x" value="50"></div>
                            <div><label for="ellipse-y" data-i18n="Y">Y:</label><input type="number" id="ellipse-y" value="50"></div>
                        </div>
                    </div>
                    <div class="setting-row" id="radial-position-row" style="display: none;">
                        <label for="radial-position" data-i18n="POSITION">Posición:</label>
                         <div class="custom-select">
                            <select id="radial-position" name="radial-position">
                                <option value="center">Centro</option>
                                <option value="top">Arriba</option>
                                <option value="bottom">Abajo</option>
                                <option value="left">Izquierda</option>
                                <option value="right">Derecha</option>
                                <option value="top left">Arriba Izquierda</option>
                                <option value="top right">Arriba Derecha</option>
                                <option value="bottom left">Abajo Izquierda</option>
                                <option value="bottom right">Abajo Derecha</option>
                                <option value="custom">Coordenadas</option>
                            </select>
                        </div>
                    </div>
                    <div class="setting-row" id="xy-inputs-container" style="display: none;">
                        <label>&nbsp;</label> <div class="input-pair-container">
                            <div><label for="pos-x" data-i18n="X">X:</label><input type="number" id="pos-x" value="50"></div>
                            <div><label for="pos-y" data-i18n="Y">Y:</label><input type="number" id="pos-y" value="50"></div>
                        </div>
                    </div>
                    <div class="setting-row" id="pattern-shape-row" style="display: none;">
                        <label for="pattern-type" data-i18n="SHAPE">Forma:</label>
                        <div class="custom-select">
                            <select id="pattern-type">
                                <option value="stripes">Rayas</option>
                                <option value="checkers">Ajedrez</option>
                                <option value="zigzag">Zig Zag</option>
                                <option value="carbon">Fibra de Carbono</option>
                            </select>
                        </div>
                    </div>
                    <div class="setting-row" id="pattern-size-row" style="display: none;">
                        <label for="input-pattern-size" data-i18n="SIZE">Tamaño:</label>
                        <input type="number" id="input-pattern-size" value="20">
                    </div>
                    <div id="image-settings-group" style="display: none; border-top: 1px solid var(--border-color); padding-top: 12px; margin-top: 12px;">
                        <p class="section-title" data-i18n="IMAGE_SETTINGS">AJUSTES DE IMAGEN</p>
                        <input type="file" id="image-upload-input" accept="image/*" style="display: none;">
                         <div class="setting-row" id="image-url-row">
                            <label for="input-image-url" data-i18n="IMAGE_URL">URL Imagen:</label>
                            <div class="input-with-button">
                                <input type="text" id="input-image-url" value="https://picsum.photos/300/200">
                                <button id="image-upload-btn" data-i18n-title="IMAGE_UPLOAD_TITLE" title="Cargar Imagen Local">
                                     <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                                </button>
                            </div>
                        </div>
                        <div class="setting-row" id="image-repeat-row">
                            <label for="image-repeat" data-i18n="REPEAT">Repetición:</label>
                            <div class="custom-select">
                                <select id="image-repeat">
                                    <option value="repeat">Repetir</option>
                                    <option value="no-repeat">No Repetir</option>
                                    <option value="repeat-x">Repetir X</option>
                                    <option value="repeat-y">Repetir Y</option>
                                </select>
                            </div>
                        </div>
                        <div class="setting-row" id="image-size-row">
                            <label for="image-size" data-i18n="SIZE_CUSTOM">Tamaño:</label>
                            <div class="custom-select">
                                <select id="image-size">
                                    <option value="auto">Auto</option>
                                    <option value="cover">Cover</option>
                                    <option value="contain">Contain</option>
                                    <option value="custom">Personalizado (%)</option>
                                </select>
                            </div>
                        </div>
                        <div class="setting-row" id="image-size-custom-row" style="display: none;">
                            <label>&nbsp;</label> <div class="input-pair-container">
                                <div><label for="img-size-x" data-i18n="W">W:</label><input type="number" id="img-size-x" value="100"></div>
                                <div><label for="img-size-y" data-i18n="H">H:</label><input type="number" id="img-size-y" value="100"></div>
                            </div>
                        </div>
                        <div class="setting-row" id="image-position-row">
                            <label data-i18n="POSITION">Posición:</label>
                            <div class="input-pair-container">
                                <div><label for="img-pos-x" data-i18n="X">X:</label><input type="number" id="img-pos-x" value="50"></div>
                                <div><label for="img-pos-y" data-i18n="Y">Y:</label><input type="number" id="img-pos-y" value="50"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        
        <div class="fbt-setting-group">
             <div class="fbt-collapsible-header">
                <p class="section-title" data-i18n="GRADIENT_SLIDER">SLIDER DE GRADIENTE</p>
                <button class="fbt-collapse-btn" title="Colapsar">
                    <span class="material-symbols-outlined">expand_more</span>
                </button>
            </div>
            <div class="fbt-collapsible-content">
                <div class="gradient-slider-container">
                    <div class="gradient-bar" id="gradient-bar"></div>
                    <div class="stop-inputs" id="stop-inputs"></div>
                </div>
            </div>
        </div>

        <div class="fbt-setting-group">
             <div class="fbt-collapsible-header">
                <p class="section-title" data-i18n="SELECTOR">SELECTOR</p>
                <button class="fbt-collapse-btn" title="Colapsar">
                    <span class="material-symbols-outlined">expand_more</span>
                </button>
            </div>
            <div class="fbt-collapsible-content">
                <div class="color-picker-area">
                    <div class="section-header">
                        <div class="header-buttons">
                            <input type="color" id="native-color-input" style="position: absolute; width: 0; height: 0; opacity: 0; pointer-events: none;"> <button id="native-picker-btn" data-i18n-title="NATIVE_PICKER_TITLE" title="Selector de Color del Sistema">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path></svg>
                            </button>
                            <button id="add-to-palette-btn" class="layer-visualizer-btn" data-i18n-title="ADD_TO_PALETTE_TITLE" title="Añadir a Paleta Personalizada">
                                <span class="material-symbols-outlined">add_box</span>
                            </button>
                        </div>
                    </div>
                    <div class="color-picker" id="color-picker">
                        <div class="picker-handle" id="picker-handle"></div>
                    </div>
                    <div class="standalone-sliders">
                         <div class="standalone-lightness-slider" id="lightness-slider">
                            <div class="slider-handle" id="lightness-handle">0</div>
                        </div>
                        <div class="standalone-hue-slider" id="hue-slider">
                            <div class="slider-handle" id="hue-handle">0</div>
                        </div>
                        <div class="standalone-alpha-slider" id="alpha-slider">
                            <div class="slider-handle" id="alpha-handle">100</div>
                        </div>
                        <div class="standalone-blur-slider" id="blur-slider"> <div class="slider-handle" id="blur-handle">0</div>
                        </div>
                    </div>
                    <div class="color-values">
                        <div class="rgba-inputs">
                            <div class="input-group"><label data-i18n="COLOR_VALUE_R">R</label><input type="number" id="input-r" min="0" max="255"></div>
                            <div class="input-group"><label data-i18n="COLOR_VALUE_G">G</label><input type="number" id="input-g" min="0" max="255"></div>
                            <div class="input-group"><label data-i18n="COLOR_VALUE_B">B</label><input type="number" id="input-b" min="0" max="255"></div>
                            <div class="input-group"><label data-i18n="COLOR_VALUE_A">A</label><input type="number" id="input-a" min="0" max="100"></div> </div>
                        <div class="hex-container input-group">
                            <label data-i18n="COLOR_VALUE_HEX">HEX</label>
                            <input type="text" class="hex-input" id="input-hex">
                        </div>
                    </div>
                    <div class="websafe-palette-container">
                        <div class="section-header" style="flex-direction: column; align-items: flex-start;">
                            <div style="display: flex; justify-content: space-between; align-items: center; width: 100%; margin-bottom: 8px;">
                                <p class="section-title" style="margin-bottom: 0;" data-i18n="PALETTE">PALETA</p>
                            </div>
                            <div class="rgba-inputs percent-inputs-row" style="width: 100%; margin-bottom: 12px;">
                                <div class="input-group">
                                    <label for="input-start-percent" data-i18n="START_PERCENT">I%</label>
                                    <input type="number" id="input-start-percent" min="0" max="100" value="0">
                                </div>
                                <div class="input-group">
                                    <label for="input-end-percent" data-i18n="END_PERCENT">F%</label>
                                    <input type="number" id="input-end-percent" min="0" max="100" value="100">
                                </div>
                                <div class="input-group">
                                    <label for="rowsInput" data-i18n="ROWS_INPUT">F</label>
                                    <input type="number" id="rowsInput" value="10" min="1">
                                </div>
                                <div class="input-group">
                                    <label for="colsInput" data-i18n="COLS_INPUT">C</label>
                                    <input type="number" id="colsInput" value="24" min="2">
                                </div>
                            </div>
                        </div>
                        <div class="palette-swatches" id="websafe-palette"></div>
                        <div id="custom-palette-registration" style="margin-bottom: 12px; padding-bottom: 12px; border-bottom: 1px solid var(--border-color); width: 100%; box-sizing: border-box;">
                            <p class="section-title" style="margin-bottom: 8px;" data-i18n="CUSTOM_PALETTE">PALETA PERSONALIZADA</p>
                            <div class="palette-swatches" id="custom-palette" style="margin-top: 8px; grid-template-columns: repeat(24, 1fr); width: 100%; box-sizing: border-box;">
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div class="fbt-setting-group">
             <div class="fbt-collapsible-header">
                <p class="section-title" data-i18n="LAYERS">CAPAS</p>
                <button class="fbt-collapse-btn" title="Colapsar">
                    <span class="material-symbols-outlined">expand_more</span>
                </button>
            </div>
            <div class="fbt-collapsible-content">
                <div class="layers-container">
                    <ul class="layer-list" id="layer-list"></ul>
                    <div class="layer-controls">
                        <button id="add-layer-btn" data-i18n-title="ADD_LAYER_TITLE" title="Añadir Capa"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg></button>
                        <button id="delete-layer-btn" data-i18n-title="DELETE_LAYER_TITLE" title="Eliminar Capa"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg></button>
                        <button id="duplicate-layer-btn" data-i18n-title="DUPLICATE_LAYER_TITLE" title="Duplicar Capa"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg></button>
                        <button id="move-layer-up-btn" data-i18n-title="MOVE_UP_TITLE" title="Mover Capa Arriba"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"></line><polyline points="5 12 12 5 19 12"></polyline></svg></button>
                        <button id="move-layer-down-btn" data-i18n-title="MOVE_DOWN_TITLE" title="Mover Capa Abajo"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><polyline points="19 12 12 19 5 12"></polyline></svg></button>
                    </div>
                </div>
            </div>
        </div>

        <div class="fbt-setting-group">
             <div class="fbt-collapsible-header">
                <p class="section-title" data-i18n="STOPS">PARADAS</p>
                <button class="fbt-collapse-btn" title="Colapsar">
                    <span class="material-symbols-outlined">expand_more</span>
                </button>
            </div>
            <div class="fbt-collapsible-content">
                <div class="stops-section" id="stop-list">
                    <div class="stop-list">
                        </div>
                </div>
            </div>
        </div>

        <div class="fbt-setting-group">
             <div class="fbt-collapsible-header">
                <p class="section-title" data-i18n="PRESETS">PREAJUSTES</p>
                <button class="fbt-collapse-btn" title="Colapsar">
                    <span class="material-symbols-outlined">expand_more</span>
                </button>
            </div>
            <div class="fbt-collapsible-content">
                <div class="presets-container">
                    <div class="presets">
                        <div class="preset-swatch" style="background: linear-gradient(90deg, #00c6ff, #0072ff);" data-stops='[{"color":"#00c6ff","position":0},{"color":"#0072ff","position":100}]'></div>
                        <div class="preset-swatch" style="background: linear-gradient(90deg, #f7971e, #ffd200);" data-stops='[{"color":"#f7971e","position":0},{"color":"#ffd200","position":100}]'></div>
                        <div class="preset-swatch" style="background: linear-gradient(90deg, #8e2de2, #4a00e0);" data-stops='[{"color":"#8e2de2","position":0},{"color":"#4a00e0","position":100}]'></div>
                        <div class="preset-swatch" style="background: linear-gradient(90deg, #fc466b, #3f5efb);" data-stops='[{"color":"#fc466b","position":0},{"color":"#3f5efb","position":100}]'></div>
                        <div class="preset-swatch" style="background: linear-gradient(90deg, #833ab4, #fd1d1d, #fcb045);" data-stops='[{"color":"#833ab4","position":0},{"color":"#fd1d1d","position":50},{"color":"#fcb045","position":100}]'></div>
                    </div>
                </div>
                <div class="patterns-container" style="display: none;"></div>
            </div>
        </div>

        <div class="fbt-setting-group">
            <div class="fbt-collapsible-header">
                <p class="section-title" data-i18n="CSS_OUTPUT">CSS Resultante</p>
                <button class="fbt-collapse-btn" title="Colapsar">
                    <span class="material-symbols-outlined">expand_more</span>
                </button>
            </div>
            <div class="fbt-collapsible-content">
                <div class="fbt-css-output-box">
                    <code id="gdt-css-output" class="fbt-css-code">background-image: linear-gradient(90deg, ...);</code>
                    <button id="gdt-copy-button" class="fbt-copy-btn" data-i18n="COPY">Copiar</button>
                </div>
            </div>
        </div>

    </div> </main>
`;

// --- FIN: Contenido Incrustado ---


    document.addEventListener('modulesLoaded', () => {

        const tools = window.GradiantTools;
        if (!tools || !tools.GradiantStateManager) {
             console.error("Error crítico: GradiantStateManager no está cargado.");
             return;
        }

        const {
            GradiantStateManager, GradientSlider, ColorPicker, LayerManager, SettingsManager,
            StopListManager, PresetsManager, VisualizersManager, PreviewManager, PatternManager,
            I18nManager, generateLayerStyle, hexToRgb
        } = tools;

        // ... (Verificación de managers sin cambios) ...
        const essentialManagers = { GradientSlider, ColorPicker, LayerManager, SettingsManager, StopListManager, PresetsManager, VisualizersManager, PreviewManager, PatternManager };


        class GradiantTool extends HTMLElement {

            constructor() {
                super();
                this.attachShadow({ mode: 'open' });
                this.stateManager = null;
                this.managers = {};
                this.dom = {};
                this.applyTranslations = null;
                this._boundUpdateUI = this.updateUI.bind(this);
                
                // [NUEVO v2.1] Estado del Inspector
                this.isInspecting = false;
                this.lastActiveTarget = null;
                this._boundInspectClick = this._inspectElementClick.bind(this);
            }

            connectedCallback() {
                this.shadowRoot.innerHTML = `<style>${COMPONENT_CSS}</style>${COMPONENT_HTML}`;

                try {
                    this.initializeApp();
                } catch (error) {
                    // ... (Manejo de error sin cambios) ...
                    console.error('Error crítico al inicializar <gradiant-tool>:', error);
                    // (Mensaje de error en Shadow DOM)
                }
            }

            initializeApp() {
                const shadow = this.shadowRoot;
                const host = this;
                const mode = host.getAttribute('mode');

                this.stateManager = new GradiantStateManager();
                this._initializeManagersAndDOM(shadow);
                this._initializeEventListeners(shadow); // Listeners internos
                this._initializeHostEventListeners(shadow); // [NUEVO v2.1] Listeners de Host

                this.applyTranslations = () => {
                    if (!I18nManager) return;
                    shadow.querySelectorAll('[data-i18n]').forEach(el => el.textContent = I18nManager.get(el.getAttribute('data-i18n')));
                    shadow.querySelectorAll('[data-i18n-title]').forEach(el => el.title = I18nManager.get(el.getAttribute('data-i18n-title')));
                    // [NUEVO v2.1] Placeholders
                    shadow.querySelectorAll('[data-i18n-placeholder]').forEach(el => el.placeholder = I18nManager.get(el.getAttribute('data-i18n-placeholder')));
                    
                    // [NUEVO v2.1] Sincronizar botón de copiado
                    const copyBtn = shadow.getElementById('gdt-copy-button');
                     if (copyBtn && (copyBtn.textContent === I18nManager.get('COPIED') || copyBtn.textContent === '¡Copiado!')) {
                        copyBtn.textContent = I18nManager.get('COPIED');
                    } else if (copyBtn) {
                        copyBtn.textContent = I18nManager.get('COPY');
                    }
                };


                const langSelector = shadow.getElementById('language-selector');
                // ... (Lógica I18n sin cambios) ...
                if (langSelector && I18nManager) {
                    I18nManager.setLanguage(langSelector.value || 'es');
                    langSelector.addEventListener('change', (e) => {
                        I18nManager.setLanguage(e.target.value);
                    });
                }

                document.addEventListener('languageChange', this.applyTranslations);
                document.addEventListener('stateChange', this._boundUpdateUI);
                
                // ... (Lógica de Modos v2.0 sin cambios) ...
                if (mode === 'sidebar-left' || mode === 'sidebar-right') {
                    const toggleBtn = shadow.getElementById('fbt-toggle-sidebar');
                    if (toggleBtn) {
                        toggleBtn.addEventListener('click', () => {
                            host.classList.toggle('is-collapsed');
                        });
                    }
                }
                if (mode === 'floating') {
                    // ... (Lógica de drag/toggle flotante sin cambios) ...
                    const dragHandle = shadow.querySelector('header');
                    if (dragHandle) {
                        const onMouseDown = (e) => {
                            if (e.target.closest('#fbt-toggle-floating')) return;
                            e.preventDefault();
                            const hostRect = host.getBoundingClientRect();
                            const initialLeft = hostRect.left;
                            const initialTop = hostRect.top;
                            const offsetX = e.clientX - initialLeft;
                            const offsetY = e.clientY - initialTop;

                            const onMouseMove = (moveEvent) => {
                                let newLeft = moveEvent.clientX - offsetX;
                                let newTop = moveEvent.clientY - offsetY;
                                const maxLeft = window.innerWidth - hostRect.width;
                                const maxTop = window.innerHeight - hostRect.height;
                                newLeft = Math.max(0, Math.min(newLeft, maxLeft));
                                newTop = Math.max(0, Math.min(newTop, maxTop));
                                host.style.left = `${newLeft}px`;
                                host.style.top = `${newTop}px`;
                                host.style.right = 'auto';
                            };
                            const onMouseUp = () => {
                                document.removeEventListener('mousemove', onMouseMove);
                                document.removeEventListener('mouseup', onMouseUp);
                            };
                            document.addEventListener('mousemove', onMouseMove);
                            document.addEventListener('mouseup', onMouseUp);
                        };
                        dragHandle.addEventListener('mousedown', onMouseDown);
                    }
                    const toggleBtn = shadow.getElementById('fbt-toggle-floating');
                    if (toggleBtn) {
                        toggleBtn.addEventListener('click', () => {
                            host.classList.toggle('is-collapsed');
                        });
                    }
                }
                
                // ... (Lógica de Paneles Colapsables v2.0 sin cambios) ...
                shadow.addEventListener('click', (e) => {
                    const header = e.target.closest('.fbt-collapsible-header');
                    if (!header) return;
                    if (e.target.closest('select') || e.target.closest('button')) return;
                    const group = header.closest('.fbt-setting-group');
                    if (group) {
                        group.classList.toggle('is-collapsed');
                    }
                });


                this.updateUI(); // Llamada inicial
                this.applyTranslations(); // Llamada inicial

                console.log("Componente <gradiant-tool> inicializado y encapsulado (v2.1 - Host Interaction).");
            }

             _initializeManagersAndDOM(shadow) {
                // ... (v1.3 sin cambios) ...
                const {
                    GradientSlider, ColorPicker, LayerManager, SettingsManager,
                    StopListManager, PresetsManager, VisualizersManager, PreviewManager,
                    PatternManager
                } = window.GradiantTools;
                
                this.dom = {
                    gradientGenerator: shadow.querySelector('.gradient-generator'),
                    settingsContainer: shadow.querySelector('.settings-container'),
                    presetsContainer: shadow.querySelector('.presets-container'),
                    gradientPreview: shadow.getElementById('gradient-preview'),
                    gradientSliderContainer: shadow.querySelector('.gradient-slider-container'),
                    angleRow: shadow.getElementById('angle-row'),
                    radialSizeRow: shadow.getElementById('radial-size-row'),
                    radialPositionRow: shadow.getElementById('radial-position-row'),
                    xyInputsContainer: shadow.getElementById('xy-inputs-container'),
                    patternShapeRow: shadow.getElementById('pattern-shape-row'),
                    patternSizeRow: shadow.getElementById('pattern-size-row'),
                    imageSettingsGroup: shadow.getElementById('image-settings-group'),
                    imageSizeCustomRow: shadow.getElementById('image-size-custom-row'),
                    transparencyPattern: shadow.getElementById('transparency-pattern'),
                    toggleTransparencyBtn: shadow.getElementById('toggle-transparency-btn'),
                    // [NUEVO v2.1] DOM para nuevas funciones
                    cssOutput: shadow.getElementById('gdt-css-output'),
                    targetSelectorInput: shadow.getElementById('gdt-target-selector'),
                };
                
                // ... (Instanciación de Managers v1.3 sin cambios) ...
                this.managers = {
                    gradientSlider: new GradientSlider(this.stateManager, shadow),
                    colorPicker: new ColorPicker(this.stateManager, shadow),
                    layerManager: new LayerManager(this.stateManager, shadow),
                    settingsManager: new SettingsManager(this.stateManager, shadow),
                    stopListManager: new StopListManager(this.stateManager, shadow),
                    presetsManager: new PresetsManager(this.stateManager, shadow),
                    visualizersManager: new VisualizersManager(this.stateManager, shadow),
                    previewManager: new PreviewManager(this.stateManager, shadow),
                    patternManager: new PatternManager(this.stateManager, shadow),
                };
            }

            // --- Lógica de Orquestación ---
            
            // [MODIFICADO v2.1] updateUI ahora actualiza el Host Target y el CSS Output
             updateUI() {
                const state = this.stateManager.getState();
                const activeLayer = state.layers[state.activeLayerIndex];
                if (!activeLayer) return;

                this._updateControlsVisibility(activeLayer);

                // ... (Lógica de transparencia v1.3 sin cambios) ...
                if (this.dom.transparencyPattern) {
                    this.dom.transparencyPattern.classList.toggle('visible', state.showTransparencyPattern);
                }
                if (this.dom.toggleTransparencyBtn) {
                     this.dom.toggleTransparencyBtn.classList.toggle('active', state.showTransparencyPattern);
                }


                // [MODIFICADO v2.1] Generar estilos y aplicarlos
                const preview = this.dom.gradientPreview;
                if (!preview) return;

                const finalStyles = this._generateFinalStyles(state);

                // 1. Aplicar a la preview interna
                preview.style.cssText = '';
                Object.assign(preview.style, finalStyles.styleObject);
                
                // 2. [NUEVO v2.1] Aplicar al DOM Anfitrión
                this._applyStylesToHostTarget(state.targetSelector, finalStyles.styleObject);

                // 3. [NUEVO v2.1] Actualizar panel CSS
                if (this.dom.cssOutput) {
                    this.dom.cssOutput.textContent = finalStyles.cssString;
                }
                
                // 4. [NUEVO v2.1] Actualizar Input del Selector (si el estado cambió)
                if (this.dom.targetSelectorInput && this.dom.targetSelectorInput.value !== (state.targetSelector || '')) {
                     this.dom.targetSelectorInput.value = state.targetSelector || '';
                }

                // ... (Lógica de actualización de managers v1.3 sin cambios) ...
                 Object.values(this.managers).forEach(manager => {
                    if (manager && typeof manager.update === 'function') {
                         if (manager === this.managers.layerManager) {
                            manager.update(state.layers, state.activeLayerIndex);
                         } else if (manager === this.managers.colorPicker) {
                            this._updateColorControls(activeLayer.blurPx);
                         } else if (manager === this.managers.gradientSlider){
                            this._updateGradientSlider(activeLayer);
                         }
                         else {
                            manager.update(activeLayer);
                         }
                    }
                 });
                 this.managers.visualizersManager.toggleAngle(activeLayer.isSketchActive && (activeLayer.type === 'linear' || (activeLayer.type === 'pattern' && activeLayer.patternType === 'stripes')));
                 this.managers.visualizersManager.togglePosition(activeLayer.isSketchActive && activeLayer.type === 'radial');
                 this.managers.visualizersManager.toggleConic(activeLayer.isSketchActive && activeLayer.type === 'conic');
            }
            
            // [NUEVO v2.1] Lógica de generación de estilos (Separada de updateUI)
            _generateFinalStyles(state) {
                const { generateLayerStyle } = window.GradiantTools;
                if (typeof generateLayerStyle !== 'function') {
                    console.error("Error: generateLayerStyle no es una función."); 
                    return { styleObject: {}, cssString: "Error" };
                }

                const visibleLayers = state.layers.filter(l => l.visible);
                const styleObject = {
                    isolation: 'isolate',
                    backgroundColor: 'transparent',
                    backgroundImage: 'none',
                    backgroundSize: 'auto',
                    backgroundPosition: '0% 0%',
                    backgroundRepeat: 'repeat',
                    backgroundBlendMode: 'normal',
                    opacity: 1
                };
                
                if (visibleLayers.length === 0) {
                     return { styleObject, cssString: "background-image: none;" };
                }

                const final = {
                    images: [], sizes: [], positions: [], repeats: [], blends: []
                };
                let activeLayerOpacity = 1;
                let activeLayerBlurPx = 0;

                visibleLayers.forEach((layer, layerIndex) => {
                    const style = generateLayerStyle(layer);
                    
                    const images = (style.backgroundImage || 'none').split(/, (?![^(]*\))/);
                    const sizes = (style.backgroundSize || 'auto').split(/, (?![^(]*\))/);
                    const positions = (style.backgroundPosition || '0% 0%').split(/, (?![^(]*\))/);
                    const repeats = (style.backgroundRepeat || 'repeat').split(/, (?![^(]*\))/);
                    
                    final.images.push(...images);
                    final.sizes.push(...sizes);
                    final.positions.push(...positions);
                    final.repeats.push(...repeats);
                    
                    if (layerIndex === state.activeLayerIndex) {
                        if(layer.type === 'image') {
                            activeLayerOpacity = style.__opacity !== undefined ? style.__opacity : 1;
                        }
                        activeLayerBlurPx = layer.blurPx || 0;
                    }
                    
                    for (let i = 0; i < images.length; i++) {
                        final.blends.push(layer.blendMode || 'normal');
                    }
                });

                const bottomLayerStyle = generateLayerStyle(visibleLayers[visibleLayers.length - 1]);
                styleObject.backgroundColor = bottomLayerStyle.backgroundColor || 'transparent';
                styleObject.backgroundImage = final.images.join(', ');
                styleObject.backgroundSize = final.sizes.join(', ');
                styleObject.backgroundPosition = final.positions.join(', ');
                styleObject.backgroundRepeat = final.repeats.join(', ');
                styleObject.backgroundBlendMode = final.blends.join(', ');
                
                // Construir String CSS
                let cssString = `background-color: ${styleObject.backgroundColor};\n`;
                cssString += `background-image: ${styleObject.backgroundImage};\n`;
                if (final.sizes.some(s => s !== 'auto')) cssString += `background-size: ${styleObject.backgroundSize};\n`;
                if (final.positions.some(p => p !== '0% 0%')) cssString += `background-position: ${styleObject.backgroundPosition};\n`;
                if (final.repeats.some(r => r !== 'repeat')) cssString += `background-repeat: ${styleObject.backgroundRepeat};\n`;
                if (final.blends.some(b => b !== 'normal')) cssString += `background-blend-mode: ${styleObject.backgroundBlendMode};\n`;

                if (activeLayerBlurPx > 0) {
                    const blurFilter = `blur(${activeLayerBlurPx}px)`;
                    styleObject.backdropFilter = blurFilter;
                    styleObject.webkitBackdropFilter = blurFilter;
                    // Estos son para la preview interna, no para el CSS final necesariamente
                    styleObject.backgroundColor = 'rgba(255, 255, 255, 0.1)'; 
                    styleObject.boxShadow = 'inset 0 0 0 1px rgba(255, 255, 255, 0.2)';
                    
                    cssString += `backdrop-filter: ${blurFilter};\n`;
                    cssString += `-webkit-backdrop-filter: ${blurFilter};\n`;
                }
                
                if (activeLayerOpacity < 1) {
                     styleObject.opacity = activeLayerOpacity;
                     cssString += `opacity: ${activeLayerOpacity.toFixed(2)};\n`;
                }

                return { styleObject, cssString: cssString.trim() };
            }

            // ... (Métodos v1.3/_updateControlsVisibility, _updateGradientSlider, etc. sin cambios) ...
            _updateControlsVisibility(activeLayer) {
                // ... (Lógica v2.0 sin cambios) ...
                const isLinear = activeLayer.type === 'linear';
                const isRadial = activeLayer.type === 'radial';
                const isConic = activeLayer.type === 'conic';
                const isPattern = activeLayer.type === 'pattern';
                const isImage = activeLayer.type === 'image';
                const isSolid = activeLayer.type === 'solid';

                if (this.dom.patternShapeRow) this.dom.patternShapeRow.style.display = isPattern ? 'flex' : 'none';
                if (this.dom.patternSizeRow) this.dom.patternSizeRow.style.display = isPattern ? 'flex' : 'none';
                if (this.dom.imageSettingsGroup) this.dom.imageSettingsGroup.style.display = isImage ? 'block' : 'none';
                if (this.dom.imageSizeCustomRow) this.dom.imageSizeCustomRow.style.display = (isImage && activeLayer.imageSize === 'custom') ? 'flex' : 'none';

                const showAngle = isLinear || isConic || (isPattern && activeLayer.patternType === 'stripes');
                if (this.dom.angleRow) this.dom.angleRow.style.display = showAngle ? 'flex' : 'none';
                if (this.dom.radialSizeRow) this.dom.radialSizeRow.style.display = isRadial ? 'flex' : 'none';
                if (this.dom.radialPositionRow) this.dom.radialPositionRow.style.display = isRadial || isConic ? 'flex' : 'none';
                if (this.dom.xyInputsContainer) this.dom.xyInputsContainer.style.display = (isRadial || isConic) && (activeLayer.position || '').includes('%') ? 'flex' : 'none';

                if (this.dom.gradientPreview) this.dom.gradientPreview.classList.toggle('is-draggable', !isLinear && !isPattern && !isSolid && !isImage);
                
                const sliderGroup = this.managers.gradientSlider?.gradientBar.closest('.fbt-setting-group');
                const stopListGroup = this.managers.stopListManager?.container.closest('.fbt-setting-group');
                const showStopControls = !isImage && !isSolid;
                
                if (sliderGroup) {
                    sliderGroup.style.display = showStopControls ? 'block' : 'none';
                }
                if (stopListGroup) {
                    stopListGroup.style.display = showStopControls ? 'block' : 'none';
                }
                 if (this.managers.stopListManager && this.managers.stopListManager.container) {
                     this.managers.stopListManager.container.classList.toggle('disabled', !showStopControls || isPattern);
                 }
            }
             _updateGradientSlider(activeLayer){
                const isSimplifiedStopType = activeLayer.type === 'image' || activeLayer.type === 'solid' || activeLayer.type === 'pattern';
                let layerToUpdate = activeLayer;
                if (isSimplifiedStopType) {
                    const simplifiedStops = [];
                    if (activeLayer.stops.length > 0) {
                        simplifiedStops.push({ ...activeLayer.stops[0], position: 0 });
                    }
                    if (activeLayer.type === 'pattern' && activeLayer.stops.length > 1) {
                         simplifiedStops.push({ ...activeLayer.stops[activeLayer.stops.length - 1], position: 100 });
                    } else if (activeLayer.type === 'pattern' && activeLayer.stops.length === 1) {
                         simplifiedStops.push({ ...activeLayer.stops[0], position: 100 });
                    }
                    let simplifiedActiveIndex = 0;
                    if (activeLayer.type === 'pattern' && activeLayer.stops.length > 1 && activeLayer.activeStopIndex === activeLayer.stops.length - 1) {
                        simplifiedActiveIndex = 1;
                    }
                    layerToUpdate = {
                        ...activeLayer, type: 'linear', isRestrictedType: true,
                        stops: simplifiedStops, activeStopIndex: simplifiedActiveIndex
                    };
                }
                 if(this.managers.gradientSlider) {
                    this.managers.gradientSlider.update(layerToUpdate);
                 }
            }
             _updateColorControls(blurPx){
                const state = this.stateManager.getState();
                const activeLayer = state.layers[state.activeLayerIndex];
                const activeStopIndex = Math.min(activeLayer.activeStopIndex, activeLayer.stops.length - 1);
                const activeStop = activeLayer.stops[activeStopIndex];
                if (!activeStop) { console.warn("No hay stop activo válido."); return; }
                 if (this.managers.colorPicker) {
                    this.managers.colorPicker.update(activeStop.color, blurPx);
                 }
            }
            _setActiveStop(index){
                const state = this.stateManager.getState();
                const activeLayer = state.layers[state.activeLayerIndex];
                if (index >= 0 && index < activeLayer.stops.length) {
                    activeLayer.activeStopIndex = parseInt(index, 10);
                    // Clonar estado para la actualización (inmutabilidad recomendada)
                    const newState = JSON.parse(JSON.stringify(state));
                    newState.layers[state.activeLayerIndex].activeStopIndex = activeLayer.activeStopIndex;
                    this.stateManager.updateState(newState);
                } else { console.warn(`Intento de seleccionar índice de stop inválido: ${index}`); }
            }
            _updateActiveColor(newColor){
                const state = this.stateManager.getState();
                const layers = JSON.parse(JSON.stringify(state.layers)); // Clonar
                const activeLayer = layers[state.activeLayerIndex];
                if (!activeLayer) return;
                if (activeLayer.activeStopIndex >= 0 && activeLayer.activeStopIndex < activeLayer.stops.length) {
                    const stop = activeLayer.stops[activeLayer.activeStopIndex];
                    stop.color = { ...stop.color, ...newColor };
                    this.stateManager.updateState({ layers: layers });
                } else { console.warn(`Índice de stop activo inválido (${activeLayer.activeStopIndex}) al actualizar color.`); }
            }
            _getColorAtPosition(position, stops){
                 if (!stops || stops.length === 0) return { r: 0, g: 0, b: 0, a: 1 };
                const sortedStops = [...stops].sort((a, b) => a.position - b.position);
                if (position <= sortedStops[0].position) return { ...sortedStops[0].color };
                if (position >= sortedStops[sortedStops.length - 1].position) return { ...sortedStops[sortedStops.length - 1].color };
                let stop1, stop2;
                for (let i = 0; i < sortedStops.length - 1; i++) {
                    if (position >= sortedStops[i].position && position <= sortedStops[i + 1].position) {
                        stop1 = sortedStops[i]; stop2 = sortedStops[i + 1]; break;
                    }
                }
                if (!stop1 || !stop2 || stop1.position === stop2.position) return { ...(stop1?.color || { r: 0, g: 0, b: 0, a: 1 }) };
                const positionRatio = (position - stop1.position) / (stop2.position - stop1.position);
                const r = Math.round(stop1.color.r + (stop2.color.r - stop1.color.r) * positionRatio);
                const g = Math.round(stop1.color.g + (stop2.color.g - stop1.color.g) * positionRatio);
                const b = Math.round(stop1.color.b + (stop2.color.b - stop1.color.b) * positionRatio);
                const a = stop1.color.a + (stop2.color.a - stop1.color.a) * positionRatio;
                return { r, g, b, a };
            }


            // [MODIFICADO v2.1] Separados listeners internos y de host
            _initializeEventListeners(shadow){
                 // ... (Todos los listeners INTERNOS de v1.3/v2.0 van aquí) ...
                 // (colorChange, settingChange, stopSelect, stopRemove, stopMove, stopAdd,
                 // layerAction, presetSelected, previewInteraction, keydown, etc.)
                 
                 // (Copiados de v2.0)
                 const eventBus = this.dom.gradientGenerator;
                 if (!eventBus) return;
                 eventBus.addEventListener('colorChange', e => this._updateActiveColor(e.detail.color));
                 eventBus.addEventListener('settingChange', e => {
                    if (e.detail.setting === 'blurpx') {
                        const state = this.stateManager.getState();
                        if (state.activeLayerIndex >= 0 && state.activeLayerIndex < state.layers.length) {
                             const newLayers = JSON.parse(JSON.stringify(state.layers));
                             newLayers[state.activeLayerIndex].blurPx = e.detail.value;
                             this.stateManager.updateState({ layers: newLayers });
                        }
                    }
                 });
                 if (this.dom.toggleTransparencyBtn) {
                    this.dom.toggleTransparencyBtn.addEventListener('click', () => {
                        const state = this.stateManager.getState();
                        this.stateManager.updateState({ showTransparencyPattern: !state.showTransparencyPattern });
                    });
                 }
                 if (this.managers.gradientSlider && this.managers.gradientSlider.gradientBar) {
                    this.managers.gradientSlider.gradientBar.addEventListener('stopSelect', e => {
                        const state = this.stateManager.getState();
                        const activeLayer = state.layers[state.activeLayerIndex];
                        const targetIndex = ['image', 'solid', 'pattern'].includes(activeLayer.type)
                                          ? (e.detail.index === 0 ? 0 : activeLayer.stops.length - 1)
                                          : e.detail.index;
                        this._setActiveStop(targetIndex);
                    });
                     this.managers.gradientSlider.gradientBar.addEventListener('stopRemove', e => {
                        const state = this.stateManager.getState();
                        const layers = JSON.parse(JSON.stringify(state.layers));
                        const activeLayer = layers[state.activeLayerIndex];
                        if (activeLayer.stops.length <= 2 || ['image', 'solid', 'pattern'].includes(activeLayer.type)) return;
                        let indexToRemove = e.detail.index;
                        if (indexToRemove >= 0 && indexToRemove < activeLayer.stops.length) {
                             activeLayer.stops.splice(indexToRemove, 1);
                             if (activeLayer.activeStopIndex >= indexToRemove) {
                                activeLayer.activeStopIndex = Math.max(0, activeLayer.activeStopIndex - 1);
                             }
                             this.stateManager.updateState({ layers: layers });
                        }
                     });
                     this.managers.gradientSlider.gradientBar.addEventListener('stopMove', e => {
                        const state = this.stateManager.getState();
                        const layers = JSON.parse(JSON.stringify(state.layers));
                        const activeLayer = layers[state.activeLayerIndex];
                        if (['image', 'solid', 'pattern'].includes(activeLayer.type)) return;
                         const index = e.detail.index;
                         if (index >= 0 && index < activeLayer.stops.length) {
                            const stopToMove = activeLayer.stops[index];
                            stopToMove.position = e.detail.position;
                            activeLayer.stops.sort((a, b) => a.position - b.position);
                            activeLayer.activeStopIndex = activeLayer.stops.findIndex(s => s === stopToMove);
                            this.stateManager.updateState({ layers: layers });
                         }
                     });
                     this.managers.gradientSlider.gradientBar.addEventListener('stopAdd', e => {
                        const state = this.stateManager.getState();
                        const layers = JSON.parse(JSON.stringify(state.layers));
                        const activeLayer = layers[state.activeLayerIndex];
                        if (['image', 'solid', 'pattern'].includes(activeLayer.type)) return;
                        const newColor = this._getColorAtPosition(e.detail.position, activeLayer.stops);
                        const newStop = { color: newColor, position: e.detail.position };
                        activeLayer.stops.push(newStop);
                        activeLayer.stops.sort((a, b) => a.position - b.position);
                        activeLayer.activeStopIndex = activeLayer.stops.findIndex(s => s === newStop);
                        this.stateManager.updateState({ layers: layers });
                     });
                 }
                 if (this.managers.layerManager && this.managers.layerManager.dom.layerList) {
                    this.managers.layerManager.dom.layerList.addEventListener('layerAction', e => {
                        // ... (Lógica de layerAction sin cambios) ...
                        const state = this.stateManager.getState();
                        const layers = JSON.parse(JSON.stringify(state.layers));
                        const { type, index, blendMode } = e.detail;
                        const currentIndex = state.activeLayerIndex;
                        let newActiveIndex = state.activeLayerIndex;
                         switch (type) {
                            case 'add':
                                if (currentIndex >= 0 && currentIndex < layers.length) {
                                     const newLayer = JSON.parse(JSON.stringify(layers[currentIndex]));
                                     newLayer.patternType = newLayer.patternType || 'stripes';
                                     newLayer.patternSize = newLayer.patternSize || 20;
                                     newLayer.blurPx = newLayer.blurPx || 0;
                                     newLayer.visible = true;
                                     newLayer.isSketchActive = false;
                                     if (['image', 'solid', 'pattern'].includes(newLayer.type)) {
                                        newLayer.stops = newLayer.stops.slice(0, 2);
                                        if (newLayer.stops.length === 0) {
                                            newLayer.stops.push({ color: { r: 255, g: 255, b: 255, a: 1 }, position: 0 });
                                            newLayer.stops.push({ color: { r: 0, g: 0, b: 0, a: 1 }, position: 100 });
                                        } else if (newLayer.stops.length === 1) {
                                            newLayer.stops.push({...newLayer.stops[0], position: 100});
                                        }
                                        newLayer.stops[0].position = 0; newLayer.stops[1].position = 100;
                                        newLayer.activeStopIndex = 0;
                                     } else {
                                         if (newLayer.stops.length < 2) {
                                             newLayer.stops = [{ color: { r: 0, g: 0, b: 0, a: 1 }, position: 0 }, { color: { r: 255, g: 255, b: 255, a: 1 }, position: 100 }];
                                             newLayer.activeStopIndex = 0;
                                         }
                                     }
                                     layers.push(newLayer); newActiveIndex = layers.length - 1;
                                } else { console.error("Índice de capa activa inválido al añadir."); }
                                break;
                            case 'delete':
                                if (layers.length > 1 && currentIndex >= 0 && currentIndex < layers.length) {
                                    layers.splice(currentIndex, 1); newActiveIndex = Math.max(0, currentIndex - 1);
                                } break;
                            case 'duplicate':
                                 if (currentIndex >= 0 && currentIndex < layers.length) {
                                    layers.splice(currentIndex + 1, 0, JSON.parse(JSON.stringify(layers[currentIndex]))); newActiveIndex = currentIndex + 1;
                                 } break;
                            case 'moveUp':
                                if (currentIndex > 0) {
                                    const [m] = layers.splice(currentIndex, 1); layers.splice(currentIndex - 1, 0, m); newActiveIndex = currentIndex - 1;
                                } break;
                            case 'moveDown':
                                if (currentIndex < layers.length - 1) {
                                    const [m] = layers.splice(currentIndex, 1); layers.splice(currentIndex + 1, 0, m); newActiveIndex = currentIndex + 1;
                                } break;
                            case 'select':
                                if (index >= 0 && index < layers.length) { newActiveIndex = index; } break;
                            case 'toggleVisibility':
                                if (index >= 0 && index < layers.length) { layers[index].visible = !layers[index].visible; } break;
                            case 'changeBlendMode':
                                if (index >= 0 && index < layers.length) { layers[index].blendMode = blendMode; } break;
                            case 'toggleSketchVisualizer':
                                if (index >= 0 && index < layers.length) { layers[index].isSketchActive = !layers[index].isSketchActive; } break;
                        }
                        this.stateManager.updateState({ layers: layers, activeLayerIndex: newActiveIndex });
                    });
                 }
                 if (this.managers.settingsManager && this.managers.settingsManager.dom.settingsContainer) {
                    this.managers.settingsManager.dom.settingsContainer.addEventListener('settingChange', e => {
                        // ... (Lógica de settingChange sin cambios) ...
                        const state = this.stateManager.getState();
                        const layers = JSON.parse(JSON.stringify(state.layers));
                        const activeLayer = layers[state.activeLayerIndex];
                        if (!activeLayer) return;
                        const { setting, value } = e.detail; const oldType = activeLayer.type;
                        const keyMap = { gradienttype: 'type', angle: 'angle', radialsize: 'shapeSize', radialposition: 'position', patterntype: 'patternType', patternsize: 'patternSize', imageurl: 'imageUrl', imagerepeat: 'imageRepeat', imagesize: 'imageSize' };
                        const stateKey = keyMap[setting];
                        if (setting === 'imagesizecustom') { const [x, y] = value.split(' '); activeLayer.imageSizeCustomX = parseFloat(x) || 100; activeLayer.imageSizeCustomY = parseFloat(y) || 100; }
                        else if (setting === 'imagepositionx' || setting === 'imagepositiony') { const key = setting === 'imagepositionx' ? 'imagePositionX' : 'imagePositionY'; activeLayer[key] = parseFloat(value) || 50; }
                        else if (stateKey) {
                            activeLayer[stateKey] = (setting === 'patternsize' || setting === 'angle') ? (parseFloat(value) || 0) : value;
                            if (stateKey === 'type' && value !== oldType) {
                                const isNewTypeSimplified = ['image', 'solid', 'pattern'].includes(value); const isOldTypeSimplified = ['image', 'solid', 'pattern'].includes(oldType);
                                if (!isOldTypeSimplified && isNewTypeSimplified) {
                                     const stops = activeLayer.stops;
                                     if (stops.length > 0) {
                                        activeLayer.stops = [{ ...stops[0], position: 0 }, { ...(stops[stops.length - 1]), position: 100 }];
                                        if (activeLayer.stops.length === 1) { activeLayer.stops.push({...activeLayer.stops[0], position: 100}); }
                                     } else { activeLayer.stops = [{ color: { r: 0, g: 0, b: 0, a: 1 }, position: 0 }, { color: { r: 255, g: 255, b: 255, a: 1 }, position: 100 }]; }
                                     activeLayer.activeStopIndex = 0;
                                } else if (isOldTypeSimplified && !isNewTypeSimplified) {
                                     if (activeLayer.stops.length < 3) {
                                        const color1 = activeLayer.stops[0]?.color || { r: 0, g: 0, b: 0, a: 1 }; const color2 = activeLayer.stops[1]?.color || { r: 255, g: 255, b: 255, a: 1 };
                                        activeLayer.stops = [{ color: color1, position: 0 }, { color: { ...color2 }, position: 50 }, { color: color2, position: 100 }];
                                        activeLayer.activeStopIndex = 1;
                                     }
                                }
                            }
                        }
                        this.stateManager.updateState({ layers: layers });
                    });
                 }
                 if (this.managers.stopListManager && this.managers.stopListManager.container) {
                     this.managers.stopListManager.container.addEventListener('stopListAction', e => {
                        // ... (Lógica de stopListAction sin cambios) ...
                        const state = this.stateManager.getState();
                        const layers = JSON.parse(JSON.stringify(state.layers));
                        const activeLayer = layers[state.activeLayerIndex];
                        if (!activeLayer) return;
                        const { type, index, color, position, fromIndex, toIndex } = e.detail;
                        const isSimplifiedLayer = ['image', 'solid', 'pattern'].includes(activeLayer.type);
                        switch (type) {
                            case 'select': const targetIndex = isSimplifiedLayer ? (index === 0 ? 0 : activeLayer.stops.length - 1) : index; layers[state.activeLayerIndex].activeStopIndex = targetIndex; this.stateManager.updateState({ layers: layers, activeLayerIndex: state.activeLayerIndex }); break;
                            case 'delete': if (activeLayer.stops.length > 2 && !isSimplifiedLayer && index >= 0 && index < activeLayer.stops.length) { activeLayer.stops.splice(index, 1); if (activeLayer.activeStopIndex >= index) { activeLayer.activeStopIndex = Math.max(0, activeLayer.activeStopIndex - 1); } this.stateManager.updateState({ layers: layers }); } break;
                            case 'changeColor': let colorTargetIndex = index; if (isSimplifiedLayer) { colorTargetIndex = (index === 1 && activeLayer.stops.length > 1) ? activeLayer.stops.length - 1 : 0; } if (colorTargetIndex >= 0 && colorTargetIndex < activeLayer.stops.length) { const currentColor = activeLayer.stops[colorTargetIndex].color; activeLayer.stops[colorTargetIndex].color = { r: color.r, g: color.g, b: color.b, a: color.a !== undefined ? color.a : currentColor.a }; this.stateManager.updateState({ layers: layers }); } break;
                            case 'changePosition': if (!isSimplifiedLayer && index >= 0 && index < activeLayer.stops.length) { activeLayer.stops[index].position = position; activeLayer.stops.sort((a, b) => a.position - b.position); activeLayer.activeStopIndex = activeLayer.stops.findIndex(stop => stop === activeLayer.stops[index]); this.stateManager.updateState({ layers: layers }); } break;
                            case 'reorder': if (!isSimplifiedLayer && fromIndex !== toIndex && fromIndex >= 0 && fromIndex < activeLayer.stops.length && toIndex >= 0 && toIndex < activeLayer.stops.length) { const [movedStop] = activeLayer.stops.splice(fromIndex, 1); activeLayer.stops.splice(toIndex, 0, movedStop); activeLayer.activeStopIndex = toIndex; this.stateManager.updateState({ layers: layers }); } break;
                        }
                     });
                 }
                if (this.managers.presetsManager && this.managers.presetsManager.dom.presetsContainer) {
                    this.managers.presetsManager.dom.presetsContainer.addEventListener('presetSelected', e => {
                        // ... (Lógica de presetSelected sin cambios) ...
                        const state = this.stateManager.getState();
                        const layers = JSON.parse(JSON.stringify(state.layers));
                        const activeLayer = layers[state.activeLayerIndex];
                        if (!activeLayer) return;
                        activeLayer.stops = e.detail.stops.map(s => { const rgb = window.GradiantTools.hexToRgb(s.color) || {r:0, g:0, b:0}; return { color: { ...rgb, a: 1 }, position: s.position }; });
                        activeLayer.activeStopIndex = 0;
                        this.stateManager.updateState({ layers: layers });
                    });
                 }
                 if (this.managers.previewManager && this.managers.previewManager.previewElement) {
                    this.managers.previewManager.previewElement.addEventListener('previewInteraction', e => {
                         // ... (Lógica de previewInteraction sin cambios) ...
                         const state = this.stateManager.getState();
                         const layers = JSON.parse(JSON.stringify(state.layers));
                         const activeLayer = layers[state.activeLayerIndex];
                         if (!activeLayer || ['solid', 'pattern'].includes(activeLayer.type)) return;
                         const { type, value } = e.detail;
                         if (type === 'imagePosition') { activeLayer.imagePositionX = value.x; activeLayer.imagePositionY = value.y; }
                         else {
                            if (type === 'shapeSize') { activeLayer.shapeSize = value; }
                            if (type === 'position') { activeLayer.position = value; }
                            if (type === 'angle') { activeLayer.angle = value; }
                         }
                         this.stateManager.updateState({ layers: layers });
                    });
                 }
                 shadow.addEventListener('keydown', e => {
                    // ... (Lógica de keydown sin cambios) ...
                    if (shadow.activeElement.tagName === 'INPUT' || shadow.activeElement.tagName === 'SELECT') return;
                    if (e.key === 'Delete' || e.key === 'Backspace') {
                        const state = this.stateManager.getState();
                        const layers = JSON.parse(JSON.stringify(state.layers));
                        const activeLayer = layers[state.activeLayerIndex];
                        if (!activeLayer || ['image', 'solid', 'pattern'].includes(activeLayer.type) || activeLayer.stops.length <= 2) return;
                        const indexToRemove = activeLayer.activeStopIndex;
                        if (indexToRemove >= 0 && indexToRemove < activeLayer.stops.length) {
                             activeLayer.stops.splice(indexToRemove, 1);
                             activeLayer.activeStopIndex = Math.max(0, activeLayer.activeStopIndex - 1);
                             this.stateManager.updateState({ layers: layers });
                        }
                    }
                 });
             }
             
            // [NUEVO v2.1] Listeners para Host-Interaction (de contour_v44)
            _initializeHostEventListeners(shadow) {
                const exportBtn = shadow.getElementById('gdt-export-html-btn');
                if (exportBtn) {
                    exportBtn.addEventListener('click', () => this._exportHtml());
                }

                const selectBtn = shadow.getElementById('gdt-select-element-btn');
                if (selectBtn) {
                    selectBtn.addEventListener('click', () => this._toggleInspectorMode());
                }
                
                const targetInput = shadow.getElementById('gdt-target-selector');
                if(targetInput) {
                    targetInput.addEventListener('input', (e) => this.stateManager.updateState({ targetSelector: e.target.value.trim() }));
                }

                const copyBtn = shadow.getElementById('gdt-copy-button');
                if (copyBtn) {
                    copyBtn.addEventListener('click', () => this._handleCopyCss());
                }
            }
            
            _handleCopyCss() {
                const cssOutput = this.shadowRoot.getElementById('gdt-css-output');
                if (!cssOutput || !I18nManager) return;
                
                navigator.clipboard.writeText(cssOutput.textContent).then(() => {
                    const copyBtn = this.shadowRoot.getElementById('gdt-copy-button');
                    const originalText = I18nManager.get('COPY');
                    copyBtn.textContent = I18nManager.get('COPIED');
                    setTimeout(() => { 
                        copyBtn.textContent = originalText; 
                    }, 2000);
                }).catch(err => {
                    console.error('Error al copiar CSS:', err);
                });
            }

            // [NUEVO v2.1] Puente al DOM Anfitrión (de contour_v44/preview_manager.js)
            _applyStylesToHostTarget(selector, styleObject) {
                let targetElement = null;
                
                if (selector) {
                    try {
                        targetElement = document.querySelector(selector);
                    } catch (e) {
                        console.warn(`[GradiantTool] Selector de Destino inválido: ${selector}`);
                        targetElement = null;
                    }
                }

                if (!targetElement && this.lastActiveTarget) {
                    // Limpiar estilos del objetivo anterior
                    Object.assign(this.lastActiveTarget.style, {
                        backgroundColor: '',
                        backgroundImage: '',
                        backgroundSize: '',
                        backgroundPosition: '',
                        backgroundRepeat: '',
                        backgroundBlendMode: '',
                        opacity: '',
                        backdropFilter: '',
                        webkitBackdropFilter: ''
                    });
                    this.lastActiveTarget = null;
                }

                if (targetElement) {
                    // Aplicar todos los estilos relevantes
                    Object.assign(targetElement.style, styleObject);
                    this.lastActiveTarget = targetElement;
                }
            }

            // [NUEVO v2.1] Lógica de Exportación (adaptada de contour-tool.js)
            _exportHtml() {
                const state = this.stateManager.getState();
                const selector = state.targetSelector;
                if (!selector) {
                    alert(I18nManager.get('TARGET_SELECTOR_PLACEHOLDER')); // Reutilizamos la clave
                    return;
                }

                const finalStyles = this._generateFinalStyles(state);
                const cssString = finalStyles.cssString;

                const docClone = document.cloneNode(true);
                let targetInClone;
                try {
                    targetInClone = docClone.querySelector(selector);
                } catch (e) {
                    alert(`Selector de Destino inválido: ${selector}`);
                    return;
                }
                if (!targetInClone) {
                    alert(`No se pudo encontrar el elemento '${selector}' en el documento.`);
                    return;
                }

                const toolInClone = docClone.querySelector('gradiant-tool');
                if (toolInClone) {
                    toolInClone.parentNode.removeChild(toolInClone);
                }

                // Aplicar estilos inline
                const stylesArray = cssString.replace(/\\n/g, '').split(';').filter(s => s.trim());
                stylesArray.forEach(style => {
                    const parts = style.split(':');
                    if (parts.length >= 2) {
                        const propName = parts[0].trim().replace(/-([a-z])/g, g => g[1].toUpperCase());
                        const propValue = parts.slice(1).join(':').trim(); // Maneja URLs
                        try {
                            targetInClone.style[propName] = propValue;
                        } catch(e) {
                            console.warn(`No se pudo aplicar el estilo: ${propName}`);
                        }
                    }
                });

                const fullHtml = docClone.documentElement.outerHTML;
                const blob = new Blob([fullHtml], { type: 'text/html;charset=utf-8' });
                const a = document.createElement('a');
                a.href = URL.createObjectURL(blob);
                a.download = 'pagina_con_gradiente.html';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(a.href);
            }

            // --- [NUEVOS MÉTODOS v2.1] Inspector de Elementos (de contour-tool.js) ---

            _toggleInspectorMode() {
                this.isInspecting = !this.isInspecting;
                const body = document.body;
                const shadow = this.shadowRoot;

                let styleEl = document.getElementById('gdt-inspector-styles');
                if (!styleEl && this.isInspecting) { 
                    styleEl = document.createElement('style');
                    styleEl.id = 'gdt-inspector-styles';
                    styleEl.innerHTML = INSPECTOR_STYLES;
                    document.head.appendChild(styleEl);
                }

                body.classList.toggle('gdt-inspector-active', this.isInspecting);
                shadow.getElementById('gdt-select-element-btn').classList.toggle('active', this.isInspecting);

                if (this.isInspecting) {
                    document.addEventListener('click', this._boundInspectClick, true);
                } else {
                    document.removeEventListener('click', this._boundInspectClick, true);
                }
            }

            _inspectElementClick(e) {
                if (e.target.closest('gradiant-tool')) {
                    return;
                }
                e.preventDefault();
                e.stopPropagation();

                const target = e.target;
                const selector = this._generateUniqueSelector(target);

                this.stateManager.updateState({ targetSelector: selector });
                this._toggleInspectorMode(); // Desactivar
            }

            _generateUniqueSelector(el) {
                if (!el || !el.tagName) return '';

                // Prioridad 1: ID
                if (el.id) {
                    if (/^[a-zA-Z_-][a-zA-Z0-9_-]*$/.test(el.id)) {
                         return '#' + el.id;
                    }
                }

                // Prioridad 2: Generar ruta
                let path = '';
                let current = el;
                while (current && current.tagName.toLowerCase() !== 'body' && current.tagName.toLowerCase() !== 'html') {
                    let selector = current.tagName.toLowerCase();
                    if (current.id) {
                         if (/^[a-zA-Z_-][a-zA-Z0-9_-]*$/.test(current.id)) {
                            selector = '#' + current.id;
                            path = selector + (path ? ' > ' + path : '');
                            break; 
                        }
                    }

                    const parent = current.parentNode;
                    if (!parent) break; 
                    const siblings = Array.from(parent.children);
                    const sameTagSiblings = siblings.filter(s => s.tagName === current.tagName);
                    if (sameTagSiblings.length > 1) {
                        const index = sameTagSiblings.indexOf(current);
                        selector += `:nth-of-type(${index + 1})`;
                    }
                    path = selector + (path ? ' > ' + path : '');
                    current = parent;
                }

                if (current && current.tagName.toLowerCase() === 'body' && !path.startsWith('#')) {
                    path = 'body > ' + path;
                }
                return path;
            }

            _cleanupInspector() {
                if (this.isInspecting) {
                    this._toggleInspectorMode(); 
                }
                const styleEl = document.getElementById('gdt-inspector-styles');
                if (styleEl) {
                    styleEl.parentNode.removeChild(styleEl);
                }
            }
            
            disconnectedCallback() {
                 if (this.applyTranslations) {
                    document.removeEventListener('languageChange', this.applyTranslations);
                }
                document.removeEventListener('stateChange', this._boundUpdateUI);
                // [NUEVO v2.1] Limpiar inspector
                this._cleanupInspector();
            }
        }

        customElements.define('gradiant-tool', GradiantTool);
    });
})();