'use client';
import { useState, useEffect } from 'react';
import { useLazyQuery } from '@apollo/client';
import ComparisonCard from 'apps/buyer/components/comparison-card/pricecomparisoncard';
import Tabs from 'apps/buyer/components/custom-tab';
import './index.css';

import { SET_SELECTED_TAB_INDEX } from '../../(store)/constant';
import { useDispatch, useSelector } from 'react-redux';
import {
  GET_RAIL_PRICE_COMPARISON_ALL_LISTS,
  GET_AIR_PRICE_COMPARISON_ALL_LISTS,
  GET_TRUCK_PRICE_COMPARISON_ALL_LISTS,
  GET_SEA_PRICE_COMPARISON_ALL_LISTS,
} from 'apps/buyer/graphql/queries';
import { useRouter } from 'next/navigation';

const PriceComparison = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const selectedTabIndex = useSelector(
    (state: { selectedTabIndex: string }) => state.selectedTabIndex
  );

  const [options, setOptions] = useState([
    { name: 'Airways', status: false },
    { name: 'Seaways', status: false },
    { name: 'Roadways', status: false },
    { name: 'Railways', status: false },
  ]);

  const [
    fetchAirData,
    { data: airData, loading: airLoading, error: airError },
  ] = useLazyQuery(GET_AIR_PRICE_COMPARISON_ALL_LISTS);
  const [
    fetchSeaData,
    { data: seaData, loading: seaLoading, error: seaError },
  ] = useLazyQuery(GET_SEA_PRICE_COMPARISON_ALL_LISTS);
  const [
    fetchRoadData,
    { data: roadData, loading: roadLoading, error: roadError },
  ] = useLazyQuery(GET_TRUCK_PRICE_COMPARISON_ALL_LISTS);
  const [
    fetchRailData,
    { data: railData, loading: railLoading, error: railError },
  ] = useLazyQuery(GET_RAIL_PRICE_COMPARISON_ALL_LISTS);

  useEffect(() => {
    if (selectedTabIndex === '0') {
      fetchAirData({ variables: { input: { status: 'Air' } } });
    } else if (selectedTabIndex === '1') {
      fetchSeaData({ variables: { input: { status: 'Sea' } } });
    } else if (selectedTabIndex === '2') {
      fetchRoadData({ variables: { input: { status: 'Road' } } });
    } else if (selectedTabIndex === '3') {
      fetchRailData({ variables: { input: { status: 'Rail' } } });
    }
  }, []);

  // Function to handle tab switching
  const updateOptions = (index: number) => {
    dispatch({ type: SET_SELECTED_TAB_INDEX, payload: index.toString() }); // Update Redux state
    if (index === 0) {
      fetchAirData({ variables: { input: { status: 'Air' } } });
    } else if (index === 1) {
      fetchSeaData({ variables: { input: { status: 'Sea' } } });
    } else if (index === 2) {
      fetchRoadData({ variables: { input: { status: 'Road' } } });
    } else if (index === 3) {
      fetchRailData({ variables: { input: { status: 'Rail' } } });
    }
  };

  // Conditional rendering based on selected tab, with different fields for each
  const renderContent = () => {
    if (selectedTabIndex === '0') {
      if (airLoading) return <p>Loading Air data...</p>;
      if (airError) return <p>Error loading Air data</p>;

      return airData?.getAirPriceComparisonAllLists?.data?.map(
        (item: any, index: number) => (
          <ComparisonCard
            key={index}
            service={item?.frieghtType || null}
            location={
              item?.ownerInfo?.businessName && item?.ownerInfo?.city
                ? `${item?.ownerInfo?.businessName}, ${item?.ownerInfo?.city}`
                : null
            }
            details={[
              item?.packageName && {
                label: 'Package Name',
                value: item?.packageName,
              },
              item?.pricePerWeight && {
                label: 'Price Per Weight',
                value: item?.pricePerWeight,
              },
              item?.maxWeight &&
                item?.minWeight && {
                  label: 'Weight',
                  value: `${item?.maxWeight} kg (above ${item?.minWeight} kg)`,
                },
              item?.priority &&
                item?.basePrice && {
                  label: 'Priority',
                  value: `${item.priority} (${item.basePrice})`,
                },
              item?.packageDimensions?.weight && {
                label: 'Package Weight',
                value: `${item.packageDimensions.weight} ${
                  item.packageDimensions.unit || ''
                }`,
              },
              item?.packageDimensions?.height &&
                item?.packageDimensions?.dimensionUnit &&
                item?.packageDimensions?.length && {
                  label: 'Package Dimensions',
                  value: `${item.packageDimensions.length} x ${
                    item.packageDimensions.width
                  } x ${item.packageDimensions.height} - ${
                    item.packageDimensions.dimensionUnit || ''
                  }`,
                },
              item?.weightUnit && {
                label: 'Weight Unit',
                value: item.weightUnit,
              },
              item?.shipmentType && {
                label: 'Shipment Type',
                value: `${item.shipmentType}${
                  item.shipmentType === 'INTERNATIONAL' &&
                  item?.internationalSurgePercentage
                    ? ` (${item?.internationalSurgePercentage})`
                    : ''
                }`,
              },
              item?.fuelCharge && {
                label: 'Fuel Charge',
                value: item.fuelCharge,
              },
              item?.transitEstimatedDays && {
                label: 'Transit Estimated Days',
                value: item.transitEstimatedDays,
              },
            ].filter(Boolean)}
          />
        )
      );
    } else if (selectedTabIndex === '1') {
      if (seaLoading) return <p>Loading Sea data...</p>;
      if (seaError) return <p>Error loading Sea data</p>;
      return seaData?.getSeaPriceComparisonAllLists?.data.map(
        (item: any, index: number) => (
          <ComparisonCard
            key={index}
            service={item.frieghtType || null} // Passes 'Sea' for this data
            location={
              item.ownerInfo?.businessName && item.ownerInfo?.city
                ? `${item.ownerInfo.businessName}, ${item.ownerInfo.city}`
                : null
            }
            details={[
              item?.packageName && {
                label: 'Package Name',
                value: item.packageName,
              },
              item?.pricePerWeight && {
                label: 'Price Per Weight',
                value: item.pricePerWeight,
              },
              item?.containerType && {
                label: 'Container Type',
                value: item.containerType,
              },
              item?.containerSize && {
                label: 'Container Size',
                value: item.containerSize
                  ?.replace('_', ' ')
                  .toLowerCase()
                  .replace(/\b\w/g, (char: string) => char.toUpperCase()),
              },
              item?.minWeight &&
                item?.maxWeight && {
                  label: 'Weight',
                  value: `${item.minWeight} - ${item.maxWeight} ${item.weightUnit}`,
                },
              item?.priority &&
                item?.basePrice && {
                  label: 'Priority',
                  value: `${item.priority} (${item.basePrice})`,
                },
              item?.shipmentType && {
                label: 'Shipment Type',
                value: `${item.shipmentType}${
                  item.shipmentType === 'INTERNATIONAL' &&
                  item?.internationalSurgePercentage
                    ? ` (${item?.internationalSurgePercentage})`
                    : ''
                }`,
              },

              item?.fuelCharge && {
                label: 'Fuel Charge',
                value: item.fuelCharge,
              },
              item?.transitEstimatedDays && {
                label: 'Transit Estimated Days',
                value: item.transitEstimatedDays,
              },
            ].filter(Boolean)}
          />
        )
      );
    } else if (selectedTabIndex === '2') {
      if (roadLoading) return <p>Loading Road data...</p>;
      if (roadError) return <p>Error loading Road data</p>;
      return roadData?.getTruckPriceComparisonAllLists?.data.map(
        (item: any, index: number) => (
          <ComparisonCard
            key={index}
            service={item.frieghtType || null} // Passes 'Road' for this data
            location={
              item.ownerInfo?.businessName && item.ownerInfo?.city
                ? `${item.ownerInfo.businessName}, ${item.ownerInfo.city}`
                : null
            }
            details={[
              item?.shipmentType &&
                item?.internationalSurgePercentage && {
                  label: 'Shipment Type',
                  value: `${item.shipmentType} ₹ (${item.internationalSurgePercentage})`,
                },
              item?.packageName && {
                label: 'Package Name',
                value: item.packageName,
              },
              item?.pricePerWeight && {
                label: 'Price Per Weight',
                value: item.pricePerWeight,
              },
              item?.truckType && {
                label: 'Truck Type',
                value: item.truckType
                  ?.replace('_', ' ')
                  .toLowerCase()
                  .replace(/\b\w/g, (char: string) => char.toUpperCase()),
              },
              item?.minWeight &&
                item?.maxWeight && {
                  label: 'Weight',
                  value: `${item.minWeight} - ${item.maxWeight} ${item.weightUnit}`,
                },
              item?.priority &&
                item?.basePrice && {
                  label: 'Priority',
                  value: `${item.priority} (${item.basePrice})`,
                },
              item?.fuelCharge && {
                label: 'Fuel Charge',
                value: item.fuelCharge,
              },
              item?.transitEstimatedDays && {
                label: 'Transit Estimated Days',
                value: item.transitEstimatedDays,
              },
            ].filter(Boolean)}
          />
        )
      );
    } else if (selectedTabIndex === '3') {
      if (railLoading) return <p>Loading Rail data...</p>;
      if (railError) return <p>Error loading Rail data</p>;
      return railData?.getRailPriceComparisonAllLists?.data.map(
        (item: any, index: number) => (
          <ComparisonCard
            key={index}
            service={item.frieghtType || null} // Passes 'Rail' for this data
            location={
              item.ownerInfo?.businessName && item.ownerInfo?.city
                ? `${item.ownerInfo.businessName}, ${item.ownerInfo.city}`
                : null
            }
            details={[
              item?.packageName && {
                label: 'Package Name',
                value: item.packageName,
              },
              item?.pricePerWeight && {
                label: 'Price Per Weight',
                value: item.pricePerWeight,
              },
              item?.carriageType?.length && {
                label: 'Carriage Type',
                value: item.carriageType
                  ?.map((type: string) =>
                    type
                      .replace('_', ' ')
                      .toLowerCase()
                      .replace(/\b\w/g, (char: string) => char.toUpperCase())
                  )
                  .join(', '),
              },
              item?.minWeight &&
                item?.maxWeight && {
                  label: 'Weight',
                  value: `${item.minWeight} - ${item.maxWeight} ${item.weightUnit}`,
                },
              item?.priority &&
                item?.basePrice && {
                  label: 'Priority',
                  value: `${item.priority} (${item.basePrice})`,
                },
              item?.shipmentType && {
                label: 'Shipment Type',
                value: `${item.shipmentType}${
                  item.shipmentType === 'INTERNATIONAL' &&
                  item?.internationalSurgePercentage
                    ? ` (${item?.internationalSurgePercentage})`
                    : ''
                }`,
              },
              item?.fuelCharge && {
                label: 'Fuel Charge',
                value: item.fuelCharge,
              },
              item?.transitEstimatedDays && {
                label: 'Transit Estimated Days',
                value: item.transitEstimatedDays,
              },
            ].filter(Boolean)}
          />
        )
      );
    }
    return <p>No data available</p>;
  };

  return (
    <div className="table-tabs rounded poContainer">
      <div className="tabs-container">
        <Tabs
          options={options}
          updateState={updateOptions}
          selectedTab={selectedTabIndex}
        />
       
      </div>
      <div
              className="d-flex align-items-center cursor-pointer back-arrow-container mb-1 mt-1"
              onClick={() => 
             
                router?.back()}
            >
              <i
                className="fa fa-angle-left back-arrow"
                style={{
                  fontSize: '25px',
                  marginLeft:"10px",
                
                  color: '#010101',
                }}
                aria-hidden="true"
              ></i>
              <h5 className="back-button m-0">Go Back</h5>
            </div>
      <div className="container   freight-card-container">
        {renderContent()}
      </div>
    </div>
  );
};

export default PriceComparison;
