import { api } from 'lwc';
import LightningModal from 'lightning/modal';

export default class ExpressionModal extends LightningModal {
    // No getter on purpose: the template computes everything from `color`.
    @api color;

    handleClose() {
        this.close('closed');
    }
}
