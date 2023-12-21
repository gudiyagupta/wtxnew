"use client"
import { useState } from 'react';
import Modal from 'react-bootstrap/Modal';
import toast from 'react-hot-toast';

interface Product {
    [key: string]: any;
}

interface RequestForQuoteProps {
    product: Product;
}

const initialState ={
    quantity: 1,
    details: ""
}

const RequestForQuote: React.FC<RequestForQuoteProps> = ({ product }) => {
    console.log(product, "product Second");
    

    const [lgShow, setLgShow] = useState(false);
    const handleClose = () => setLgShow(false);
    const handleShow = () => setLgShow(true);
    const [values, setValues] = useState(initialState);
    const [errors, setErrors] = useState<any>({})

    const handleChange = (e:any) =>{
         const {name, value} = e.target;
         setValues({...values, [name]:value})
         setErrors({...errors, [name]: ''})
    }

    const handleSubmit = (e:any) =>{
       const validationErrors:any = {};

       e.preventDefault()

       if(!values.quantity){
        setErrors({ quantity: 'Quantity is Required' })
        return;
       }
       
       if(!values.details || values.details.trim() === ''){
        validationErrors.details = 'Details are Required'
       }

       if(Object.keys(validationErrors).length > 0){
        setErrors(validationErrors);
        return;
       }
       toast.success("Quatation Sent!")
       setValues(initialState);
       setErrors({});
       handleClose()
    }

    return (
        <>
            <Modal show={lgShow} onHide={handleClose} centered size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>Request For Qutation</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <form onClick={handleSubmit}>
                    <div className="row">
                        <div className="col-lg-4">
                            <img src={product?.image} alt={product?.name} className="img-fluid" />
                        </div>
                        <div className="col-lg-8">
                            <h6>{product?.name}</h6>
                            <p>{`${product?.description.substring(0, 200)}...`}</p>
                            <div className="mb-3">
                                <label className="form-label" htmlFor="textInput">Quantity</label>
                                <input type="number" id="quantity" name="quantity" className='form-control w-25' placeholder='Quantity' value={values.quantity} onChange={handleChange} />
                                <span className="text-danger">{errors && errors?.quantity}</span>
                            </div>
                        </div>
                        <h6>Detail Requirements</h6>
                        <p>Enter detail product requirements to receive an accurate response</p>
                        <div className="mb-3">
                            <label htmlFor="textarea-input" className="form-label">
                                Textarea
                            </label>
                            <textarea
                                name='details'
                                className="form-control"
                                id="textarea-input"
                                rows={5}
                                placeholder="Enter Description"
                                value={values.details} onChange={handleChange}
                            />
                            <span className="text-danger">{errors && errors?.details}</span>
                        </div>
                       <div className="text-center">
                       <button type="submit" className="btn btn-dark mb-2 w-50">
                            Request For Quotation (RFQ)
                        </button>
                       </div>
                    </div>
                    </form>
                </Modal.Body>
            </Modal>

            <button className="btn bg-dark text-white" onClick={handleShow}>Request For Quotation (RFQ)</button>
        </>
    )
}

export default RequestForQuote