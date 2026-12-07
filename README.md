# LWC complex template expressions fail in a namespaced managed package

A component that uses a complex template expression works when deployed unpackaged, but fails to load once it ships in a managed package with a namespace (`enclib`).

## Steps to reproduce

1. Install the managed package in an org with Lightning Web Security enabled:
   ```
   https://login.salesforce.com/packaging/installPackage.apexp?p0=04tIV000000M0vpYAC
   ```
3. Open the **LWC Expressions Bug PoC** app, then the **Template Expression PoC** tab.
4. Click **Open getter modal**. The modal opens in the chosen color.
5. Click **Open expression modal**. It fails to load because the server can't compile it:

   ```
   Compilation Failure
   	expressionModal.html:5,14 : LWC1034: Ambiguous attribute value class="{color === 'blue' ? 'swatch swatch_blue' : 'swatch swatch_orange'}". If you want to make it a valid identifier you should remove the surrounding quotes class={color === 'blue' ? 'swatch swatch_blue' : 'swatch swatch_orange'}. If you want to make it a string you should escape it class="\{color === 'blue' ? 'swatch swatch_blue' : 'swatch swatch_orange'}".
   ```

   The PoC shows this in an error modal. The live copy is in the browser's Network tab, in the response for the component definition (search for `componentDefLoaderError`).

Deployed unpackaged to a scratch org (`cci flow run dev_org --org dev`), both modals open without an error.

## What causes the crash

The two modals are identical except for how they pick the background color:

- **Getter modal:** a JS getter returns a boolean, and the template binds to it.
- **Expression modal:** the template uses a ternary inline:

  ```html
  <div class="{color === 'blue' ? 'swatch swatch_blue' : 'swatch swatch_orange'}">
  ```

`LWC1034` is the error the compiler gives when complex expressions are not supported. In the namespaced managed package, the template appears to be compiled without complex expression support, even though the same source compiles with it when deployed unpackaged.

## About the PoC

- The modals are loaded with a dynamic `import()` when their button is clicked, so the page can load and explain the test before anything fails. A static import would crash the whole page on load.
- Lightning Web Security stops components from reading the compile error at runtime, so the error modal shows a copy of the compile error, captured from the Network tab. The browser itself only reports `Definition for module "enclib/expressionModal" was not found`.
