'use client';

import React from 'react'
import { Authenticator } from '@aws-amplify/ui-react';
import { useDispatch } from 'react-redux';



const Settings = () => {
  const dispatch = useDispatch()

  return (
    <div className='container  mt-5'>
        <div className="pe-lg-14">
            <h5 className="mb-4">Password</h5>
            <form className=" row row-cols-1 row-cols-lg-2">
            <div className="mb-3 col">
                <label className="form-label">New Password</label>
                <input type="password" className="form-control" placeholder="**********" />
            </div>
            <div className="mb-3 col">
                <label className="form-label">Current Password</label>
                <input type="password" className="form-control" placeholder="**********" />
            </div>
            <div className="col-12">
                <p className="mb-4">Can’t remember your current password?<a href="#"> Reset your password.</a></p>
                <a href="#" className="btn btn-dark">Save Password</a>
            </div>
            </form>
        </div>
    </div>
  )
}

export default Settings