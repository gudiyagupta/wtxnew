'use client'
import AdminLayout from "apps/seller/components/admin-layout/admin-layout"
import { useEffect, useState } from "react"

const CreateProductLayout = () => {
    const [category, setCategory] = useState<any>()
    const [subCategory, setSubCategory] = useState<any>()

    const handleChange = (e: any, type: any) => {
        console.log(e.target.value)
    }

    useEffect(()=>{
        handleGetCategory()
    },[])

    const handleGetCategory = () => {
        // const 
    }

    return (
        <AdminLayout>
            <div className='card card-body'>
            <form>
                <div className="row">
                    <div className="col-lg-6">
                        <div><h5>Select Category</h5></div>
                        <select name='certificates' onChange={(e) => handleChange(e, 'certificate_type')} className='form-control' id='certificates'>
                            <option className='d-none text-light'>Select</option>
                            <option value='trade' className='form-group'>Trade Certificate</option>
                            <option value='fssai' className='form-group'>FSSAI Certificates</option>
                        </select>
                    </div>
                    <div className="col-lg-6">
                        <div><h5>Select Sub Category</h5></div>
                        <select name='certificates' onChange={(e) => handleChange(e, 'certificate_type')} className='form-control' id='certificates'>
                            <option className='d-none text-light'>Select</option>
                            <option value='trade' className='form-group'>Trade Certificate</option>
                            <option value='fssai' className='form-group'>FSSAI Certificates</option>
                        </select>
                    </div>
                </div>
            </form>
            </div>
        </AdminLayout>
    )
}

export default CreateProductLayout