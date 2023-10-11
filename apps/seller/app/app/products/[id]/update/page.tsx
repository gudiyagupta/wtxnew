"use client"
import { API, Storage } from "aws-amplify";
import { GraphQLQuery } from '@aws-amplify/api';
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import {Spinner} from "@wtx/shared/ui";
import AdminLayout from "apps/seller/components/admin-layout/admin-layout";

const customGetProduct = /* GraphQL */ `
    query GetProduct($id: ID!) {
      getProduct(id: $id) {
        id
        name
        description
        image
        images
        documents
        listPrice
        unitPrice
        tierPrice
        unitType
        attributes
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
        }
        createdAt
        productCategoryId
        productCategory {
          id
          productType
          name
          image
          active
        }
        productSubCategoryId
        productSubCategory {
          id
          name
          image
          active
          productCategoryId
        }
      }
    }
  `;

const updateProduct = /* GraphQL */ `
    mutation UpdateProduct(
      $input: UpdateProductInput!
      $condition: ModelProductConditionInput
    ) {
      updateProduct(input: $input, condition: $condition) {
        id
        name
        description
        image
        images
        documents
        listPrice
        unitPrice
        tierPrice
        unitType
        attributes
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
        }
        createdAt
        productCategoryId
        productCategory {
          id
          productType
          name
          image
          active
        }
        productSubCategoryId
        productSubCategory {
          id
          name
          image
          active
          productCategoryId
        }
      }
    }
  `;

interface CommonData {
    id: string,
    name: string | null
    description: string | null
    image: string | null
    images: string | null
    documents: string | null
    listPrice: number | null
    unitPrice: number | null
    tierPrice: number | null
    unitType: number | null
    attributes: string | null
    active: boolean | null
    verified: boolean | null
    taxExempt: number | null
    keywords: string[]
    leadTime: string | null
    rating: number | null
    stock: string | null
    sellerId: string | null
    seller: {
        id: string | null
        name: string | null
        profile: string | null
        image: string | null
        taxId: string | null
        active: boolean | null
        verified: boolean | null
        phone: string | null
        email: string | null
        website: string | null
        address: string | null
        attributes: string | null
        images: string | null
        documents: string | null
        rating: number | null
        bank: string | null
    }
    productCategoryId: string | null
    productCategory: {
        id: string | null
        productType: string | null
        name: string | null
        image: string | null
        active: boolean | null
    }
    productSubCategoryId: string | null
    productSubCategory: {
        id: string | null
        name: string | null
        image: string | null
        active: boolean | null
        productCategoryId: string | null
    }
}

interface ProductProps {
    getProduct: CommonData
}

interface UpdateProductProps {
    updateProduct: CommonData
}

type FilesProps = {
    url: string
    type: string
}[]

interface KeySpecificationProps {
    id: string | null
    name: string | null
    type: string | null
    value: string | null
}

