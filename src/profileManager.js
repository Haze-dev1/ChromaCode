"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProfileManager = void 0;
const vscode = require("vscode");
class ProfileManager {
    static storageUri;
    static async init(context) {
        this.storageUri = vscode.Uri.joinPath(context.globalStorageUri, 'chromacode-profiles.json');
        // Ensure global storage directory exists
        try {
            await vscode.workspace.fs.stat(context.globalStorageUri);
        }
        catch {
            await vscode.workspace.fs.createDirectory(context.globalStorageUri);
        }
        try {
            await vscode.workspace.fs.stat(this.storageUri);
        }
        catch {
            // File doesn't exist, create default
            const defaultData = {
                profiles: {
                    'My Theme': { colors: {}, tokenColors: [] }
                },
                active: 'My Theme'
            };
            await this.saveFile(defaultData);
        }
    }
    static async readFile() {
        if (!this.storageUri)
            throw new Error('ProfileManager not initialized');
        const data = await vscode.workspace.fs.readFile(this.storageUri);
        return JSON.parse(Buffer.from(data).toString('utf-8'));
    }
    static async saveFile(data) {
        if (!this.storageUri)
            throw new Error('ProfileManager not initialized');
        await vscode.workspace.fs.writeFile(this.storageUri, Buffer.from(JSON.stringify(data, null, 2)));
    }
    static async getProfilesList() {
        const data = await this.readFile();
        return Object.keys(data.profiles);
    }
    static async getActiveProfileName() {
        const data = await this.readFile();
        return data.active;
    }
    static async getActiveProfileData() {
        const data = await this.readFile();
        return data.profiles[data.active] || { colors: {}, tokenColors: [] };
    }
    static async getProfileData(name) {
        const data = await this.readFile();
        return data.profiles[name];
    }
    static async createProfile(name) {
        const data = await this.readFile();
        if (!data.profiles[name]) {
            data.profiles[name] = { colors: {}, tokenColors: [] };
            data.active = name;
            await this.saveFile(data);
        }
    }
    static async setActiveProfile(name) {
        const data = await this.readFile();
        if (data.profiles[name]) {
            data.active = name;
            await this.saveFile(data);
        }
    }
    static async updateActiveProfile(colors, tokenColors) {
        const data = await this.readFile();
        if (data.profiles[data.active]) {
            data.profiles[data.active] = { colors, tokenColors };
            await this.saveFile(data);
        }
    }
}
exports.ProfileManager = ProfileManager;
//# sourceMappingURL=profileManager.js.map