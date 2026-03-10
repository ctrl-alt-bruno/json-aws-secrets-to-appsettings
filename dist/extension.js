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
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
const jsonUtils_1 = require("./jsonUtils");
function getSeparator() {
    return vscode.workspace.getConfiguration("jsonAwsSecrets").get("separator", "__");
}
function transform(transformFn) {
    const editor = vscode.window.activeTextEditor;
    if (!editor)
        return;
    const selection = editor.selection;
    const text = selection.isEmpty
        ? editor.document.getText()
        : editor.document.getText(selection);
    try {
        const parsed = JSON.parse(text);
        if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
            vscode.window.showErrorMessage("Input must be a plain JSON object.");
            return;
        }
        const sep = getSeparator();
        const transformed = (0, jsonUtils_1.sortJSON)(transformFn(parsed, sep));
        const output = JSON.stringify(transformed, null, 2);
        editor.edit(editBuilder => {
            if (selection.isEmpty) {
                const fullRange = new vscode.Range(editor.document.positionAt(0), editor.document.positionAt(editor.document.getText().length));
                editBuilder.replace(fullRange, output);
            }
            else {
                editBuilder.replace(selection, output);
            }
        });
    }
    catch (e) {
        vscode.window.showErrorMessage(`Invalid JSON: ${e.message}`);
    }
}
function activate(context) {
    context.subscriptions.push(vscode.commands.registerCommand("json.flatToHierarchical", () => transform((json, sep) => (0, jsonUtils_1.unflattenJSON)(json, sep))));
    context.subscriptions.push(vscode.commands.registerCommand("json.hierarchicalToFlat", () => transform((json, sep) => (0, jsonUtils_1.flattenJSON)(json, "", sep))));
    context.subscriptions.push(vscode.commands.registerCommand("json.copyResult", async () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor)
            return;
        await vscode.env.clipboard.writeText(editor.document.getText());
        vscode.window.showInformationMessage("Result copied to clipboard!");
    }));
}
function deactivate() { }
//# sourceMappingURL=extension.js.map