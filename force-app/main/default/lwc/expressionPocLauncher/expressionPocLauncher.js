import { LightningElement } from 'lwc';
import ErrorModal from 'c/errorModal';

// The modals are loaded with import() when their button is clicked, not with static
// imports. A static import would load expressionModal with this page, so a broken
// expressionModal would crash the whole page on load.

export default class ExpressionPocLauncher extends LightningElement {
    color = 'blue';

    colorOptions = [
        { label: 'Blue', value: 'blue' },
        { label: 'Orange', value: 'orange' }
    ];

    // Source snippets shown under each button. Kept in JS (not markup) so the braces
    // aren't parsed as template bindings, which keeps this launcher expression-free.
    getterSource = [
        '<!-- getterModal.html -->',
        '<template lwc:if={isBlue}>',
        '    <div class="swatch swatch_blue">…</div>',
        '</template>',
        '<template lwc:else>',
        '    <div class="swatch swatch_orange">…</div>',
        '</template>',
        '',
        '// getterModal.js',
        '@api color;',
        '',
        'get isBlue() {',
        "    return this.color === 'blue';",
        '}'
    ].join('\n');

    expressionSource = [
        '<!-- expressionModal.html -->',
        `<div class="{color === 'blue' ? 'swatch swatch_blue' : 'swatch swatch_orange'}">`,
        "    <p>{color === 'blue' ? 'Blue' : 'Orange'}, chosen by a ternary in the template.</p>",
        '</div>',
        '',
        '// expressionModal.js',
        '@api color; // no getter'
    ].join('\n');

    handleColorChange(event) {
        this.color = event.detail.value;
    }

    // Packaging doesn't rewrite "c/" inside import() strings, so the installed package
    // has to import "enclib/...". This component's own tag tells us which one we're in:
    // <c-expression-poc-launcher> unpackaged, <enclib-expression-poc-launcher> installed.
    get isPackaged() {
        return this.template.host.localName.startsWith('enclib-');
    }

    openGetterModal() {
        this.openModal(
            () => (this.isPackaged ? import('enclib/getterModal') : import('c/getterModal')),
            'Getter modal'
        );
    }

    openExpressionModal() {
        this.openModal(
            () => (this.isPackaged ? import('enclib/expressionModal') : import('c/expressionModal')),
            'Complex expression modal',
            OBSERVED_EXPRESSION_COMPILE_ERROR
        );
    }

    async openModal(loadModal, label, knownCompileError) {
        try {
            const { default: ModalComponent } = await loadModal();
            await ModalComponent.open({ size: 'small', label, color: this.color });
        } catch (error) {
            // eslint-disable-next-line no-console
            console.error(error);
            ErrorModal.open({
                size: 'medium',
                label: `${label} failed`,
                errorMessage: error?.message ?? String(error),
                compileError: knownCompileError
            });
        }
    }
}

// The browser only receives 'Definition for module ... was not found'. The real cause is
// in the server's response for the component definition, which this component can't read.
// This is a copy of that response's message, captured from the Network tab in the
// installed (enclib) org.
const OBSERVED_EXPRESSION_COMPILE_ERROR =
    'Compilation Failure\n' +
    "\texpressionModal.html:5,14 : LWC1034: Ambiguous attribute value class=\"{color === 'blue' ? 'swatch swatch_blue' : 'swatch swatch_orange'}\". " +
    "If you want to make it a valid identifier you should remove the surrounding quotes class={color === 'blue' ? 'swatch swatch_blue' : 'swatch swatch_orange'}. " +
    "If you want to make it a string you should escape it class=\"\\{color === 'blue' ? 'swatch swatch_blue' : 'swatch swatch_orange'}\".";
