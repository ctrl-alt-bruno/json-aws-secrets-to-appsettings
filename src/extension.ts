import * as vscode from "vscode";
import {
  flattenJSON,
  unflattenJSON,
  ordenarJSON
} from "./jsonUtils";

function transform(
  transformFn: (json: any) => any
) {
  const editor = vscode.window.activeTextEditor;
  if (!editor) return;

  const selection = editor.selection;
  const text = selection.isEmpty
    ? editor.document.getText()
    : editor.document.getText(selection);

  try {
    const parsed = JSON.parse(text);
    const transformed = ordenarJSON(transformFn(parsed));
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
    vscode.window.showErrorMessage(`JSON inválido: ${e.message}`);
  }
}

export function activate(context: vscode.ExtensionContext) {

  context.subscriptions.push(
    vscode.commands.registerCommand("json.flatToHierarchical", () =>
      transform(json => unflattenJSON(json))
    )
  );

  context.subscriptions.push(
    vscode.commands.registerCommand("json.hierarchicalToFlat", () =>
      transform(json => flattenJSON(json))
    )
  );

  context.subscriptions.push(
    vscode.commands.registerCommand("json.copyResult", async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) return;

      await vscode.env.clipboard.writeText(editor.document.getText());
      vscode.window.showInformationMessage("Resultado copiado para a área de transferência!");
    })
  );
}
