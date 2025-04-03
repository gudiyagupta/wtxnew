interface StepContentProps {
    title: string;
    description: string;
  }
   
  export const StepContent: React.FC<StepContentProps> = ({
    title,
    description,
  }) => {
    return (
      <div className="col-md-4 step-content">
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
    );
  };
   
   