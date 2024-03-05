import React, { useState } from 'react'
import { toast } from 'react-hot-toast'
import { Storage } from 'aws-amplify'
import countriesList from '../../../data/countries.json';

const PersonalInfo = (props:any) => {
  const { handleChange, values, touched, errors, setFieldValue} = props;

  return (
    <div>
        <h3 className='info-title'>Freight Information</h3>
        <div className="mb-3">
            <label className="form-label-custom" htmlFor="name">
            <span className="form-label-custom">Type of Freight Company?</span>
            {/* <span className="form-label-required">*</span> */}
            </label>
        </div>
        <div className='mb-3'>
            <div className="form-check freight-check d-flex align-items-center mb-3">
                <input className="form-check-input" type="checkbox" value="" id="flexCheckChecked" checked />
                <label className="freight-check-label" htmlFor="flexCheckChecked">
                    Air Freight
                </label>
            </div>
            <div className="mb-3">
                <select
                className="form-control"
                name="position"
                onChange={handleChange}
                // onBlur={handleBlur}
                value={values.position}
                >
                <option value="">Select</option>
                <option value="C2">Option 1</option>
                <option value="C3">Option 2</option>
                </select>
                {errors.position && touched.position && errors.position && (
                <p className="text-danger">{errors?.position}</p>
                )}
            </div>
            <div className="d-flex align-items-center">
                <button onClick={(e) => e.preventDefault()} className={`btn-outline-secondary mb-2 me-3 chip-btn chip-btn-selected`}>USA <i className="fa fa-times"  style={{ fontSize: '15px', marginLeft: '5px' }} aria-hidden="true"></i></button>
                <button onClick={(e) => e.preventDefault()} className={`btn-outline-secondary mb-2 me-3 chip-btn chip-btn-selected`}>India <i className="fa fa-times"  style={{ fontSize: '15px', marginLeft: '5px' }} aria-hidden="true"></i></button>
            </div>
        </div>
        <div className='mb-3'>
            <div className="form-check freight-check d-flex align-items-center mb-3">
                <input className="form-check-input" type="checkbox" value="" id="flexCheckChecked" />
                <label className="freight-check-label1" htmlFor="flexCheckChecked">
                    Truck Freight
                </label>
            </div>
            <div className="mb-3">
                <select
                className="form-control"
                name="position"
                onChange={handleChange}
                // onBlur={handleBlur}
                value={values.position}
                >
                <option value="">Select</option>
                <option value="C2">Option 1</option>
                <option value="C3">Option 2</option>
                </select>
                {errors.position && touched.position && errors.position && (
                <p className="text-danger">{errors?.position}</p>
                )}
            </div>
        </div>
        <div className='mb-3'>
            <div className="form-check freight-check d-flex align-items-center mb-3">
                <input className="form-check-input" type="checkbox" value="" id="flexCheckChecked" />
                <label className="freight-check-label1" htmlFor="flexCheckChecked">
                    Sea Freight
                </label>
            </div>
            <div className="mb-3">
                <select
                className="form-control"
                name="position"
                onChange={handleChange}
                // onBlur={handleBlur}
                value={values.position}
                >
                <option value="">Select</option>
                <option value="C2">Option 1</option>
                <option value="C3">Option 2</option>
                </select>
                {errors.position && touched.position && errors.position && (
                <p className="text-danger">{errors?.position}</p>
                )}
            </div>
        </div>
        <div className='mb-3'>
            <div className="form-check freight-check d-flex align-items-center mb-3">
                <input className="form-check-input" type="checkbox" value="" id="flexCheckChecked" checked />
                <label className="freight-check-label1" htmlFor="flexCheckChecked">
                    Rail Freight
                </label>
            </div>
            <div className="mb-3">
                <select
                className="form-control"
                name="position"
                onChange={handleChange}
                // onBlur={handleBlur}
                value={values.position}
                >
                <option value="">Select</option>
                <option value="C2">Option 1</option>
                <option value="C3">Option 2</option>
                </select>
                {errors.position && touched.position && errors.position && (
                <p className="text-danger">{errors?.position}</p>
                )}
            </div>
        </div>
    </div>
  )
}

export default PersonalInfo