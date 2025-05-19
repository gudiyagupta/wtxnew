
import React from "react";

// import {
//   Carousel,
//   CarouselContent,
//   CarouselItem,
//   CarouselNext,
//   CarouselPrevious,
// } from "@/components/ui/carousel";
import { TestimonialCard } from "../cards/testimonial-card";

export const TestimonialSection: React.FC = () => {
  const testimonials = [
    {
      id: 1,
      quote: "MGS Accessories was in the red before we joined worldtradex.com Sales were very slow. Now, we have the opposite problem. We're so busy we can't keep up!",
      profileImage: "/data/w-stories.png",
      name: "Rashee Gupta",
      role: "Founder",
      companyName: "MGS Accessories",
      countryFlag: "https://cdn.builder.io/api/v1/image/assets/TEMP/d91734e4dd59d42131e465f2f2ecf8e335d9fc5a",
      country: "United States",
      testimonialImage: "/data/w-stories.png",
    },
    // {
    //   id: 2,
    //   quote: "After joining worldtradex.com, our business has seen remarkable growth. The platform's global reach has helped us connect with customers worldwide.",
    //   profileImage: "https://images.unsplash.com/photo-1649972904349-6e44c42644a7",
    //   name: "Sarah Johnson",
    //   role: "CEO",
    //   companyName: "TechPro Solutions",
    //   countryFlag: "https://cdn.builder.io/api/v1/image/assets/TEMP/d91734e4dd59d42131e465f2f2ecf8e335d9fc5a",
    //   country: "Canada",
    //   testimonialImage: "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b",
    // },
    // {
    //   id: 3,
    //   quote: "The tools and support provided by worldtradex.com have been invaluable. We've doubled our sales in just six months since joining the platform.",
    //   profileImage: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158",
    //   name: "David Chen",
    //   role: "Director",
    //   companyName: "Global Imports",
    //   countryFlag: "https://cdn.builder.io/api/v1/image/assets/TEMP/d91734e4dd59d42131e465f2f2ecf8e335d9fc5a",
    //   country: "Singapore",
    //   testimonialImage: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158",
    // },
    // {
    //   id: 4,
    //   quote: "Worldtradex.com transformed our small business into an international brand. Their platform is user-friendly and the customer service is exceptional.",
    //   profileImage: "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b",
    //   name: "Maria Rodriguez",
    //   role: "Owner",
    //   companyName: "Artisan Crafts",
    //   countryFlag: "https://cdn.builder.io/api/v1/image/assets/TEMP/d91734e4dd59d42131e465f2f2ecf8e335d9fc5a",
    //   country: "Mexico",
    //   testimonialImage: "https://images.unsplash.com/photo-1649972904349-6e44c42644a7",
    // },
  ];

  return (
    <section className="container-fluid bg-white py-5">
      <div className="row justify-content-center">
        <div className="col-md-10 col-lg-8 text-center mb-5">
          <h2 className="fw-bold fs-1 text-dark">
            Hear from successful worldtradex.com sellers
          </h2>
        </div>
      </div>
      
      <div className="row justify-content-center">
        <div className="col-md-10 col-lg-8">
          {/* <Carousel className="w-full">
            <CarouselContent> */}
              {testimonials.map((testimonial) => (
                // <CarouselItem key={testimonial.id}>
                  <TestimonialCard
                    quote={testimonial.quote}
                    profileImage={testimonial.profileImage}
                    name={testimonial.name}
                    role={testimonial.role}
                    companyName={testimonial.companyName}
                    countryFlag={testimonial.countryFlag}
                    country={testimonial.country}
                    testimonialImage={testimonial.testimonialImage}
                  />
                // </CarouselItem>
              ))}
            {/* </CarouselContent> */}
            <div className="flex items-center justify-center mt-4">
              {/* <CarouselPrevious className="relative translate-y-0 left-0 mx-2" />
              <CarouselNext className="relative translate-y-0 right-0 mx-2" /> */}
            </div>
          {/* </Carousel> */}
        </div>
      </div>
    </section>
  );
};