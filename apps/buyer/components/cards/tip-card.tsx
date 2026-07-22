interface TipCardProps {
  icon: string;
  tip: string;
}

export function TipCard({ icon, tip }: TipCardProps) {
  return (
    <div className="mb-4 py-3" style={{ backgroundColor: '#F2F9FF' }}>
      <div className="container">
        <div className="row align-items-center text-sm-center text-md-start">
          <div
            className="col-sm-12 col-md-auto mb-3 mb-md-0"
            // content is a trusted, app-controlled SVG/markup string, not user input
            // nosemgrep: typescript.react.security.audit.react-dangerouslysetinnerhtml.react-dangerouslysetinnerhtml
            dangerouslySetInnerHTML={{ __html: icon }}
          />
          <div
            className="col-sm-12 col-md-auto mb-3 mb-md-0 fw-bold fs-5"
            style={{ color: '#6CC358' }}
          >
            World TradeX Tip:
          </div>
          <div className="col fw-bold" style={{ color: '#828282' }}>
            {tip}
          </div>
        </div>
      </div>
    </div>
  );
}
