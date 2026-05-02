"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ThemePanel = void 0;
const vscode = require("vscode");
const crypto = require("crypto");
const colorTokens_1 = require("./colorTokens");
const themeManager_1 = require("./themeManager");
const profileManager_1 = require("./profileManager");
function getCurrentTokenValues(tokens) {
    const config = vscode.workspace.getConfiguration();
    const uiOverrides = config.get('workbench.colorCustomizations', {});
    const syntaxConfig = config.get('editor.tokenColorCustomizations', { textMateRules: [] });
    const values = {};
    for (const t of tokens) {
        if (t.type === 'ui' || t.type === 'icon') {
            values[t.token] = uiOverrides[t.token] ?? t.default;
        }
        else if (t.type === 'syntax') {
            // Find rule in textMateRules
            const scopes = t.scopes || []; // we map this dynamically on client but here we might need to extract.
            // Actually SYNTAX_SCOPE_MAP holds scopes, let's just send defaults and overrides correctly.
            // We'll rely on the themeManager's understanding, but we need the current value for init.
            const targetScopes = colorTokens_1.SYNTAX_SCOPE_MAP[t.token];
            const existing = syntaxConfig.textMateRules.find(r => JSON.stringify(r.scope) === JSON.stringify(targetScopes));
            values[t.token] = existing?.settings?.foreground ?? t.default;
        }
    }
    return values;
}
class ThemePanel {
    static currentPanel;
    _panel;
    _extensionUri;
    _disposables = [];
    static createOrShow(context) {
        const column = vscode.window.activeTextEditor
            ? vscode.window.activeTextEditor.viewColumn
            : undefined;
        if (ThemePanel.currentPanel) {
            ThemePanel.currentPanel._panel.reveal(column);
            return ThemePanel.currentPanel;
        }
        const panel = vscode.window.createWebviewPanel('chromacode', 'ChromaCode', vscode.ViewColumn.One, {
            enableScripts: true,
            localResourceRoots: [
                vscode.Uri.joinPath(context.extensionUri, 'webview')
            ]
        });
        ThemePanel.currentPanel = new ThemePanel(panel, context.extensionUri);
        return ThemePanel.currentPanel;
    }
    constructor(panel, extensionUri) {
        this._panel = panel;
        this._extensionUri = extensionUri;
        this._update();
        this._panel.onDidDispose(() => this.dispose(), null, this._disposables);
        this._panel.webview.onDidReceiveMessage(async (message) => {
            switch (message.type) {
                case 'updateColor':
                    const tokenDef = colorTokens_1.COLOR_TOKENS.find(t => t.token === message.token);
                    if (tokenDef?.type === 'syntax') {
                        await (0, themeManager_1.updateSyntaxColor)(message.token, message.value);
                    }
                    else {
                        await (0, themeManager_1.updateUIColor)(message.token, message.value);
                    }
                    break;
                case 'updateFolderColor':
                    await (0, themeManager_1.updateFolderIconColor)(message.value);
                    break;
                case 'exportTheme':
                    await (0, themeManager_1.exportTheme)(message.name || 'My Theme');
                    break;
                case 'importTheme':
                    await (0, themeManager_1.importTheme)(message.data);
                    this.sendInitData(); // refresh UI
                    break;
                case 'resetSection':
                    const tokensInSection = colorTokens_1.COLOR_TOKENS.filter(t => t.section === message.section);
                    const uiTokens = tokensInSection.filter(t => t.type !== 'syntax').map(t => t.token);
                    const syntaxTokens = tokensInSection.filter(t => t.type === 'syntax').map(t => t.token);
                    if (uiTokens.length)
                        await (0, themeManager_1.resetSection)(uiTokens, 'ui');
                    if (syntaxTokens.length)
                        await (0, themeManager_1.resetSection)(syntaxTokens, 'syntax');
                    this.sendInitData(); // refresh UI
                    break;
                case 'resetAll':
                    await (0, themeManager_1.resetAll)();
                    this.sendInitData();
                    break;
                case 'switchProfile':
                    await profileManager_1.ProfileManager.setActiveProfile(message.name);
                    await (0, themeManager_1.resume)(); // apply new profile
                    this.sendInitData();
                    break;
                case 'createProfile':
                    await profileManager_1.ProfileManager.createProfile(message.name);
                    await (0, themeManager_1.resume)(); // apply (will be empty)
                    this.sendInitData();
                    break;
                case 'promptCreateProfile':
                    const newName = await vscode.window.showInputBox({ prompt: 'Enter new profile name' });
                    if (newName) {
                        await profileManager_1.ProfileManager.createProfile(newName);
                        await (0, themeManager_1.resume)();
                        this.sendInitData();
                    }
                    break;
                case 'ready':
                    this.sendInitData();
                    break;
            }
        }, null, this._disposables);
    }
    async sendInitData() {
        const iconTheme = (0, themeManager_1.detectInstalledIconTheme)();
        const tokenValues = getCurrentTokenValues(colorTokens_1.COLOR_TOKENS);
        const profiles = await profileManager_1.ProfileManager.getProfilesList();
        const activeProfile = await profileManager_1.ProfileManager.getActiveProfileName();
        this._panel.webview.postMessage({
            type: 'init',
            tokens: colorTokens_1.COLOR_TOKENS,
            values: tokenValues,
            iconTheme,
            profiles,
            activeProfile
        });
    }
    _update() {
        this._panel.webview.html = this._getHtmlForWebview(this._panel.webview);
    }
    _getHtmlForWebview(webview) {
        const nonce = crypto.randomBytes(16).toString('hex');
        const scriptUri = webview.asWebviewUri(vscode.Uri.joinPath(this._extensionUri, 'webview', 'main.js'));
        const styleUri = webview.asWebviewUri(vscode.Uri.joinPath(this._extensionUri, 'webview', 'style.css'));
        return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}';">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>ChromaCode</title>
  <link href="${styleUri}" rel="stylesheet">
</head>
<body>
  <div id="app"></div>
  <script nonce="${nonce}" src="${scriptUri}"></script>
</body>
</html>`;
    }
    dispose() {
        ThemePanel.currentPanel = undefined;
        this._panel.dispose();
        while (this._disposables.length) {
            this._disposables.pop()?.dispose();
        }
    }
}
exports.ThemePanel = ThemePanel;
//# sourceMappingURL=ThemePanel.js.map