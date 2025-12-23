import React from 'react';
import { Field, FieldArray, ErrorMessage } from 'formik';
import { Trash2 } from 'lucide-react';
import styles from '../rfq-quote.module.css';

interface Material {
  materialName: string;
  unitType: string;
  quantity: string;
  provider: string;
  mandatory: string;
}

interface RequiredMaterialsTableProps {
  values: { requiredMaterials: Material[] };
  errors: Record<string, unknown>;
  onDeleteConfirmation: (callback: () => void) => void;
}

const RequiredMaterialsTable: React.FC<RequiredMaterialsTableProps> = ({
  values,
  errors,
  onDeleteConfirmation,
}) => {
  return (
    <section className={styles.sectionCard}>
      <header className={styles.sectionHeader}>
        <div className={styles.sectionHeaderContent}>
          <h2 className={styles.sectionTitle}>Required Materials</h2>
        </div>
      </header>

      <FieldArray name="requiredMaterials">
        {({ push, remove }) => (
          <>
            <div className={styles.tableResponsive}>
              <table className={styles.table}>
                <thead className={styles.tableLight}>
                  <tr>
                    <th>Material <span className={styles.required}>*</span></th>
                    <th>Unit Type <span className={styles.required}>*</span></th>
                    <th>Quantity <span className={styles.required}>*</span></th>
                    <th>Provider <span className={styles.required}>*</span></th>
                    <th>Mandatory <span className={styles.required}>*</span></th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {values.requiredMaterials.map((material, index) => (
                    <tr key={index}>
                      <td>
                        <Field
                          name={`requiredMaterials.${index}.materialName`}
                          placeholder="Material Name"
                        />
                        <ErrorMessage 
                          name={`requiredMaterials.${index}.materialName`} 
                          component="div" 
                          className={styles.errorMessage}
                        />
                      </td>
                      <td>
                        <Field
                          as="select"
                          name={`requiredMaterials.${index}.unitType`}
                        >
                          <option value="Select">Select</option>
                          <option value="tons">tons</option>
                          <option value="kilograms">kilograms</option>
                          <option value="meters">meters</option>
                          <option value="units">units</option>
                          <option value="liters">liters</option>
                          <option value="litres">litres</option>
                          <option value="count">count</option>
                        </Field>
                        <ErrorMessage 
                          name={`requiredMaterials.${index}.unitType`} 
                          component="div" 
                          className={styles.errorMessage}
                        />
                      </td>
                      <td>
                        <Field
                          name={`requiredMaterials.${index}.quantity`}
                          type="number"
                          placeholder="Quantity"
                        />
                        <ErrorMessage 
                          name={`requiredMaterials.${index}.quantity`} 
                          component="div" 
                          className={styles.errorMessage}
                        />
                      </td>
                      <td>
                        <Field
                          as="select"
                          name={`requiredMaterials.${index}.provider`}
                        >
                          <option value="Select">Select</option>
                          <option value="Buyer">Buyer</option>
                          <option value="PPD">PPD</option>
                        </Field>
                        <ErrorMessage 
                          name={`requiredMaterials.${index}.provider`} 
                          component="div" 
                          className={styles.errorMessage}
                        />
                      </td>
                      <td>
                        <Field
                          as="select"
                          name={`requiredMaterials.${index}.mandatory`}
                        >
                          <option value="Select">Select</option>
                          <option value="true">Yes</option>
                          <option value="false">No</option>
                        </Field>
                        <ErrorMessage 
                          name={`requiredMaterials.${index}.mandatory`} 
                          component="div" 
                          className={styles.errorMessage}
                        />
                      </td>
                      <td>
                        <button
                          type="button"
                          className={styles.deleteButton}
                          onClick={() => {
                            if (values.requiredMaterials.length > 1) {
                              onDeleteConfirmation(() => remove(index));
                            }
                          }}
                          disabled={values.requiredMaterials.length === 1}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            cursor: values.requiredMaterials.length === 1 ? 'not-allowed' : 'pointer',
                            padding: '4px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: values.requiredMaterials.length === 1 ? '#9ca3af' : '#ef4444',
                            opacity: values.requiredMaterials.length === 1 ? 0.5 : 1,
                            margin: '0 auto'
                          }}
                        >
                          <Trash2 size={18} />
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
                materialName: '', 
                unitType: 'Select', 
                quantity: '', 
                provider: 'Select',
                mandatory: 'Select'
              })}
            >
              + Add More
            </button>
          </>
        )}
      </FieldArray>
      {typeof errors.requiredMaterials === 'string' && (
        <div className={styles.errorMessage}>
          <span className={styles.errorIcon}>⚠</span>
          <span>{errors.requiredMaterials}</span>
        </div>
      )}
    </section>
  );
};

export default RequiredMaterialsTable;
