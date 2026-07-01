'use client';

import { gql, useMutation, useQuery } from '@apollo/client';
import { useEffect, useState } from 'react';
import Cookies from 'js-cookie';
import { ManageAddress, Spinner } from '@wtx/shared/ui';
import { GET_USER_DETAILS } from 'apps/seller/graphql/queries/profile';
import toast from 'react-hot-toast';

const UPDATE_STEP1_ADDRESS = gql`
  mutation UpdateStep1Address($input: UpdateStep1AddressInput!) {
    updateStep1Address(input: $input) {
      success
      message
    }
  }
`;

const ADD_STEP1_ADDRESS = gql`
  mutation AddStep1Address($input: Step1AddressInput!) {
    addStep1Address(input: $input) {
      success
      message
    }
  }
`;

const DELETE_STEP1_ADDRESS = gql`
  mutation DeleteStep1Address($index: Int!) {
    deleteStep1Address(index: $index) {
      success
      message
    }
  }
`;

const AddressPage = () => {
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    setUserId(Cookies.get('userId') ?? null);
  }, []);

  const { data, loading, refetch: refetchSellerDetails } = useQuery(GET_USER_DETAILS, {
    variables: {
      sellerId: userId,
    },
    skip: !userId,
    fetchPolicy: 'network-only',
  });
  const [updateStep1Address, { loading: savingAddress }] = useMutation(
    UPDATE_STEP1_ADDRESS
  );
  const [addStep1Address, { loading: addingAddress }] = useMutation(
    ADD_STEP1_ADDRESS
  );
  const [deleteStep1Address, { loading: deletingAddress }] = useMutation(
    DELETE_STEP1_ADDRESS
  );

  const sellerData = data?.getSellerDetailsById?.data;

  const handleBack = () => {
    window.location.href = '/app/profile';
  };

  const addresses =
    sellerData?.step1Data?.addresses?.map(
      (address: any, index: number) => ({
        id: `seller-address-${index}`,
        index,
        label: address?.addressLableName || `Address ${index + 1}`,
        userId: userId || undefined,
        createdAt: '',
        addressLine1: address?.addressLine1 || '',
        addressLine2: address?.addressLine2 || '',
        city: address?.city || '',
        state: address?.provinceState || '',
        country: address?.country || '',
        zipCode: address?.zipPostalCode || '',
        contactName: address?.contactName || sellerData?.fullName || '',
        contactEmail: address?.email || sellerData?.email || '',
        contactPhone: address?.phoneNumber || sellerData?.phoneNo || '',
        isDefault: address?.isDefault || false,
      })
    ) || [];

  const handleSaveAddress = async (item: any, mode: 'add' | 'edit') => {
    if (mode === 'add') {
      const { data: response } = await addStep1Address({
        variables: {
          input: {
            addressLine1: item.addressLine1 || '',
            addressLine2: item.addressLine2 || '',
            country: item.country || '',
            city: item.city || '',
            zipPostalCode: item.zipCode || '',
            provinceState: item.state || '',
            addressLableName: item.label || '',
            contactName: item.contactName || '',
            email: item.contactEmail || '',
            phoneNumber: item.contactPhone || '',
            isDefault: item.isDefault || false,
          },
        },
      });

      if (!response?.addStep1Address?.success) {
        const errorMessage =
          response?.addStep1Address?.message || 'Failed to add address';
        toast.error(errorMessage);
        throw new Error(errorMessage);
      }

      toast.success(response?.addStep1Address?.message || 'Address added');
    } else {
      const index = typeof item.index === 'number' ? item.index : 0;
      const { data: response } = await updateStep1Address({
        variables: {
          input: {
            index,
            addressLine1: item.addressLine1 || null,
            addressLine2: item.addressLine2 || null,
            country: item.country || null,
            city: item.city || null,
            zipPostalCode: item.zipCode || null,
            provinceState: item.state || null,
            addressLableName: item.label || null,
            contactName: item.contactName || null,
            email: item.contactEmail || null,
            phoneNumber: item.contactPhone || null,
            isDefault: item.isDefault || false,
          },
        },
      });

      if (!response?.updateStep1Address?.success) {
        const errorMessage =
          response?.updateStep1Address?.message || 'Failed to update address';
        toast.error(errorMessage);
        throw new Error(errorMessage);
      }

      toast.success(response?.updateStep1Address?.message || 'Address updated');
    }
    await refetchSellerDetails();
  };
  const handleDeleteAddress = async (item: any) => {
    const index = typeof item.index === 'number' ? item.index : 0;
    const { data: response } = await deleteStep1Address({
      variables: {
        index,
      },
    });

    if (!response?.deleteStep1Address?.success) {
      const errorMessage =
        response?.deleteStep1Address?.message || 'Failed to delete address';
      toast.error(errorMessage);
      throw new Error(errorMessage);
    }

    toast.success(response?.deleteStep1Address?.message || 'Address deleted');
    await refetchSellerDetails();
  };

  const addressActionLoading = addingAddress || savingAddress || deletingAddress;

  return (
    <Spinner show={loading || !userId}>
      <div className="container py-5">
        <ManageAddress
          items={addresses}
          onBack={handleBack}
          isLoading={addressActionLoading}
          onSaveAddress={handleSaveAddress}
          onDeleteAddress={handleDeleteAddress}
        />
      </div>
    </Spinner>
  );
};

export default AddressPage;
