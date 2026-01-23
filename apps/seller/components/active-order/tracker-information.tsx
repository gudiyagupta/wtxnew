import ContentCard from '../cards/ContentCard';
import { Thermometer, Droplets } from 'lucide-react';
import moment from 'moment';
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

const TrackerInformation = ({ trackerData }: TrackerInformationProps) => {
  const data = trackerData && trackerData.length > 0 ? trackerData : [];

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '--';
    try {
      return moment(dateString).format('h:mm:ss A D MMM YYYY');
    } catch {
      return '--';
    }
  };

  const headerActions = (
    <a href="#" className={styles.connectLink}>
      How to connect Tracker?
    </a>
  );

  return (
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
  );
};

export default TrackerInformation;
