'use client';
import React from 'react';
import { useRouter } from 'next/navigation';
import {
  GoogleMap,
  useLoadScript,
  Marker,
  Polyline,
} from '@react-google-maps/api';
import { Line } from 'react-chartjs-2';
import { ArrowLeft, Thermometer, Droplets, Battery, Signal } from 'lucide-react';
import Chart from 'chart.js/auto';
import { CategoryScale } from 'chart.js';

import styles from './page.module.css';

Chart.register(CategoryScale);

const TrackOrderPage = () => {
  const router = useRouter();

  // Static mock data matching the image
  const currentDate = '11/11/2025 | 19:02';
  const selectedTrackerId = 'UDIDJ38344-2'; // Second sensor is selected
  
  // Mock tracker list
  const trackerList = [
    { trackerId: 'UDIDJ38344-1', name: 'UDIDJ38344' },
    { trackerId: 'UDIDJ38344-2', name: 'UDIDJ38344' },
    { trackerId: 'UDIDJ38344-3', name: 'UDIDJ38344' },
  ];

  // Mock temperature data for chart (matching image exactly)
  // Image shows: starts ~27.8°C at 14:00, rises to ~28.2°C by 15:00, peaks ~29.5°C before 15:30, drops to ~28.5°C by 16:00, rises to ~28.8°C by 17:00, ends ~28.7°C at 18:00
  const chartData = {
    labels: ['14:00', '15:00', '16:00', '17:00', '18:00'],
    datasets: [
      {
        label: '',
        backgroundColor: 'rgba(0, 0, 0, 0.1)', // Light grey fill
        borderColor: '#3B82F6', // Blue line
        // Using higher value at 15:00 to create peak that extends toward 15:30
        data: [27.8, 29.0, 28.5, 28.8, 28.7], // Peak value at 15:00 creates curve that peaks around 15:30
        fill: true,
        tension: 0.5,
        pointRadius: 0,
        pointHoverRadius: 4,
        borderWidth: 2,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        enabled: true,
      },
    },
    scales: {
      y: {
        beginAtZero: false,
        min: 20,
        max: 30,
        ticks: {
          stepSize: undefined,
          callback: function (value: any) {
            // Show only specific ticks: 20°, 22°, 24°, 28°, 30°
            const allowedValues = [20, 22, 24, 28, 30];
            if (allowedValues.includes(value)) {
              return value + '°';
            }
            return '';
          },
        },
        grid: {
          display: true,
          color: 'rgba(0, 0, 0, 0.05)',
        },
      },
      x: {
        ticks: {
          maxTicksLimit: 5,
        },
        grid: {
          display: false,
        },
      },
    },
  };

  const mapContainerStyle = {
    width: '100%',
    height: '420px',
  };

  // Vilnius, Lithuania coordinates (matching the image)
  const mapCenter = { lat: 54.6872, lng: 25.2797 };

  // Mock route path (eastward across Vilnius)
  const routePath = [
    { lat: 54.6872, lng: 25.2797 },
    { lat: 54.6900, lng: 25.3000 },
    { lat: 54.6920, lng: 25.3200 },
    { lat: 54.6940, lng: 25.3400 },
  ];

  // Mock cargo data for table
  const cargoData = [
    {
      box: 'CARGO93839-01',
      trackerInfo: 'TM38293383923844',
      temperature: '32 °C',
      humidity: '65.03%',
      lastUpdate: '9:30:32 PM 29 Jan 3023',
      cargoAlert: 'No',
      status: 'Active',
    },
    {
      box: 'CARGO93839-02',
      trackerInfo: 'TM38293383923842',
      temperature: '32 °C',
      humidity: '65.03%',
      lastUpdate: '9:30:32 PM 29 Jan 3023',
      cargoAlert: 'No',
      status: 'Active',
    },
    {
      box: 'CARGO93839-03',
      trackerInfo: 'TM38293383923845',
      temperature: '32 °C',
      humidity: '65.03%',
      lastUpdate: '9:30:32 PM 29 Jan 3023',
      cargoAlert: 'No',
      status: 'Active',
    },
  ];

  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: 'AIzaSyC1U6s_cNHlar4BQQP17PDbwx93m8kRkp4',
  });

  if (loadError) {
    return <div>Error loading maps</div>;
  }

  return (
    <div className={styles.container}>
      <div className={styles.inner}>
        {/* Back Button */}
        <div className={styles.header}>
          <button
            className={styles.backButton}
            onClick={() => router.back()}
          >
            {/* <ArrowLeft size={20} /> */}
            <span>Back to Order Page</span>
          </button>
        </div>

        {/* Map + Temperature Monitor Section */}
        <div className={styles.mapGraphSection}>
          <div className={styles.mapGraphGrid}>
            {/* LEFT COLUMN - MAP */}
            <div className={styles.mapColumn}>
              <h3 className={styles.mapTitle}>Real Time Location</h3>
              <div className={styles.mapWrapper}>
                {isLoaded ? (
                  <GoogleMap
                    mapContainerStyle={mapContainerStyle}
                    zoom={11}
                    center={mapCenter}
                    options={{
                      styles: [
                        {
                          featureType: 'all',
                          elementType: 'labels',
                          stylers: [{ visibility: 'on' }],
                        },
                        {
                          featureType: 'all',
                          elementType: 'geometry',
                          stylers: [{ color: '#f5f5f5' }],
                        },
                        {
                          featureType: 'water',
                          elementType: 'geometry',
                          stylers: [{ color: '#e0e0e0' }],
                        },
                      ],
                    }}
                  >
                    {/* Vehicle marker - blue car icon */}
                    <Marker
                      position={routePath[0]}
                    />
                    {/* Route polyline - thick black line */}
                    <Polyline
                      path={routePath}
                      options={{
                        strokeColor: '#000000',
                        strokeOpacity: 1.0,
                        strokeWeight: 6,
                      }}
                    />
                  </GoogleMap>
                ) : (
                  <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f5f5' }}>
                    Loading map...
                  </div>
                )}
              </div>

              {/* Set Alert below map */}
              <div className={styles.alertSection}>
                <h4 className={styles.alertTitle}>Set Alert</h4>
                <div className={styles.alertInputs}>
                  <div className={styles.alertInputGroup}>
                    <input
                      type="text"
                      value="28.91 °C"
                      readOnly
                      className={styles.alertInput}
                    />
                  </div>
                  <label className={styles.alertLabel}>To</label>
                  <div className={styles.alertInputGroup}>
                    <input
                      type="text"
                      value="24.91 °C"
                      readOnly
                      className={styles.alertInput}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN - TEMPERATURE MONITOR */}
            <div className={styles.temperatureColumn}>
              <div className={styles.temperatureHeader}>
                <h3 className={styles.sectionTitle}>
                  Temperature Monitor
                </h3>
                <div className={styles.dateTime}>
                  {currentDate}
                </div>
              </div>

              {/* Grey container with tracker radios and chart */}
              <div className={styles.trackerChartContainer}>
                {/* Tracker Selection Radio Buttons */}
                <div className={styles.trackerRadios}>
                  {trackerList.map((tracker: any, index: number) => {
                    const isSelected = selectedTrackerId === tracker.trackerId;
                    return (
                    <label
                      key={tracker.trackerId || index}
                      className={`${styles.radioLabel} ${isSelected ? styles.radioLabelSelected : ''}`}
                    >
                      <input
                        type="radio"
                        name="tracker"
                        value={tracker.trackerId}
                        checked={selectedTrackerId === tracker.trackerId}
                        onChange={() => {}}
                      />
                      <div className={styles.radioContent}>
                        <span className={styles.trackerName}>
                          {tracker.name}
                        </span>
                        <div className={styles.trackerStats}>
                          <span>
                            <Signal
                              size={14}
                              className={styles.inlineIcon}
                            />
                          </span>
                          <span>
                            <Thermometer
                              size={14}
                              className={styles.inlineIcon}
                            />{' '}
                            32 °C
                          </span>
                          <span>
                            <Droplets
                              size={14}
                              className={styles.inlineIcon}
                            />{' '}
                            65.03%
                          </span>
                          <span>
                            <Battery
                              size={14}
                              className={styles.inlineIcon}
                            />{' '}
                            100% Battery
                          </span>
                        </div>
                      </div>
                    </label>
                    );
                  })}
                </div>

                {/* Temperature Graph */}
                <div className={styles.chartWrapper}>
                  <Line data={chartData} options={chartOptions} />
                </div>
              </div>

              {/* Cargo Alert and Stats below grey container */}
              <div className={styles.alertStatsRow}>
                {/* Middle: Cargo Alert */}
                <div className={styles.cargoAlertBox}>
                  <p className={styles.statLabel}>Cargo alert</p>
                  <h5 className={styles.statValue}>0</h5>
                </div>

                {/* Right: Maximum and Minimum */}
                  <div className={styles.maxMinItem}>
                    <p className={styles.statLabel}>Maximum</p>
                    <h5 className={styles.statValue}>28.91 °C</h5>
                  </div>
                  <div className={styles.maxMinItem}>
                    <p className={styles.statLabel}>Minimum</p>
                    <h5 className={styles.statValue}>24.91 °C</h5>
                  </div>
              </div>
            </div>
          </div>
        </div>

        {/* Cargo Details Table */}
        <div className={styles.tableSection}>
          <table className={styles.cargoTable}>
            <thead>
              <tr>
                <th>Box</th>
                <th>Tracker Info</th>
                <th>Temperate & Humidity</th>
                <th>Last Update</th>
                <th>Cargo Alert</th>
              </tr>
            </thead>
            <tbody>
              {cargoData.map((cargo, index) => (
                <tr key={index}>
                  <td>{cargo.box}</td>
                  <td>{cargo.trackerInfo}</td>
                  <td>
                    <div className={styles.tempHumidity}>
                      <span>
                        <Thermometer size={14} className={styles.inlineIcon} />
                        {cargo.temperature}
                      </span>
                      <span>
                        <Droplets size={14} className={styles.inlineIcon} />
                        {cargo.humidity}
                      </span>
                    </div>
                  </td>
                  <td>{cargo.lastUpdate}</td>
                  <td>
                    <div className={styles.alertCell}>
                      <span>{cargo.cargoAlert}</span>
                      <button className={styles.activeButton}>
                        {cargo.status}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TrackOrderPage;

