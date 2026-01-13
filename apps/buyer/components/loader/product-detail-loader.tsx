export default function ProductDetailLoader() {
  return (
    <div className="container max-width-none mt-16 mt-md-15 px-10">
      <div className="d-flex flex-wrap align-items-center gap-3 mb-5 pb-3">
        <div className="skelton rounded-2" style={{ height: '32px', width: '60%' }} />
      </div>

      <div className="row g-4">
        <div className="col-lg-8 col-md-7">
          <div className="d-flex flex-wrap gap-2 mb-3">
            <div className="skelton rounded-pill" style={{ height: '28px', width: '120px' }} />
            <div className="skelton rounded-pill" style={{ height: '28px', width: '140px' }} />
          </div>

          <div className="skelton rounded-4 mb-3" style={{ height: '150px' }} />
          <div className="skelton rounded-4 mb-3" style={{ height: '160px' }} />
          <div className="skelton rounded-3 mb-4" style={{ height: '40px', width: '180px' }} />
        </div>

        <div className="col-lg-4 col-md-5">
          <div
            className="d-grid"
            style={{
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '12px',
            }}
          >
            <div className="skelton rounded-3" style={{ gridColumn: 'span 2', minHeight: '260px' }} />
            <div className="skelton rounded-3" style={{ minHeight: '130px' }} />
            <div className="skelton rounded-3" style={{ minHeight: '130px' }} />
            <div className="skelton rounded-3" style={{ minHeight: '130px' }} />
            <div className="skelton rounded-3" style={{ minHeight: '130px' }} />
          </div>
        </div>
      </div>

      <section className="mt-4">
        <div className="card border rounded-3 p-3 w-100" style={{ maxWidth: '66.5%' }}>
          <div className="skelton rounded-2 mb-3" style={{ height: '24px', width: '200px' }} />
          <div className="skelton rounded-2 mb-2" style={{ height: '14px', width: '90%' }} />
          <div className="skelton rounded-2 mb-2" style={{ height: '14px', width: '80%' }} />
          <div className="skelton rounded-2 mb-3" style={{ height: '14px', width: '85%' }} />
          <div className="skelton rounded-3" style={{ height: '140px' }} />
        </div>

        <div className="mt-4">
          <div className="card border rounded-3 shadow-sm w-100" style={{ maxWidth: '66.5%' }}>
            <div className="card-header bg-white py-3 border-bottom-0">
              <div className="skelton rounded-2" style={{ height: '20px', width: '180px' }} />
            </div>
            <div className="border-top mx-3"></div>
            <div className="card-body px-4 py-3">
              <div className="skelton rounded-2 mb-3" style={{ height: '16px', width: '60%' }} />
              <div className="skelton rounded-2 mb-2" style={{ height: '12px', width: '85%' }} />
              <div className="skelton rounded-2 mb-4" style={{ height: '12px', width: '70%' }} />
              <div className="skelton rounded-2 mb-3" style={{ height: '16px', width: '55%' }} />
              <div className="skelton rounded-2 mb-2" style={{ height: '12px', width: '80%' }} />
              <div className="skelton rounded-2" style={{ height: '12px', width: '65%' }} />
            </div>
          </div>
        </div>

        <div className="review-section-container">
          <div className="review-card-main">
            <div className="skelton rounded-2 mb-3" style={{ height: '20px', width: '220px' }} />
            <div className="d-flex gap-2 mb-4">
              <div className="skelton rounded-pill" style={{ height: '28px', width: '60px' }} />
              <div className="skelton rounded-pill" style={{ height: '28px', width: '120px' }} />
              <div className="skelton rounded-pill" style={{ height: '28px', width: '90px' }} />
              <div className="skelton rounded-pill" style={{ height: '28px', width: '90px' }} />
            </div>
            <div className="skelton rounded-3" style={{ height: '140px' }} />
          </div>
        </div>
      </section>
    </div>
  );
}
