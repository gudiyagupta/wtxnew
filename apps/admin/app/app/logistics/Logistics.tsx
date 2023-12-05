"use client"
import React, { useEffect, useRef, useState } from 'react'
import { GoogleMap, InfoWindow, Marker, useJsApiLoader } from '@react-google-maps/api';
import { API } from 'aws-amplify';
import { GraphQLQuery } from '@aws-amplify/api';
import '../assets/styles/custom.css'

const searchOrders = /* GraphQL */ `
query SearchOrders(
  $filter: SearchableOrderFilterInput
  $sort: [SearchableOrderSortInput]
  $limit: Int
  $nextToken: String
  $from: Int
  $aggregates: [SearchableOrderAggregationInput]
) {
  searchOrders(
    filter: $filter
    sort: $sort
    limit: $limit
    nextToken: $nextToken
    from: $from
    aggregates: $aggregates
  ) {
    items {
      id
      code
      items
      rating
      buyerId
      sellerId
      paymentId
      userId
      phone
      currency
      taxTotal
      deliveryTotal
      subTotal
      total
      reason
      pickupAddress
      billingAddress
      deliveryAddress
      orderStatus
      changeLog
      shipmentDetails
      orderDate
      extCarrierId
      serviceCode
      extShipmentId
      rateId
      specialInstructions
      deliveryInstructions
      seller {
        id
        name
        profile
        image
        phone
        email
        website
        address
        images
        rating
      }
      createdAt
      updatedAt
      __typename
    }
    nextToken
    total
    aggregateItems {
      name
      result {
        ... on SearchableAggregateScalarResult {
          value
        }
        ... on SearchableAggregateBucketResult {
          buckets {
            key
            doc_count
            __typename
          }
        }
      }
      __typename
    }
    __typename
  }
}
`;

const containerStyle = {
    width: '80vw',
    height: '500px'
};


