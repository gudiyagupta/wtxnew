'use client';

import React from 'react';
import { Formik, Form, Field } from 'formik';
import CloseIcon from '../../assets/Close.png';

interface FilterModalProps {
    onClose: () => void;
    onApply: (filters: { subject: string | null; status: string | null }, sortOrder: 'asc' | 'desc' | null) => void;
    currentFilters: { subject: string | null; status: string | null };
    currentSort: 'asc' | 'desc' | null;
}

const issueTypeOptions: Array<{ label: string; value: string }> = [
    { label: 'Payment Related', value: 'payment related' },
    { label: 'Order Related', value: 'order related' },
    { label: 'Generic', value: 'generic' },
];

const statusOptions: Array<{ label: string; value: string }> = [
    { label: 'New', value: 'new' },
    { label: 'Open', value: 'open' },
    { label: 'Pending', value: 'pending' },
    { label: 'Solved', value: 'solved' },
    { label: 'Hold', value: 'hold' },
    { label: 'In Progress', value: 'in_progress' },
    { label: 'Resolved', value: 'resolved' },
];

const FilterModal = ({ onClose, onApply, currentFilters, currentSort, }: FilterModalProps) => {
    return (
        <div className="modal show d-block" id="exampleModalCenter" role="dialog">
            <div className="modal-dialog modal-dialog-centered" role="document">
                <div className="modal-content position-relative p-4">
                    {/* Close Button */}
                    <div className="d-flex justify-content-end">
                        <img
                            src={CloseIcon.src}
                            alt="close"
                            className="cursor-pointer"
                            onClick={onClose}
                        />
                    </div>

                    <div className="modal-header p-0">
                        <h5 className="modal-title">Filter Tickets</h5>
                    </div>

                    <Formik
                        enableReinitialize
                        initialValues={{
                            subject: currentFilters.subject || '',
                            status: currentFilters.status || '',
                            sortOrder: currentSort ?? '',
                        }}
                        onSubmit={(values) => {
                            const sortOrder =
                                values.sortOrder && values.sortOrder !== ''
                                    ? (values.sortOrder as 'asc' | 'desc')
                                    : null;
                            onApply(
                                {
                                    subject: values.subject || null,
                                    status: values.status || null,
                                },
                                sortOrder
                            );
                            onClose();
                        }}
                    >
                        {({ resetForm, values }) => (
                            <Form className="modal-body py-0">

                                {/* Sort Order */}
                                <div className="form-group mt-3">
                                    <label className="fw-bold d-block mb-2">Sort Order</label>
                                    <div className="form-check">
                                        <Field
                                            className="form-check-input"
                                            type="radio"
                                            name="sortOrder"
                                            value="desc"
                                            id="sort-desc"
                                        />
                                        <label className="form-check-label" htmlFor="sort-desc">
                                            Latest To Oldest
                                        </label>
                                    </div>
                                    <div className="form-check form-check-inline">
                                        <Field
                                            className="form-check-input"
                                            type="radio"
                                            name="sortOrder"
                                            value="asc"
                                            id="sort-asc"
                                        />
                                        <label className="form-check-label" htmlFor="sort-asc">
                                            Oldest To Latest
                                        </label>
                                    </div>
                                </div>

                                {/* Subject Radio */}
                                <div className="form-group">
                                    <label className="fw-bold d-block mb-2">Issue Type</label>
                                    {issueTypeOptions.map((option) => (
                                        <div className="form-check" key={option.value}>
                                            <Field
                                                className="form-check-input"
                                                type="radio"
                                                name="subject"
                                                value={option.value}
                                                id={`subject-${option.value}`}
                                            />
                                            <label className="form-check-label" htmlFor={`subject-${option.value}`}>
                                                {option.label}
                                            </label>
                                        </div>
                                    ))}
                                </div>

                                {/* Status Radio */}
                                <div className="form-group mt-3">
                                    <label className="fw-bold d-block mb-2">Status</label>
                                    {statusOptions.map((option) => (
                                        <div className="form-check" key={option.value}>
                                            <Field
                                                className="form-check-input"
                                                type="radio"
                                                name="status"
                                                value={option.value}
                                                id={`status-${option.value}`}
                                            />
                                            <label className="form-check-label" htmlFor={`status-${option.value}`}>
                                                {option.label}
                                            </label>
                                        </div>
                                    ))}
                                </div>

                                <div className="modal-footer mt-4">
                                    <button type="button" className="btn btn-outline-secondary" onClick={() => {
                                        resetForm({
                                            values: {
                                                subject: '',
                                                status: '',
                                                sortOrder: '',
                                            },
                                        });
                                    }}>
                                        Reset
                                    </button>
                                    <button type="submit" className="btn btn-dark">
                                        Apply
                                    </button>
                                </div>
                            </Form>
                        )}
                    </Formik>
                </div>
            </div>
        </div>
    );
};

export default FilterModal;
