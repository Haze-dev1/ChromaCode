import * as vscode from 'vscode';

export interface ProfileData {
  colors: Record<string, string>;
  tokenColors: any[];
}

export interface ProfilesFile {
  profiles: Record<string, ProfileData>;
  active: string;
}

export class ProfileManager {
  private static storageUri: vscode.Uri | undefined;

  public static async init(context: vscode.ExtensionContext) {
    this.storageUri = vscode.Uri.joinPath(context.globalStorageUri, 'chromacode-profiles.json');
    
    // Ensure global storage directory exists
    try {
      await vscode.workspace.fs.stat(context.globalStorageUri);
    } catch {
      await vscode.workspace.fs.createDirectory(context.globalStorageUri);
    }

    try {
      await vscode.workspace.fs.stat(this.storageUri);
    } catch {
      // File doesn't exist, create default
      const defaultData: ProfilesFile = {
        profiles: {
          'My Theme': { colors: {}, tokenColors: [] }
        },
        active: 'My Theme'
      };
      await this.saveFile(defaultData);
    }
  }

  private static async readFile(): Promise<ProfilesFile> {
    if (!this.storageUri) throw new Error('ProfileManager not initialized');
    const data = await vscode.workspace.fs.readFile(this.storageUri);
    return JSON.parse(Buffer.from(data).toString('utf-8'));
  }

  private static async saveFile(data: ProfilesFile): Promise<void> {
    if (!this.storageUri) throw new Error('ProfileManager not initialized');
    await vscode.workspace.fs.writeFile(this.storageUri, Buffer.from(JSON.stringify(data, null, 2)));
  }

  public static async getProfilesList(): Promise<string[]> {
    const data = await this.readFile();
    return Object.keys(data.profiles);
  }

  public static async getActiveProfileName(): Promise<string> {
    const data = await this.readFile();
    return data.active;
  }

  public static async getActiveProfileData(): Promise<ProfileData> {
    const data = await this.readFile();
    return data.profiles[data.active] || { colors: {}, tokenColors: [] };
  }

  public static async getProfileData(name: string): Promise<ProfileData | undefined> {
    const data = await this.readFile();
    return data.profiles[name];
  }

  public static async createProfile(name: string): Promise<void> {
    const data = await this.readFile();
    if (!data.profiles[name]) {
      data.profiles[name] = { colors: {}, tokenColors: [] };
      data.active = name;
      await this.saveFile(data);
    }
  }

  public static async setActiveProfile(name: string): Promise<void> {
    const data = await this.readFile();
    if (data.profiles[name]) {
      data.active = name;
      await this.saveFile(data);
    }
  }

  public static async updateActiveProfile(colors: Record<string, string>, tokenColors: any[]): Promise<void> {
    const data = await this.readFile();
    if (data.profiles[data.active]) {
      data.profiles[data.active] = { colors, tokenColors };
      await this.saveFile(data);
    }
  }
}
