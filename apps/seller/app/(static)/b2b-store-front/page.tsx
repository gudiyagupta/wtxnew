'use client';
import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: `Online Store Front - ${PAGE_TITLE}`,
  description: '',
};

import React, { useState, useRef } from 'react';
import { ScrollArea } from '@radix-ui/react-scroll-area';

import '../../../components/store-front/storefront.css';
import { HeroSection } from 'apps/seller/components/Page-component/hero-section';
import { BULB_ICON, STORE_FRONT_COVER } from 'apps/seller/assets';
import { StoreFrontSidebar } from 'apps/seller/components/store-front/StoreFrontSidebar';
import { ContentSection } from 'apps/seller/components/store-front/ContentSection';
import { StoreFrontSection } from 'apps/seller/components/store-front/StoreFrontSection';
import { InfoBox } from 'apps/seller/components/store-front/InfoBox';

const sections = [
  {
    id: 'what-is-it',
    title: 'What is it?',
    items: ['Customizable', 'Searchable', 'Scalable'],
  },
  {
    id: 'why-use-it',
    title: 'Why Use It?',
    items: ['Boost Visibility', 'Expand Your Reach', 'Mobile-Friendly'],
  },
  {
    id: 'how-to-set-up',
    title: 'How to Set Up',
    items: [
      'Customize Your Minisite',
      'Create a Company Profile',
      'List Your Products',
    ],
  },
  {
    id: 'optimizing',
    title: 'Optimizing Your Storefront',
    items: ['Provide Detailed Information', 'Prioritize Your About Page'],
  },
];

