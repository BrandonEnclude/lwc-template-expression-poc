# lwc-template-expression-poc

Minimal reproduction of a suspected bug: **LWC complex template expressions work in an unpackaged scratch org but fail at runtime when the component ships in a namespaced managed package.**

The project's namespace is `enclib` (see `sfdx-project.json`), API version 68.0.

## What's in the repo

| Component | Purpose |
| --- | --- |
| `expressionPocLauncher` | The **Template Expression PoC** tab. Has a blue/orange toggle and two buttons, each with a short explanation and the relevant source. Loads each modal with a dynamic `import()` when its button is clicked; uses plain property bindings only. |
| `errorModal` | Shows why a modal failed to open. Plain property bindings only, so it always loads. |
| `getterModal` | Baseline. A `LightningModal` whose `isBlue` getter returns a boolean; the template uses `lwc:if={isBlue}` / `lwc:else` to pick the background. |
| `expressionModal` | Test case. The same modal with no getter: the template picks the class with a ternary, `class="{color === 'blue' ? 'swatch swatch_blue' : 'swatch swatch_orange'}"`, plus a ternary in a text node. |

The two modals are the same in every other respect (same `@api color` input, same CSS), so any difference in behavior comes from the complex expression.

The launcher loads each modal only when its button is clicked, using a dynamic `import()`, so the page itself always loads. (A static import would load `expressionModal` with the page, and the whole page would crash on load.) This needs the `lightning__dynamicComponent` capability, set in the launcher's `js-meta.xml`, and Lightning Web Security enabled in the org. Packaging doesn't rewrite `c/` inside `import()` strings, so the launcher checks its own tag name (`c-…` unpackaged, `enclib-…` in the installed package) and imports `c/…` or `enclib/…` to match.

If opening a modal fails, the launcher logs the error to the console and opens `errorModal`, which shows the error message the component received and points to the Network tab for the real cause. For the expression modal, it also shows a hard-coded copy of the compile error captured from that network response (see Notes).

## Steps to reproduce

### 1. Unpackaged scratch org (expected: both work)

1. [Set up CumulusCI](https://cumulusci.readthedocs.io/en/latest/tutorial.html).
2. Run `cci flow run dev_org --org dev` to deploy the source.
3. Run `cci org browser dev`, then open the **Template Expression PoC** tab.
4. Choose a color and open each modal. Both show the chosen background color.

### 2. Released managed package (expected: expression modal fails on click)

1. Upload a managed package version from the packaging org, for example `cci flow run release_beta --org packaging`.
2. Install it in a fresh org, for example `cci flow run install_beta --org beta`.
3. Run `cci org browser beta`, then open the **Template Expression PoC** tab.
4. The page loads. Choose a color and open each modal.
   - **Getter modal:** opens, same as in the scratch org.
   - **Expression modal:** fails, and an error modal opens with `Definition for module "enclib/expressionModal" was not found` and the captured compile error.

## Notes

- Per the LWC docs, attribute expressions that contain spaces or operators must be quoted (`attr="{...}"`), which is why `expressionModal.html` uses the quoted form.
- **Root cause observed:** in the installed package, the server fails to compile `expressionModal` with:

  ```
  Compilation Failure
  	expressionModal.html:5,14 : LWC1034: Ambiguous attribute value class="{color === 'blue' ? 'swatch swatch_blue' : 'swatch swatch_orange'}". If you want to make it a valid identifier you should remove the surrounding quotes class={color === 'blue' ? 'swatch swatch_blue' : 'swatch swatch_orange'}. If you want to make it a string you should escape it class="\{color === 'blue' ? 'swatch swatch_blue' : 'swatch swatch_orange'}".
  ```

  That is the standard compiler's error for a quoted `{...}` attribute, which suggests that in the namespaced managed package the template is compiled **without** complex template expression support, although the same source compiles with it in an unpackaged scratch org. The VS Code LWC extension reports the same `LWC1034` locally.
- The error reaches the browser in the response for the component's definition, as a script that stores it on `Aura.componentDefLoaderError['markup://enclib:expressionModal']`. The module loader then throws only `Definition for module "enclib/expressionModal" was not found`. Lightning Web Security hides that global from components, so the launcher can't read it at runtime; the error modal shows a hard-coded copy (`OBSERVED_EXPRESSION_COMPILE_ERROR` in `expressionPocLauncher.js`). To see the live message, search the Network tab responses for `componentDefLoaderError`.
- The code shown under each button is stored as strings in `expressionPocLauncher.js` rather than written in the markup, so the launcher contains no complex expressions of its own.