const Logistics = () => {

    const [listOrders, setListOrders] = useState([])
    const [flipCard, setFlipCard] = useState<any[]>(listOrders.map((order: any) => ({ id: order.id, isFlip: false })));
    const [locationLat, setLocationLong] = useState<any>({})
    const [mapInstance, setMapInstance] = useState<any>(null);
    const [mapCenter, setMapCenter] = useState({
        lat: 38.1022015,
        lng: -84.55154979999999
    });
    const [selectedMarker, setSelectedMarker] = useState<any>(null); // State to keep track of selected marker
    const [infoWindowContent, setInfoWindowContent] = useState<any>({}); // State to store InfoWindow content
    console.log(infoWindowContent, "infoWindowContent");

    const mapRef = useRef<any>(null);

    useEffect(() => {
        fetchOrders()
    }, [])

    const fetchOrders = async () => {
        try {
            const response = await API.graphql<GraphQLQuery<any>>({
                query: searchOrders,
                variables: { limit: 6 }
            });
            const parsedOrders = response?.data?.searchOrders?.items?.map((order: any) => {
                if (order?.seller?.address) {
                    const parsedSellerAddress = JSON.parse(order?.seller?.address);
                    const parsedItems = JSON.parse(order?.items);
                    return {
                        ...order,
                        items: parsedItems,
                        seller: {
                            ...order.seller,
                            address: parsedSellerAddress,
                        }
                    }
                }
                return order;
            })
            setListOrders(parsedOrders)


            if (parsedOrders && parsedOrders.length > 0) {
                const firstCard = parsedOrders[0];
                const { latitude, longitude } = firstCard.seller.address;

                if (latitude && longitude) {
                    setLocationLong({ lat: parseFloat(latitude), lng: parseFloat(longitude) });
                }
            }


            // flipcard 
            const initialFlipCards = parsedOrders.map((order: any) => ({ id: order.id, isFlip: false }));
            setFlipCard(initialFlipCards);
        } catch (error) {
            console.log(error);
        }
    }

    const { isLoaded } = useJsApiLoader({
        id: 'google-map-script',
        googleMapsApiKey: "AIzaSyD6ejCRm3Z3wcbKPt4qZrNTEMc0E-S_8hc",
        libraries: ['geometry']
    })

    const [map, setMap] = React.useState(null)

    const onLoad = React.useCallback(function callback(map: any) {
        mapRef.current = map;
        setMapInstance(map);

        // Set the center dynamically based on mapCenter
        const bounds = new window.google.maps.LatLngBounds(mapCenter);
        map.fitBounds(bounds);
        setMap(map);
    }, [mapCenter]);

    const onUnmount = React.useCallback(function callback(map: any) {
        setMap(null);
    }, []);

    useEffect(() => {
        if (locationLat && !isNaN(locationLat.lat) && !isNaN(locationLat.lng)) {
            setMapCenter({ lat: locationLat.lat, lng: locationLat.lng });
        }
    }, [locationLat]);

    useEffect(() => {
        if (mapInstance && locationLat.lat && locationLat.lng) {
            const map = mapRef.current;

            const currentCenter = map.getCenter();

            if (window.google.maps.geometry) {
                const newCenter = new window.google.maps.LatLng(locationLat.lat, locationLat.lng);
                const distance = window.google.maps.geometry.spherical.computeDistanceBetween(currentCenter, newCenter);
                const zoomLevel = Math.floor(16 - Math.log2(distance / 1000));

                map.panTo({ lat: locationLat.lat, lng: locationLat.lng });
                map.setZoom(zoomLevel > 0 ? zoomLevel : 1);
            } else {
                console.error('Google Maps Geometry library not loaded.');
            }
        }
    }, [mapInstance, locationLat]);

    // handle Flip BackCard 
    const handleBackCard = (id: any, lat: any, lng: any) => {
        const cardIndex = flipCard.findIndex((card: any) => card.id === id);
        const updatedFlipCard = [...flipCard];
        updatedFlipCard[cardIndex].isFlip = !updatedFlipCard[cardIndex].isFlip;
        setFlipCard(updatedFlipCard);

        const newLat = parseFloat(lat);
        const newLng = parseFloat(lng);
        if (!isNaN(newLat) && !isNaN(newLng)) {
            setLocationLong({ lat: newLat, lng: newLng });
        } else {
            console.error('Invalid latitude or longitude values');
        }
    }

    console.log(listOrders, "listOrder");
    

    return isLoaded ? (
        <>
            <GoogleMap
                mapContainerStyle={containerStyle}
                center={mapCenter}
                zoom={10}
                onLoad={onLoad}
                onUnmount={onUnmount}
            >
                {listOrders.map((listOrder: any) => (
                    <Marker
                        key={listOrder.id}
                        position={{
                            lat: parseFloat(listOrder.seller.address.latitude),
                            lng: parseFloat(listOrder.seller.address.longitude)
                        }}
                        onClick={() => {
                            setSelectedMarker(listOrder);
                            setInfoWindowContent(listOrder);
                        }}
                    />
                ))}

                {selectedMarker && (
                    <InfoWindow
                        position={{
                            lat: parseFloat(selectedMarker.seller.address.latitude),
                            lng: parseFloat(selectedMarker.seller.address.longitude)
                        }}
                        onCloseClick={() => setSelectedMarker(null)}
                    >
                        <div>
                           <div className="d-flex align-items-center flex-wrap mb-2">
                           <div className="">
                           <img src={infoWindowContent?.seller?.image} alt="" className="img-fluid me-3" style={{width: '50px'}} />
                           </div>
                           <div className="">
                           <h4>{infoWindowContent?.seller?.name}</h4>
                           <p>{infoWindowContent?.seller?.address.address_line1}</p>
                           </div>
                           </div>
                            <p className='mb-2'> <b>Email</b>: {infoWindowContent?.seller?.email}</p>
                            <p className='mb-2'> <b>phone</b>: {infoWindowContent?.seller?.phone}</p>
                            <p className='mb-2'> <b>Rating</b>: {infoWindowContent?.seller?.rating}</p>
                            <p className='mb-2'> <b>subTotal</b>: {infoWindowContent?.total}</p>
                        </div>
                    </InfoWindow>
                )}
                <> </>
            </GoogleMap>
            <>
                <div className="row mt-5">
                    {listOrders.map((listOrder: any) => {
                        return (
                            <div className="col-lg-2 d-flex justify-content-center" key={listOrder?.id}>
                                <div className="logistics_scene scene--card">
                                    <div className={`${flipCard.find((card: any) => card.id === listOrder.id)?.isFlip ? 'is-flipped' : ''} card h-100`} onClick={() =>
                                        handleBackCard(listOrder?.id, listOrder?.seller?.address?.latitude, listOrder.seller.address.longitude)
                                    }>
                                        <div className="card__face card__face_front rounded">
                                            <div className="d-flex flex-column h-100 justify-content-around">
                                                <h4 className='text-white pt-3'>WORLD TRADE <i className="bi bi-info-circle"></i></h4>
                                                <div className=''>
                                                    <h4 className='text-white text-uppercase'>{listOrder?.seller?.name}</h4>
                                                </div>
                                                <div className="px-3 d-flex justify-content-between">
                                                    <div className=''>
                                                        <p className='mb-0 text-start'>{listOrder?.seller?.address?.country}</p>
                                                        <p className='text-start'>Total: USD {listOrder?.total}</p>
                                                    </div>
                                                    <div>
                                                        <i className="bi bi-qr-code fs-3"></i>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="card__face card__face_back rounded px-3">
                                            <div className="d-flex justify-content-between pt-3">
                                                <h3 className='text-white'>WTX</h3>
                                                <i className="bi bi-info-circle"></i>
                                            </div>
                                            <div className="d-flex">
                                                <img src={listOrder?.seller?.image} alt="" className="img-fluid rounded" style={{ width: '75px', objectFit: 'contain' }} />
                                                <div className="ms-2 text-start">
                                                    <h6 className='text-white'>{listOrder?.seller?.name}</h6>
                                                    <p style={{ fontSize: '14px' }}>{listOrder?.seller?.address?.address_line1}</p>
                                                </div>
                                            </div>
                                            <div className="d-flex align-items-center mt-3">
                                                <h2 className='me-2 mb-0'> <i className="bi bi-house-gear-fill fs-5 text-white"></i> </h2>
                                                <p className='mb-0'>{listOrder?.seller?.name}</p>
                                            </div>
                                            <div className="d-flex align-items-center">
                                                <h2 className='me-2 mb-0'> <i className="bi bi-envelope fs-5 text-white"></i> </h2>
                                                <p className='mb-0'>{listOrder?.seller?.email}</p>
                                            </div>
                                            <div className="d-flex align-items-center">
                                                <h2 className='me-2 mb-0'><i className="bi bi-telephone fs-5 text-white"></i> </h2>
                                                <p className='mb-0'>{listOrder?.seller?.phone}</p>
                                            </div>
                                            <p className='text-start mb-0 mt-2'>Farmer History</p>
                                            <div className="text-start">
                                                <i className="bi bi-star"></i> {listOrder?.seller?.rating ? listOrder?.seller?.rating : 'No Ratings'}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )
                    })}

                </div>
            </>

        </>

    ) : <></>
}

export default Logistics