const StoreFront = () => {
  const [activeSection, setActiveSection] = useState('what-is-it');
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Function to handle scrolling to a section or specific item
  const scrollToSection = (sectionId: string, itemIndex: number = -1) => {
    setActiveSection(sectionId);

    if (itemIndex >= 0) {
      // If an item index is provided, scroll to the specific item
      const itemKey = `${sectionId}-${itemIndex}`;
      const item = itemRefs.current[itemKey];

      if (item) {
        item.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else {
      // Otherwise, scroll to the section
      const section = sectionRefs.current[sectionId];

      if (section) {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  return (
    <>
      <HeroSection
        title1="Grow Your Agricultural Business with a Digital Storefront"
        title2=""
        imageUrl={STORE_FRONT_COVER.src}
        description="Use a WorldTradeX Storefront to make your agricultural products discoverable to potential buyers. Customize your digital storefront to reflect your branding and benefit from the power of the B2B e-commerce marketplace."
      />
      <div className="container py-14">
        <div className="row">
          <div className="col-md-4 sidebar-container">
            <StoreFrontSidebar
              activeSection={activeSection}
              onSectionChange={(sectionId, itemIndex) =>
                scrollToSection(sectionId, itemIndex)
              }
              sections={sections}
            />
          </div>
          <div className="col-md-8">
            <ScrollArea className="content-scroll-area h-100">
              <div className="content-sections">
                {/* What is it? Section */}
                <div
                  ref={(el) => (sectionRefs.current['what-is-it'] = el)}
                  id="what-is-it-section"
                >
                  <ContentSection
                    title="What is it?"
                    description="WorldTradeX is a digital space where suppliers can show their agricultural products. With WorldTradeX, you can move beyond physical limitations and expand your reach in the global B2B marketplace."
                  >
                    <div ref={(el) => (itemRefs.current['what-is-it-0'] = el)}>
                      <StoreFrontSection
                        number="01"
                        title="Customizable"
                        description="WorldTradeX is fully customizable. Add high-resolution photos, videos, and product descriptions to highlight your brand's strengths. You can easily personalize the layout to create a unique and professional online presence."
                        imageUrl="https://cdn.builder.io/api/v1/image/assets/TEMP/b22bb9bb7dea29160a148b983b454e2e851a1485?placeholderIfAbsent=true"
                      />
                    </div>

                    <div ref={(el) => (itemRefs.current['what-is-it-1'] = el)}>
                      <StoreFrontSection
                        number="02"
                        title="Searchable"
                        description="WorldTradeX functions like a search engine, helping buyers discover your products through keyword-based searches. By optimizing your Storefront, you increase the chances of appearing in relevant search results."
                        imageUrl="https://cdn.builder.io/api/v1/image/assets/TEMP/a79cd50192802852f357f1d5e571bbf28573f843?placeholderIfAbsent=true"
                        imagePosition="right"
                      />
                    </div>

                    <div ref={(el) => (itemRefs.current['what-is-it-2'] = el)}>
                      <StoreFrontSection
                        number="03"
                        title="Scalable"
                        description="Growing your business no longer requires major physical investments. With WorldTradeX, you can scale easily by uploading more product listings, and reaching new buyers without expanding your physical operations."
                        imageUrl="https://cdn.builder.io/api/v1/image/assets/TEMP/17b6814c1f34e16ce84587f23ba77bc1b5b5c5ea?placeholderIfAbsent=true"
                      />
                    </div>
                  </ContentSection>
                </div>

                {/* Why Use It? Section */}
                <div
                  ref={(el) => (sectionRefs.current['why-use-it'] = el)}
                  id="why-use-it-section"
                >
                  <ContentSection
                    title="Why Use It?"
                    description="WorldTradeX Storefronts empower agricultural businesses by combining the independence of a private online store with the massive reach of a B2B e-commerce platform."
                  >
                    <div ref={(el) => (itemRefs.current['why-use-it-0'] = el)}>
                      <StoreFrontSection
                        number="01"
                        title="Boost Visibility"
                        description="A Storefront on WorldTradeX makes your agricultural products visible to buyers worldwide. With proper optimization, your listings will appear in relevant search results, attracting potential customers."
                        imageUrl="https://cdn.builder.io/api/v1/image/assets/TEMP/628e53e03bca04b9aead0062b3151090b2c51e55?placeholderIfAbsent=true"
                      >
                        <div className="feature-link">Chat with Consultant</div>
                      </StoreFrontSection>
                    </div>

                    <div ref={(el) => (itemRefs.current['why-use-it-1'] = el)}>
                      <StoreFrontSection
                        number="02"
                        title="Expand Your Reach"
                        description="WorldTradeX gives you access to a growing base of active buyers from various countries. The platform connects you with serious business buyers looking for reliable agricultural suppliers."
                        imageUrl="https://cdn.builder.io/api/v1/image/assets/TEMP/4fdc4110753f341e6ec499768b777563bbb78c52?placeholderIfAbsent=true"
                        imagePosition="right"
                      />
                    </div>

                    <div ref={(el) => (itemRefs.current['why-use-it-2'] = el)}>
                      <StoreFrontSection
                        number="03"
                        title="Mobile-Friendly"
                        description="WorldTradeX Storefronts are fully responsive, ensuring seamless browsing on mobile devices. You can also manage and edit your digital store from your smartphone, adding flexibility and convenience."
                        imageUrl="https://cdn.builder.io/api/v1/image/assets/TEMP/fa834a30dd9c22c400dcd2dfd507edc19a10bc39?placeholderIfAbsent=true"
                      />
                    </div>
                  </ContentSection>
                </div>

                {/* How to Set Up Section */}
                <div
                  ref={(el) => (sectionRefs.current['how-to-set-up'] = el)}
                  id="how-to-set-up-section"
                >
                  <ContentSection
                    title="How to Set Up"
                    description="Creating a Storefront on WorldTradeX is simple. Here's how to get started:"
                  >
                    <div
                      ref={(el) => (itemRefs.current['how-to-set-up-0'] = el)}
                    >
                      <StoreFrontSection
                        number="01"
                        title="Customize Your Minisite"
                        description="Design your Storefront using easy drag-and-drop tools."
                        imageUrl="https://cdn.builder.io/api/v1/image/assets/TEMP/ea1742ee3b164b8fb28bcc8e5ad0144981ffc5b6?placeholderIfAbsent=true"
                      >
                        <div className="d-flex flex-column">
                          <div className="feature-bullet">
                            Choose a color scheme that matches your brand.
                          </div>
                          <div className="feature-bullet">
                            Upload a high-resolution logo.
                          </div>
                          <div className="feature-bullet">
                            Add engaging product images and descriptions.
                          </div>
                        </div>
                      </StoreFrontSection>
                    </div>

                    <div
                      ref={(el) => (itemRefs.current['how-to-set-up-1'] = el)}
                    >
                      <div className="d-flex flex-column gap-9">
                        <StoreFrontSection
                          number="02"
                          title="Create a Company Profile"
                          description="Showcase your business details with a comprehensive company profile."
                          imageUrl="https://cdn.builder.io/api/v1/image/assets/TEMP/50ce1a521137c51b61568fa31755eac1a9bac8b9?placeholderIfAbsent=true"
                          imagePosition="right"
                        >
                          <div className="d-flex flex-column">
                            <div className="feature-bullet">
                              Include an overview of your agricultural business.
                            </div>
                            <div className="feature-bullet">
                              Highlight your main products, certifications, and
                              key achievements.
                            </div>
                            <div className="feature-bullet">
                              Add relevant credentials to build trust.
                            </div>
                          </div>
                        </StoreFrontSection>

                        <InfoBox
                          icon={BULB_ICON.src}
                          title="Add contact information"
                          description="so buyers can easily reach out for inquiries."
                        />
                      </div>
                    </div>

                    <div
                      ref={(el) => (itemRefs.current['how-to-set-up-2'] = el)}
                    >
                      <StoreFrontSection
                        number="03"
                        title="List Your Products"
                        description="Upload your agricultural products with detailed descriptions and clear images."
                        imageUrl="https://cdn.builder.io/api/v1/image/assets/TEMP/6368e90fe7290fea3bc7e64b7145015b0292d4f4?placeholderIfAbsent=true"
                      >
                        <div className="d-flex flex-column">
                          <div className="feature-bullet">
                            Use relevant keywords in product titles and
                            descriptions.
                          </div>
                          <div className="feature-bullet">
                            Follow smart posting suggestions from WorldTradeX to
                            optimize visibility.
                          </div>
                        </div>
                      </StoreFrontSection>
                    </div>
                  </ContentSection>
                </div>

                {/* Optimizing Your Storefront Section */}
                <div
                  ref={(el) => (sectionRefs.current['optimizing'] = el)}
                  id="optimizing-section"
                >
                  <ContentSection
                    title="Optimizing Your Storefront"
                    description="Creating a Storefront on WorldTradeX is simple. Here's how to get started:"
                  >
                    <div ref={(el) => (itemRefs.current['optimizing-0'] = el)}>
                      <div className="d-flex flex-column gap-9">
                        <StoreFrontSection
                          number="01"
                          title="Provide Detailed Information"
                          description="Ensure your company profile and product listings include all necessary details."
                          imageUrl="https://cdn.builder.io/api/v1/image/assets/TEMP/759f9bdf49e5f42f5424c32ae9c3c71f725eefc0?placeholderIfAbsent=true"
                        >
                          <div className="d-flex flex-column">
                            <div className="feature-bullet">
                              Add specifications, benefits, and uses of your
                              agricultural products.
                            </div>
                            <div className="feature-bullet">
                              Answer potential buyer questions to build trust
                              and increase conversions.
                            </div>
                          </div>
                        </StoreFrontSection>

                        <InfoBox
                          icon={BULB_ICON.src}
                          title="Use high-quality images"
                          description=""
                        />
                      </div>
                    </div>

                    <div ref={(el) => (itemRefs.current['optimizing-1'] = el)}>
                      <StoreFrontSection
                        number="02"
                        title="Prioritize Your About Page"
                        description='Your "About" section tells your brand&apos;s story.'
                        imageUrl="https://cdn.builder.io/api/v1/image/assets/TEMP/134260d393308620c8ec66bb7ad38a26830cae8b?placeholderIfAbsent=true"
                        imagePosition="right"
                      >
                        <div className="d-flex flex-column">
                          <div className="feature-bullet">
                            Go beyond basic details and share your journey,
                            values, and mission.
                          </div>
                          <div className="feature-bullet">
                            Use compelling language to create a connection with
                            potential buyers.
                          </div>
                        </div>
                      </StoreFrontSection>
                    </div>
                  </ContentSection>
                </div>
                <h1>Ready to get started</h1>
                <p className="py-4">
                  Explore from millions of products from trusted suppliers by
                  signing up today.
                </p>
                <button className="btn btn-dark rounded-sm">
                  Chat with a consultant for expert guidance
                </button>
              </div>
            </ScrollArea>
          </div>
        </div>
      </div>
    </>
  );
};

export default StoreFront;
