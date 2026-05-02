"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hexToLinear = hexToLinear;
exports.relativeLuminance = relativeLuminance;
exports.contrastRatio = contrastRatio;
exports.wcagLevel = wcagLevel;
function hexToLinear(c) {
    const s = c / 255;
    return s <= 0.03928
        ? s / 12.92
        : Math.pow((s + 0.055) / 1.055, 2.4);
}
function relativeLuminance(hex) {
    // strip hash if present and handle 3-char vs 6-char
    let cleanHex = hex.replace('#', '');
    if (cleanHex.length === 3) {
        cleanHex = cleanHex.split('').map(c => c + c).join('');
    }
    if (cleanHex.length !== 6 && cleanHex.length !== 8) {
        return 0; // invalid
    }
    const r = hexToLinear(parseInt(cleanHex.slice(0, 2), 16));
    const g = hexToLinear(parseInt(cleanHex.slice(2, 4), 16));
    const b = hexToLinear(parseInt(cleanHex.slice(4, 6), 16));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrastRatio(fg, bg) {
    const l1 = relativeLuminance(fg);
    const l2 = relativeLuminance(bg);
    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);
    return (lighter + 0.05) / (darker + 0.05);
}
function wcagLevel(fg, bg) {
    const ratio = contrastRatio(fg, bg);
    if (ratio >= 7)
        return 'AAA';
    if (ratio >= 4.5)
        return 'AA';
    if (ratio >= 3)
        return 'AA Large';
    return 'Fail';
}
//# sourceMappingURL=utils.js.map