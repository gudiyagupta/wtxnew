'use client';

import { gql, useMutation, useQuery } from '@apollo/client';
import { useEffect, useState } from 'react';
import Cookies from 'js-cookie';
import { ManageAddress, Spinner } from '@wtx/shared/ui';
import { GET_USER_DATA } from 'apps/ppd/graphql/queries/index';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import {
  pageEnterVariants,
  pageChildVariants,
} from 'apps/ppd/utils/motionVariants';

const UPDATE_STEP1_ADDRESS = gql`
  mutation UpdateStep1Address($input: UpdateStep1AddressInput!) {
    updateStep1Address(input: $input) {
      success
      message
    }
  }
`;

const ADD_STEP1_ADDRESS = gql`
  mutation AddStep1Address($input: AddStep1AddressInput!) {
    addStep1Address(input: $input) {
      success
      message
    }
  }
`;

const DELETE_STEP1_ADDRESS = gql`
  mutation DeleteStep1Address($input: DeleteStep1AddressInput!) {
    deleteStep1Address(input: $input) {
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

  const { data, loading, refetch: refetchUserData } = useQuery(GET_USER_DATA, {
    variables: {
      getUserId: userId,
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

  const userData = data?.getUser?.data;

  const handleBack = () => {
    window.location.href = '/app/profile';
  };

  const addresses = (
    userData?.step1Data?.addresses?.map(
      (address: any, index: number) => ({
        id: `ppd-address-${index}`,
        index,
        label: address?.addressLableName || `Address ${index + 1}`,
        userId: userId || undefined,
        createdAt: '',
        addressLine1: address?.addressLine1 || '',
        addressLine2: address?.addressLine2 || '',
        city: address?.city || '',
        state: address?.state || '',
        country: address?.country || '',
        zipCode: address?.zipCode || '',
        contactName: address?.contactName || userData?.fullName || '',
        contactEmail: address?.email || userData?.email || '',
        contactPhone: address?.phoneNumber || userData?.phone || '',
        isDefault: address?.isDefault || false,
      })
    ) || []
  ).sort((a: any, b: any) => (b.isDefault ? 1 : 0) - (a.isDefault ? 1 : 0));

  const handleSaveAddress = async (item: any, mode: 'add' | 'edit') => {
    if (mode === 'add') {
      const { data: response } = await addStep1Address({
        variables: {
          input: {
            address: {
              addressLine1: item.addressLine1 || '',
              addressLine2: item.addressLine2 || '',
              country: item.country || '',
              state: item.state || '',
              city: item.city || '',
              zipCode: item.zipCode || '',
              addressLableName: item.label || '',
              contactName: item.contactName || '',
              email: item.contactEmail || '',
              phoneNumber: item.contactPhone || '',
              isDefault: item.isDefault || false,
            },
            addresses: [
              {
                addressLine1: item.addressLine1 || '',
                addressLine2: item.addressLine2 || '',
                country: item.country || '',
                state: item.state || '',
                city: item.city || '',
                zipCode: item.zipCode || '',
                addressLableName: item.label || '',
                contactName: item.contactName || '',
                email: item.contactEmail || '',
                phoneNumber: item.contactPhone || '',
                isDefault: item.isDefault || false,
              },
            ],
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
      const previousAddress =
        addresses.find((address: any) => address.index === item.index) || item;
      const { data: response } = await updateStep1Address({
        variables: {
          input: {
            addressLine1: previousAddress.addressLine1 || '',
            zipCode: previousAddress.zipCode || '',
            country: previousAddress.country || '',
            city: previousAddress.city || null,
            state: previousAddress.state || null,
            newAddress: {
              addressLine1: item.addressLine1 || '',
              addressLine2: item.addressLine2 || '',
              country: item.country || '',
              state: item.state || '',
              city: item.city || '',
              zipCode: item.zipCode || '',
              addressLableName: item.label || '',
              contactName: item.contactName || '',
              email: item.contactEmail || '',
              phoneNumber: item.contactPhone || '',
              isDefault: item.isDefault || false,
            },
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
    await refetchUserData();
  };

  const handleDeleteAddress = async (item: any) => {
    const { data: response } = await deleteStep1Address({
      variables: {
        input: {
          addressLine1: item.addressLine1 || '',
          zipCode: item.zipCode || '',
          country: item.country || '',
          city: item.city || null,
          state: item.state || null,
        },
      },
    });

    if (!response?.deleteStep1Address?.success) {
      const errorMessage =
        response?.deleteStep1Address?.message || 'Failed to delete address';
      toast.error(errorMessage);
      throw new Error(errorMessage);
    }

    toast.success(response?.deleteStep1Address?.message || 'Address deleted');
    await refetchUserData();
  };

  const addressActionLoading = addingAddress || savingAddress || deletingAddress;

  return (
    <Spinner show={loading || !userId}>
      <motion.div
        className="container py-5"
        variants={pageEnterVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={pageChildVariants}>
          <ManageAddress
            items={addresses}
            onBack={handleBack}
            isLoading={addressActionLoading}
            onSaveAddress={handleSaveAddress}
            onDeleteAddress={handleDeleteAddress}
          />
        </motion.div>
      </motion.div>
    </Spinner>
  );
};

export default AddressPage;
