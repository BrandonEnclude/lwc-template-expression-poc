import { api } from 'lwc';
import LightningModal from 'lightning/modal';

export default class GetterModal extends LightningModal {
    @api color;

    // The old-fashioned way: compute in JS, bind a simple property in the template.
    get isBlue() {
        return this.color === 'blue';
    }

    handleClose() {
        this.close('closed');
    }
}