const UpdateProduct = () => {
    const params = useParams()

    const [productImage, setProductImage] = useState<string>('')
    const [product, setProduct] = useState<CommonData | null>()
    const [files, setFiles] = useState<FilesProps | null>()
    const [spinner, showSpinner] = useState<boolean>(false)

    useEffect(() => {
        handleGetProduct()
    }, [])

    const handleGetProduct = async () => {
        try {
            let productData = await API.graphql<GraphQLQuery<ProductProps>>({
                query: customGetProduct,
                variables: {
                    id: params?.id
                }
            })
            setProduct(productData?.data?.getProduct)
            setProductImage(productData?.data?.getProduct?.image ? productData?.data?.getProduct?.image : '')
            setFiles(productData?.data?.getProduct?.images ? JSON.parse(productData?.data?.getProduct?.images) : null)
        } catch (err) {
            showSpinner(false)
        }
    }

    const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>, name: string) => {
        const file = e.target.files?.[0];
        if (name === 'image') {
            if (file) {
                const stored = await Storage.put(`buckler-${Math.random().toString(36).substring(2, 15)}.${file.name.split('.')[1]}`, file, { contentType: file.type });
                const url = await Storage.get(stored.key, { level: 'public' });
                const ImageUrl = url.split('?')[0];

                if (ImageUrl) {
                    const event = { target: { name: name || '', value: ImageUrl } };
                    setProductImage(event.target.value);
                }
            }
        }
    }

    const handleFilesUpload = async (e: React.ChangeEvent<HTMLInputElement>, state: any, setState: any) => {
        const file = e.target.files?.[0];
        if (file) {
            await Storage.put(
                Math.random().toString(36).substring(2, 15) +
                "." +
                file?.type.substring(file?.type.indexOf("/")).substring(1),
                file,
                {
                    contentType: file?.type,
                }
            )
                .then((result) => {
                    Storage.get(result.key)
                        .then((res) => {
                            let temp1 = [...state];
                            let temp: any = {};
                            temp.id = result.key;
                            temp.name = result.key;
                            temp.type = file?.type.substring(0, file?.type.indexOf("/"));
                            temp.url = res.substring(0, res.indexOf("?"));
                            temp1.push(temp);
                            setState(temp1);
                        })
                })
        }
    }


    return (
        <AdminLayout>
            <div className='container'>
                <div className="row mb-8">
                    <div className="col-md-12">
                        <div className="d-md-flex justify-content-between align-items-center">
                            <div>
                                <h2>Edit Product</h2>
                            </div>
                            <div>
                                <a href='/products' className='btn btn-primary'>
                                    Back
                                </a>
                            </div>
                        </div>
                        <hr className="p-0 m-0 my-3" />
                        <Spinner show={spinner}>
                            <div className="card p-3">
                                <div className="card-body">
                                    <form>
                                        <div className="row">
                                            <div className="col-lg-6">
                                                <div className='form-label'>
                                                    Category<span className='text-danger'> *</span>
                                                </div>
                                                <input className='form-control' type='text' name='name' placeholder='e.g. John Doe'
                                                    value={product?.productCategory?.name ? product?.productCategory?.name : ''} disabled />
                                            </div>
                                            <div className="col-lg-6">
                                                <div className='form-label'>
                                                    Sub Category<span className='text-danger'> *</span>
                                                </div>
                                                <input className='form-control' type='text' name='name' placeholder='e.g. John Doe'
                                                    value={product?.productSubCategory?.name ? product?.productSubCategory?.name : ''} disabled />
                                            </div>
                                        </div>
                                        <div className="pt-3">
                                            <div className='form-label'>
                                                Product Name<span className='text-danger'> *</span>
                                            </div>
                                            <input className='signup-input' type='text' name='name' placeholder='e.g. John Doe'
                                                value={product?.name ? product?.name : ''} />
                                        </div>
                                        <div className="pt-3">
                                            <div className='form-group mt-3'>
                                                <div className='form-label'><b> Product Hero Image <span className="text-danger">*</span></b></div>
                                                <div>
                                                    <div className="d-flex align-items-center">
                                                        <input
                                                            type="file"
                                                            accept=".jpg, .jpeg, .png"
                                                            onChange={(e) => handleUploadImage(e, 'image')}
                                                        />
                                                        <img src={productImage} alt="heroImg" width="60px" />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="pt-5">
                                            <div className='form-label'><b>Other Images and Videos <span className="text-danger">*</span></b></div>
                                            <div className="pt-2">
                                                <div className="d-flex align-items-center gap-2">
                                                    {
                                                        product?.images && JSON.parse(product?.images).length < 6 && (
                                                            <>
                                                                <div className="img-upload">
                                                                    <div className="card bg-light">
                                                                        <div className="card-body d-flex align-items-center">
                                                                            <label htmlFor="image" className="fs-3">
                                                                                <i className="bi bi-cloud-upload" />
                                                                                <input
                                                                                    type="file"
                                                                                    accept=".jpg, .jpeg, .png"
                                                                                    hidden
                                                                                    id="image"
                                                                                    onChange={(e) => handleFilesUpload(e, files ? files : null, setFiles)}
                                                                                />
                                                                            </label>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </>
                                                        )}
                                                    {files?.length !== 0 &&
                                                        files?.map((item, index) => (
                                                            <div
                                                                key={index}
                                                                style={{
                                                                    padding: ".4rem",
                                                                    display: "flex",
                                                                    borderRadius: ".4rem",
                                                                    marginBottom: ".1rem",
                                                                    position: "relative",
                                                                }}
                                                            >
                                                                <div key={index} style={{ height: "100%" }}>
                                                                    {item?.type == "video" ? (
                                                                        <video width={100} height={100} autoPlay muted>
                                                                            <source src={item?.url} />{" "}
                                                                        </video>
                                                                    ) : (
                                                                        <img
                                                                            src={item?.url}
                                                                            alt="prod images"
                                                                            width="100px"
                                                                            height="90px"
                                                                            style={{
                                                                                objectFit: "cover",
                                                                                borderRadius: ".6rem",
                                                                            }}
                                                                        />
                                                                    )}
                                                                </div>
                                                                <span className="fs-4 img-cross">
                                                                    <i className="bi bi-x-circle" onClick={() => {
                                                                        let temp = files.filter((item, i) => i !== index);
                                                                        setFiles(temp);
                                                                    }}></i>
                                                                </span>
                                                            </div>
                                                        ))}
                                                </div>
                                            </div>
                                        </div>
                                    </form>
                                    <div className="pt-4">
                                        <label htmlFor="description" className="form-label">
                                            Product Description <span className="text-danger">*</span>
                                        </label>
                                        <textarea className="form-control" aria-label="With textarea" required
                                            value={product?.description ? product?.description : ""}
                                            id='description'
                                            rows={10}
                                            onChange={(e) => {
                                                let temp: any = { ...product };
                                                temp.description = e.target.value;
                                                temp.id = product?.id || '';
                                                setProduct(temp);
                                            }}></textarea>
                                    </div>
                                    <div className="border mt-4 rounded">
                                        <div className="p-3">
                                            <h6 className="pt-3">Key Specification</h6>
                                            <p
                                                style={{
                                                    fontSize: ".8rem",
                                                    color: "lightgray",
                                                    marginTop: ".5rem",
                                                    wordWrap: 'inherit'
                                                }}>
                                                Product attributes are quantifiable or descriptive aspects of a
                                                product (such as, color). For example, if you were to create an
                                                attribute for color, with the values of blue, green, yellow, and
                                                so on, you may want to apply this attribute to shirts, which you
                                                sell in various colors (you can adjust a price or weight for any
                                                of existing attribute values). You can add attribute for your
                                                product using existing list of attributes, or if you need to
                                                create a new one
                                            </p>
                                            {
                                                product?.attributes && JSON.parse(product?.attributes || '').map((data: KeySpecificationProps, index: number) => (
                                                    <>
                                                        <div className="row py-2">
                                                            <div className="col-lg-6">
                                                                <input className='form-control' type='text' name='name' placeholder='e.g. John Doe'
                                                                    value={data?.name || ''} disabled />
                                                            </div>
                                                            {
                                                                data?.type === 'date' ?
                                                                    <div>

                                                                    </div>
                                                                    :
                                                                    <div className="col-lg-6">
                                                                        <input className='form-control' type='text' name='name' placeholder='e.g. John Doe'
                                                                            defaultValue={data?.value || ''} />
                                                                    </div>
                                                            }

                                                        </div>
                                                    </>
                                                ))
                                            }
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Spinner>
                    </div>
                </div>
            </div>
        </AdminLayout>
    )
}

export default UpdateProduct