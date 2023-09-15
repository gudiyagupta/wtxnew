"use client"
/* eslint-disable */
import { toast } from 'react-toastify';
import Header from '../../../../libs/shared/ui/src/components/header/header';
import Layout from '../../components/layout/layout';
import styles from './page.module.css';
import { useState,FormEvent, ChangeEvent } from 'react';
import { API, Amplify, Storage } from 'aws-amplify';

export interface ProfileProps {}

function Profile(props: ProfileProps) {
  const [profileImage, setProfileImage]=useState<string>()
  const [error, setError]=useState<string>("")
  const [profileName,setProfileName]=useState<string>("");
  const [phoneNumber, setPhoneNumber]=useState("");
  const [companyName, setCompanyName]=useState("");
  const [email, setEmail]=useState("")
  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    try {
      const file = e.target.files?.[0];
      const maxSize = 5 * 1024 * 1024; // 5MB in bytes
      if (file && file.size > maxSize) {
        setError("Image size should be less than 5MB")
        toast.error("Add an image less than 5MB")
        return;
      }
      const result = await Storage.put(
        Math.random().toString(36).substring(2, 15) +
        "." +
        file?.type.substring(file?.type.indexOf("/")).substring(1),
        file,
        {
          contentType: file?.type,
        }
      );
      const res = await Storage.get(result.key);
      setProfileImage(res.substring(0, res.indexOf("?")));
      setError("")
    } catch (err) {
      console.error(err);
    }
  }
  async function handleUserUpdate(e: FormEvent) {
  e.preventDefault();
  console.log("Profile Name:", profileName, "Phone NUmber:", phoneNumber, "Email:", email, "Company Name:", companyName);
  
  }
  return (
    <Layout>
      <div className={styles['container']}>
        <Header heading='Profile'/>
        <div className="row ">
        <div className="col-lg-12 col-12">
            {/* card */}
            <div className="card mb-6 shadow border-0">
              {/* card body */}
              <form onSubmit={handleUserUpdate}>
              <div className="card-body p-6 ">
                <h4 className="mb-5 h5">Profile Image</h4>
                <div className="mb-4 d-flex">
                  <div className="position-relative">
                    <img className="image  icon-shape icon-xxxl bg-light rounded-4" src={profileImage} alt="Image" />
                    <div className="file-upload position-absolute end-0 top-0 mt-n2 me-n1">
                      <input type="file" className="file-input " onChange={handleFileSelect} />
                      <span className="icon-shape icon-sm rounded-circle bg-white">
                        <svg xmlns="http://www.w3.org/2000/svg" width={12} height={12} fill="currentColor" className="bi bi-pencil-fill text-muted" viewBox="0 0 16 16">
                          <path d="M12.854.146a.5.5 0 0 0-.707 0L10.5 1.793 14.207 5.5l1.647-1.646a.5.5 0 0 0 0-.708l-3-3zm.646 6.061L9.793 2.5 3.293 9H3.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.207l6.5-6.5zm-7.468 7.468A.5.5 0 0 1 6 13.5V13h-.5a.5.5 0 0 1-.5-.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.5-.5V10h-.5a.499.499 0 0 1-.175-.032l-.179.178a.5.5 0 0 0-.11.168l-2 5a.5.5 0 0 0 .65.65l5-2a.5.5 0 0 0 .168-.11l.178-.178z" />
                        </svg>
                      </span>
                    </div>
                  </div>
                </div>
                <h4 className="mb-4 h5 mt-5">Profile Information</h4>
                <div className="row">
                  <div className="mb-3 col-lg-6">
                    <label className="form-label">Full Name</label>
                    <input type="text" className="form-control" placeholder="Full Name" required onChange={(e)=> setProfileName(e.target.value)}/>
                  </div>
                  <div className="mb-3 col-lg-6">
                  <label className="form-label">Company Name</label>
                    <input type="text" className="form-control" placeholder="Company Name" onChange={(e)=> setProfileName(e.target.value)}/>
                  </div>
                  <div className="mb-6 col-lg-12">
                    <label className="form-label">Phone number</label>
                    <input type="number" className="form-control" placeholder="Enter Phone number With Countrty Code" required onChange={(e)=>setPhoneNumber(e.target.value)} />
                  </div>
                  <div className="mb-6 col-lg-12">
                    <label className="form-label">Email</label>
                    <input type="email" className="form-control" placeholder="Enter Email" required onChange={(e)=>setEmail(e.target.value)} />
                  </div>
                  <div>
                  </div>
                  {/* input */}
                  <div className="col-lg-12">
                    <button className="btn btn-primary">
                      Update
                    </button>
                  </div>
                </div>
              </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </Layout>
    
  );
}

export default Profile;
