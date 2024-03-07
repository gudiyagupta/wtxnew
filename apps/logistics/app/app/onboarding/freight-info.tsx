import React from 'react'
import countriesList from '../../../data/countries.json';

const PersonalInfo = (props:any) => {
  const { values, touched, errors, setFieldValue} = props;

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
                <input className="form-check-input" type="checkbox" value="" onChange={() => setFieldValue("air_freight", !values.air_freight)} id="flexCheckChecked" checked={values.air_freight} />
                <label className="freight-check-label" htmlFor="flexCheckChecked">
                    Air Freight
                </label>
            </div>
            <div className="mb-3">
                <select
                className="form-control"
                name="air_freight"
                onChange={(e) => {
                    !(values.air_freight_list.includes(e.target.value)) && setFieldValue("air_freight_list", [...values.air_freight_list, e.target.value])
                }}
                defaultValue="United States"
                disabled={!values.air_freight}
                >
                    <option value="">Select</option>
                      {countriesList?.map((country) => (
                        <option key={country.code} value={country.name}>
                          {country.name}
                        </option>
                      ))}
                </select>
                {errors.air_freight && touched.air_freight && errors.air_freight && (
                <p className="text-danger">{errors?.air_freight}</p>
                )}
            </div>
            <div className="d-flex flex-wrap align-items-center">
                {values.air_freight_list.map((item:any) => 
                    <button key={item} onClick={(e) => {
                        e.preventDefault();
                        const temp = values.air_freight_list;
                        const newA = temp.filter((x: any) => x !== item)                        
                        setFieldValue('air_freight_list', newA)
                    }} className={`btn-outline-secondary mb-2 me-3 chip-btn chip-btn-selected`}>{item} <i className="fa fa-times"  style={{ fontSize: '15px', marginLeft: '5px' }} aria-hidden="true"></i></button>
                )}
            </div>
        </div>
        <div className='mb-3'>
            <div className="form-check freight-check d-flex align-items-center mb-3">
                <input className="form-check-input" type="checkbox" onChange={() => setFieldValue("truck_freight", !values.truck_freight)} value="" id="flexCheckChecked" checked={values.truck_freight}/>
                <label className="freight-check-label1" htmlFor="flexCheckChecked">
                    Truck Freight
                </label>
            </div>
            <div className="mb-3">
                <select
                className="form-control"
                name="truck_freight"
                defaultValue="United States"
                onChange={(e) => {
                    !(values.truck_freight_list.includes(e.target.value)) && setFieldValue("truck_freight_list", [...values.truck_freight_list, e.target.value])
                }}
                disabled={!values.truck_freight}
                >
                    <option value="">Select</option>
                    {countriesList?.map((country) => (
                    <option key={country.code} value={country.name}>
                        {country.name}
                    </option>
                    ))}
                </select>
                {errors.truck_freight && touched.truck_freight && errors.truck_freight && (
                <p className="text-danger">{errors?.truck_freight}</p>
                )}
            </div>
            <div className="d-flex flex-wrap align-items-center">
                {values.truck_freight_list.map((item:any) => 
                    <button key={item} onClick={(e) => {
                        e.preventDefault();
                        const temp = values.truck_freight_list;
                        const newA = temp.filter((x: any) => x !== item)                        
                        setFieldValue('truck_freight_list', newA)
                    }} className={`btn-outline-secondary mb-2 me-3 chip-btn chip-btn-selected`}>{item} <i className="fa fa-times"  style={{ fontSize: '15px', marginLeft: '5px' }} aria-hidden="true"></i></button>
                )}
            </div>
        </div>
        <div className='mb-3'>
            <div className="form-check freight-check d-flex align-items-center mb-3">
                <input className="form-check-input" type="checkbox" onChange={() => setFieldValue("sea_freight", !values.sea_freight)} value="" id="flexCheckChecked" checked={values.sea_freight} />
                <label className="freight-check-label1" htmlFor="flexCheckChecked">
                    Sea Freight
                </label>
            </div>
            <div className="mb-3">
                <select
                className="form-control"
                name="sea_freight"
                defaultValue="United States"
                disabled={!values.sea_freight}
                onChange={(e) => {
                    !(values.sea_freight_list.includes(e.target.value)) && setFieldValue("sea_freight_list", [...values.sea_freight_list, e.target.value])
                }}
                >
                    <option value="">Select</option>
                    {countriesList?.map((country) => (
                    <option key={country.code} value={country.name}>
                        {country.name}
                    </option>
                    ))}
                </select>
                {errors.sea_freight && touched.sea_freight && errors.sea_freight && (
                <p className="text-danger">{errors?.sea_freight}</p>
                )}
            </div>
            <div className="d-flex flex-wrap align-items-center">
                {values.sea_freight_list.map((item:any) => 
                    <button key={item} onClick={(e) => {
                        e.preventDefault();
                        const temp = values.sea_freight_list;
                        const newA = temp.filter((x: any) => x !== item)                        
                        setFieldValue('sea_freight_list', newA)
                    }} className={`btn-outline-secondary mb-2 me-3 chip-btn chip-btn-selected`}>{item} <i className="fa fa-times"  style={{ fontSize: '15px', marginLeft: '5px' }} aria-hidden="true"></i></button>
                )}
            </div>
        </div>
        <div className='mb-3'>
            <div className="form-check freight-check d-flex align-items-center mb-3">
                <input className="form-check-input" type="checkbox" onChange={() => setFieldValue("rail_freight", !values.rail_freight)} value="" id="flexCheckChecked" checked={values.rail_freight} />
                <label className="freight-check-label1" htmlFor="flexCheckChecked">
                    Rail Freight
                </label>
            </div>
            <div className="mb-3">
                <select
                className="form-control"
                name="rail_freight"
                defaultValue="United States"
                disabled={!values.rail_freight}
                onChange={(e) => {
                    !(values.rail_freight_list.includes(e.target.value)) && setFieldValue("rail_freight_list", [...values.rail_freight_list, e.target.value])
                }}
                >
                    <option value="">Select</option>
                    {countriesList?.map((country) => (
                    <option key={country.code} value={country.name}>
                        {country.name}
                    </option>
                    ))}
                </select>
                {errors.rail_freight && touched.rail_freight && errors.rail_freight && (
                <p className="text-danger">{errors?.rail_freight}</p>
                )}
            </div>
            <div className="d-flex flex-wrap align-items-center">
                {values.rail_freight_list.map((item:any) => 
                    <button key={item} onClick={(e) => {
                        e.preventDefault();
                        const temp = values.rail_freight_list;
                        const newA = temp.filter((x: any) => x !== item)                        
                        setFieldValue('rail_freight_list', newA)
                    }} className={`btn-outline-secondary mb-2 me-3 chip-btn chip-btn-selected`}>{item} <i className="fa fa-times"  style={{ fontSize: '15px', marginLeft: '5px' }} aria-hidden="true"></i></button>
                )}
            </div>
        </div>
    </div>
  )
}

export default PersonalInfo