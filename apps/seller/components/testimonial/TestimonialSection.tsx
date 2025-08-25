import React from 'react';

import { Testimonial } from './Testimonial';
import './testimonial.css';

interface TestimonialSectionProps {
  title: string;
}

export const TestimonialSection: React.FC<TestimonialSectionProps> = ({
  title,
}) => {
  // Sample data for multiple testimonials
  const testimonials = [
    {
      id: 1,
      quote:
        "MGS Accessories was in the red before we joined worldtradex.com Sales were very slow. Now, we have the opposite problem. We're so busy we can't keep up!",
      authorName: 'Rashee Gupta',
      authorRole: 'Founder',
      authorImage:
        'https://cdn.builder.io/api/v1/image/assets/TEMP/2b8eee1766801df92052e260be5406902dedca9d?placeholderIfAbsent=true',
      companyName: 'MGS Accessories',
      country: 'United States',
      countryFlag:
        'https://cdn.builder.io/api/v1/image/assets/TEMP/54a0de3787fbb08a03d8cd3e5c099fe5fd468f4a?placeholderIfAbsent=true',
      productImage:
        'https://cdn.builder.io/api/v1/image/assets/TEMP/c2682937735365c68552f8dc1d96eaae68ab4f78?placeholderIfAbsent=true',
    },
    {
      id: 2,
      quote:
        "We've seen a 300% increase in our sales after joining World TradeX. The platform made it easy to connect with international buyers.",
      authorName: 'Michael Chen',
      authorRole: 'CEO',
      authorImage:
        'https://cdn.builder.io/api/v1/image/assets/TEMP/2b8eee1766801df92052e260be5406902dedca9d?placeholderIfAbsent=true',
      companyName: 'Global Tech',
      country: 'Canada',
      countryFlag:
        'https://cdn.builder.io/api/v1/image/assets/TEMP/54a0de3787fbb08a03d8cd3e5c099fe5fd468f4a?placeholderIfAbsent=true',
      productImage:
        'https://cdn.builder.io/api/v1/image/assets/TEMP/c2682937735365c68552f8dc1d96eaae68ab4f78?placeholderIfAbsent=true',
    },
    {
      id: 3,
      quote:
        'The dedicated support team at World TradeX helped us navigate international trade regulations with ease.',
      authorName: 'Sophia Wang',
      authorRole: 'Operations Director',
      authorImage:
        'https://cdn.builder.io/api/v1/image/assets/TEMP/2b8eee1766801df92052e260be5406902dedca9d?placeholderIfAbsent=true',
      companyName: 'EcoTrade',
      country: 'Germany',
      countryFlag:
        'https://cdn.builder.io/api/v1/image/assets/TEMP/54a0de3787fbb08a03d8cd3e5c099fe5fd468f4a?placeholderIfAbsent=true',
      productImage:
        'https://cdn.builder.io/api/v1/image/assets/TEMP/c2682937735365c68552f8dc1d96eaae68ab4f78?placeholderIfAbsent=true',
    },
    {
      id: 4,
      quote:
        'World TradeX simplified our international purchasing process and saved us time and money.',
      authorName: 'James Wilson',
      authorRole: 'Procurement Manager',
      authorImage:
        'https://cdn.builder.io/api/v1/image/assets/TEMP/2b8eee1766801df92052e260be5406902dedca9d?placeholderIfAbsent=true',
      companyName: 'Wilson Imports',
      country: 'Australia',
      countryFlag:
        'https://cdn.builder.io/api/v1/image/assets/TEMP/54a0de3787fbb08a03d8cd3e5c099fe5fd468f4a?placeholderIfAbsent=true',
      productImage:
        'https://cdn.builder.io/api/v1/image/assets/TEMP/c2682937735365c68552f8dc1d96eaae68ab4f78?placeholderIfAbsent=true',
    },
  ];

  return (
    <div className="testimonial-section">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-10">
            <h2 className="testimonial-title text-center mb-5">{title}</h2>

            <div
              id="testimonialCarousel"
              className="carousel slide testimonial-carousel mt-12"
              data-bs-ride="carousel"
            >
              <div className="carousel-inner">
                {testimonials.map((testimonial, index) => (
                  <div
                    className={`carousel-item ${index === 0 ? 'active' : ''}`}
                    key={testimonial.id}
                  >
                    <Testimonial
                      quote={testimonial.quote}
                      authorName={testimonial.authorName}
                      authorRole={testimonial.authorRole}
                      authorImage={testimonial.authorImage}
                      companyName={testimonial.companyName}
                      country={testimonial.country}
                      countryFlag={testimonial.countryFlag}
                      productImage={testimonial.productImage}
                    />
                  </div>
                ))}
              </div>
              <div className="carousel-indicators">
                {testimonials.map((_, index) => (
                  <button
                    key={index}
                    type="button"
                    data-bs-target="#testimonialCarousel"
                    data-bs-slide-to={index}
                    className={index === 0 ? 'active' : ''}
                    aria-current={index === 0 ? 'true' : 'false'}
                    aria-label={`Slide ${index + 1}`}
                  ></button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
