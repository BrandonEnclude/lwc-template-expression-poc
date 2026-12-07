import { LightningElement } from 'lwc';
import GetterModal from 'c/getterModal';
import ExpressionModal from 'c/expressionModal';

export default class ExpressionPocLauncher extends LightningElement {
    color = 'blue';
    errorMessage;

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

    openGetterModal() {
        this.openModal(GetterModal, 'Getter modal');
    }

    openExpressionModal() {
        this.openModal(ExpressionModal, 'Complex expression modal');
    }

    async openModal(ModalComponent, label) {
        this.errorMessage = undefined;
        try {
            await ModalComponent.open({
                size: 'small',
                label,
                color: this.color
            });
        } catch (error) {
            // Show the failure in the page too, so it's visible without opening the console.
            // eslint-disable-next-line no-console
            console.error(`${label} failed`, error);
            this.errorMessage = `${label} failed: ${error?.message ?? error}`;
        }
    }
}
