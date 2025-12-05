import React, { useRef } from 'react';
import { Field, ErrorMessage, FormikErrors, FormikTouched, FormikValues } from 'formik';
import styles from '../rfq-quote.module.css';

interface AdditionalNotesProps {
  values: { additionalNotes: string; supportingDocs: { id: string; name: string; file?: File }[] };
  errors: FormikErrors<FormikValues>;
  touched: FormikTouched<FormikValues>;
  setFieldValue: (field: string, value: unknown) => void;
}

const AdditionalNotes: React.FC<AdditionalNotesProps> = ({
  values,
  errors,
  touched,
  setFieldValue,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleAddSupportingDocs = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const newDoc = {
      id: `${Date.now()}-${file.name}`,
      file,
      name: file.name,
    };
    const updated = [...(values.supportingDocs || []), newDoc];
    setFieldValue('supportingDocs', updated);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemoveSupportingDoc = (id: string) => {
    const updated = (values.supportingDocs || []).filter((doc) => doc.id !== id);
    setFieldValue('supportingDocs', updated);
  };

  return (
    <section className={styles.sectionCard}>
      <header className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>Additional Notes</h2>
      </header>
    <div className={styles.additionalNotesContainer}>
      <div className={styles.fieldGroup}>
        <Field
          as="textarea"
          name="additionalNotes"
          className={styles.textareaControl}
          rows={4}
          placeholder="Add any additional details or comments here"
        />
        <ErrorMessage 
          name="additionalNotes" 
          component="div" 
          className={styles.errorMessage}
        />
        <small style={{ color: '#6b7280', fontSize: '14px' }}>
          {values.additionalNotes.length}/500 characters
        </small>
      </div>

      <div className={styles.fieldGroup}>
        <label className="form-label mb-2" style={{ color: '#6b7280', fontSize: '14px' }}>
          Attach any supporting document (optional)
        </label>

        <div
          style={{
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            padding: '16px 20px',
            background: '#fff',
            display: 'flex',
            justifyContent: 'flex-start',
            alignItems: 'center',
            minHeight: '72px',
          }}
        >
          <button
            type="button"
            onClick={handleAddSupportingDocs}
            style={{
              background: '#fff',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              padding: '8px 16px',
              color: '#374151',
              fontWeight: 500,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '14px',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#f9fafb';
              e.currentTarget.style.borderColor = '#d1d5db';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = '#fff';
              e.currentTarget.style.borderColor = '#e5e7eb';
            }}
          >
            ⬆ Add Document
          </button>
          <input
            type="file"
            ref={fileInputRef}
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />
        </div>

        {values.supportingDocs?.length > 0 && (
          <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {values.supportingDocs.map((doc) => (
              <div
                key={doc.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  padding: '10px 14px',
                  background: '#fff',
                }}
              >
                <span
                  style={{
                    fontSize: '14px',
                    color: '#111827',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                  title={doc.name}
                >
                  {doc.name}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemoveSupportingDoc(doc.id)}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    color: '#dc2626',
                    cursor: 'pointer',
                    fontSize: '16px',
                    marginLeft: '12px',
                  }}
                  aria-label="Remove document"
                >
                  🗑️
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
      </div>
    </section>
  );
};

export default AdditionalNotes;
