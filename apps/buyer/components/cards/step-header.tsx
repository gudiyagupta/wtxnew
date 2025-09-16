interface StepHeaderProps {
    title: string;
    subtitle: string;
  }
  
  export function StepHeader({ title, subtitle }: StepHeaderProps) {
    return (
      <header className="d-flex flex-column align-items-center gap-4 mb-5">
        <h1 className="ms-2 text-dark fs-1 fw-bold" style={{ color: "#011E2B" }}>
          {title}
        </h1>
        <p className="fw-bold" style={{ color: "#828282" }}>{subtitle}</p>
      </header>
    );
  }
  
