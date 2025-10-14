import React from "react";
import { Card, ProgressBar } from "react-bootstrap";

interface BreakdownItem {
  key: string;
  label: string;
  color: string;
}

interface AiMatchBreakdownProps {
  type: "seller" | "ppd" | "gox";
  scores: Record<string, number>; // actual values from API
}

// Config for each type
const breakdownConfig: Record<"seller" | "ppd" | "gox", BreakdownItem[]> = {
  seller: [
    { key: "productScore", label: "Product Match", color: "#10B981" },
    { key: "deliveryScore", label: "Delivery Time", color: "#1E293B" },
    { key: "priceScore", label: "Price Match", color: "#FBBF24" },
    { key: "totalScore", label: "Total Score", color: "#0EA5E9" },
  ],
  ppd: [
    { key: "priceScore", label: "Price Match", color: "#FBBF24" },
    { key: "deliveryScore", label: "Delivery Time", color: "#1E293B" },
    { key: "totalScore", label: "Total Score", color: "#0EA5E9" },
    { key: "quantityScore", label: "Quantity Match", color: "#6366F1" },
    { key: "notesScore", label: "Notes Match", color: "#F87171" },
  ],
  gox: [
    { key: "priceScore", label: "Price Match", color: "#FBBF24" },
    { key: "estimateTimeScore", label: "Estimate Time", color: "#1E293B" },
    { key: "notesScore", label: "Notes Match", color: "#F87171" },
    { key: "totalScore", label: "Total Score", color: "#0EA5E9" },
  ],
};

const AiMatchBreakdown: React.FC<AiMatchBreakdownProps> = ({ type, scores }) => {
  const breakdownData = breakdownConfig[type];

  return (
    <Card className="shadow-sm p-3 rounded-3">
      <h6 className="fw-bold mb-3">AI Match Breakdown</h6>

      {breakdownData?.map((item, index) => {
        const value = scores[item.key] ?? 0;

        return (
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
                now={value}
                style={{
                  height: "8px",
                  borderRadius: "6px",
                  backgroundColor: "#E5E7EB",
                  flexGrow: 1,
                }}
                className="me-2"
              >
                <ProgressBar
                  now={value}
                  style={{
                    backgroundColor: item.color,
                    borderRadius: "6px",
                  }}
                />
              </ProgressBar>
              <span className="fw-semibold">{Math.round(value)}%</span>
            </div>
          </div>
        );
      })}
    </Card>
  );
};

export default AiMatchBreakdown;
