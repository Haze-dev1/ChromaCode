import * as vscode from 'vscode';
import * as crypto from 'crypto';
import { COLOR_TOKENS, SYNTAX_SCOPE_MAP, TokenDefinition } from './colorTokens';
import { updateUIColor, updateSyntaxColor, exportTheme, resetSection, resetAll, detectInstalledIconTheme, updateFolderIconColor, importTheme, resume } from './themeManager';
import { ProfileManager } from './profileManager';

function getCurrentTokenValues(tokens: TokenDefinition[]): Record<string, string> {
  const config = vscode.workspace.getConfiguration();
  const uiOverrides = config.get<Record<string, string>>('workbench.colorCustomizations', {});
  
  const syntaxConfig = config.get<{ textMateRules: any[] }>(
    'editor.tokenColorCustomizations',
    { textMateRules: [] }
  );

  const values: Record<string, string> = {};
  for (const t of tokens) {
    if (t.type === 'ui' || t.type === 'icon') {
      values[t.token] = uiOverrides[t.token] ?? t.default;
    } else if (t.type === 'syntax') {
      // Find rule in textMateRules
      const scopes = (t as any).scopes || []; // we map this dynamically on client but here we might need to extract.
      // Actually SYNTAX_SCOPE_MAP holds scopes, let's just send defaults and overrides correctly.
      // We'll rely on the themeManager's understanding, but we need the current value for init.
      const targetScopes = SYNTAX_SCOPE_MAP[t.token];
      const existing = syntaxConfig.textMateRules.find(r => 
        JSON.stringify(r.scope) === JSON.stringify(targetScopes)
      );
      values[t.token] = existing?.settings?.foreground ?? t.default;
    }
  }
  return values;
}

export class ThemePanel implements vscode.Disposable {
  public static currentPanel: ThemePanel | undefined;
  private readonly _panel: vscode.WebviewPanel;
  private readonly _extensionUri: vscode.Uri;
  private _disposables: vscode.Disposable[] = [];

  public static createOrShow(context: vscode.ExtensionContext) {
    const column = vscode.window.activeTextEditor
      ? vscode.window.activeTextEditor.viewColumn
      : undefined;

    if (ThemePanel.currentPanel) {
      ThemePanel.currentPanel._panel.reveal(column);
      return ThemePanel.currentPanel;
    }

    const panel = vscode.window.createWebviewPanel(
      'chromacode',
      'ChromaCode',
      vscode.ViewColumn.One,
      {
        enableScripts: true,
        localResourceRoots: [
          vscode.Uri.joinPath(context.extensionUri, 'webview')
        ]
      }
    );

    ThemePanel.currentPanel = new ThemePanel(panel, context.extensionUri);
    return ThemePanel.currentPanel;
  }

  private constructor(panel: vscode.WebviewPanel, extensionUri: vscode.Uri) {
    this._panel = panel;
    this._extensionUri = extensionUri;

    this._update();

    this._panel.onDidDispose(() => this.dispose(), null, this._disposables);

    this._panel.webview.onDidReceiveMessage(
      async (message) => {
        switch (message.type) {
          case 'updateColor':
            const tokenDef = COLOR_TOKENS.find(t => t.token === message.token);
            if (tokenDef?.type === 'syntax') {
              await updateSyntaxColor(message.token, message.value);
            } else {
              await updateUIColor(message.token, message.value);
            }
            break;
          case 'updateFolderColor':
            await updateFolderIconColor(message.value);
            break;
          case 'exportTheme':
            await exportTheme(message.name || 'My Theme');
            break;
          case 'importTheme':
            await importTheme(message.data);
            this.sendInitData(); // refresh UI
            break;
          case 'resetSection':
            const tokensInSection = COLOR_TOKENS.filter(t => t.section === message.section);
            const uiTokens = tokensInSection.filter(t => t.type !== 'syntax').map(t => t.token);
            const syntaxTokens = tokensInSection.filter(t => t.type === 'syntax').map(t => t.token);
            if (uiTokens.length) await resetSection(uiTokens, 'ui');
            if (syntaxTokens.length) await resetSection(syntaxTokens, 'syntax');
            this.sendInitData(); // refresh UI
            break;
          case 'resetAll':
            await resetAll();
            this.sendInitData();
            break;
          case 'switchProfile':
            await ProfileManager.setActiveProfile(message.name);
            await resume(); // apply new profile
            this.sendInitData();
            break;
          case 'createProfile':
            await ProfileManager.createProfile(message.name);
            await resume(); // apply (will be empty)
            this.sendInitData();
            break;
          case 'promptCreateProfile':
            const newName = await vscode.window.showInputBox({ prompt: 'Enter new profile name' });
            if (newName) {
              await ProfileManager.createProfile(newName);
              await resume();
              this.sendInitData();
            }
            break;
          case 'ready':
            this.sendInitData();
            break;
        }
      },
      null,
      this._disposables
    );
  }

  private async sendInitData() {
    const iconTheme = detectInstalledIconTheme();
    const tokenValues = getCurrentTokenValues(COLOR_TOKENS);
    const profiles = await ProfileManager.getProfilesList();
    const activeProfile = await ProfileManager.getActiveProfileName();
    this._panel.webview.postMessage({
      type: 'init',
      tokens: COLOR_TOKENS,
      values: tokenValues,
      iconTheme,
      profiles,
      activeProfile
    });
  }

  private _update() {
    this._panel.webview.html = this._getHtmlForWebview(this._panel.webview);
  }

  private _getHtmlForWebview(webview: vscode.Webview): string {
    const nonce = crypto.randomBytes(16).toString('hex');

    const scriptUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this._extensionUri, 'webview', 'main.js')
    );
    const styleUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this._extensionUri, 'webview', 'style.css')
    );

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

  public dispose(): void {
    ThemePanel.currentPanel = undefined;
    this._panel.dispose();
    while (this._disposables.length) {
      this._disposables.pop()?.dispose();
    }
  }
}
