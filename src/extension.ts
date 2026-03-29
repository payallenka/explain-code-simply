import * as vscode from "vscode";
import { marked } from "marked";

export function activate(context: vscode.ExtensionContext) {
  let disposable = vscode.commands.registerCommand(
    "extension.explainCode",
    async () => {
      const editor = vscode.window.activeTextEditor;

      if (!editor) {
        vscode.window.showErrorMessage("No code selected");
        return;
      }

      const selection = editor.document.getText(editor.selection);

      if (!selection) {
        vscode.window.showErrorMessage("Please select some code");
        return;
      }


      const level = await vscode.window.showQuickPick(
        [
          { label: "Explain like I'm 5", value: "5yo" },
          { label: "Beginner", value: "beginner" },
          { label: "Expert", value: "expert" },
          { label: "Simple & Clear", value: "simple" }
        ],
        {
          placeHolder: "Select explanation level"
        }
      );

      if (!level) {
        vscode.window.showInformationMessage("Explanation cancelled.");
        return;
      }

      const style = await vscode.window.showQuickPick(
        [
          { label: "Summary only", value: "summary" },
          { label: "Step-by-step", value: "step" },
          { label: "Full deep dive", value: "deepdive" },
          { label: "Highlight issues only", value: "issues" }
        ],
        {
          placeHolder: "Select output style"
        }
      );

      if (!style) {
        vscode.window.showInformationMessage("Explanation cancelled.");
        return;
      }

      vscode.window.showInformationMessage(`Explaining code as: ${level.label}, style: ${style.label}`);

      try {
        const config = vscode.workspace.getConfiguration("explainCodeSimply");
        const backendUrl = config.get<string>("backendUrl", "http://localhost:3000/explain");
        const defaultStyle = config.get<string>("defaultStyle", "deepdive");

        const res = await fetch(backendUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ code: selection, level: level.value, style: style?.value || defaultStyle })
        });

        const data = (await res.json()) as { explanation: string };

        const panel = vscode.window.createWebviewPanel(
          "explanation",
          "Code Explanation",
          vscode.ViewColumn.Beside,
          {}
        );

        // Convert markdown to HTML using marked
        const htmlContent = marked.parse(data.explanation);

        panel.webview.html = `
          <html>
          <head>
            <style>
              body { font-family: 'Segoe UI', Arial, sans-serif; padding: 2em; background: #181818; color: #e0e0e0; }
              h1, h2, h3, h4 { color: #ffb300; margin-top: 1.5em; }
              h1 { font-size: 2em; }
              h2 { font-size: 1.5em; }
              h3 { font-size: 1.2em; }
              h4 { font-size: 1em; }
              p, ul, ol, li { font-size: 1.08em; line-height: 1.7; }
              pre, code { background: #23272e; color: #e0e0e0; border-radius: 6px; padding: 0.5em 1em; font-size: 1em; }
              pre { overflow-x: auto; margin: 1em 0; }
              code { font-size: 1em; }
              details { margin-bottom: 1em; background: #23272e; border-radius: 6px; padding: 0.5em 1em; }
              summary { font-weight: bold; cursor: pointer; color: #4fc3f7; }
              blockquote { border-left: 4px solid #ffb300; margin: 1em 0; padding-left: 1em; color: #ffd54f; background: #23272e; }
              ul, ol { margin-left: 2em; }
              table { border-collapse: collapse; margin: 1em 0; }
              th, td { border: 1px solid #444; padding: 0.5em 1em; }
              th { background: #23272e; color: #ffb300; }
              tr:nth-child(even) { background: #23272e; }
              a { color: #4fc3f7; }
            </style>
          </head>
          <body>
            ${htmlContent}
          </body>
          </html>
        `;
      } catch (err) {
        vscode.window.showErrorMessage("Error explaining code");
      }
    }
  );

  context.subscriptions.push(disposable);
}

export function deactivate() {}
