'use client';

import { useState } from 'react';
import { Modal } from '@wtx/shared/ui';
import Image from 'next/image';
import { Thermometer, Droplets, Bluetooth, MapPin, Link2 } from 'lucide-react';
import moment from 'moment';
import phoneHandImage from '../../../../libs/shared/ui/src/assets/phonehand.png';
import ContentCard from '../cards/ContentCard';
import styles from './tracker-information.module.css';

interface TrackerBox {
  box: string;
  trackerInfo: string | null;
  temperature: number | null;
  humidity: number | null;
  lastUpdate: string | null;
  status: 'Active' | 'Not Found';
}

interface TrackerInformationProps {
  trackerData?: TrackerBox[];
}

const helpSteps = [
  {
    title: 'Step 1',
    description:
      'Please enable your Bluetooth and location services to begin setup.',
    icon: Bluetooth,
  },
  {
    title: 'Step 2',
    description:
      'Search for any available tracking devices located near your position.',
    icon: MapPin,
  },
  {
    title: 'Step 3',
    description:
      'Connect with your recent orders and confirm the final connection.',
    icon: Link2,
  },
];

const TrackerInformation = ({ trackerData }: TrackerInformationProps) => {
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
  const [helpStepIndex, setHelpStepIndex] = useState(-1);
  const data = trackerData && trackerData.length > 0 ? trackerData : [];

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '--';
    try {
      return moment(dateString).format('h:mm:ss A D MMM YYYY');
    } catch {
      return '--';
    }
  };

  const openHelpModal = () => {
    setHelpStepIndex(-1);
    setIsHelpModalOpen(true);
  };

  const closeHelpModal = () => {
    setIsHelpModalOpen(false);
    setHelpStepIndex(-1);
  };

  const handleHelpButtonClick = () => {
    if (helpStepIndex < 0) {
      setHelpStepIndex(0);
      return;
    }

    if (helpStepIndex < helpSteps.length - 1) {
      setHelpStepIndex((currentStep) => currentStep + 1);
      return;
    }

    closeHelpModal();
  };

  const renderHelpIllustration = () => {
    if (helpStepIndex < 0) {
      return (
        <div className={styles.helpSummaryList}>
          {helpSteps.map((step) => {
            const Icon = step.icon;

            return (
              <div key={step.title} className={styles.helpSummaryRow}>
                <div className={styles.helpSummaryIcon}>
                  <Icon size={24} />
                </div>
                <div className={styles.helpSummaryText}>
                  <p className={styles.helpSummaryTitle}>{step.title}</p>
                  <p className={styles.helpSummaryDescription}>
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      );
    }

    if (helpStepIndex === 0) {
      return (
        <div className={styles.helpVisualStack}>
          <div className={styles.helpSettingCard}>
            <div className={styles.helpSettingLeft}>
              <Bluetooth size={25} strokeWidth={2.1} />
              <span>Bluetooth</span>
            </div>
            <span className={styles.helpToggle} aria-hidden="true">
              <span className={styles.helpToggleKnob}></span>
            </span>
          </div>
          <div className={styles.helpSettingCard}>
            <div className={styles.helpSettingLeft}>
              <MapPin size={25} strokeWidth={2.1} />
              <span>Location</span>
            </div>
            <span className={styles.helpToggle} aria-hidden="true">
              <span className={styles.helpToggleKnob}></span>
            </span>
          </div>
        </div>
      );
    }

    if (helpStepIndex === 1) {
      return (
        <div className={styles.signalVisual} aria-hidden="true">
          <div className={styles.signalArcOuter}></div>
          <div className={styles.signalArcMiddle}></div>
          <div className={styles.signalArcInner}></div>
          <div className={styles.signalDevice}></div>
          <span className={`${styles.signalDot} ${styles.signalDotOne}`}></span>
          <span className={`${styles.signalDot} ${styles.signalDotTwo}`}></span>
          <span className={`${styles.signalDot} ${styles.signalDotThree}`}></span>
        </div>
      );
    }

    return (
      <div className={styles.phoneHandVisual}>
        <Image
          src={phoneHandImage}
          alt="Phone showing connect to order"
          className={styles.phoneHandImage}
          priority={false}
        />
      </div>
    );
  };

  const headerActions = (
    <button
      type="button"
      className={styles.connectLink}
      onClick={openHelpModal}
    >
      How to connect Tracker?
    </button>
  );

  return (
    <>
      <ContentCard title="Tracker Information" headerActions={headerActions}>
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Box</th>
                <th>Tracker Info</th>
                <th>Temperate Data</th>
                <th>Last Update</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {data.length === 0 ? (
                <tr className={styles.emptyRow}>
                  <td colSpan={5} className={styles.emptyCell}>
                    <div className={styles.emptyStateTitle}>
                      No tracker information yet
                    </div>
                    <div className={styles.emptyStateHint}>
                      Connect a tracker to start receiving updates.
                    </div>
                  </td>
                </tr>
              ) : (
                data.map((row, index) => (
                  <tr key={index} className={styles.tableRow}>
                    <td className={styles.boxCell}>{row.box}</td>
                    <td className={styles.trackerInfoCell}>
                      {row.trackerInfo || '--'}
                    </td>
                    <td className={styles.temperatureCell}>
                      <div className={styles.temperatureData}>
                        <div className={styles.tempItem}>
                          <Thermometer className={styles.tempIcon} size={16} />
                          <span>
                            {row.temperature !== null
                              ? `${row.temperature} \u00B0C`
                              : '--'}
                          </span>
                        </div>
                        <div className={styles.tempItem}>
                          <Droplets className={styles.humidityIcon} size={16} />
                          <span>
                            {row.humidity !== null
                              ? `${row.humidity}%`
                              : '--'}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className={styles.lastUpdateCell}>
                      {formatDate(row.lastUpdate)}
                    </td>
                    <td className={styles.statusCell}>
                      <span
                        className={`${styles.statusBadge} ${
                          row.status === 'Active'
                            ? styles.statusActive
                            : styles.statusNotFound
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </ContentCard>

      <Modal
        open={isHelpModalOpen}
        setIsOpen={closeHelpModal}
        contentStyle={{
          width: 'min(378px, 92vw)',
          maxWidth: '378px',
          padding: '0',
          borderRadius: '22px',
          overflow: 'hidden',
        }}
      >
        <div className={styles.helpModalBody}>
          <div className={styles.helpModalHeader}>
            <h3 className={styles.helpModalTitle}>How to connect tracker?</h3>
          </div>
          <div className={styles.helpModalDivider}></div>
          <div className={styles.helpModalContent}>
            <div className={styles.helpModalTopText}>
              <p className={styles.helpModalIntro}>Follow this step</p>
              {helpStepIndex >= 0 && (
                <p className={styles.helpStepLabel}>
                  {helpSteps[helpStepIndex].title}
                </p>
              )}
            </div>
            {renderHelpIllustration()}
            {helpStepIndex >= 0 && (
              <>
                <p className={styles.helpStepDescription}>
                  {helpSteps[helpStepIndex].description}
                </p>
                <div
                  className={styles.helpPagination}
                  aria-label="Tracker help steps"
                >
                  {helpSteps.map((_, index) => (
                    <button
                      key={index}
                      type="button"
                      aria-label={`Go to ${helpSteps[index].title}`}
                      onClick={() => setHelpStepIndex(index)}
                      className={`${styles.helpPaginationDot} ${
                        index === helpStepIndex
                          ? styles.helpPaginationDotActive
                          : ''
                      }`}
                    ></button>
                  ))}
                </div>
              </>
            )}
            <button
              type="button"
              className={styles.helpModalButton}
              onClick={handleHelpButtonClick}
            >
              I Understand
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default TrackerInformation;
