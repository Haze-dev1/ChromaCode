import * as vscode from 'vscode';
import { SYNTAX_SCOPE_MAP } from './colorTokens';
import { ProfileManager } from './profileManager';

export function detectThemeType(bgHex: string): 'dark' | 'light' {
  if (!bgHex) return 'dark';
  let cleanHex = bgHex.replace('#', '');
  if (cleanHex.length === 3) cleanHex = cleanHex.split('').map(c => c + c).join('');
  if (cleanHex.length !== 6 && cleanHex.length !== 8) return 'dark';

  const r = parseInt(cleanHex.slice(0, 2), 16);
  const g = parseInt(cleanHex.slice(2, 4), 16);
  const b = parseInt(cleanHex.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.5 ? 'dark' : 'light';
}

export async function updateUIColor(token: string, value: string): Promise<void> {
  const config = vscode.workspace.getConfiguration();
  const current = config.get<Record<string, string>>('workbench.colorCustomizations', {});
  current[token] = value;
  await config.update('workbench.colorCustomizations', current, vscode.ConfigurationTarget.Global);
  await syncActiveProfile();
}

export async function updateSyntaxColor(category: string, value: string): Promise<void> {
  const config = vscode.workspace.getConfiguration();
  const current = config.get<{ textMateRules: any[] }>(
    'editor.tokenColorCustomizations',
    { textMateRules: [] }
  );

  const scopes = SYNTAX_SCOPE_MAP[category];
  if (!scopes) return;

  const existing = current.textMateRules.find(r =>
    JSON.stringify(r.scope) === JSON.stringify(scopes)
  );

  if (existing) {
    existing.settings = existing.settings || {};
    existing.settings.foreground = value;
  } else {
    current.textMateRules.push({
      scope: scopes,
      settings: { foreground: value }
    });
  }

  await config.update(
    'editor.tokenColorCustomizations',
    current,
    vscode.ConfigurationTarget.Global
  );
  await syncActiveProfile();
}

export async function resetSection(tokens: string[], type: 'ui' | 'syntax'): Promise<void> {
  const config = vscode.workspace.getConfiguration();
  if (type === 'ui') {
    const current = config.get<Record<string, string>>('workbench.colorCustomizations', {});
    tokens.forEach(t => delete current[t]);
    await config.update('workbench.colorCustomizations', current, vscode.ConfigurationTarget.Global);
  } else {
    const current = config.get<{ textMateRules: any[] }>(
      'editor.tokenColorCustomizations',
      { textMateRules: [] }
    );
    current.textMateRules = current.textMateRules.filter(r => {
      const isMatch = tokens.some(cat => JSON.stringify(SYNTAX_SCOPE_MAP[cat]) === JSON.stringify(r.scope));
      return !isMatch;
    });
    await config.update('editor.tokenColorCustomizations', current, vscode.ConfigurationTarget.Global);
  }
  await syncActiveProfile();
}

export async function resetAll(): Promise<void> {
  const config = vscode.workspace.getConfiguration();
  await config.update('workbench.colorCustomizations', undefined, vscode.ConfigurationTarget.Global);
  await config.update('editor.tokenColorCustomizations', undefined, vscode.ConfigurationTarget.Global);
  await syncActiveProfile();
}

export async function suspend(): Promise<void> {
  const config = vscode.workspace.getConfiguration();
  await config.update('workbench.colorCustomizations', undefined, vscode.ConfigurationTarget.Global);
  await config.update('editor.tokenColorCustomizations', undefined, vscode.ConfigurationTarget.Global);
}

export async function resume(): Promise<void> {
  const activeProfile = await ProfileManager.getActiveProfileData();
  const config = vscode.workspace.getConfiguration();
  await config.update('workbench.colorCustomizations', activeProfile.colors, vscode.ConfigurationTarget.Global);
  await config.update('editor.tokenColorCustomizations', { textMateRules: activeProfile.tokenColors }, vscode.ConfigurationTarget.Global);
}

async function syncActiveProfile(): Promise<void> {
  const config = vscode.workspace.getConfiguration();
  const uiColors = config.get<Record<string, string>>('workbench.colorCustomizations', {});
  const syntaxConfig = config.get<{ textMateRules: any[] }>('editor.tokenColorCustomizations', { textMateRules: [] });
  await ProfileManager.updateActiveProfile(uiColors, syntaxConfig.textMateRules);
}

export async function exportTheme(themeName: string): Promise<void> {
  const config = vscode.workspace.getConfiguration();

  const uiColors = config.get<Record<string, string>>(
    'workbench.colorCustomizations', {}
  );
  const syntaxConfig = config.get<{ textMateRules: any[] }>(
    'editor.tokenColorCustomizations',
    { textMateRules: [] }
  );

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
    await vscode.workspace.fs.writeFile(
      uri,
      Buffer.from(JSON.stringify(themeJson, null, 2))
    );
    vscode.window.showInformationMessage(
      `Theme exported to ${uri.fsPath}`
    );
  }
}

export function detectInstalledIconTheme(): 'material' | 'vscode-icons' | 'other' | null {
  const iconTheme = vscode.workspace.getConfiguration('workbench').get<string>('iconTheme');
  if (!iconTheme) return null;
  if (iconTheme === 'material-icon-theme') return 'material';
  if (iconTheme === 'vscode-icons') return 'vscode-icons';
  return 'other';
}

export async function updateFolderIconColor(hexValue: string): Promise<void> {
  const theme = detectInstalledIconTheme();
  if (theme === 'material') {
    await vscode.workspace.getConfiguration('material-icon-theme')
      .update('folders.color', hexValue, vscode.ConfigurationTarget.Global);
  } else if (theme === 'vscode-icons') {
    // vscode-icons handles coloring differently, often via vsicons.presets.foldersAllDefaultIcon
    // But per instructions, attempt same logic or ignore if unsupported natively in a similar way.
    // We'll just show the message or do our best.
    vscode.window.showWarningMessage('Folder color override for vscode-icons is limited. Material Icon Theme is recommended.');
  } else {
    const action = await vscode.window.showInformationMessage(
      'Folder color override requires Material Icon Theme or VSCode Icons to be installed. Install one to enable this feature.',
      'Install Material Icon Theme'
    );
    if (action === 'Install Material Icon Theme') {
      vscode.commands.executeCommand('workbench.extensions.installExtension', 'PKief.material-icon-theme');
    }
  }
}

export async function importTheme(themeJson: any): Promise<void> {
  if (!themeJson) return;
  const config = vscode.workspace.getConfiguration();
  
  if (themeJson.colors) {
    await config.update('workbench.colorCustomizations', themeJson.colors, vscode.ConfigurationTarget.Global);
  }

  if (themeJson.tokenColors && Array.isArray(themeJson.tokenColors)) {
    const textMateRules = themeJson.tokenColors.map((rule: any) => ({
      scope: rule.scope,
      settings: rule.settings
    }));
    await config.update('editor.tokenColorCustomizations', { textMateRules }, vscode.ConfigurationTarget.Global);
  }
  
  vscode.window.showInformationMessage('Theme imported successfully!');
  await syncActiveProfile();
}
