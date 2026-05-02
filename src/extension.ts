import * as vscode from 'vscode';
import { ThemePanel } from './ThemePanel';
import { suspend, resume } from './themeManager';
import { ProfileManager } from './profileManager';

export async function activate(context: vscode.ExtensionContext) {
  console.log('ChromaCode is now active!');
  
  await ProfileManager.init(context);

  context.subscriptions.push(
    vscode.commands.registerCommand('chromacode.openEditor', () => {
      const panel = ThemePanel.createOrShow(context);
      context.subscriptions.push(panel);
    }),
    vscode.commands.registerCommand('chromacode.suspend', async () => {
      await suspend();
      vscode.window.showInformationMessage('ChromaCode customizations suspended!');
    }),
    vscode.commands.registerCommand('chromacode.resume', async () => {
      await resume();
      vscode.window.showInformationMessage('ChromaCode customizations resumed!');
    })
  );
}

export function deactivate() {}
