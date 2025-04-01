import { StepCard } from 'apps/buyer/components/cards/step-card';
import { StepHeader } from 'apps/buyer/components/cards/step-header';
import { TipCard } from 'apps/buyer/components/cards/tip-card';

const WhyUs = () => {
  return (
    <>
      <header
        className="container-fluid py-5 mt-15"
        style={{
          backgroundImage: "url('/data/get-know-hero.png')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          height: '400px',
        }}
      >
        <div className="container mt-15">
          <div className="row">
            <div className="col-md-10 col-lg-8">
              <div className="py-2">
                <h1 className="display-5 fw-bold text-white">
                  How Farm-to-Business Sourcing
                  <br />
                  Works on WorldTradeX
                </h1>
                <p className="lead fw-semibold" style={{ color: '#D2D2D2' }}>
                  Your business can find or create exactly what you need on
                  WorldTradeX, one of the world’s leading wholesale marketplaces
                  for agricultural products. From sourcing to payment and
                  delivery, we ensure a seamless and secure experience.
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>
      <div className="container py-5">
        <StepHeader
          title="Just follow these 5 steps and you're good to go"
          subtitle="Here's a detailed explanation of all these steps"
        />

        <StepCard
          stepNumber={1}
          title="Find Products and Sellers"
          description="With a network of farmers, manufacturers, and distributors, WorldTradeX makes it easy to source fresh produce, agricultural equipment, fertilizers, and more. Whether you need customized farm solutions or ready-to-ship products, you'll find them here."
          content={[
            {
              title: 'How to Find Sellers',
              items: [
                {
                  title: 'Search Bar: ',
                  description:
                    'Enter the product or supplier keywords and refine your search.',
                },
                {
                  title: 'Industry-Specific Sections: ',
                  description:
                    'Explore dedicated sections for grains, dairy, organic produce, farm tools, and more.',
                },
                {
                  title: 'Request for Quotation (RFQ): ',
                  description:
                    'Submit your sourcing needs, and suppliers will bid for your business.',
                },
              ],
            },
            {
              title: 'How to Assess Sellers',
              items: [
                {
                  title: 'Ask the Right Questions: ',
                  description: 'Check their profile details.',
                },
                {
                  title: 'Certified Supplier: ',
                  description:
                    'Verified businesses with strong commercial capabilities.',
                },
                {
                  title: 'Trusted Partner: ',
                  description:
                    'Suppliers assessed for product quality and operations.',
                },
                {
                  title: 'Trade Assurance Supplier: ',
                  description:
                    'Sellers offering WorldTradeX Secure Payments for added protection.',
                },
              ],
            },
          ]}
        />

        <TipCard
          icon='<svg id="435:367" layer-name="Layer_1" width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" class="tip-icon" style="width: 40px; height: 40px"> <path fill-rule="evenodd" clip-rule="evenodd" d="M5.91602 26.451L8.94617 37.7597C13.0616 36.5605 15.0554 37.5023 18.4706 38.4175C19.5026 38.6941 20.4903 38.5641 21.4157 38.0298L35.5782 29.8528C36.5984 29.264 36.9511 27.947 36.362 26.9265C35.7731 25.9063 34.4562 25.5531 33.4356 26.1423L25.8734 30.5085C26.2648 29.9257 26.4133 29.1836 26.2184 28.4564C25.861 27.123 24.4736 26.3218 23.1401 26.6791L20.5734 27.3668C19.4467 27.6687 18.3696 27.5269 17.3595 26.9438L13.9379 24.9683C11.9666 23.8302 9.85844 26.0349 5.91602 26.451Z" fill="#FEDFC5"></path> <path fill-rule="evenodd" clip-rule="evenodd" d="M20.2722 32.6519C19.4404 32.8748 18.5596 32.894 17.7259 32.6691C17.3332 32.5642 17.0999 32.1607 17.2048 31.768C17.3097 31.3753 17.7132 31.142 18.1059 31.2469C18.7103 31.41 19.2898 31.391 19.8922 31.2297C21.2817 30.8575 22.6711 30.4851 24.0605 30.1128C25.1487 29.8213 25.8812 28.8473 25.9214 27.7742C26.0511 27.9807 26.1526 28.2093 26.2188 28.4564C26.5766 29.7917 25.7768 31.1771 24.4414 31.5348C23.0517 31.9071 21.662 32.2795 20.2722 32.6519Z" fill="#FECBAA"></path> <path fill-rule="evenodd" clip-rule="evenodd" d="M6.16084 25.6151L9.54358 38.2398C9.6103 38.4888 9.46123 38.7473 9.21209 38.814L7.32452 39.3198C7.07538 39.3865 6.81702 39.2373 6.7503 38.9881L3.36749 26.3635C3.30077 26.1145 3.44991 25.856 3.69897 25.7893L5.58655 25.2835C5.83577 25.2167 6.09413 25.3659 6.16084 25.6151Z" fill="#C9F0FF"></path> <path fill-rule="evenodd" clip-rule="evenodd" d="M21.0289 0.664062C16.6135 0.718281 13.0527 4.10219 13.0527 8.2693C13.0527 13.4503 16.8413 14.7577 17.3656 18.1081H21.0289H24.6922C25.2165 14.7576 29.0051 13.4503 29.0051 8.2693C29.0051 4.10219 25.4443 0.718281 21.0289 0.664062Z" fill="#FFD54F"></path> <path fill-rule="evenodd" clip-rule="evenodd" d="M21.613 18.1082L20.2484 17.5066L17.8789 7.45264L21.0288 10.6107L24.1786 7.45264L21.613 18.1082Z" fill="#FFB700"></path> <path fill-rule="evenodd" clip-rule="evenodd" d="M24.43 21.6107C24.2633 23.2966 22.8045 24.6147 21.0292 24.6147C19.2448 24.6147 17.7801 23.2828 17.6262 21.5843L17.1348 19.239H24.9212L24.43 21.6107Z" fill="#D1D3D3"></path> <path fill-rule="evenodd" clip-rule="evenodd" d="M17.136 16.8967H24.9224C25.5666 16.8967 26.0936 17.4238 26.0936 18.0678C26.0936 18.712 25.5666 19.2389 24.9224 19.2389C25.5666 19.2389 26.0936 19.7659 26.0936 20.41C26.0936 21.0542 25.5666 21.5811 24.9224 21.5811H17.136C16.4919 21.5811 15.9648 21.0542 15.9648 20.41C15.9648 19.7659 16.4919 19.2389 17.136 19.2389C16.4919 19.2389 15.9648 18.7119 15.9648 18.0678C15.9648 17.4238 16.4919 16.8967 17.136 16.8967Z" fill="#E0DFE1"></path> <path fill-rule="evenodd" clip-rule="evenodd" d="M17.1359 19.2392H24.9224C25.5666 19.2392 26.0936 18.7121 26.0936 18.0681C26.0936 17.4229 25.5655 16.897 24.9224 16.897C22.327 16.897 19.7315 16.897 17.1359 16.897C16.4928 16.897 15.9648 17.4229 15.9648 18.0681C15.9648 18.7121 16.4918 19.2392 17.1359 19.2392Z" fill="#F0F0F0"></path>'
          tip="Use the Trade Assurance filter to ensure your orders are protected."
        />

        <StepCard
          stepNumber={2}
          title="Connect with Sellers"
          description="WorldTradeX allows direct communication with suppliers so you can discuss specifications, negotiate pricing, and build strong business relationships."
          content={[
            {
              title: 'How to Connect with Sellers',
              items: [
                {
                  title: 'Send an Inquiry: ',
                  description: 'Click "Contact Supplier" on the product page.',
                },
                {
                  title: 'Message Center: ',
                  description:
                    'Track all conversations within your WorldTradeX account.',
                },
                {
                  title: 'Use the Mobile App: ',
                  description:
                    'Chat in real-time, with built-in translation features.',
                },
                {
                  title: 'Attend Online Trade Events: ',
                  description:
                    'Meet suppliers and explore new agricultural trends.',
                },
              ],
            },
          ]}
        />

        <TipCard
          icon='<svg id="435:367" layer-name="Layer_1" width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" class="tip-icon" style="width: 40px; height: 40px"> <path fill-rule="evenodd" clip-rule="evenodd" d="M5.91602 26.451L8.94617 37.7597C13.0616 36.5605 15.0554 37.5023 18.4706 38.4175C19.5026 38.6941 20.4903 38.5641 21.4157 38.0298L35.5782 29.8528C36.5984 29.264 36.9511 27.947 36.362 26.9265C35.7731 25.9063 34.4562 25.5531 33.4356 26.1423L25.8734 30.5085C26.2648 29.9257 26.4133 29.1836 26.2184 28.4564C25.861 27.123 24.4736 26.3218 23.1401 26.6791L20.5734 27.3668C19.4467 27.6687 18.3696 27.5269 17.3595 26.9438L13.9379 24.9683C11.9666 23.8302 9.85844 26.0349 5.91602 26.451Z" fill="#FEDFC5"></path> <path fill-rule="evenodd" clip-rule="evenodd" d="M20.2722 32.6519C19.4404 32.8748 18.5596 32.894 17.7259 32.6691C17.3332 32.5642 17.0999 32.1607 17.2048 31.768C17.3097 31.3753 17.7132 31.142 18.1059 31.2469C18.7103 31.41 19.2898 31.391 19.8922 31.2297C21.2817 30.8575 22.6711 30.4851 24.0605 30.1128C25.1487 29.8213 25.8812 28.8473 25.9214 27.7742C26.0511 27.9807 26.1526 28.2093 26.2188 28.4564C26.5766 29.7917 25.7768 31.1771 24.4414 31.5348C23.0517 31.9071 21.662 32.2795 20.2722 32.6519Z" fill="#FECBAA"></path> <path fill-rule="evenodd" clip-rule="evenodd" d="M6.16084 25.6151L9.54358 38.2398C9.6103 38.4888 9.46123 38.7473 9.21209 38.814L7.32452 39.3198C7.07538 39.3865 6.81702 39.2373 6.7503 38.9881L3.36749 26.3635C3.30077 26.1145 3.44991 25.856 3.69897 25.7893L5.58655 25.2835C5.83577 25.2167 6.09413 25.3659 6.16084 25.6151Z" fill="#C9F0FF"></path> <path fill-rule="evenodd" clip-rule="evenodd" d="M21.0289 0.664062C16.6135 0.718281 13.0527 4.10219 13.0527 8.2693C13.0527 13.4503 16.8413 14.7577 17.3656 18.1081H21.0289H24.6922C25.2165 14.7576 29.0051 13.4503 29.0051 8.2693C29.0051 4.10219 25.4443 0.718281 21.0289 0.664062Z" fill="#FFD54F"></path> <path fill-rule="evenodd" clip-rule="evenodd" d="M21.613 18.1082L20.2484 17.5066L17.8789 7.45264L21.0288 10.6107L24.1786 7.45264L21.613 18.1082Z" fill="#FFB700"></path> <path fill-rule="evenodd" clip-rule="evenodd" d="M24.43 21.6107C24.2633 23.2966 22.8045 24.6147 21.0292 24.6147C19.2448 24.6147 17.7801 23.2828 17.6262 21.5843L17.1348 19.239H24.9212L24.43 21.6107Z" fill="#D1D3D3"></path> <path fill-rule="evenodd" clip-rule="evenodd" d="M17.136 16.8967H24.9224C25.5666 16.8967 26.0936 17.4238 26.0936 18.0678C26.0936 18.712 25.5666 19.2389 24.9224 19.2389C25.5666 19.2389 26.0936 19.7659 26.0936 20.41C26.0936 21.0542 25.5666 21.5811 24.9224 21.5811H17.136C16.4919 21.5811 15.9648 21.0542 15.9648 20.41C15.9648 19.7659 16.4919 19.2389 17.136 19.2389C16.4919 19.2389 15.9648 18.7119 15.9648 18.0678C15.9648 17.4238 16.4919 16.8967 17.136 16.8967Z" fill="#E0DFE1"></path> <path fill-rule="evenodd" clip-rule="evenodd" d="M17.1359 19.2392H24.9224C25.5666 19.2392 26.0936 18.7121 26.0936 18.0681C26.0936 17.4229 25.5655 16.897 24.9224 16.897C22.327 16.897 19.7315 16.897 17.1359 16.897C16.4928 16.897 15.9648 17.4229 15.9648 18.0681C15.9648 18.7121 16.4918 19.2392 17.1359 19.2392Z" fill="#F0F0F0"></path>'
          tip="  Keep all communication within the Message Center to maintain Trade Assurance protection."
        />
      </div>
      <StepCard
        stepNumber={3}
        title="Place and Protect Your Order"
        description="For security and peace of mind, WorldTradeX Trade Assurance protects every stage of your purchase."
        content={[
          {
            title: 'Trade Assurance Covers',
            items: [
              {
                title: 'Product Quality: ',
                description: 'Ensures products match your specifications..',
              },
              {
                title: 'n-Time Delivery: ',
                description: 'Guarantees timely shipping.',
              },
              {
                title: 'Payment Security: ',
                description: 'Secure transactions with verified suppliers.',
              },
              {
                title: 'Dispute Resolution: ',
                description: 'WorldTradeX mediates if an issue arises.',
              },
            ],
          },
          {
            title: 'Additional Ways to Protect Your Order',
            items: [
              {
                title: 'Detailed Purchase Orders: ',
                description: 'Outline all order details.',
              },
              {
                title: 'Request Samples: ',
                description:
                  'Verify product quality before placing a bulk order.',
              },
              {
                title: 'Inspection Services: ',
                description: 'On-site verification to ensure compliance.',
              },
              {
                title: 'Intellectual Property Protection: ',
                description: ' Safeguards your designs and trademarks.',
              },
            ],
          },
        ]}
      />

      <TipCard
        icon='<svg id="435:367" layer-name="Layer_1" width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" class="tip-icon" style="width: 40px; height: 40px"> <path fill-rule="evenodd" clip-rule="evenodd" d="M5.91602 26.451L8.94617 37.7597C13.0616 36.5605 15.0554 37.5023 18.4706 38.4175C19.5026 38.6941 20.4903 38.5641 21.4157 38.0298L35.5782 29.8528C36.5984 29.264 36.9511 27.947 36.362 26.9265C35.7731 25.9063 34.4562 25.5531 33.4356 26.1423L25.8734 30.5085C26.2648 29.9257 26.4133 29.1836 26.2184 28.4564C25.861 27.123 24.4736 26.3218 23.1401 26.6791L20.5734 27.3668C19.4467 27.6687 18.3696 27.5269 17.3595 26.9438L13.9379 24.9683C11.9666 23.8302 9.85844 26.0349 5.91602 26.451Z" fill="#FEDFC5"></path> <path fill-rule="evenodd" clip-rule="evenodd" d="M20.2722 32.6519C19.4404 32.8748 18.5596 32.894 17.7259 32.6691C17.3332 32.5642 17.0999 32.1607 17.2048 31.768C17.3097 31.3753 17.7132 31.142 18.1059 31.2469C18.7103 31.41 19.2898 31.391 19.8922 31.2297C21.2817 30.8575 22.6711 30.4851 24.0605 30.1128C25.1487 29.8213 25.8812 28.8473 25.9214 27.7742C26.0511 27.9807 26.1526 28.2093 26.2188 28.4564C26.5766 29.7917 25.7768 31.1771 24.4414 31.5348C23.0517 31.9071 21.662 32.2795 20.2722 32.6519Z" fill="#FECBAA"></path> <path fill-rule="evenodd" clip-rule="evenodd" d="M6.16084 25.6151L9.54358 38.2398C9.6103 38.4888 9.46123 38.7473 9.21209 38.814L7.32452 39.3198C7.07538 39.3865 6.81702 39.2373 6.7503 38.9881L3.36749 26.3635C3.30077 26.1145 3.44991 25.856 3.69897 25.7893L5.58655 25.2835C5.83577 25.2167 6.09413 25.3659 6.16084 25.6151Z" fill="#C9F0FF"></path> <path fill-rule="evenodd" clip-rule="evenodd" d="M21.0289 0.664062C16.6135 0.718281 13.0527 4.10219 13.0527 8.2693C13.0527 13.4503 16.8413 14.7577 17.3656 18.1081H21.0289H24.6922C25.2165 14.7576 29.0051 13.4503 29.0051 8.2693C29.0051 4.10219 25.4443 0.718281 21.0289 0.664062Z" fill="#FFD54F"></path> <path fill-rule="evenodd" clip-rule="evenodd" d="M21.613 18.1082L20.2484 17.5066L17.8789 7.45264L21.0288 10.6107L24.1786 7.45264L21.613 18.1082Z" fill="#FFB700"></path> <path fill-rule="evenodd" clip-rule="evenodd" d="M24.43 21.6107C24.2633 23.2966 22.8045 24.6147 21.0292 24.6147C19.2448 24.6147 17.7801 23.2828 17.6262 21.5843L17.1348 19.239H24.9212L24.43 21.6107Z" fill="#D1D3D3"></path> <path fill-rule="evenodd" clip-rule="evenodd" d="M17.136 16.8967H24.9224C25.5666 16.8967 26.0936 17.4238 26.0936 18.0678C26.0936 18.712 25.5666 19.2389 24.9224 19.2389C25.5666 19.2389 26.0936 19.7659 26.0936 20.41C26.0936 21.0542 25.5666 21.5811 24.9224 21.5811H17.136C16.4919 21.5811 15.9648 21.0542 15.9648 20.41C15.9648 19.7659 16.4919 19.2389 17.136 19.2389C16.4919 19.2389 15.9648 18.7119 15.9648 18.0678C15.9648 17.4238 16.4919 16.8967 17.136 16.8967Z" fill="#E0DFE1"></path> <path fill-rule="evenodd" clip-rule="evenodd" d="M17.1359 19.2392H24.9224C25.5666 19.2392 26.0936 18.7121 26.0936 18.0681C26.0936 17.4229 25.5655 16.897 24.9224 16.897C22.327 16.897 19.7315 16.897 17.1359 16.897C16.4928 16.897 15.9648 17.4229 15.9648 18.0681C15.9648 18.7121 16.4918 19.2392 17.1359 19.2392Z" fill="#F0F0F0"></path>'
        tip=" Always confirm if a seller offers Trade Assurance before placing your order."
      />
      <StepCard
        stepNumber={4}
        title="Pay on WorldTradeX"
        description="Secure and convenient payment options ensure smooth transactions. Once payment terms are agreed upon, an initial deposit is made, with the remaining balance due before shipment."
        content={[]}
      />

      <TipCard
        icon='<svg id="435:367" layer-name="Layer_1" width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" class="tip-icon" style="width: 40px; height: 40px"> <path fill-rule="evenodd" clip-rule="evenodd" d="M5.91602 26.451L8.94617 37.7597C13.0616 36.5605 15.0554 37.5023 18.4706 38.4175C19.5026 38.6941 20.4903 38.5641 21.4157 38.0298L35.5782 29.8528C36.5984 29.264 36.9511 27.947 36.362 26.9265C35.7731 25.9063 34.4562 25.5531 33.4356 26.1423L25.8734 30.5085C26.2648 29.9257 26.4133 29.1836 26.2184 28.4564C25.861 27.123 24.4736 26.3218 23.1401 26.6791L20.5734 27.3668C19.4467 27.6687 18.3696 27.5269 17.3595 26.9438L13.9379 24.9683C11.9666 23.8302 9.85844 26.0349 5.91602 26.451Z" fill="#FEDFC5"></path> <path fill-rule="evenodd" clip-rule="evenodd" d="M20.2722 32.6519C19.4404 32.8748 18.5596 32.894 17.7259 32.6691C17.3332 32.5642 17.0999 32.1607 17.2048 31.768C17.3097 31.3753 17.7132 31.142 18.1059 31.2469C18.7103 31.41 19.2898 31.391 19.8922 31.2297C21.2817 30.8575 22.6711 30.4851 24.0605 30.1128C25.1487 29.8213 25.8812 28.8473 25.9214 27.7742C26.0511 27.9807 26.1526 28.2093 26.2188 28.4564C26.5766 29.7917 25.7768 31.1771 24.4414 31.5348C23.0517 31.9071 21.662 32.2795 20.2722 32.6519Z" fill="#FECBAA"></path> <path fill-rule="evenodd" clip-rule="evenodd" d="M6.16084 25.6151L9.54358 38.2398C9.6103 38.4888 9.46123 38.7473 9.21209 38.814L7.32452 39.3198C7.07538 39.3865 6.81702 39.2373 6.7503 38.9881L3.36749 26.3635C3.30077 26.1145 3.44991 25.856 3.69897 25.7893L5.58655 25.2835C5.83577 25.2167 6.09413 25.3659 6.16084 25.6151Z" fill="#C9F0FF"></path> <path fill-rule="evenodd" clip-rule="evenodd" d="M21.0289 0.664062C16.6135 0.718281 13.0527 4.10219 13.0527 8.2693C13.0527 13.4503 16.8413 14.7577 17.3656 18.1081H21.0289H24.6922C25.2165 14.7576 29.0051 13.4503 29.0051 8.2693C29.0051 4.10219 25.4443 0.718281 21.0289 0.664062Z" fill="#FFD54F"></path> <path fill-rule="evenodd" clip-rule="evenodd" d="M21.613 18.1082L20.2484 17.5066L17.8789 7.45264L21.0288 10.6107L24.1786 7.45264L21.613 18.1082Z" fill="#FFB700"></path> <path fill-rule="evenodd" clip-rule="evenodd" d="M24.43 21.6107C24.2633 23.2966 22.8045 24.6147 21.0292 24.6147C19.2448 24.6147 17.7801 23.2828 17.6262 21.5843L17.1348 19.239H24.9212L24.43 21.6107Z" fill="#D1D3D3"></path> <path fill-rule="evenodd" clip-rule="evenodd" d="M17.136 16.8967H24.9224C25.5666 16.8967 26.0936 17.4238 26.0936 18.0678C26.0936 18.712 25.5666 19.2389 24.9224 19.2389C25.5666 19.2389 26.0936 19.7659 26.0936 20.41C26.0936 21.0542 25.5666 21.5811 24.9224 21.5811H17.136C16.4919 21.5811 15.9648 21.0542 15.9648 20.41C15.9648 19.7659 16.4919 19.2389 17.136 19.2389C16.4919 19.2389 15.9648 18.7119 15.9648 18.0678C15.9648 17.4238 16.4919 16.8967 17.136 16.8967Z" fill="#E0DFE1"></path> <path fill-rule="evenodd" clip-rule="evenodd" d="M17.1359 19.2392H24.9224C25.5666 19.2392 26.0936 18.7121 26.0936 18.0681C26.0936 17.4229 25.5655 16.897 24.9224 16.897C22.327 16.897 19.7315 16.897 17.1359 16.897C16.4928 16.897 15.9648 17.4229 15.9648 18.0681C15.9648 18.7121 16.4918 19.2392 17.1359 19.2392Z" fill="#F0F0F0"></path>'
        tip="  Payments must be made through WorldTradeX Secure Payments to qualify for Trade Assurance protection."
      />
      <StepCard
        stepNumber={5}
        title="Ship and Receive Your Goods"
        description="WorldTradeX partners with leading logistics providers to offer reliable and cost-effective shipping solutions worldwide."
        content={[]}
      />

      <TipCard
        icon='<svg id="435:367" layer-name="Layer_1" width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" class="tip-icon" style="width: 40px; height: 40px"> <path fill-rule="evenodd" clip-rule="evenodd" d="M5.91602 26.451L8.94617 37.7597C13.0616 36.5605 15.0554 37.5023 18.4706 38.4175C19.5026 38.6941 20.4903 38.5641 21.4157 38.0298L35.5782 29.8528C36.5984 29.264 36.9511 27.947 36.362 26.9265C35.7731 25.9063 34.4562 25.5531 33.4356 26.1423L25.8734 30.5085C26.2648 29.9257 26.4133 29.1836 26.2184 28.4564C25.861 27.123 24.4736 26.3218 23.1401 26.6791L20.5734 27.3668C19.4467 27.6687 18.3696 27.5269 17.3595 26.9438L13.9379 24.9683C11.9666 23.8302 9.85844 26.0349 5.91602 26.451Z" fill="#FEDFC5"></path> <path fill-rule="evenodd" clip-rule="evenodd" d="M20.2722 32.6519C19.4404 32.8748 18.5596 32.894 17.7259 32.6691C17.3332 32.5642 17.0999 32.1607 17.2048 31.768C17.3097 31.3753 17.7132 31.142 18.1059 31.2469C18.7103 31.41 19.2898 31.391 19.8922 31.2297C21.2817 30.8575 22.6711 30.4851 24.0605 30.1128C25.1487 29.8213 25.8812 28.8473 25.9214 27.7742C26.0511 27.9807 26.1526 28.2093 26.2188 28.4564C26.5766 29.7917 25.7768 31.1771 24.4414 31.5348C23.0517 31.9071 21.662 32.2795 20.2722 32.6519Z" fill="#FECBAA"></path> <path fill-rule="evenodd" clip-rule="evenodd" d="M6.16084 25.6151L9.54358 38.2398C9.6103 38.4888 9.46123 38.7473 9.21209 38.814L7.32452 39.3198C7.07538 39.3865 6.81702 39.2373 6.7503 38.9881L3.36749 26.3635C3.30077 26.1145 3.44991 25.856 3.69897 25.7893L5.58655 25.2835C5.83577 25.2167 6.09413 25.3659 6.16084 25.6151Z" fill="#C9F0FF"></path> <path fill-rule="evenodd" clip-rule="evenodd" d="M21.0289 0.664062C16.6135 0.718281 13.0527 4.10219 13.0527 8.2693C13.0527 13.4503 16.8413 14.7577 17.3656 18.1081H21.0289H24.6922C25.2165 14.7576 29.0051 13.4503 29.0051 8.2693C29.0051 4.10219 25.4443 0.718281 21.0289 0.664062Z" fill="#FFD54F"></path> <path fill-rule="evenodd" clip-rule="evenodd" d="M21.613 18.1082L20.2484 17.5066L17.8789 7.45264L21.0288 10.6107L24.1786 7.45264L21.613 18.1082Z" fill="#FFB700"></path> <path fill-rule="evenodd" clip-rule="evenodd" d="M24.43 21.6107C24.2633 23.2966 22.8045 24.6147 21.0292 24.6147C19.2448 24.6147 17.7801 23.2828 17.6262 21.5843L17.1348 19.239H24.9212L24.43 21.6107Z" fill="#D1D3D3"></path> <path fill-rule="evenodd" clip-rule="evenodd" d="M17.136 16.8967H24.9224C25.5666 16.8967 26.0936 17.4238 26.0936 18.0678C26.0936 18.712 25.5666 19.2389 24.9224 19.2389C25.5666 19.2389 26.0936 19.7659 26.0936 20.41C26.0936 21.0542 25.5666 21.5811 24.9224 21.5811H17.136C16.4919 21.5811 15.9648 21.0542 15.9648 20.41C15.9648 19.7659 16.4919 19.2389 17.136 19.2389C16.4919 19.2389 15.9648 18.7119 15.9648 18.0678C15.9648 17.4238 16.4919 16.8967 17.136 16.8967Z" fill="#E0DFE1"></path> <path fill-rule="evenodd" clip-rule="evenodd" d="M17.1359 19.2392H24.9224C25.5666 19.2392 26.0936 18.7121 26.0936 18.0681C26.0936 17.4229 25.5655 16.897 24.9224 16.897C22.327 16.897 19.7315 16.897 17.1359 16.897C16.4928 16.897 15.9648 17.4229 15.9648 18.0681C15.9648 18.7121 16.4918 19.2392 17.1359 19.2392Z" fill="#F0F0F0"></path>'
        tip="Trade Assurance protects your order for 30 days after delivery."
      />
      <section
        role="banner"
        className={`w-100 text-center text-white py-10 px-10`}
        style={{
          backgroundColor: '#011E2B',
          fontSize: '1.75rem',
          fontWeight: 'bold',
        }}
      >
        <div className="container py-5 px-5">
          Did you know? You can source agricultural products on WorldTradeX and
          sell them wholesale on the platform too!
        </div>
      </section>
    </>
  );
};
export default WhyUs;
