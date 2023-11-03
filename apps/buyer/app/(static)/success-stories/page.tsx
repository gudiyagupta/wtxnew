"use client"
/* eslint-disable*/

import PublicLayout from "apps/buyer/components/PublicLayout/PublicLayout";
import data from "../../../data/success-stories.json"
import SuccessCard from "apps/buyer/components/success-card/success-card";
function SuccessStories() {
  return (
    <PublicLayout>
      <div className="position-relative">
        <img src="/img/success-banner.jpg" className="w-100" height={300} />
        <div className="position-absolute" style={{ top: "50%", left: "50%", transform: 'translate(-50%, -50%)' }}>
          <h1 className="text-white">Success Stories</h1>
        </div>
      </div>
      <div className="container-fluid py-12">
        <div className="container">
          <div className="row grid-3">
            { data.map((card,index)=>
            (
              <SuccessCard image={card.imageSrc} category={card.category} heading={card.title} text={card.description} key={index}/>
            ))
    
            }
          </div>
        </div>
      </div>
    </PublicLayout>

  );
}

export default SuccessStories;
