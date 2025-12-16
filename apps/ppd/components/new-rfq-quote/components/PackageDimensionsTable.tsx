import React from 'react';
import { Field, FieldArray, ErrorMessage } from 'formik';
import styles from '../rfq-quote.module.css';

interface PackageDimension {
  length: string;
  width: string;
  height: string;
  unit: string;
  weight: string;
  noOfBoxes: string;
}

interface PackageDimensionsTableProps {
  values: { packageDimensions: PackageDimension[] };
  onDeleteConfirmation: (callback: () => void) => void;
}

const PackageDimensionsTable: React.FC<PackageDimensionsTableProps> = ({
  values,
  onDeleteConfirmation,
}) => {
  return (
    <section className={styles.sectionCard}>
      <header className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>Package Dimensions & Weight</h2>
      </header>

      <FieldArray name="packageDimensions">
        {({ push, remove }) => (
          <>
            <div className={styles.tableResponsive}>
              <table className={styles.table}>
                <thead className={styles.tableLight}>
                  <tr>
                    <th>Length <span className={styles.required}>*</span></th>
                    <th>Width <span className={styles.required}>*</span></th>
                    <th>Height <span className={styles.required}>*</span></th>
                    <th>Unit</th>
                    <th>Weight <span className={styles.required}>*</span></th>
                    <th>No. of Box <span className={styles.required}>*</span></th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {values.packageDimensions.map((pkg, index) => (
                    <tr key={index}>
                      <td>
                        <Field
                          name={`packageDimensions.${index}.length`}
                          type="number"
                          placeholder="Length"
                        />
                        <ErrorMessage 
                          name={`packageDimensions.${index}.length`} 
                          component="div" 
                          className={styles.errorMessage}
                        />
                      </td>
                      <td>
                        <Field
                          name={`packageDimensions.${index}.width`}
                          type="number"
                          placeholder="Width"
                        />
                        <ErrorMessage 
                          name={`packageDimensions.${index}.width`} 
                          component="div" 
                          className={styles.errorMessage}
                        />
                      </td>
                      <td>
                        <Field
                          name={`packageDimensions.${index}.height`}
                          type="number"
                          placeholder="Height"
                        />
                        <ErrorMessage 
                          name={`packageDimensions.${index}.height`} 
                          component="div" 
                          className={styles.errorMessage}
                        />
                      </td>
                      <td>
                        <Field
                          as="select"
                          name={`packageDimensions.${index}.unit`}
                        >
                          <option value="tons">tons</option>
                          <option value="kilograms">kilograms</option>
                          <option value="meters">meters</option>
                          <option value="units">units</option>
                          <option value="liters">liters</option>
                          <option value="litres">litres</option>
                          <option value="count">count</option>
                        </Field>
                      </td>
                      <td>
                        <Field
                          name={`packageDimensions.${index}.weight`}
                          type="number"
                          placeholder="Weight"
                        />
                        <ErrorMessage 
                          name={`packageDimensions.${index}.weight`} 
                          component="div" 
                          className={styles.errorMessage}
                        />
                      </td>
                      <td>
                        <Field
                          name={`packageDimensions.${index}.noOfBoxes`}
                          type="number"
                          placeholder="Boxes"
                        />
                        <ErrorMessage 
                          name={`packageDimensions.${index}.noOfBoxes`} 
                          component="div" 
                          className={styles.errorMessage}
                        />
                      </td>
                      <td>
                        <button
                          type="button"
                          className={styles.deleteButton}
                          onClick={() => {
                            if (values.packageDimensions.length > 1) {
                              onDeleteConfirmation(() => remove(index));
                            }
                          }}
                          disabled={values.packageDimensions.length === 1}
                        >
                          🗑️
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button
              type="button"
              className={styles.addMoreButton}
              onClick={() => push({ 
                length: '', 
                width: '', 
                height: '', 
                unit: 'meters', 
                weight: '', 
                noOfBoxes: '' 
              })}
            >
              + Add another package
            </button>
          </>
        )}
      </FieldArray>
    </section>
  );
};

export default PackageDimensionsTable;
