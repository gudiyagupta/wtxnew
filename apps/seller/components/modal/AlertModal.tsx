/* eslint-disable @typescript-eslint/no-empty-function */
import React from 'react';

interface Props {
    successHandler: any
    title: any
    subtitle: any
    btnName: any
    note?: any
}

const AlertModal = ({ successHandler, title="", subtitle="", btnName="", note = '' }: Props) => {

    return (
        <div>
            <div
                className="modal show d-block"
                style={{ background: ' #00000080' }}
                id="exampleModalCenter"
                role="dialog"
                aria-labelledby="exampleModalCenterTitle"
                aria-hidden="true" >
                <div
                    className="modal-dialog filter-modal modal-dialog-centered"
                    role="document"
                >
                    <div
                        className="modal-content position-relative p-4"
                    >
                        <div className="gap-2">
                            <h2 className="text-center header-main-success-1">{title}</h2>
                            {subtitle && <h6 className="text-center header-main-success-2 mt-3">{subtitle}</h6>}
                            {note && <h6 className="text-center header-main-success-2 mt-3">{note}</h6>}
                            <div className="d-grid gap-2">
                                <button
                                    type="submit"
                                    onClick={successHandler}
                                    className="btn-custom mt-6"
                                >
                                    {btnName}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AlertModal;
