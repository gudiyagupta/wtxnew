"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";

import Logo from "../../../assets/wtx-logo.png"; // Replace with your logo
import QR from "../../../assets/qr.png"; // Replace with your QR code
import NftCardFliped from "../../(todo)/nft-card-2/page";

export default function ProductDetailsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("product-details");

  return (
    <div className="container py-4">
      {/* Back Button */}
      <button className="btn btn-link mb-3" onClick={() => router.back()}>
        &lt; Back
      </button>

      {/* Content Row */}
      <div className="row">
        {/* Left Side: NFT Card */}
        <div className="col-md-6 d-flex justify-content-start">
          <div className="nft-card-wrapper">
            <NftCardFliped />
          </div>
        </div>

        {/* Right Side: Product Info */}
        <div className="col-md-6 d-flex justify-content-center align-items-start">
          <div className="border p-4 text-center rounded shadow-sm" style={{ width: "350px" }}>
            <h5>Chocolate Chip NFT Card</h5>
            <p>QTY: 100KG</p>
            <p>Price: $30.00</p>
            <button className="btn btn-primary mt-3">Buy Now</button>
          </div>
        </div>
      </div>

      {/* Tabs Section */}
      <ul className="nav nav-tabs mt-4" role="tablist">
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === "product-details" ? "active" : ""}`}
            onClick={() => setActiveTab("product-details")}
          >
            Product Details
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === "buyer-info" ? "active" : ""}`}
            onClick={() => setActiveTab("buyer-info")}
          >
            Buyer Info
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === "reviews" ? "active" : ""}`}
            onClick={() => setActiveTab("reviews")}
          >
            Reviews
          </button>
        </li>
      </ul>

      <div className="tab-content mt-3">
        {/* Product Details Tab */}
        {activeTab === "product-details" && (
          <div className="tab-pane fade show active">
            <h6>Product Details</h6>
            <table className="table">
              <tbody>
                <tr>
                  <td>HSN Code</td>
                  <td>252426272829</td>
                </tr>
                <tr>
                  <td>Category</td>
                  <td>Vegetables</td>
                </tr>
                <tr>
                  <td>Sub Category</td>
                  <td>Organic Fruits</td>
                </tr>
                <tr>
                  <td>Manufactured Date</td>
                  <td>2024-11-27</td>
                </tr>
                <tr>
                  <td>Expiry Date</td>
                  <td>2025-01-01</td>
                </tr>
                <tr>
                  <td>SKU</td>
                  <td>N/A</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {/* Buyer Info Tab */}
        {activeTab === "buyer-info" && (
          <div className="tab-pane fade show active">
            <p>Buyer information will be displayed here.</p>
          </div>
        )}

        {/* Reviews Tab */}
        {activeTab === "reviews" && (
          <div className="tab-pane fade show active">
            <p>Reviews will be displayed here.</p>
          </div>
        )}
      </div>
    </div>
  );
}
