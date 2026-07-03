'use client';

import { useMutation, useQuery } from '@apollo/client';
import { ManageAddress, Spinner } from '@wtx/shared/ui';
import {
  DELETE_ADDRESS,
  GET_MY_ADDRESSES,
  SAVE_ADDRESS,
  UPDATE_MY_ADDRESS,
} from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import toast from 'react-hot-toast';

const AddressDetails = () => {
  const { data, loading, refetch } = useQuery(GET_MY_ADDRESSES, {
    fetchPolicy: 'network-only',
  });
  const [addMyAddress, { loading: addLoading }] = useMutation(SAVE_ADDRESS);
  const [updateMyAddress, { loading: updateLoading }] =
    useMutation(UPDATE_MY_ADDRESS);
  const [deleteAddress, { loading: deleteLoading }] =
    useMutation(DELETE_ADDRESS);

  const handleBack = () => {
    window.location.href = '/app/profile';
  };

  const addresses = (data?.getMyAddresses?.items || [])
    .slice()
    .sort((a: any, b: any) => (b?.isDefault ? 1 : 0) - (a?.isDefault ? 1 : 0))
    .map((item: any, index: number) => ({
      ...item,
      id: item?.id || `buyer-address-${index}`,
      index,
      label: item?.addressLableName || item?.label || `Address ${index + 1}`,
      contactName: item?.contactName || '',
      contactEmail: item?.contactEmail || item?.email || '',
      contactPhone: item?.contactPhone || item?.phoneNumber || '',
      isDefault: item?.isDefault ?? false,
      latitude: item?.latitude,
      longitude: item?.longitude,
    }));

  const handleSaveAddress = async (item: any, mode: 'add' | 'edit') => {
    const parseCoordinate = (value: unknown): number | null => {
      if (typeof value === 'number' && Number.isFinite(value)) return value;
      if (typeof value === 'string' && value.trim()) {
        const parsed = Number(value);
        return Number.isFinite(parsed) ? parsed : null;
      }
      return null;
    };

    const addressPayload = {
      addressLine1: item.addressLine1 || null,
      addressLine2: item.addressLine2 || null,
      city: item.city || null,
      state: item.state || null,
      country: item.country || null,
      zipCode: item.zipCode || null,
      addressLableName: item.label || null,
      contactName: item.contactName || null,
      email: item.contactEmail || null,
      phoneNumber: item.contactPhone || null,
      contactPhone: item.contactPhone || null,
      isDefault: item.isDefault ?? false,
      ...((mode === 'add' ||
        item?.latitude !== undefined ||
        item?.longitude !== undefined) && {
        latitude: parseCoordinate(item.latitude),
        longitude: parseCoordinate(item.longitude),
      }),
    };

    if (mode === 'add') {
      const { data: response } = await addMyAddress({
        variables: {
          input: addressPayload,
        },
      });

      if (!response?.addMyAddress?.success) {
        const errorMessage =
          response?.addMyAddress?.message || 'Failed to add address';
        toast.error(errorMessage);
        throw new Error(errorMessage);
      }
      toast.success(response?.addMyAddress?.message || 'Address added');
    } else {
      const addressId = item?.id;
      if (!addressId || String(addressId).startsWith('buyer-address-')) {
        const errorMessage = 'Invalid address id for update';
        toast.error(errorMessage);
        throw new Error(errorMessage);
      }

      const { data: response } = await updateMyAddress({
        variables: {
          input: {
            addressId,
            address: addressPayload,
          },
        },
      });

      if (!response?.updateAddress?.success) {
        const errorMessage =
          response?.updateAddress?.message || 'Failed to update address';
        toast.error(errorMessage);
        throw new Error(errorMessage);
      }
      toast.success(response?.updateAddress?.message || 'Address updated');
    }

    await refetch();
  };

  const handleDeleteAddress = async (item: any) => {
    const addressId = item?.id;
    if (!addressId || String(addressId).startsWith('buyer-address-')) {
      const errorMessage = 'Invalid address id for delete';
      toast.error(errorMessage);
      throw new Error(errorMessage);
    }

    const { data: response } = await deleteAddress({
      variables: {
        addressId,
      },
    });

    if (!response?.deleteAddress?.success) {
      const errorMessage =
        response?.deleteAddress?.message || 'Failed to delete address';
      toast.error(errorMessage);
      throw new Error(errorMessage);
    }

    toast.success(response?.deleteAddress?.message || 'Address deleted');
    await refetch();
  };

  const addressLoading = addLoading || updateLoading || deleteLoading;

  return (
    <Spinner show={loading}>
      <div className="container py-5">
        <ManageAddress
          items={addresses}
          onBack={handleBack}
          isLoading={addressLoading}
          enableAddressAutocomplete
          allowContactNameEdit
          onSaveAddress={handleSaveAddress}
          onDeleteAddress={handleDeleteAddress}
        />
      </div>
    </Spinner>
  );
};

export default AddressDetails;
