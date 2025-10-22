// tools/css_generator.js
(function() {
    'use strict';
    window.GradiantTools = window.GradiantTools || {};

    // Helper (movido de app.js)
    const getRgbaString = (stop) => `rgba(${stop.color.r}, ${stop.color.g}, ${stop.color.b}, ${stop.color.a})`;

    /**
     * Genera un CSS de gradiente simple para miniaturas y sliders. (Usada por LayerManager y GradientSlider)
     */
    function generateSingleGradientCss(layer) {
        if (layer.type === 'solid') {
            const color = layer.stops.length > 0 ? getRgbaString(layer.stops[0]) : 'transparent';
            // Usa un linear-gradient con un solo color para que participe en background-blend-mode
            return `linear-gradient(to right, ${color}, ${color})`; 
        }
        if (layer.type === 'pattern') {
            const color1 = layer.stops.length > 0 ? getRgbaString(layer.stops[0]) : '#f0f0f0';
            const color2 = layer.stops.length > 1 ? getRgbaString(layer.stops[1]) : '#cccccc';
            return `linear-gradient(45deg, ${color1} 25%, ${color2} 25%, ${color2} 50%, ${color1} 50%, ${color1} 75%, ${color2} 75%, ${color2} 100%)`;
        }

        if (layer.type === 'image') {
            const bgImage = layer.imageUrl && layer.imageUrl.trim() !== '' ? `url('${layer.imageUrl}')` : 'none';
            // CORRECCIÓN: Invertimos el orden para que la imagen se superponga al patrón de transparencia
            return `repeating-linear-gradient(45deg, #ccc, #ccc 4px, #fff 4px, #fff 8px), ${bgImage}`;
        }

        const stopsString = layer.stops.map(s => `${getRgbaString(s)} ${s.position}%`).join(', ');
        switch (layer.type) {
            case 'linear':
                return `linear-gradient(${layer.angle}deg, ${stopsString})`;
            case 'radial':
                return `radial-gradient(ellipse ${layer.shapeSize} at ${layer.position}, ${stopsString})`;
            case 'conic':
                return `conic-gradient(from ${layer.angle}deg at ${layer.position}, ${stopsString})`;
            default:
                return '';
        }
    }

    /**
     * Genera las propiedades de estilo CSS para una capa de tipo 'image'.
     */
    function generateImageStyle(layer) {
        const bgImage = layer.imageUrl && layer.imageUrl.trim() !== '' ? `url('${layer.imageUrl}')` : 'none';
        let bgSize = layer.imageSize || 'auto';
        const bgRepeat = layer.imageRepeat || 'repeat';

        if (bgSize === 'custom' && layer.imageSizeCustomX && layer.imageSizeCustomY) {
             bgSize = `${layer.imageSizeCustomX}% ${layer.imageSizeCustomY}%`;
        } else if (bgSize !== 'cover' && bgSize !== 'contain' && bgSize !== 'auto') {
             bgSize = 'auto';
        }

        const backgroundColor = layer.stops.length > 0 ? getRgbaString(layer.stops[0]) : 'transparent';
        const bgPositionX = layer.imagePositionX !== undefined ? `${layer.imagePositionX}%` : '50%';
        const bgPositionY = layer.imagePositionY !== undefined ? `${layer.imagePositionY}%` : '50%';
        
        // --- AÑADIDO: EXTRAER ALPHA DEL PRIMER STOP PARA CONTROL DE OPACIDAD ---
        const opacity = layer.stops.length > 0 ? layer.stops[0].color.a : 1; 

        return {
            backgroundImage: bgImage,
            backgroundSize: bgSize,
            backgroundRepeat: bgRepeat,
            backgroundColor: backgroundColor,
            backgroundPosition: `${bgPositionX} ${bgPositionY}`,
            // Devolvemos la opacidad como una propiedad extra
            __opacity: opacity, 
        };
    }

    /**
     * Genera las propiedades de estilo CSS para una capa de tipo 'pattern'.
     */
    function generatePatternStyle(layer) {
        const color1 = layer.stops.length > 0 ? getRgbaString(layer.stops[0]) : 'transparent';
        const color2 = layer.stops.length > 1 ? getRgbaString(layer.stops[1]) : '#CCCCCC';
        const size = Math.round(Math.max(1, layer.patternSize || 20));

        switch (layer.patternType) {
            case 'stripes':
                const halfStripeSize = Math.round(size / 2);
                return {
                    backgroundImage: `repeating-linear-gradient(${layer.angle}deg, ${color1}, ${color1} ${halfStripeSize}px, ${color2} ${halfStripeSize}px, ${color2} ${size}px)`,
                    backgroundColor: 'transparent',
                    backgroundRepeat: 'repeat',
                    backgroundSize: 'auto',
                    backgroundPosition: '0% 0%',
                };
            case 'checkers':
                const checkerBgSize = size * 2;
                return {
                    backgroundImage: `repeating-conic-gradient(${color1} 0% 25%, ${color2} 0% 50%)`,
                    backgroundSize: `${checkerBgSize}px ${checkerBgSize}px`,
                    backgroundColor: 'transparent',
                    backgroundRepeat: 'repeat',
                    backgroundPosition: '0% 0%',
                };
            case 'zigzag':
                const zigZagBgSize = size * 2;
                return {
                    backgroundImage: [
                        `linear-gradient(135deg, ${color2} 25%, transparent 25%)`,
                        `linear-gradient(225deg, ${color2} 25%, transparent 25%)`,
                        `linear-gradient(315deg, ${color2} 25%, transparent 25%)`,
                        `linear-gradient(45deg, ${color2} 25%, transparent 25%)`,
                        `linear-gradient(${color1}, ${color1})`
                    ].join(', '),
                    backgroundSize: [
                        `${zigZagBgSize}px ${zigZagBgSize}px`,
                        `${zigZagBgSize}px ${zigZagBgSize}px`,
                        `${zigZagBgSize}px ${zigZagBgSize}px`,
                        `${zigZagBgSize}px ${zigZagBgSize}px`,
                        'auto'
                    ].join(', '),
                    backgroundPosition: [
                        `-${size}px 0`,
                        `-${size}px 0`,
                        '0 0',
                        '0 0',
                        '0% 0%'
                    ].join(', '),
                    backgroundColor: 'transparent',
                    backgroundRepeat: 'repeat',
                };
            case 'carbon':
                const halfSize = Math.round(size / 2);
                const highlightColor = 'rgba(255, 255, 255, 0.1)';
                return {
                    backgroundImage: [
                        `radial-gradient(${color2} 15%, transparent 16%)`,
                        `radial-gradient(${color2} 15%, transparent 16%)`,
                        `radial-gradient(${highlightColor} 15%, transparent 20%)`,
                        `radial-gradient(${highlightColor} 15%, transparent 20%)`,
                        `linear-gradient(${color1}, ${color1})`
                    ].join(', '),
                    backgroundSize: [
                        `${size}px ${size}px`,
                        `${size}px ${size}px`,
                        `${size}px ${size}px`,
                        `${size}px ${size}px`,
                        'auto'
                    ].join(', '),
                    backgroundPosition: [
                        `0 0`,
                        `${halfSize}px ${halfSize}px`,
                        `0 1px`,
                        `${halfSize}px ${halfSize + 1}px`,
                        '0 0'
                    ].join(', '),
                    backgroundColor: 'transparent',
                    backgroundRepeat: 'repeat',
                };
            default:
                 return { backgroundImage: 'none', backgroundColor: 'transparent', backgroundRepeat: 'repeat', backgroundSize: 'auto', backgroundPosition: '0% 0%' };
        }
    }

    /**
     * Genera un objeto de estilo CSS completo para una capa (función principal).
     */
    function generateLayerStyle(layer) {
        if (layer.type === 'image') {
            return generateImageStyle(layer);
        }

        if (layer.type === 'pattern') {
            return generatePatternStyle(layer);
        }
        
        // Lógica para color Sólido
        if (layer.type === 'solid') {
             const color = layer.stops.length > 0 ? getRgbaString(layer.stops[0]) : 'transparent';
             return {
                 // Usamos un gradiente lineal de color único para asegurar que interactúe con background-blend-mode
                 backgroundImage: `linear-gradient(to right, ${color}, ${color})`, 
                 backgroundColor: 'transparent',
                 backgroundRepeat: 'no-repeat',
                 backgroundSize: 'cover',
                 backgroundPosition: '0% 0%',
             };
        }

        // Lógica para gradientes normales (linear, radial, conic)
        const stopsString = layer.stops.map(s => `${getRgbaString(s)} ${s.position}%`).join(', ');
        const baseStyle = {
            backgroundColor: 'transparent',
            backgroundRepeat: 'no-repeat',
            backgroundSize: 'cover',
            backgroundPosition: '0% 0%',
        };

        switch (layer.type) {
            case 'linear':
                return {
                    ...baseStyle,
                    backgroundImage: `linear-gradient(${layer.angle}deg, ${stopsString})`,
                };
            case 'radial':
                return {
                    ...baseStyle,
                    backgroundImage: `radial-gradient(ellipse ${layer.shapeSize} at ${layer.position}, ${stopsString})`,
                };
            case 'conic':
                return {
                    ...baseStyle,
                    backgroundImage: `conic-gradient(from ${layer.angle}deg at ${layer.position}, ${stopsString})`,
                };
            default:
                return { backgroundImage: 'none', ...baseStyle };
        }
    }

    // Exportar las funciones al objeto global para que app.js pueda usarlas
    window.GradiantTools.generateSingleGradientCss = generateSingleGradientCss;
    window.GradiantTools.generateLayerStyle = generateLayerStyle;

})();
