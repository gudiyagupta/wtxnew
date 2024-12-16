"use client";
import React, { useState } from "react";
import "./styles.css"; // Import the CSS file
import NftCard from "../../(todo)/nft-card/page";


const ListOrder = () => {
  const [showPopup, setShowPopup] = useState(false); // State to control popup visibility
  const [selectedOrder, setSelectedOrder] = useState("");
  const [formData, setFormData] = useState({
    productName: "",
    category: "",
    subcategory: "",
    productDescription: "",
    unit: "",
    sku: "",
    brand: "",
    productType: "",
    shelfLife: "",
    variety: "",
  });
 
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleContinueClick = () => {
    setShowPopup(true); 
  };

  const handleClosePopup = () => {
    setShowPopup(false); 
  };

  return (
    <div className="container-1">
      <div className="form-wrapper">
        <h1 className="form-title">List Your Order</h1>

        <div className="form-container">
          {/* Form Section */}
          <div>
            {/* Dropdown Section */}
            <div className="form-group">
              <label>Select Order</label>
              <select
                value={selectedOrder}
                onChange={(e) => setSelectedOrder(e.target.value)}
              >
                <option value="">Select an order</option>
                <option value="2501">Order-2501</option>
                <option value="2503">Order-2503</option>
                <option value="2504">Order-2504</option>
              </select>
            </div>
                 
        
            {/* Form Inputs */}
            <div className="form-section">
              <div className="form-group">
                <label>Product Name</label>
                <input
                  type="text"
                  name="productName"
                  value={formData.productName}
                  onChange={handleInputChange}
                />
              </div>
              <div className="form-group">
                <label>Category</label>
                <input
                  type="text"
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                />
              </div>
              <div className="form-group">
                <label>Subcategory</label>
                <input
                  type="text"
                  name="subcategory"
                  value={formData.subcategory}
                  onChange={handleInputChange}
                />
              </div>
          
              <div className="form-group">
                <label>Product Description</label>
                <textarea
                  name="productDescription"
                  value={formData.productDescription}
                  onChange={handleInputChange}
                ></textarea>
              </div>
            </div>
           
            <h2 className="form-title">Basic Information</h2>
            <div className="form-section">
              <div className="form-group">
                <label>Unit</label>
                <input
                  type="text"
                  name="unit"
                  value={formData.unit}
                  onChange={handleInputChange}
                />
              </div>
              <div className="form-group">
                <label>SKU</label>
                <input
                  type="text"
                  name="sku"
                  value={formData.sku}
                  onChange={handleInputChange}
                />
              </div>
              <div className="form-group">
                <label>Brand</label>
                <input
                  type="text"
                  name="brand"
                  value={formData.brand}
                  onChange={handleInputChange}
                />
              </div>
              <div className="form-group">
                <label>Product Type</label>
                <input
                  type="text"
                  name="productType"
                  value={formData.productType}
                  onChange={handleInputChange}
                />
              </div>
              <div className="form-group">
                <label>Shelf Life</label>
                <input
                  type="text"
                  name="shelfLife"
                  value={formData.shelfLife}
                  onChange={handleInputChange}
                />
              </div>
              <div className="form-group">
                <label>Variety</label>
                <input
                  type="text"
                  name="variety"
                  value={formData.variety}
                  onChange={handleInputChange}
                />
              </div>
            </div>

          

            {/* Submit Button */}
            <div className="submit-button">
              <button className="button" onClick={handleContinueClick}>
                Continue With Listing
              </button>
            </div>
            <div className="nft-card-wrapper">
          <NftCard />
        </div>
          </div>
        </div>
      </div>
      
     
    
          
      {/* Popup Modal */}
      {showPopup && (
        <div className="popup-overlay">
          <div className="popup">
            <button className="popup-back" onClick={handleClosePopup}>
              ↩ Back
            </button>
            <h2 className="popup-title">List your Order</h2>
            <div className="popup-content">
              <p>Select Method for Listing</p>
              <label>
                <input
                  type="radio"
                  name="listingMethod"
                  value="auction"
                  // onChange={(e) => setSelectedMethod(e.target.value)}
                />
                List on Auction
              </label>
              <label>
                <input
                  type="radio"
                  name="listingMethod"
                  value="fixed"
                  // onChange={(e) => setSelectedMethod(e.target.value)}
                />
                List on Fixed Price
              </label>
              <button className="popup-button">Add Details</button>
            </div>
         
          </div>
        </div>
      )}
    </div>
  );
};

export default ListOrder;
