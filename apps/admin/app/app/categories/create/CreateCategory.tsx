'use client'

import { handleUploadFile } from "apps/admin/components/utils/utils"
import { API } from "aws-amplify"
import { useParams } from "next/navigation"
import { useEffect, useState } from "react"
import toast from "react-hot-toast"

export default function CreateCategory() {
    const {id}:any = useParams()

    const [name,setName] = useState("")
    const [img,setImg] = useState<any>(null)
    const [submitting,setSubmitting] = useState(false)
    const [subCategories,setSubCategories] = useState<any>([])

    const handleUpload = async (e: any) => {
        try {
            if (!e.target.files[0].type.includes("image")) {
                toast.error("Only Images are allowed !")
                return;
            }
            const { url }: any = await handleUploadFile(e)
            setImg(url)
        } catch (error) {

        }
    }

    const handleSubmit = async (e:any) =>{
        e.preventDefault()
        setSubmitting(true)
        let loader = toast.loading("Loading...")
        try {
            let input:any = {
                name ,
                image : img || null,
                active : true
            }

            if(id) input = {...input , id}

            await API.graphql({query : id ? updateProductCategory: createProductCategory ,variables:{input }})
            toast.success(`Category ${id ? "updated" : "created"} successfully.`)
            window.location.href = "/app/categories"
        } catch (error) {
           console.log(error) 
           toast.error("Something went wrong!")
        }finally{
            toast.dismiss(loader)
            setSubmitting(false)}
    }

    const getCategory = async ()=>{
        const loader = toast.loading("Loading...")
        try {
            const res:any = await API.graphql({query : getProductCategory, variables:{id }})
            const data = res.data.getProductCategory
            setName(data.name)
            setImg(data.image)
            console.log(data)
            setSubCategories(data?.productSubCategories?.items)
        } catch (error) {
            console.log(error)
        }finally{toast.dismiss(loader)}
    }

    useEffect(() => {
        id && getCategory()
    }, [id])
    
  return (
    <div className="row">
        <div className="col-8 mx-auto">
            <h3 className="my-3">{id ? "Edit" :  "Add"} Category</h3>
            <div className="card p-5">
                <form onSubmit={handleSubmit}>
                      <div className="form-group pb-3">
                          <label className="form-label">Category Name <span className="text-danger">*</span></label>
                          <input required value={name} className="form-control " type="text" placeholder ="Category Name" name="productImage" onChange={(e)=>setName(e.target.value)}/>
                      </div>
                      <div className="form-group pb-3">
                          <label className="form-label">Image</label>
                          <input className="form-control" accept="image/*" type="file" name="productImage" onChange={handleUpload}/>
                        {img &&  <img src={img} height={100} width={160} className="rounded mt-2" style={{objectFit:"cover"}} alt="categoryimg" />}
                      </div>
                      <div className="d-flex gap-2">
                      <button type="button" className="btn btn-light ms-auto" onClick={()=>window.location.href = "/app/categories"}>Cancel</button>
                      <button type="submit" className="btn btn-primary" disabled={submitting}>Save</button>
                      </div>
                </form>
            </div>
            <div className="card p-0 my-3">
                <div className="table-responsive">
                  <table className="table table-centered  table-hover text-nowrap table-borderless ">
                    <thead className="bg-light">
                      <tr>
                        <th>Photo</th>
                        <th>Name</th>
                        <th className='text-center'>Current Status</th>
                        <th className='text-center'>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {subCategories?.length > 0 ? subCategories?.map((category:any) => (
                        <tr key={category?.id}>
                          <td><img src={category?.image || "https://wtx-cdn.s3.amazonaws.com/img/profile.png"} alt='category_img' height={40} width={40} style={{objectFit:"cover",borderRadius:7}}/></td>
                          <td>{category?.name}</td>
                          <td align='center' className={`${category?.active ? 'text-success' : 'text-danger'}`}>{category?.active ? "Active" : "Inactive"}</td>
                          <td align='center'>
                              <div className="dropdown">
                                <a href="#" className="text-reset" data-bs-toggle="dropdown" aria-expanded="false">
                                  <i className="feather-icon icon-more-vertical fs-5"></i>
                                </a>
                                <ul className="dropdown-menu">
                                  <li>
                                    <button className="dropdown-item" onClick={()=>window.location.href = `/app/categories/edit/${category?.id}`}>Edit</button>
                                  </li>
                                </ul>
                              </div>
                            </td>
                        </tr>
                      )) :
                        <tr className='text-center py-3'>
                          <td colSpan={8}>
                            <h4 className='m-0 text-muted py-4'>
                              No category Found
                            </h4>
                          </td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              </div>
        </div>
    </div>
  )
}

const createProductCategory = /* GraphQL */ `mutation CreateProductCategory(
    $input: CreateProductCategoryInput!
  ) {
    createProductCategory(input: $input) {
      id
    }
  }
  `;

  const getProductCategory = /* GraphQL */ `query GetProductCategory($id: ID!) {
    getProductCategory(id: $id) {
        id
        name
        image
        productSubCategories(sortDirection: DESC) {
            items {
                id
              image
              name
              active
            }
        }
    }
  }`

  const updateProductCategory = /* GraphQL */ `mutation UpdateProductCategory(
    $input: UpdateProductCategoryInput!
  ) {
    updateProductCategory(input: $input) {
      id
    }
  }
  `