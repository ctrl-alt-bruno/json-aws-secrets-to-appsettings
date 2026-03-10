import * as vscode from "vscode";
import {
  flattenJSON,
  unflattenJSON,
  sortJSON
} from "./jsonUtils";

function getSeparator(): string {
  return vscode.workspace.getConfiguration("jsonAwsSecrets").get<string>("separator", "__");
}

function transform(
  transformFn: (json: Record<string, any>, sep: string) => Record<string, any>
) {
  const editor = vscode.window.activeTextEditor;
  if (!editor) return;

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
    const transformed = sortJSON(transformFn(parsed, sep));
    const output = JSON.stringify(transformed, null, 2);

    editor.edit(editBuilder => {
      if (selection.isEmpty) {
        const fullRange = new vscode.Range(
          editor.document.positionAt(0),
          editor.document.positionAt(editor.document.getText().length)
        );
        editBuilder.replace(fullRange, output);
      } else {
        editBuilder.replace(selection, output);
      }
    });
  } catch (e: any) {
    vscode.window.showErrorMessage(`Invalid JSON: ${e.message}`);
  }
}

export function activate(context: vscode.ExtensionContext) {

  context.subscriptions.push(
    vscode.commands.registerCommand("json.flatToHierarchical", () =>
      transform((json, sep) => unflattenJSON(json, sep))
    )
  );

  context.subscriptions.push(
    vscode.commands.registerCommand("json.hierarchicalToFlat", () =>
      transform((json, sep) => flattenJSON(json, "", sep))
    )
  );

  context.subscriptions.push(
    vscode.commands.registerCommand("json.copyResult", async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) return;

      await vscode.env.clipboard.writeText(editor.document.getText());
      vscode.window.showInformationMessage("Result copied to clipboard!");
    })
  );
}

export function deactivate() {}
