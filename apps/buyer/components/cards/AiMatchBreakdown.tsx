import React from "react";
import { Card, ProgressBar } from "react-bootstrap";

interface BreakdownItem {
  label: string;
  value: number;
  color: string;
}

const breakdownData: BreakdownItem[] = [
  { label: "Price Match", value: 70, color: "#FBBF24" },   // Yellow
  { label: "Delivery Time", value: 80, color: "#1E293B" }, // Dark Blue
  { label: "Seller Rating", value: 90, color: "#10B981" }, // Green
  { label: "Product Match", value: 90, color: "#10B981" }, // Green
];

const AiMatchBreakdown: React.FC = () => {
  return (
    <Card className="shadow-sm p-3 rounded-3" >
      <h6 className="fw-bold mb-3">AI Match Breakdown</h6>

      {breakdownData.map((item, index) => (
        <div
          key={index}
          className="d-flex align-items-center justify-content-between mb-3"
        >
          {/* Left label */}
          <span className="fw-normal" style={{ minWidth: "120px" }}>
            {item.label}
          </span>

          {/* Right progress bar + % */}
          <div className="d-flex align-items-center flex-grow-1">
            <ProgressBar
              now={item.value}
              style={{
                height: "8px",
                borderRadius: "6px",
                backgroundColor: "#E5E7EB", // light gray bg
                flexGrow: 1,
              }}
              className="me-2"
            >
              <ProgressBar
                now={item.value}
                style={{
                  backgroundColor: item.color,
                  borderRadius: "6px",
                }}
              />
            </ProgressBar>
            <span className="fw-semibold">{item.value}%</span>
          </div>
        </div>
      ))}
    </Card>
  );
};

export default AiMatchBreakdown;
