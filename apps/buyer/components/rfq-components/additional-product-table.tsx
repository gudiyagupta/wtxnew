import styles from './additional-product.module.css';
export const AdditionalProductTable = ({
  additionalRequiredProduct,
}: {
  additionalRequiredProduct: any[];
}) => {
  return (
    <div className={styles.materialsSection}>
      <h2 className={styles.materialsTitle}>Required Materials</h2>
      <div className={styles.materialsTableWrapper}>
        <table className={styles.materialsTable}>
          <thead>
            <tr>
              <th>Material</th>
              <th>Unit Type</th>
              <th>Quantity</th>
              <th>Provider</th>
              <th>Mandatory</th>
            </tr>
          </thead>
          <tbody>
            {additionalRequiredProduct.map((material: any, index: number) => (
              <tr key={material.productId || index}>
                <td>{material.name || '-'}</td>
                <td>{material.unit || '-'}</td>
                <td>{material.quantity || '-'}</td>
                <td>
                  {material.provider === 'PPD' || material.provider === 'ppd'
                    ? 'PPD will provide'
                    : material.provider === 'Buyer' ||
                      material.provider === 'buyer'
                    ? 'Buyer will Provide'
                    : material.provider || '-'}
                </td>
                <td>{material.mandatory ? 'Yes' : 'No'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
