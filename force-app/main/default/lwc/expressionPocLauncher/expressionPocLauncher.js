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
