import React from 'react';
import { Field } from 'formik';
import styles from '../rfq-quote.module.css';

interface TrackerRequirementProps {
  values: {
    trackerRequirement: {
      requiredTrackers: number;
      perBox: string;
      totalTrackers: number;
      cost: number;
    };
  };
}

const TrackerRequirement: React.FC<TrackerRequirementProps> = ({ values }) => {
  return (
    <section className={styles.sectionCard}>
      <header className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>Tracker Requirement</h2>
      </header>

      <div className={styles.trackerContainer}>
        <div className={styles.trackerRow}>
          <div className={styles.trackerField}>
            <label className={styles.trackerLabel}>Required Trackers on</label>
            <Field
              name="trackerRequirement.requiredTrackers"
              type="number"
              className={styles.inputControl}
            />
          </div>
          
          <div className={styles.trackerField}>
            <label className={styles.trackerLabel}>Per Box</label>
            <Field
              as="select"
              name="trackerRequirement.perBox"
              className={styles.selectControl}
            >
              <option value="Per Box">Per Box</option>
              <option value="Per Item">Per Item</option>
            </Field>
          </div>
          
          <div className={styles.trackerField}>
            <label className={styles.trackerLabel}>Total Number of Tracker Required</label>
            <Field
              name="trackerRequirement.totalTrackers"
              type="number"
              className={styles.inputControl}
            />
          </div>
          
          <div className={styles.trackerField}>
            <label className={styles.trackerLabel}>Cost ($)</label>
            <Field
              name="trackerRequirement.cost"
              type="number"
              className={styles.inputControl}
            />
          </div>
        </div>

        <div className={styles.trackerWarning}>
          <span>0 Trackers available in your inventory</span>
          <a href="#" className={styles.trackerLink}>
            Purchase Tracker
          </a>
        </div>
      </div>
    </section>
  );
};

export default TrackerRequirement;
