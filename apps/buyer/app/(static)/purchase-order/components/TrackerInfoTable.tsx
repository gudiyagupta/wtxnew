'use client';

import { Table } from 'react-bootstrap';
import styles from '../page.module.css';

interface TrackerItem {
  box: string;
  tenderInfo: string;
  lastTempHumidity: string;
  lastUpdate: string;
}

interface TrackerInfoTableProps {
  trackerItems: TrackerItem[];
}

export default function TrackerInfoTable({ trackerItems }: TrackerInfoTableProps) {
  return (
    <div className={`${styles.trackerTableWrapper} mt-4 pt-4 border-top`}>
      <Table responsive className={styles.trackerTable}>
        <thead>
          <tr>
            <th>Box</th>
            <th>Tracker Info</th>
            <th>Last Temp & Humidity</th>
            <th>Last Update</th>
          </tr>
        </thead>
        <tbody>
          {trackerItems.map((item, index) => (
            <tr key={index}>
              <td className={styles.tableCell}>{item.box}</td>
              <td className={styles.tableCell}>{item.tenderInfo}</td>
              <td className={styles.tableCell}>{item.lastTempHumidity}</td>
              <td className={styles.tableCell}>{item.lastUpdate}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}

