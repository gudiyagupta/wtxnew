const RecommendedDimensions = () => {
  return (
    <>
      <div>
        <div className="text-black">
          <h4 className="mb-3">
            ✅ <strong>Recommended Validations</strong>
          </h4>

          <h5 className="mt-4">1. Weight-to-Dimension Ratio Check</h5>
          <ul className="mb-4">
            <li>Use these guidelines for balance:</li>
          </ul>

          <div className="table-responsive custom_scrollbar overflow-y-auto maxH200"  >
            <table className="table table-bordered text-black">
              <thead>
                <tr>
                  <th>Weight Range</th>
                  <th>Recommended Dimensions (Min - Max)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>0.1 - 1 lb (0.05 - 0.5 kg)</td>
                  <td>Min: 4x4x4 in / 10x10x10 cm</td>
                </tr>
                <tr>
                  <td>1 - 10 lb (0.5 - 4.5 kg)</td>
                  <td>Min: 6x6x6 in / 15x15x15 cm</td>
                </tr>
                <tr>
                  <td>10 - 20 lb (4.5 - 9 kg)</td>
                  <td>Min: 8x8x8 in / 20x20x20 cm</td>
                </tr>
                <tr>
                  <td>20 - 50 lb (9 - 23 kg)</td>
                  <td>Min: 12x12x12 in / 30x30x30 cm</td>
                </tr>
                <tr>
                  <td>50+ lb (23+ kg)</td>
                  <td>Min: 18x18x18 in / 45x45x45 cm</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
};

export default RecommendedDimensions;
