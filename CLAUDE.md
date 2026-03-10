# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

VS Code extension that converts between flat JSON (AWS Secrets Manager format) and hierarchical JSON (.NET `appsettings.json` format), using `__` as the nested key separator.

## Commands

```bash
npm run compile       # Compile TypeScript to dist/
npm run watch         # Watch mode for development
npm run prepublishOnly  # Compile before packaging (runs automatically)
```

To package the extension as a `.vsix`:
```bash
npx vsce package
```

## Architecture

The extension has two source files:

- **`src/jsonUtils.ts`** — Pure transformation logic with no VS Code dependency:
  - `unflattenJSON(flatJson, sep="__")` — Converts flat keys with `__` separators into nested objects (AWS → appsettings)
  - `flattenJSON(nestedJson, parentKey, sep="__")` — Recursively flattens nested objects into `__`-separated keys (appsettings → AWS)
  - `ordenarJSON(obj)` — Sorts all object keys recursively (case-insensitive locale sort)

- **`src/extension.ts`** — VS Code integration layer:
  - Registers two commands (`json.flatToHierarchical`, `json.hierarchicalToFlat`) and one utility command (`json.copyResult`)
  - The `transform()` helper reads either the current selection or the entire document, applies the transform function + `ordenarJSON`, and replaces the text in place
  - Errors during JSON parsing are shown via `vscode.window.showErrorMessage`

Compiled output goes to `dist/` (the `main` entry point in `package.json`).

## Key Behaviors

- Arrays are preserved as-is during flattening (only plain objects are recursed into)
- All output is sorted alphabetically (case-insensitive) regardless of transform direction
- The separator `__` is hardcoded as the default but both `flattenJSON` and `unflattenJSON` accept it as a parameter
