"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = require("vscode");
const ThemePanel_1 = require("./ThemePanel");
const themeManager_1 = require("./themeManager");
const profileManager_1 = require("./profileManager");
async function activate(context) {
    console.log('ChromaCode is now active!');
    await profileManager_1.ProfileManager.init(context);
    context.subscriptions.push(vscode.commands.registerCommand('chromacode.openEditor', () => {
        const panel = ThemePanel_1.ThemePanel.createOrShow(context);
        context.subscriptions.push(panel);
    }), vscode.commands.registerCommand('chromacode.suspend', async () => {
        await (0, themeManager_1.suspend)();
        vscode.window.showInformationMessage('ChromaCode customizations suspended!');
    }), vscode.commands.registerCommand('chromacode.resume', async () => {
        await (0, themeManager_1.resume)();
        vscode.window.showInformationMessage('ChromaCode customizations resumed!');
    }));
}
function deactivate() { }
//# sourceMappingURL=extension.js.map