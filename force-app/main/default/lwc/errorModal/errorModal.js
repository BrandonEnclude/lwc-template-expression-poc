import { api } from 'lwc';
import LightningModal from 'lightning/modal';

// Shows why a modal failed to open. Has no complex expressions, so it always loads.
export default class ErrorModal extends LightningModal {
    @api errorMessage;
    @api compileError;

    handleClose() {
        this.close();
    }
}
