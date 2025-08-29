const packageData = [
  {
    weight: '0.1 - 1 lb (0.05 - 0.5 kg)',
    dimension: 'Min: 4x4x4 in / 10x10x10 cm',
  },
  {
    weight: '1 - 10 lb (0.5 - 4.5 kg)',
    dimension: 'Min: 6x6x6 in / 15x15x15 cm',
  },
  {
    weight: '10 - 20 lb (4.5 - 9 kg)',
    dimension: 'Min: 8x8x8 in / 20x20x20 cm',
  },
  {
    weight: '20 - 50 lb (9 - 23 kg)',
    dimension: 'Min: 12x12x12 in / 30x30x30 cm',
  },
  { weight: '50+ lb (23+ kg)', dimension: 'Min: 18x18x18 in / 45x45x45 cm' },
];

const RecommendedDimensions = () => {
  return (
    <div>
      <h5>Package Requirements</h5>

      <p className="fs-6 fw-normal">
        Please ensure your package meets the minimum size guidelines for its
        weight. These checks help maintain balance, safety, and proper
        processing.
      </p>

      {/* Responsive Table Wrapper */}
      <div className="table-responsive custom_scrollbar overflow-y-auto maxH200 fs-6 fw-normal">
        <table className="table table-bordered text-nowrap">
          <thead>
            <tr className="align-middle">
              <th>Weight Range</th>
              <th>Recommended Dimensions (Min - Max)</th>
            </tr>
          </thead>
          <tbody>
            {packageData?.map((item, index) => (
              <tr key={index}>
                <td className="text-break">{item?.weight}</td>
                <td className="text-break">{item?.dimension}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <style jsx>{`
        /* Mobile-only tweaks */
        @media (max-width: 576px) {
          .table th,
          .table td {
            font-size: 0.85rem; /* slightly smaller text */
            white-space: normal; /* allow wrapping */
          }
        }
      `}</style>
    </div>
  );
};

export default RecommendedDimensions;
