"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deactivate = exports.activate = void 0;
const vscode = __importStar(require("vscode"));
const marked_1 = require("marked");
const highlight_js_1 = __importDefault(require("highlight.js"));
function activate(context) {
    let disposable = vscode.commands.registerCommand("extension.explainCode", async () => {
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
        const level = await vscode.window.showQuickPick([
            { label: "Explain like I'm 5", value: "5yo" },
            { label: "Beginner", value: "beginner" },
            { label: "Expert", value: "expert" },
            { label: "Simple & Clear", value: "simple" }
        ], {
            placeHolder: "Select explanation level"
        });
        if (!level) {
            vscode.window.showInformationMessage("Explanation cancelled.");
            return;
        }
        const style = await vscode.window.showQuickPick([
            { label: "Summary only", value: "summary" },
            { label: "Step-by-step", value: "step" },
            { label: "Full deep dive", value: "deepdive" },
            { label: "Highlight issues only", value: "issues" }
        ], {
            placeHolder: "Select output style"
        });
        if (!style) {
            vscode.window.showInformationMessage("Explanation cancelled.");
            return;
        }
        vscode.window.showInformationMessage(`Explaining code as: ${level.label}, style: ${style.label}`);
        try {
            const config = vscode.workspace.getConfiguration("explainCodeSimply");
            const backendUrl = config.get("backendUrl", "http://localhost:3000/explain");
            const defaultStyle = config.get("defaultStyle", "deepdive");
            const res = await fetch(backendUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ code: selection, level: level.value, style: style?.value || defaultStyle })
            });
            const data = (await res.json());
            const panel = vscode.window.createWebviewPanel("explanation", "Code Explanation", vscode.ViewColumn.Beside, {});
            // Configure marked to use highlight.js for code blocks
            marked_1.marked.setOptions({
                highlight: function (code, lang) {
                    if (lang && highlight_js_1.default.getLanguage(lang)) {
                        return highlight_js_1.default.highlight(code, { language: lang }).value;
                    }
                    return highlight_js_1.default.highlightAuto(code).value;
                }
            });
            const htmlContent = marked_1.marked.parse(data.explanation);
            panel.webview.html = `
          <html>
          <head>
            <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/github-dark.min.css">
            <style>
              body { font-family: 'Segoe UI', Arial, sans-serif; padding: 2em; background: #181818; color: #e0e0e0; }
              h1, h2, h3, h4 { color: #ffb300; margin-top: 1.5em; }
              h1 { font-size: 2em; }
              h2 { font-size: 1.5em; }
              h3 { font-size: 1.2em; }
              h4 { font-size: 1em; }
              p, ul, ol, li { font-size: 1.08em; line-height: 1.7; }
              pre { background: #23272e; color: #e0e0e0; border-radius: 6px; padding: 1em 1.5em; font-size: 1.08em; overflow-x: auto; margin: 1.5em 0; }
              code { background: #23272e; color: #ffeb3b; border-radius: 4px; padding: 2px 6px; font-size: 1em; }
              pre code { background: none; color: inherit; padding: 0; font-size: 1em; }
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
        }
        catch (err) {
            vscode.window.showErrorMessage("Error explaining code");
        }
    });
    context.subscriptions.push(disposable);
}
exports.activate = activate;
function deactivate() { }
exports.deactivate = deactivate;
//# sourceMappingURL=extension.js.map