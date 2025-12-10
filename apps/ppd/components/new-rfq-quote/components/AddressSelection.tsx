import React, { useEffect, useRef, useState } from 'react';
import { Field, FormikErrors, FormikTouched } from 'formik';
import styles from '../rfq-quote.module.css';

interface AddressSelectionProps {
  values: { pickupDeliveryAddress: string };
  errors: FormikErrors<any>;
  touched: FormikTouched<any>;
  setFieldValue: (field: string, value: unknown) => void;
}

const AddressSelection: React.FC<AddressSelectionProps> = ({
  values,
  errors,
  touched,
  setFieldValue,
}) => {
  type Address = {
    id: string;
    title: string;
    line1: string;
    line2?: string;
    contact?: string;
  };

  const [addresses, setAddresses] = useState<Address[]>([
    {
      id: 'addr-blue-harvest',
      title: 'Blue Harvest Foods',
      line1: '88 Willow Creek Road, Madison, Wisconsin, USA – 53703',
      contact: 'Sarah Lin, +1 608-555-2014, contact@blueharvestfoods.com',
    },
    {
      id: 'addr-green-valley',
      title: 'Green Valley Organics',
      line1: '45 Sunrise Avenue, Springfield, Illinois, USA – 62701',
      contact: 'Amiko Jordan, +1 312-456-7890, contact@greenvalleyfarms.com',
    },
  ]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    title: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    country: '',
    zipCode: '',
    contact: '',
  });

  const addressLine1Ref = useRef<HTMLInputElement | null>(null);
  const autocompleteRef = useRef<any>(null);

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

  const saveAddress = () => {
    const { title, addressLine1, city, state, country, zipCode, contact, addressLine2 } =
      newAddress;
    if (!title || !addressLine1 || !city || !state || !country || !zipCode) {
      return;
    }
    const created: Address = {
      id: `addr-${Date.now()}`,
      title,
      line1: `${addressLine1}${addressLine2 ? `, ${addressLine2}` : ''}, ${city}, ${state}, ${country} – ${zipCode}`,
      contact,
    };
    setAddresses((prev) => [...prev, created]);
    setFieldValue('pickupDeliveryAddress', created.id);
    setShowAddForm(false);
    setNewAddress({
      title: '',
      addressLine1: '',
      addressLine2: '',
      city: '',
      state: '',
      country: '',
      zipCode: '',
      contact: '',
    });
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
        {addresses.map((addr) => (
          <div className={styles.addressOption} key={addr.id}>
            <Field
              type="radio"
              name="pickupDeliveryAddress"
              value={addr.id}
              checked={values.pickupDeliveryAddress === addr.id}
            />
            <div className={styles.addressContent}>
              <div className={styles.addressTitle}>{addr.title}</div>
              <div className={styles.addressDetails}>
                {addr.line1}
                <br />
                {addr.contact}
              </div>
            </div>
          </div>
        ))}

        {!showAddForm && (
          <button
            type="button"
            className={styles.addMoreButton}
            onClick={() => setShowAddForm(true)}
          >
            + Add New Address
          </button>
        )}

        {showAddForm && (
          <div style={{ padding: '16px', borderTop: '1px solid #e5e7eb' }}>
            <div style={{ display: 'grid', gap: '10px', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))' }}>
              <input
                className={styles.inputControl}
                placeholder="Company / Title*"
                value={newAddress.title}
                onChange={(e) => setNewAddress((p) => ({ ...p, title: e.target.value }))}
              />
              <input
                className={styles.inputControl}
                placeholder="Address Line 1*"
                ref={addressLine1Ref}
                value={newAddress.addressLine1}
                onChange={(e) => setNewAddress((p) => ({ ...p, addressLine1: e.target.value }))}
                onFocus={() => {
                  // initialize autocomplete on focus if not already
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
                        const addressComponents: any = {
                          country: '',
                          state: '',
                          city: '',
                          zipCode: '',
                        };
                        const lineParts: string[] = [];
                        const extraParts: string[] = [];
                        place.address_components?.forEach((component: any) => {
                          const type = component.types[0];
                          if (type === 'country') addressComponents.country = component.long_name;
                          else if (type === 'administrative_area_level_1')
                            addressComponents.state = component.long_name;
                          else if (type === 'locality' || type === 'sublocality')
                            addressComponents.city = component.long_name;
                          else if (type === 'postal_code') addressComponents.zipCode = component.long_name;
                          else if (['street_number', 'route', 'neighborhood', 'premise'].includes(type))
                            lineParts.push(component.long_name);
                          else if (
                            ['subpremise', 'intersection', 'landmark', 'sublocality_level_1'].includes(type)
                          )
                            extraParts.push(component.long_name);
                        });
                        setNewAddress((prev) => ({
                          ...prev,
                          addressLine1: lineParts.length
                            ? lineParts.join(' ')
                            : place.formatted_address || prev.addressLine1,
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
              <input
                className={styles.inputControl}
                placeholder="Address Line 2"
                value={newAddress.addressLine2}
                onChange={(e) => setNewAddress((p) => ({ ...p, addressLine2: e.target.value }))}
              />
              <input
                className={styles.inputControl}
                placeholder="City*"
                value={newAddress.city}
                onChange={(e) => setNewAddress((p) => ({ ...p, city: e.target.value }))}
              />
              <input
                className={styles.inputControl}
                placeholder="State*"
                value={newAddress.state}
                onChange={(e) => setNewAddress((p) => ({ ...p, state: e.target.value }))}
              />
              <input
                className={styles.inputControl}
                placeholder="Country*"
                value={newAddress.country}
                onChange={(e) => setNewAddress((p) => ({ ...p, country: e.target.value }))}
              />
              <input
                className={styles.inputControl}
                placeholder="Zip / Postal Code*"
                value={newAddress.zipCode}
                onChange={(e) => setNewAddress((p) => ({ ...p, zipCode: e.target.value }))}
              />
              <input
                className={styles.inputControl}
                placeholder="Contact (optional)"
                value={newAddress.contact}
                onChange={(e) => setNewAddress((p) => ({ ...p, contact: e.target.value }))}
              />
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
              <button
                type="button"
                className={styles.submitButton}
                onClick={saveAddress}
                style={{ padding: '10px 16px' }}
              >
                Save Address
              </button>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={() => {
                  setShowAddForm(false);
                  setNewAddress({
                    title: '',
                    addressLine1: '',
                    addressLine2: '',
                    city: '',
                    state: '',
                    country: '',
                    zipCode: '',
                    contact: '',
                  });
                }}
                style={{ padding: '10px 16px' }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default AddressSelection;
