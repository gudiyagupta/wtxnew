import React from "react";
import AiSearchBar from "../ai-searchbar/searcbBar";

const HeroContent = () => {
    return (
        <div className="position-absolute hero-section-text text-center text-white p-4 w-100">
            {/* Title */}
            <h1 className="fw-bold text-white text-start w-100 w-md-40 display-4 mb-8">
                Connecting the World’s Food Supply Chain
            </h1>

            <div className="position-relative ai-search-bar-width mb-8">
                <AiSearchBar />
            </div>

            {/* Feature Highlights */}
            <div className="d-flex justify-content-start w-100 w-md-60 text-white hero-section-text-size gap-4 flex-wrap">
                <div className="w-30 w-lg-20 text-start pe-8 hero-border-right hero-title-sec">Trade only with trusted and authenticated suppliers.</div>
                <div className="w-30 w-lg-20 text-start pe-8 hero-border-right hero-title-sec">Protect every transaction with safe digital payments.</div>
                <div className="w-30 w-lg-20 text-start hero-title-sec ">Get your goods delivered on time, every time.</div>
            </div>
        </div>
    );
};

export default HeroContent;
