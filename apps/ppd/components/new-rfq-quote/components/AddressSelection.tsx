import React, { useEffect, useRef, useState } from 'react';
import { Field, FormikErrors, FormikTouched } from 'formik';
import { useQuery, useMutation } from '@apollo/client';
import Cookies from 'js-cookie';
import toast from 'react-hot-toast';
import { GET_USER_DATA } from '../../../graphql/queries/index';
import { ADD_STEP1_ADDRESS, DELETE_STEP1_ADDRESS } from '../../../graphql/mutation/query/index';
import ConfirmationModal from './ConfirmationModal';
import styles from '../rfq-quote.module.css';

interface AddressSelectionProps {
  values: { pickupDeliveryAddress: string };
  errors: FormikErrors<any>;
  touched: FormikTouched<any>;
  setFieldValue: (field: string, value: unknown) => void;
  rfqData?: any;
}

type Address = {
  id: string;
  title: string;
  line1: string;
  line2?: string;
  contact?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
  addressLableName?: string;
  contactName?: string;
  email?: string;
  phoneNumber?: string;
  isDefault?: boolean;
};

const AddressSelection: React.FC<AddressSelectionProps> = ({
  values,
  errors,
  touched,
  setFieldValue,
  rfqData,
}) => {
  const userId = Cookies.get('userId');
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [addressToDelete, setAddressToDelete] = useState<Address | null>(null);
  const [newAddress, setNewAddress] = useState({
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    country: '',
    zipCode: '',
    contact: '',
    addressLableName: '',
    contactName: '',
    email: '',
    phoneNumber: '',
  });

  const addressLine1Ref = useRef<HTMLInputElement | null>(null);
  const autocompleteRef = useRef<any>(null);

  // Fetch user data to get addresses from step1Data
  const { data: userData, refetch: refetchUserData } = useQuery(GET_USER_DATA, {
    variables: {
      getUserId: userId || '',
    },
    skip: !userId,
  });

  const [addAddressMutation] = useMutation(ADD_STEP1_ADDRESS);
  const [deleteAddressMutation] = useMutation(DELETE_STEP1_ADDRESS);

  // Format address object to display string
  const formatAddressLine = (addr: any): string => {
    const parts = [
      addr.addressLine1,
      addr.addressLine2,
      addr.city,
      addr.state,
      addr.country,
      addr.zipCode,
    ].filter(Boolean);
    return parts.join(', ');
  };

  // Check if two addresses are the same
  const areAddressesEqual = (addr1: any, addr2: any): boolean => {
    return (
      addr1.addressLine1 === addr2.addressLine1 &&
      addr1.city === addr2.city &&
      addr1.state === addr2.state &&
      addr1.country === addr2.country &&
      addr1.zipCode === addr2.zipCode
    );
  };

  // Load addresses from API and pre-select pickUpAddress from RFQ
  useEffect(() => {
    if (!userData?.getUser?.data?.step1Data?.addresses) return;

    const userAddresses = userData.getUser.data.step1Data.addresses || [];
    const registeredBusinessName = userData.getUser.data.step1Data.registeredBusinessName || '';

    // Convert API addresses to component format
    const formattedAddresses: Address[] = userAddresses.map((addr: any, index: number) => ({
      id: `user-addr-${index}`,
      title: registeredBusinessName || `Address ${index + 1}`,
      line1: formatAddressLine(addr),
      addressLine1: addr.addressLine1 || '',
      addressLine2: addr.addressLine2 || '',
      city: addr.city || '',
      state: addr.state || '',
      country: addr.country || '',
      zipCode: addr.zipCode || '',
      addressLableName: addr.addressLableName || '',
      contactName: addr.contactName || '',
      email: addr.email || '',
      phoneNumber: addr.phoneNumber || '',
      isDefault: addr.isDefault || false,
    }));

    // Add pickUpAddress from RFQ if it exists and is not already in the list
    if (rfqData?.pickUpAddress) {
      // Handle both string (JSON) and object formats
      let pickupAddr: any;
      if (typeof rfqData.pickUpAddress === 'string') {
        try {
          pickupAddr = JSON.parse(rfqData.pickUpAddress);
        } catch {
          // If parsing fails, treat as null
          pickupAddr = null;
        }
      } else {
        pickupAddr = rfqData.pickUpAddress;
      }

      if (pickupAddr && (pickupAddr.addressLine1 || pickupAddr.address_line1)) {
        const pickupFormatted: Address = {
          id: 'rfq-pickup-addr',
          title: registeredBusinessName || 'RFQ Pickup Address',
          line1: formatAddressLine(pickupAddr),
          addressLine1: pickupAddr.addressLine1 || pickupAddr.address_line1 || '',
          addressLine2: pickupAddr.addressLine2 || pickupAddr.address_line2 || '',
          city: pickupAddr.city || '',
          state: pickupAddr.state || '',
          country: pickupAddr.country || '',
          zipCode: pickupAddr.zipCode || pickupAddr.zip_code || pickupAddr.postal_code || '',
        };

        // Check if pickup address already exists in user addresses
        const exists = formattedAddresses.some((addr) =>
          areAddressesEqual(addr, pickupFormatted)
        );

        if (!exists) {
          formattedAddresses.unshift(pickupFormatted);
        }
      }
    }

    setAddresses(formattedAddresses);

    // Pre-select the pickup address from RFQ
    if (rfqData?.pickUpAddress && formattedAddresses.length > 0) {
      // Handle both string (JSON) and object formats
      let pickupAddr: any;
      if (typeof rfqData.pickUpAddress === 'string') {
        try {
          pickupAddr = JSON.parse(rfqData.pickUpAddress);
        } catch {
          pickupAddr = null;
        }
      } else {
        pickupAddr = rfqData.pickUpAddress;
      }

      if (pickupAddr) {
        const selectedAddr = formattedAddresses.find((addr) =>
          areAddressesEqual(addr, {
            addressLine1: pickupAddr.addressLine1 || pickupAddr.address_line1 || '',
            city: pickupAddr.city || '',
            state: pickupAddr.state || '',
            country: pickupAddr.country || '',
            zipCode: pickupAddr.zipCode || pickupAddr.zip_code || pickupAddr.postal_code || '',
          })
        );
        if (selectedAddr && !values.pickupDeliveryAddress) {
          setFieldValue('pickupDeliveryAddress', selectedAddr.id);
        }
      }
    }
  }, [userData, rfqData, setFieldValue, values.pickupDeliveryAddress]);

  // Initialize Google Places Autocomplete for address line 1
  useEffect(() => {
    if (!showAddForm || !addressLine1Ref.current) return;
    if (typeof window === 'undefined' || !(window as any)?.google?.maps?.places) return;

    const parsePlace = (place: google.maps.places.PlaceResult) => {
      const addressComponents: any = {
        country: '',
        state: '',
        city: '',
        zipCode: '',
      };
      const lineParts: string[] = [];
      const extraParts: string[] = [];

      place.address_components?.forEach((component) => {
        const type = component.types[0];
        if (type === 'country') addressComponents.country = component.long_name;
        else if (type === 'administrative_area_level_1') addressComponents.state = component.long_name;
        else if (type === 'locality' || type === 'sublocality') addressComponents.city = component.long_name;
        else if (type === 'postal_code') addressComponents.zipCode = component.long_name;
        else if (['street_number', 'route', 'neighborhood', 'premise'].includes(type))
          lineParts.push(component.long_name);
        else if (['subpremise', 'intersection', 'landmark', 'sublocality_level_1'].includes(type))
          extraParts.push(component.long_name);
      });

      setNewAddress((prev) => ({
        ...prev,
        addressLine1: lineParts.length ? lineParts.join(' ') : place.formatted_address || prev.addressLine1,
        addressLine2: extraParts.join(' '),
        country: addressComponents.country || prev.country,
        state: addressComponents.state || prev.state,
        city: addressComponents.city || prev.city,
        zipCode: addressComponents.zipCode || prev.zipCode,
      }));
    };

    if (!autocompleteRef.current) {
      autocompleteRef.current = new (window as any).google.maps.places.Autocomplete(addressLine1Ref.current, {
        fields: ['formatted_address', 'address_components', 'name'],
        types: ['address'],
      });
      autocompleteRef.current.addListener('place_changed', () => {
        const place = autocompleteRef.current.getPlace();
        if (place) parsePlace(place);
      });
    }
  }, [showAddForm]);

  const saveAddress = async () => {
    const { addressLine1, city, state, country, zipCode, addressLine2, addressLableName, contactName, email, phoneNumber } = newAddress;
    if (!addressLine1 || !city || !state || !country || !zipCode) {
      toast.error('Please fill all required fields');
      return;
    }

    try {
      setLoading(true);
      const { data } = await addAddressMutation({
        variables: {
          input: {
            addresses: [
              {
                addressLine1: addressLine1.trim(),
                addressLine2: addressLine2?.trim() || null,
                city: city.trim(),
                state: state.trim(),
                country: country.trim(),
                zipCode: zipCode.trim(),
                addressLableName: addressLableName?.trim() || null,
                contactName: contactName?.trim() || null,
                email: email?.trim() || null,
                phoneNumber: phoneNumber?.trim() || null,
              },
            ],
            address: {
              addressLine1: addressLine1.trim(),
              addressLine2: addressLine2?.trim() || null,
              city: city.trim(),
              state: state.trim(),
              country: country.trim(),
              zipCode: zipCode.trim(),
              addressLableName: addressLableName?.trim() || null,
              contactName: contactName?.trim() || null,
              email: email?.trim() || null,
              phoneNumber: phoneNumber?.trim() || null,
            },
          },
        },
      });

      if (data?.addStep1Address?.success) {
        toast.success('Address added successfully!');
        await refetchUserData();
        setShowAddForm(false);
        setNewAddress({
          addressLine1: '',
          addressLine2: '',
          city: '',
          state: '',
          country: '',
          zipCode: '',
          contact: '',
          addressLableName: '',
          contactName: '',
          email: '',
          phoneNumber: '',
        });
      } else {
        toast.error(data?.addStep1Address?.message || 'Failed to add address');
      }
    } catch (error: any) {
      console.error('Error adding address:', error);
      toast.error(error.message || 'Failed to add address');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (address: Address) => {
    setAddressToDelete(address);
    setShowDeleteModal(true);
  };

  const confirmDeleteAddress = async () => {
    if (!addressToDelete) return;

    try {
      setLoading(true);
      const { data } = await deleteAddressMutation({
        variables: {
          input: {
            addressLine1: addressToDelete.addressLine1,
            // addressLine2: addressToDelete.addressLine2 || null,
            city: addressToDelete.city,
            state: addressToDelete.state,
            country: addressToDelete.country,
            zipCode: addressToDelete.zipCode,
          },
        },
      });

      if (data?.deleteStep1Address?.success) {
        toast.success('Address deleted successfully!');
        await refetchUserData();
        // Clear selection if deleted address was selected
        if (values.pickupDeliveryAddress === addressToDelete.id) {
          setFieldValue('pickupDeliveryAddress', '');
        }
      } else {
        toast.error(data?.deleteStep1Address?.message || 'Failed to delete address');
      }
    } catch (error: any) {
      console.error('Error deleting address:', error);
      toast.error(error.message || 'Failed to delete address');
    } finally {
      setLoading(false);
      setShowDeleteModal(false);
      setAddressToDelete(null);
    }
  };

  return (
    <section className={styles.sectionCard}>
      <header className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>Select your Pickup/Delivery Address</h2>
      </header>

      {errors.pickupDeliveryAddress && touched.pickupDeliveryAddress && (
        <div className={styles.errorMessage}>
          <span className={styles.errorIcon}>⚠</span>
          <span>
            {typeof errors.pickupDeliveryAddress === 'string'
              ? errors.pickupDeliveryAddress
              : ''}
          </span>
        </div>
      )}

      <div className={styles.addressContainer}>
        {addresses.map((addr) => {
          const regionLine = [addr.city, addr.state, addr.country].filter(Boolean).join(', ');
          const contactLine = [addr.contactName, addr.phoneNumber].filter(Boolean).join(' | ');
          return (
            <div className={styles.addressOption} key={addr.id}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px', flexShrink: 0 }}>
                {addr.isDefault && (
                  <span style={{
                    display: 'inline-block',
                    padding: '2px 8px',
                    fontSize: '11px',
                    fontWeight: 600,
                    borderRadius: '12px',
                    background: '#e0f2fe',
                    color: '#0369a1',
                    border: '1px solid #bae6fd',
                    lineHeight: '1.6',
                    whiteSpace: 'nowrap',
                  }}>
                    Default Address
                  </span>
                )}
                <Field
                  type="radio"
                  name="pickupDeliveryAddress"
                  value={addr.id}
                  checked={values.pickupDeliveryAddress === addr.id}
                />
              </div>
              <div className={styles.addressContent}>
                {(addr.addressLableName || addr.title) && (
                  <div className={styles.addressTitle}>
                    {addr.addressLableName || addr.title}
                  </div>
                )}
                <div className={styles.addressDetails}>
                  <div>{addr.addressLine1}{addr.addressLine2 ? `, ${addr.addressLine2}` : ''}</div>
                  <div>{regionLine}{addr.zipCode ? `, ${addr.zipCode}` : ''}</div>
                  {contactLine && <div>{contactLine}</div>}
                  {addr.email && <div>{addr.email}</div>}
                </div>
                {addr.id.startsWith('user-addr-') && (
                  <button
                    type="button"
                    onClick={() => handleDeleteClick(addr)}
                    disabled={loading}
                    style={{
                      marginTop: '6px',
                      padding: '0',
                      background: 'transparent',
                      border: 'none',
                      color: '#ef4444',
                      cursor: loading ? 'not-allowed' : 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '13px',
                    }}
                    title="Delete address"
                    aria-label="Delete address"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      style={{ opacity: loading ? 0.5 : 1 }}
                    >
                      <path
                        d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2M10 11v6M14 11v6"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    Remove
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {!showAddForm && (
          <button
            type="button"
            className={styles.addMoreButton}
            onClick={() => setShowAddForm(true)}
            disabled={loading}
          >
            + Add New Address
          </button>
        )}

        {showAddForm && (
          <div style={{ padding: '16px', borderTop: '1px solid #e5e7eb' }}>
            {/* Row 1: Address Line 1 & 2 */}
            <div style={{ display: 'grid', gap: '10px', gridTemplateColumns: '1fr 1fr', marginBottom: '10px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '13px', fontWeight: 500, color: '#374151' }}>
                  Address Line 1 <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  className={styles.inputControl}
                  placeholder="Address Line 1"
                  ref={addressLine1Ref}
                  value={newAddress.addressLine1}
                  onChange={(e) => setNewAddress((p) => ({ ...p, addressLine1: e.target.value }))}
                  onFocus={() => {
                    if (!autocompleteRef.current && typeof window !== 'undefined' && (window as any)?.google?.maps?.places) {
                      autocompleteRef.current = new (window as any).google.maps.places.Autocomplete(
                        addressLine1Ref.current,
                        {
                          fields: ['formatted_address', 'address_components', 'name'],
                          types: ['address'],
                        }
                      );
                      autocompleteRef.current.addListener('place_changed', () => {
                        const place = autocompleteRef.current.getPlace();
                        if (place) {
                          const addressComponents: any = { country: '', state: '', city: '', zipCode: '' };
                          const lineParts: string[] = [];
                          const extraParts: string[] = [];
                          place.address_components?.forEach((component: any) => {
                            const type = component.types[0];
                            if (type === 'country') addressComponents.country = component.long_name;
                            else if (type === 'administrative_area_level_1') addressComponents.state = component.long_name;
                            else if (type === 'locality' || type === 'sublocality') addressComponents.city = component.long_name;
                            else if (type === 'postal_code') addressComponents.zipCode = component.long_name;
                            else if (['street_number', 'route', 'neighborhood', 'premise'].includes(type)) lineParts.push(component.long_name);
                            else if (['subpremise', 'intersection', 'landmark', 'sublocality_level_1'].includes(type)) extraParts.push(component.long_name);
                          });
                          setNewAddress((prev) => ({
                            ...prev,
                            addressLine1: lineParts.length ? lineParts.join(' ') : place.formatted_address || prev.addressLine1,
                            addressLine2: extraParts.join(' '),
                            country: addressComponents.country || prev.country,
                            state: addressComponents.state || prev.state,
                            city: addressComponents.city || prev.city,
                            zipCode: addressComponents.zipCode || prev.zipCode,
                          }));
                        }
                      });
                    }
                  }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '13px', fontWeight: 500, color: '#374151' }}>Address Line 2</label>
                <input
                  className={styles.inputControl}
                  placeholder="Address Line 2"
                  value={newAddress.addressLine2}
                  onChange={(e) => setNewAddress((p) => ({ ...p, addressLine2: e.target.value }))}
                />
              </div>
            </div>
            {/* Row 2: City, State, Country */}
            <div style={{ display: 'grid', gap: '10px', gridTemplateColumns: '1fr 1fr 1fr', marginBottom: '10px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '13px', fontWeight: 500, color: '#374151' }}>
                  City <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  className={styles.inputControl}
                  placeholder="City"
                  value={newAddress.city}
                  onChange={(e) => setNewAddress((p) => ({ ...p, city: e.target.value }))}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '13px', fontWeight: 500, color: '#374151' }}>
                  State <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  className={styles.inputControl}
                  placeholder="State"
                  value={newAddress.state}
                  onChange={(e) => setNewAddress((p) => ({ ...p, state: e.target.value }))}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '13px', fontWeight: 500, color: '#374151' }}>
                  Country <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  className={styles.inputControl}
                  placeholder="Country"
                  value={newAddress.country}
                  onChange={(e) => setNewAddress((p) => ({ ...p, country: e.target.value }))}
                />
              </div>
            </div>
            {/* Row 3: Zip Code & Address Label Name */}
            <div style={{ display: 'grid', gap: '10px', gridTemplateColumns: '1fr 1fr', marginBottom: '10px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '13px', fontWeight: 500, color: '#374151' }}>
                  Zip / Postal Code <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  className={styles.inputControl}
                  placeholder="Zip / Postal Code"
                  value={newAddress.zipCode}
                  onChange={(e) => setNewAddress((p) => ({ ...p, zipCode: e.target.value }))}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '13px', fontWeight: 500, color: '#374151' }}>Address Label Name</label>
                <input
                  className={styles.inputControl}
                  placeholder="e.g. Home, Office"
                  value={newAddress.addressLableName}
                  onChange={(e) => setNewAddress((p) => ({ ...p, addressLableName: e.target.value }))}
                />
              </div>
            </div>
            {/* Row 4: Contact Name & Phone Number */}
            <div style={{ display: 'grid', gap: '10px', gridTemplateColumns: '1fr 1fr', marginBottom: '10px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '13px', fontWeight: 500, color: '#374151' }}>Contact Name</label>
                <input
                  className={styles.inputControl}
                  placeholder="Contact Name"
                  value={newAddress.contactName}
                  onChange={(e) => setNewAddress((p) => ({ ...p, contactName: e.target.value }))}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '13px', fontWeight: 500, color: '#374151' }}>Phone Number</label>
                <input
                  className={styles.inputControl}
                  placeholder="Phone Number"
                  value={newAddress.phoneNumber}
                  onChange={(e) => setNewAddress((p) => ({ ...p, phoneNumber: e.target.value }))}
                />
              </div>
            </div>
            {/* Row 5: Email */}
            <div style={{ display: 'grid', gap: '10px', gridTemplateColumns: '1fr 1fr', marginBottom: '12px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '13px', fontWeight: 500, color: '#374151' }}>Email</label>
                <input
                  className={styles.inputControl}
                  placeholder="Email"
                  value={newAddress.email}
                  onChange={(e) => setNewAddress((p) => ({ ...p, email: e.target.value }))}
                />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                className={styles.submitButton}
                onClick={saveAddress}
                disabled={loading}
                style={{ padding: '10px 16px' }}
              >
                {loading ? 'Saving...' : 'Save Address'}
              </button>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={() => {
                  setShowAddForm(false);
                  setNewAddress({
                    addressLine1: '',
                    addressLine2: '',
                    city: '',
                    state: '',
                    country: '',
                    zipCode: '',
                    contact: '',
                    addressLableName: '',
                    contactName: '',
                    email: '',
                    phoneNumber: '',
                  });
                }}
                disabled={loading}
                style={{ padding: '10px 16px' }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {showDeleteModal && (
        <ConfirmationModal
          title="Confirm Deletion"
          subtitle="Are you sure you want to delete this address?"
          onConfirm={confirmDeleteAddress}
          onClose={() => {
            setShowDeleteModal(false);
            setAddressToDelete(null);
          }}
        />
      )}
    </section>
  );
};

export default AddressSelection;
