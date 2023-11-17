'use client'

import { GraphQLQuery } from '@aws-amplify/api';
import { API, Storage } from 'aws-amplify';
import { useParams } from 'next/navigation';
import { useEffect, useState } from "react";
import toast from 'react-hot-toast';
import CreatableSelect from 'react-select/creatable';
interface categoriesProps {
  searchProductCategories: {
    items: any
  }
}

interface subCategoriesProps {
  searchProductSubCategories: {
    items: any
  }
}

interface createProductProps {
  searchProductCategories: {
    category: any,
    subcategory: any,
    productName: any,
    productImage: any,
    imageVideos: any,
    description: any,
    keySpecification: any,
    keywords: any,
    unitType: any,
    availableQuantity: any,
    saleType: any,
    taxExempt: any,
    actualPrice: any,
    discountedPrice: any,
    certificates: any,
    dispatchTime: any
  }
}

const CreateProductLayout = () => {
  const {id} = useParams()
  const [loading,setLoading] = useState(id ? true : false)
  const [submit,setSubmit]  = useState(false)
  const [category, setCategory] = useState<any>([])
  const [subCategory, setSubCategory] = useState<any>([])
  const [tempSubCategory, setTempSubCategory] = useState<any>([])
  const [allAttributes, setAllAttributes] = useState<any>([])
  const [newattributes, setNewAttributes] = useState({
    key: '',
    value: ''
  })
  const [currentSellerId, setCurrentSellerId] = useState(null)

  const [formData, setFormData] = useState({
    category: '',
    subcategory: '',
    productName: '',
    productImage: '',
    imageVideos: [],
    description: '',
    keySpecification: '',
    unitType: '',
    availableQuantity: '',
    saleType: 'saleByQuantity',
    taxExempt: '',
    actualPrice: '',
    discountedPrice: '',
    certificates: [],
    dispatchTime: ''
  })
  const [keySpecification, setKeySpecification] = useState({
    manufacturedDate: '',
    expiryDate: '',
    sku: '',
    brand: '',
    storageType: '',
    shelfLife: '',
    placeOfOrigin: '',
    productType: '',
    cultivationType: '',
    variety: '',
    packing: '',
  })
  const [keywords,setKeywords] = useState([])

  const [tierPrice,setTierPrice] = useState<any>([{
    minQty: "",
    maxQty: "",
    price: "",
    discountPrice: "",
  }])



  useEffect(() => {
    handleGetCategory()
  }, [])


  const handleGetCategory = async () => {
    try {
      const categories = await API.graphql<GraphQLQuery<categoriesProps>>({
        query: searchProductCategories,
      })
      const subCategories = await API.graphql<GraphQLQuery<subCategoriesProps>>({
        query: searchProductSubCategories,
      })
      setCategory(categories?.data?.searchProductCategories?.items)
      setSubCategory(subCategories?.data?.searchProductSubCategories?.items) 
      setTempSubCategory(subCategories?.data?.searchProductSubCategories?.items) 
    } catch (error) {
      console.log(error)
    }
  }

  const selectColor = (theme:any) => ({
    ...theme,
    colors: {
      ...theme.colors,
      text: "orangered",
      primary25: "#f0f0f0",
      primary: "#00000",
    },
  })

  const handleChange = async (e: any) => {
    if (e.target.name === 'productImage') {
      const {type , url}:any = await handleUploadFile(e)
      setFormData((prev) => ({ ...prev, [e.target.name]: url }))
      return
    }

    if (e.target.name === 'imageVideos') {
      const {type , url}: any = await handleUploadFile(e)
      if (url) {
        const temp: any = []
        if (formData?.imageVideos?.length > 0) {
          formData?.imageVideos?.forEach((item: any) => {
            if (item) {
              temp.push({ id: item?.url, name: item?.url.split('/')[item?.url.split('/')?.length - 1], type: type, url: item?.url })
            }
          })
        }
        temp.push({ id: url, name: url.split('/')[url.split('/')?.length - 1], type: type, url: url })
        setFormData((prev: any) => ({ ...prev, [e.target.name]: temp }))
      }
      return
    }

    if (e.target.name === 'certificates') {
      const {type , url}: any = await handleUploadFile(e)
      if (url) {
        const temp: any = []
        if (formData?.certificates?.length > 0) {
          formData?.certificates?.forEach((item: any) => {
            if (item) {
              temp.push({ id: item?.url, name: item?.url.split('/')[item?.url.split('/')?.length - 1], type: type, url: item?.url })
            }
          })
        }
        temp.push({ id: url, name: url.split('/')[url.split('/')?.length - 1], type: type, url: url })
        setFormData((prev: any) => ({ ...prev, [e.target.name]: temp }))
      }
      return
    }
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const onChangeNewAttribute = (e: any) => {
    setNewAttributes((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const onChangeKeySpecification = (e: any) => {
    setKeySpecification((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const onSubmitNewAttribute = () => {
    if (newattributes?.key && newattributes?.value) {
      const data = {
        key: newattributes?.key,
        value: newattributes?.value
      }
      setAllAttributes([...allAttributes, data])
      setNewAttributes({
        key: '',
        value: ''
      })
    }
  }

  const onDelete = (id: any) => {
    const filter = allAttributes?.filter((item: any) => item?.key !== id)
    setAllAttributes(filter)
  }

  const onSubmit = async (e: any) => {
    e.preventDefault()
    setSubmit(true)
    const toastId =toast.loading("Loading...")
    const temp: any = { ...keySpecification }
    if (allAttributes?.length > 0) {
      allAttributes?.forEach((item: any) => {
        temp[item?.key] = item?.value
      })
    }
    try {
      let input:any = {
        active: false,
        attributes: JSON.stringify(temp),
        description: formData?.description,
        documents: JSON.stringify(formData?.certificates),
        image: formData?.productImage,
        images: JSON.stringify(formData?.imageVideos),
        keywords:keywords?.map((item:any)=>item.value),
        listPrice: Number(formData?.actualPrice),
        name: formData?.productName,
        productCategoryId: formData?.category,
        productSubCategoryId: formData?.subcategory,
        sellerId: currentSellerId,
        taxExempt: formData?.taxExempt === 'no' ? false : true,
        unitPrice: Number(formData?.discountedPrice),
        unitType: formData?.unitType,
        tierPrice: JSON.stringify(tierPrice),
        stock:formData?.availableQuantity,
        leadTime:formData?.dispatchTime
      }

      if(id) input = {...input,id:id}

      const product = await API.graphql<GraphQLQuery<createProductProps>>({
        query: id ? updateProduct : createProduct,
        variables: {
          input: input
        }
      })

      if (product) {
        window.location.href = "/app/product"
      }
    } catch (error) {
      toast.dismiss(toastId)
      toast.error("Something went wrong !")
      console.log(error)
    }finally{setSubmit(false)}
  }

  const removeImageVideos = (id: any) => {
    const filter = formData.imageVideos?.filter((item: any) => item !== id)
    setFormData((prev) => ({ ...prev, imageVideos: filter }))
  }

  const removeCertificate = (id: any) => {
    const filter = formData.certificates?.filter((item: any) => item !== id)
    setFormData((prev) => ({ ...prev, certificates: filter }))
  }

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    let toastID = toast.loading("Uploading...")
    try {
    e.preventDefault()
    if (e.target.files) {
      const file = e.target.files[0]
      const stored = await Storage.put(`WTX-${Math.random().toString(36).substring(2, 15)}.${file.name.split('.')[1]}`, file, { contentType: file.type });
      const url = await Storage.get(stored.key, { level: 'public' })
      const splitUrl = url.split('?')[0]
      return {type : file?.type.substring(0, file?.type.indexOf("/")) , url : splitUrl}
    }
    } catch (error) {
      toast.error("Failed to Upload.Try again !")
    }finally{toast.dismiss(toastID)}
    
  }

  async function getProductData() {
    try {
      setLoading(true)
      let res :any = await API.graphql({query : getProduct ,variables : {id }})
      const data:any = res.data.getProduct
      setAllAttributes(JSON.parse(data?.attributes || ""),)
      setFormData({
        category: data?.productCategoryId,
        subcategory: data?.productSubCategoryId,
        productName: data?.name,
        productImage: data?.image,
        imageVideos: JSON.parse(data?.images || ""),
        description: data?.description,
        keySpecification: JSON.parse(data?.attributes || ""),
        unitType: data?.unitType,
        availableQuantity: data?.stock,
        saleType: data?.unitPrice === 0 ? "saleByBulk" : "saleByQuantity",
        taxExempt: data?.taxExempt,
        actualPrice: data?.unitPrice || 0,
        discountedPrice: data?.listPrice || 0,
        certificates: JSON.parse(data?.documents || ""),
        dispatchTime: data?.leadTime
      })
      let keys = data?.keywords.map((item:any)=>{
        return {label : item,value  : item}
      })
      setKeywords(keys)
      setTierPrice(JSON.parse(data?.tierPrice))
    } catch (error) {
      console.log(error)
    }finally{setLoading(false)}
  }
 
  useEffect(() => {
      let currentSeller = JSON.parse(window.localStorage.getItem("seller") || '');
      setCurrentSellerId(currentSeller.sellerId)
    }, []);

    useEffect(() => {
     if(id){
      getProductData()
     }
    }, [id])

    useEffect(() => {
     if(formData?.category){
      let temp = [...tempSubCategory]
      temp = temp.filter((item:any) => item?.productCategory?.id.toLowerCase() === formData?.category.toLowerCase())
      setSubCategory(temp)
     }
    }, [formData?.category])

  if (loading) return <div className="d-flex justify-content-center align-items-lg-center" style={{ height: "30rem" }}>
    <div className="spinner-border primary" role="status">
    </div>
  </div>

  return (
    <div className='row'>
    <div className='col-md-8 mx-auto'>
      <div className="row mb-8">
        <div className="col-md-12">
          <div className="d-md-flex justify-content-between align-items-center">
            <div>
              <h2>{id ? "Edit" : "Add"} Product</h2>
            </div>
          </div>
        </div>
      </div>
      <form className='row' onSubmit={onSubmit}>
        <div className="row">
          <div className="col-lg-6">
            <div className="form-group pb-3">
              <label className="form-label">Category</label>
              <select className="form-control" name="category" value={formData?.category} onChange={handleChange} >
                <option value='' disabled>Select category</option>
                {category?.map((item: any) => (
                    <option key={item.id} value={item?.id}>{item?.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="col-lg-6">
            <div className="form-group pb-3">
              <label className="form-label">Subcategory</label>
              <select className="form-control" name="subcategory" value={formData?.subcategory} key={formData?.category} onChange={handleChange} >
                <option value='' disabled>Select subcategory</option>
                {subCategory?.map((item: any) => (
                    <option key={item?.id} value={item?.id}>{item?.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="col-lg-12">
            <div className="form-group pb-3">
              <label className="form-label">Product Name<span className="text-danger">*</span></label>
              <input className="form-control " type="text" name="productName" value={formData?.productName} onChange={handleChange} required />
            </div>
          </div>

          <div className="col-lg-12">
            <div className="form-group pb-3">
              <label className="form-label">Product Hero Image<span className="text-danger">*</span></label>
              <input className="form-control " type="file" name="productImage" onChange={handleChange} required={!formData?.productImage} />
            </div>
          </div>
          {formData?.productImage &&
            <div className="col-lg-12 pb-3">
              <a href={formData?.productImage } className="position-relative w-10 ">
                <img src={formData?.productImage} alt="Product Image" height={100} width={160} style={{ cursor: 'pointer', objectFit: "cover", borderRadius: 7 }}></img>
              </a>
            </div>
          }
          <div className="col-lg-12">
            <div className="form-group pb-3">
              <label className="form-label">Other Images and Videos</label>
              <input className="form-control " type="file" accept='image/*,video/*' name="imageVideos" onChange={handleChange} />
            </div>
          </div>

          <div className="col-lg-12 pb-3 d-flex flex-wrap gap-2">
            {formData?.imageVideos?.map((item: any, index: any) => (
              (item?.type === 'video') ?
                  <a href={item?.url} target='_blank' className='d-flex gap-2 mx-2 position-relative bg-light rounded-2 text-dark' key={index}>
                      <video autoPlay muted loop className='d-block ' style={{ width: '100px', height: '100px' }}>
                          <source src={item?.url} type='video/mp4' />
                      </video>
                      <i className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer" key={item?.url} onClick={() => removeImageVideos(item)}></i>
                  </a>
                  :
                  <div key={index} className='mx-2 position-relative '>
                      <div className='d-flex gap-2' >
                          <a href={item?.url} target='_blank'>
                              <img alt='product_image' src={item?.url}  height={100} width={160} style={{ cursor: 'pointer', objectFit: "cover", borderRadius: 7 }} />
                          </a>
                          <i className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer" key={item?.id} onClick={() => removeImageVideos(item)}></i>
                      </div>
                  </div>
          ))}
          </div>
          <div className="col-lg-12">
            <div className="form-group pb-3">
              <label className="form-label">Product Description<span className="text-danger">*</span></label>
              <textarea className="form-control " name="description" value={formData?.description} onChange={handleChange} required></textarea>
            </div>
          </div>
        </div>

        <div className="card p-5">
          <div className="col-lg-12">
            <label className="form-label">Key Specification</label>
            <p style={{ fontSize: '10px' }}>Product attributes are quantifiable or descriptive aspects of a product (such as, color). For example, if you were to create an attribute for color, with the values of blue, green, yellow, and so on, you may want to apply this attribute to shirts, which you sell in various colors (you can adjust a price or weight for any of existing attribute values). You can add attribute for your product using existing list of attributes, or if you need to create a new one.</p>
            <div className="row">
              <div className="col-lg-6">
                <div className="form-group pb-3">
                  <label className="form-label">Manufactured Date</label>
                  <input className="form-control" type="date" name="manufacturedDate" value={keySpecification?.manufacturedDate} onChange={onChangeKeySpecification} />
                </div>
              </div>
              <div className="col-lg-6">
                <div className="form-group pb-3">
                  <label className="form-label">Expiry Date</label>
                  <input className="form-control" type="date" name="expiryDate" value={keySpecification?.expiryDate} onChange={onChangeKeySpecification} />
                </div>
              </div>
              <div className="col-lg-6">
                <div className="form-group pb-3">
                  <label className="form-label">SKU</label>
                  <input className="form-control" type="text" name="sku" value={keySpecification?.sku} onChange={onChangeKeySpecification} />
                </div>
              </div>
              <div className="col-lg-6">
                <div className="form-group pb-3">
                  <label className="form-label">Brand</label>
                  <input className="form-control" type="text" name="brand" value={keySpecification?.brand} onChange={onChangeKeySpecification} />
                </div>
              </div>
              <div className="col-lg-6">
                <div className="form-group pb-3">
                  <label className="form-label">Storage Type</label>
                  <input className="form-control" type="text" name="storageType" value={keySpecification?.storageType} onChange={onChangeKeySpecification} />
                </div>
              </div>
              <div className="col-lg-6">
                <div className="form-group pb-3">
                  <label className="form-label">Shelf Life</label>
                  <input className="form-control" type="text" name="shelfLife" value={keySpecification?.shelfLife} onChange={onChangeKeySpecification} />
                </div>
              </div>
              <div className="col-lg-6">
                <div className="form-group pb-3">
                  <label className="form-label">Place of Origin</label>
                  <input className="form-control" type="text" name="placeOfOrigin" value={keySpecification?.placeOfOrigin} onChange={onChangeKeySpecification} />
                </div>
              </div>
              <div className="col-lg-6">
                <div className="form-group pb-3">
                  <label className="form-label">Product Type</label>
                  <input className="form-control" type="text" name="productType" value={keySpecification?.productType} onChange={onChangeKeySpecification} />
                </div>
              </div>
              <div className="col-lg-6">
                <div className="form-group pb-3">
                  <label className="form-label">Cultivation Type</label>
                  <input className="form-control" type="text" name="cultivationType" value={keySpecification?.cultivationType} onChange={onChangeKeySpecification} />
                </div>
              </div>
              <div className="col-lg-6">
                <div className="form-group pb-3">
                  <label className="form-label">Variety</label>
                  <input className="form-control" type="text" name="variety" value={keySpecification?.variety} onChange={onChangeKeySpecification} />
                </div>
              </div>
              <div className="col-lg-12">
                <div className="form-group pb-3">
                  <label className="form-label">Packing</label>
                  <input className="form-control" type="text" name="packing" value={keySpecification?.packing} onChange={onChangeKeySpecification} />
                </div>
              </div>
              {allAttributes?.length > 0 && allAttributes?.map((item: any) => (
                  <div className="col-lg-12" key={item?.key}>
                    <div className="form-group pb-3">
                      <label className="form-label me-4">{item?.key}</label><i className="bi bi-trash3 cursor-pointer" onClick={() => onDelete(item?.key)}></i>
                      <input className="form-control" type="text" name="packing" value={item?.value} onChange={onChangeKeySpecification} disabled />
                    </div>
                  </div>
              ))}
              <div className="col-lg-6">
                <div className="form-group pb-3">
                  <label className="form-label">Attribute</label>
                  <input className="form-control" type="text" name="key" value={newattributes?.key} placeholder="Eg. Color" onChange={onChangeNewAttribute} />
                </div>
              </div>
              <div className="col-lg-6">
                <div className="form-group pb-3">
                  <label className="form-label">Value</label>
                  <input className="form-control" type="text" name="value" value={newattributes?.value} placeholder="Eg. Green" onChange={onChangeNewAttribute} />
                </div>
              </div>
              <div className="d-flex justify-content-end"><button className="btn btn-dark w-auto" type="button" onClick={onSubmitNewAttribute}>Add</button></div>
            </div>
          </div>
        </div>

        <div className="col-lg-12 pt-3">
          <div className="form-group pb-3">
            <label className="form-label">Product Keywords</label>
            <CreatableSelect isMulti theme={selectColor} defaultValue={keywords} onChange={(e:any)=>setKeywords(e)}/>
          </div>
        </div>
        <h4>Trade Information</h4>
        <div className="row">
          <div className="col-lg-6">
            <div className="form-group pb-3">
              <label className="form-label">Unit type<span className="text-danger">*</span></label>
              <select className="form-control" name="unitType" value={formData?.unitType} onChange={handleChange} required  placeholder='Unit Type'>
                <option value={""} disabled>Select type</option>
                <option value={'KG'}>KG</option>
                <option value={'PACK'}>Pack</option>
              </select>
            </div>
          </div>
          <div className="col-lg-6">
            <div className="form-group pb-3">
              <label className="form-label">Available Quantity<span className="text-danger">*</span></label>
              <input className="form-control" type="text" name="availableQuantity" value={formData?.availableQuantity} onChange={handleChange} required />
            </div>
          </div>
          <div className="col-lg-6">
            <div className="form-group pb-3">
              <label className="form-label">Sale Type<span className="text-danger">*</span></label><br />
              <div className="form-check form-check-inline">
                <input disabled={id ? true : false} className="form-check-input" type="radio" name="saleType" id="saleType1" value={'saleByQuantity'}
                  checked={formData?.saleType === 'saleByQuantity' ? true : false} onChange={handleChange} />
                <label className="form-check-label" htmlFor="flexRadioDefault1">
                  Sale by quantity
                </label>
              </div>
              <div className="form-check form-check-inline">
                <input className="form-check-input" disabled={id ? true : false} type="radio" name="saleType" id="saleType2" value={'saleByBulk'} checked={formData?.saleType === 'saleByBulk' ? true : false} onChange={handleChange} />
                <label className="form-check-label" htmlFor="flexRadioDefault2">
                  Sale by bulk
                </label>
              </div>
            </div>
          </div>
          <div className="col-lg-6">
            <div className="form-group pb-3">
              <label className="form-label m-0">Tax exempt<span className="text-danger">*</span></label>
              <p className="p-0 m-0" style={{ fontSize: '10px' }}>Determines whether this product is tax exempt (tax will not be applied to this product at checkout).</p>
              <div className="form-check form-check-inline mt-2">
                <input className="form-check-input" type="radio" name="taxExempt" id="flexRadioDefault1" value='yes' onChange={handleChange}
                  checked={formData?.taxExempt === 'yes' ? true : false} />
                <label className="form-check-label" htmlFor="flexRadioDefault1">
                  Yes
                </label>
              </div>
              <div className="form-check form-check-inline">
                <input className="form-check-input" type="radio" name="taxExempt" id="flexRadioDefault2" value='no' onChange={handleChange} checked={formData?.taxExempt === 'no' ? true : false} />
                <label className="form-check-label" htmlFor="flexRadioDefault2">
                  No
                </label>
              </div>
            </div>
          </div>
          {formData?.saleType === "saleByQuantity"  ? 
          <>
           <div className="col-lg-6">
            <div className="form-group pb-3">
              <label className="form-label">Actual Price<span className="text-danger">*</span></label>
              <input className="form-control" type="number" name="actualPrice" value={formData?.actualPrice} onChange={handleChange} required />
            </div>
          </div>
          <div className="col-lg-6">
            <div className="form-group pb-3">
              <label className="form-label">Discounted Price<span className="text-danger">*</span></label>
              <input className="form-control" type="number" name="discountedPrice" value={formData?.discountedPrice} onChange={handleChange} required />
            </div>
          </div>
          </>
          : <div className='row p-2 bg-light rounded mx-2'>
              {tierPrice?.map((item: any,idx:any) => (
                <div className='row my-1' key={idx}>
                  <div className='col-md-3'>
                    <label className="form-label">Min Qty <span className="text-danger">*</span></label>
                    <input className="form-control" value={item?.minQty} onChange={(e)=>{
                      let temp = [...tierPrice]
                      tierPrice[idx].minQty = e.target.value
                      setTierPrice(temp)
                    }} required />
                  </div>
                  <div className='col-md-3'>
                    <label className="form-label">Max Qty <span className="text-danger">*</span></label>
                    <input className="form-control" type="number" value={item?.maxQty} onChange={(e)=>{
                      let temp = [...tierPrice]
                      tierPrice[idx].maxQty = e.target.value
                      setTierPrice(temp)
                    }} required />
                  </div>
                  <div className='col-md-3'>
                    <label className="form-label">Actual Price <span className="text-danger">*</span></label>
                    <input className="form-control" type="number" value={item?.actualPrice} onChange={(e)=>{
                      let temp = [...tierPrice]
                      tierPrice[idx].actualPrice = e.target.value
                      setTierPrice(temp)
                    }} required />
                  </div>
                  <div className='col-md-3'>
                    <label className="form-label">Discount Price</label>
                    <input className="form-control" type="number" value={item?.discountPrice} onChange={(e)=>{
                      let temp = [...tierPrice]
                      tierPrice[idx].discountPrice = e.target.value
                      setTierPrice(temp)
                    }} required />
                  </div>
                  {idx !== 0 && (
                    <div className='text-end text-danger cursor-pointer' onClick={()=>{
                      let temp = [...tierPrice]
                      temp = temp.filter((x: any,index:number) => idx !== index)
                      setTierPrice(temp)
                    }}>Delete</div>
                    )}
                </div>
              ))}
              <div className='text-end cursor-pointer mt-3' onClick={()=>{
                setTierPrice((prev:any)=>([...prev,{
                  minQty: "",
                  maxQty: "",
                  price: "",
                  discountPrice: "",
                }]))
              }}>Add More</div>
          </div>}
         
          <div className="col-lg-12 mt-2">
            <div className="form-group pb-3">
              <label className="form-label">Product Certificates</label>
              <input className="form-control" type="file" name="certificates" onChange={handleChange} />
            </div>
          </div>
          <div className="col-lg-12 pb-3 d-flex gap-1">
              {formData?.certificates?.map((item: any, i: any) => (
                <div key={i}>
                  {item?.type === "image" ?
                    <div className='position-relative '>
                      <a href={item?.url} target='_blank'>
                        <img alt='docx' src={item?.url} height={50} width={80} style={{ cursor: 'pointer', objectFit: "cover", borderRadius: 7 }} />
                      </a>
                      <i className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer" onClick={() => removeCertificate(item)}></i>

                    </div> :
                    <div className='position-relative '>
                      <a href={item?.url} target='_blank'>
                        <img alt='docx' src={"https://wtx-cdn.s3.amazonaws.com/img/PDF_file_icon.svg.png"} height={50} width={50} style={{ cursor: 'pointer', objectFit: "contain", borderRadius: 7 }} />
                      </a>
                      <i className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer" onClick={() => removeCertificate(item)}></i>
                    </div>}
                </div>
              ))}
          </div>
          <h4>Logistics Information</h4>
          <div className="col-lg-12">
            <div className="form-group pb-3">
              <label className="form-label">Expected Dispatch time (Hrs)<span className="text-danger">*</span></label>
              <input className="form-control" type="number" name="dispatchTime" value={formData?.dispatchTime} onChange={handleChange} required />
            </div>
          </div>
        </div>
           <button className="btn btn-dark ms-auto" disabled = {submit}>{id ? "Update" : "Add"} Product</button>   
      </form>
    </div>
    </div>

  )
}

export default CreateProductLayout

const searchProductCategories = /* GraphQL */ `query SearchProductCategories(
    $filter: SearchableProductCategoryFilterInput
    $sort: [SearchableProductCategorySortInput]
    $limit: Int
    $nextToken: String
    $from: Int
    $aggregates: [SearchableProductCategoryAggregationInput]
  ) {
    searchProductCategories(
      filter: $filter
      sort: $sort
      limit: $limit
      nextToken: $nextToken
      from: $from
      aggregates: $aggregates
    ) {
      items {
        id
        name
      }
    }
  }
  `

const searchProductSubCategories = /* GraphQL */ `query SearchProductSubCategories(
    $filter: SearchableProductSubCategoryFilterInput
    $sort: [SearchableProductSubCategorySortInput]
    $limit: Int
    $nextToken: String
    $from: Int
    $aggregates: [SearchableProductSubCategoryAggregationInput]
  ) {
    searchProductSubCategories(
      filter: $filter
      sort: $sort
      limit: $limit
      nextToken: $nextToken
      from: $from
      aggregates: $aggregates
    ) {
      items {
        id
        name
        productCategory{
          id
          name
        }
      }
    }
  }
  `

const createProduct = /* GraphQL */ `mutation CreateProduct(
    $input: CreateProductInput!
    $condition: ModelProductConditionInput
  ) {
    createProduct(input: $input, condition: $condition) {
      id
      code
      name
      description
      image
      images
      documents
      listPrice
      unitPrice
      tierPrice
      unitType
      taxCategoryId
      attributes
      weight
      active
      verified
      taxExempt
      keywords
      leadTime
      rating
      stock
      sellerId
      seller {
        id
        name
        profile
        image
        taxId
        active
        verified
        phone
        email
        website
        address
        attributes
        images
        documents
        rating
        bank
        age
        gender
        createdAt
        updatedAt
        __typename
      }
      productCategoryId
      productCategory {
        id
        productType
        name
        image
        active
        sort
        createdAt
        updatedAt
        __typename
      }
      productSubCategoryId
      productSubCategory {
        id
        name
        image
        active
        sort
        productCategoryId
        createdAt
        updatedAt
        __typename
      }
      feedbacks {
        nextToken
        __typename
      }
      createdAt
      updatedAt
      __typename
    }
  }
  `

const getProduct = /* GraphQL */ `query GetProduct($id: ID!) {
    getProduct(id: $id) {
      id
      code
      name
      description
      image
      images
      documents
      listPrice
      unitPrice
      tierPrice
      unitType
      taxCategoryId
      attributes
      weight
      active
      verified
      taxExempt
      keywords
      leadTime
      rating
      stock
      sellerId
      seller {
        id
        name
      }
      productCategoryId
      productCategory {
        id
        productType
        name
        image
        active
        sort
      }
      productSubCategoryId
      productSubCategory {
        id
        name
        image
        active
        sort
        productCategoryId
        createdAt
      }
      createdAt
      updatedAt
      __typename
    }
  }
  ` 

const updateProduct = /* GraphQL */ `mutation UpdateProduct(
    $input: UpdateProductInput!
    $condition: ModelProductConditionInput
  ) {
    updateProduct(input: $input, condition: $condition) {
      id
    }
  }
  ` 