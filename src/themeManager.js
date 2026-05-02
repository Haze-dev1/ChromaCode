"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.detectThemeType = detectThemeType;
exports.updateUIColor = updateUIColor;
exports.updateSyntaxColor = updateSyntaxColor;
exports.resetSection = resetSection;
exports.resetAll = resetAll;
exports.suspend = suspend;
exports.resume = resume;
exports.exportTheme = exportTheme;
exports.detectInstalledIconTheme = detectInstalledIconTheme;
exports.updateFolderIconColor = updateFolderIconColor;
exports.importTheme = importTheme;
const vscode = require("vscode");
const colorTokens_1 = require("./colorTokens");
const profileManager_1 = require("./profileManager");
function detectThemeType(bgHex) {
    if (!bgHex)
        return 'dark';
    let cleanHex = bgHex.replace('#', '');
    if (cleanHex.length === 3)
        cleanHex = cleanHex.split('').map(c => c + c).join('');
    if (cleanHex.length !== 6 && cleanHex.length !== 8)
        return 'dark';
    const r = parseInt(cleanHex.slice(0, 2), 16);
    const g = parseInt(cleanHex.slice(2, 4), 16);
    const b = parseInt(cleanHex.slice(4, 6), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance < 0.5 ? 'dark' : 'light';
}
async function updateUIColor(token, value) {
    const config = vscode.workspace.getConfiguration();
    const current = config.get('workbench.colorCustomizations', {});
    current[token] = value;
    await config.update('workbench.colorCustomizations', current, vscode.ConfigurationTarget.Global);
    await syncActiveProfile();
}
async function updateSyntaxColor(category, value) {
    const config = vscode.workspace.getConfiguration();
    const current = config.get('editor.tokenColorCustomizations', { textMateRules: [] });
    const scopes = colorTokens_1.SYNTAX_SCOPE_MAP[category];
    if (!scopes)
        return;
    const existing = current.textMateRules.find(r => JSON.stringify(r.scope) === JSON.stringify(scopes));
    if (existing) {
        existing.settings = existing.settings || {};
        existing.settings.foreground = value;
    }
    else {
        current.textMateRules.push({
            scope: scopes,
            settings: { foreground: value }
        });
    }
    await config.update('editor.tokenColorCustomizations', current, vscode.ConfigurationTarget.Global);
    await syncActiveProfile();
}
async function resetSection(tokens, type) {
    const config = vscode.workspace.getConfiguration();
    if (type === 'ui') {
        const current = config.get('workbench.colorCustomizations', {});
        tokens.forEach(t => delete current[t]);
        await config.update('workbench.colorCustomizations', current, vscode.ConfigurationTarget.Global);
    }
    else {
        const current = config.get('editor.tokenColorCustomizations', { textMateRules: [] });
        current.textMateRules = current.textMateRules.filter(r => {
            const isMatch = tokens.some(cat => JSON.stringify(colorTokens_1.SYNTAX_SCOPE_MAP[cat]) === JSON.stringify(r.scope));
            return !isMatch;
        });
        await config.update('editor.tokenColorCustomizations', current, vscode.ConfigurationTarget.Global);
    }
    await syncActiveProfile();
}
async function resetAll() {
    const config = vscode.workspace.getConfiguration();
    await config.update('workbench.colorCustomizations', undefined, vscode.ConfigurationTarget.Global);
    await config.update('editor.tokenColorCustomizations', undefined, vscode.ConfigurationTarget.Global);
    await syncActiveProfile();
}
async function suspend() {
    const config = vscode.workspace.getConfiguration();
    await config.update('workbench.colorCustomizations', undefined, vscode.ConfigurationTarget.Global);
    await config.update('editor.tokenColorCustomizations', undefined, vscode.ConfigurationTarget.Global);
}
async function resume() {
    const activeProfile = await profileManager_1.ProfileManager.getActiveProfileData();
    const config = vscode.workspace.getConfiguration();
    await config.update('workbench.colorCustomizations', activeProfile.colors, vscode.ConfigurationTarget.Global);
    await config.update('editor.tokenColorCustomizations', { textMateRules: activeProfile.tokenColors }, vscode.ConfigurationTarget.Global);
}
async function syncActiveProfile() {
    const config = vscode.workspace.getConfiguration();
    const uiColors = config.get('workbench.colorCustomizations', {});
    const syntaxConfig = config.get('editor.tokenColorCustomizations', { textMateRules: [] });
    await profileManager_1.ProfileManager.updateActiveProfile(uiColors, syntaxConfig.textMateRules);
}
async function exportTheme(themeName) {
    const config = vscode.workspace.getConfiguration();
    const uiColors = config.get('workbench.colorCustomizations', {});
    const syntaxConfig = config.get('editor.tokenColorCustomizations', { textMateRules: [] });
    const bgHex = uiColors['editor.background'] || '#1E1E1E';
    const themeJson = {
        name: themeName,
        type: detectThemeType(bgHex),
        colors: uiColors,
        tokenColors: syntaxConfig.textMateRules.map(rule => ({
            name: rule.scope?.[0] ?? 'rule',
            scope: rule.scope,
            settings: rule.settings
        }))
    };
    const uri = await vscode.window.showSaveDialog({
        defaultUri: vscode.Uri.file(`${themeName.replace(/\s/g, '-')}.json`),
        filters: { 'VS Code Theme': ['json'] }
    });
    if (uri) {
        await vscode.workspace.fs.writeFile(uri, Buffer.from(JSON.stringify(themeJson, null, 2)));
        vscode.window.showInformationMessage(`Theme exported to ${uri.fsPath}`);
    }
}
function detectInstalledIconTheme() {
    const iconTheme = vscode.workspace.getConfiguration('workbench').get('iconTheme');
    if (!iconTheme)
        return null;
    if (iconTheme === 'material-icon-theme')
        return 'material';
    if (iconTheme === 'vscode-icons')
        return 'vscode-icons';
    return 'other';
}
async function updateFolderIconColor(hexValue) {
    const theme = detectInstalledIconTheme();
    if (theme === 'material') {
        await vscode.workspace.getConfiguration('material-icon-theme')
            .update('folders.color', hexValue, vscode.ConfigurationTarget.Global);
    }
    else if (theme === 'vscode-icons') {
        // vscode-icons handles coloring differently, often via vsicons.presets.foldersAllDefaultIcon
        // But per instructions, attempt same logic or ignore if unsupported natively in a similar way.
        // We'll just show the message or do our best.
        vscode.window.showWarningMessage('Folder color override for vscode-icons is limited. Material Icon Theme is recommended.');
    }
    else {
        const action = await vscode.window.showInformationMessage('Folder color override requires Material Icon Theme or VSCode Icons to be installed. Install one to enable this feature.', 'Install Material Icon Theme');
        if (action === 'Install Material Icon Theme') {
            vscode.commands.executeCommand('workbench.extensions.installExtension', 'PKief.material-icon-theme');
        }
    }
}
async function importTheme(themeJson) {
    if (!themeJson)
        return;
    const config = vscode.workspace.getConfiguration();
    if (themeJson.colors) {
        await config.update('workbench.colorCustomizations', themeJson.colors, vscode.ConfigurationTarget.Global);
    }
    if (themeJson.tokenColors && Array.isArray(themeJson.tokenColors)) {
        const textMateRules = themeJson.tokenColors.map((rule) => ({
            scope: rule.scope,
            settings: rule.settings
        }));
        await config.update('editor.tokenColorCustomizations', { textMateRules }, vscode.ConfigurationTarget.Global);
    }
    vscode.window.showInformationMessage('Theme imported successfully!');
    await syncActiveProfile();
}
//# sourceMappingURL=themeManager.js.map