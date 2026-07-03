'use client';
import { useMutation } from '@apollo/client';
import { CREATE_TICKET_API } from 'apps/buyer/graphql/mutation/disputes';
import toast from 'react-hot-toast';

interface CreateTicketValues {
  name: string;
  email: string;
  subject: string;
  description: string;
}

export const useCreateTicket = () => {
  const [createTicketAction, { loading: createTicketLoading }] =
    useMutation(CREATE_TICKET_API);

  const handleSubmitRequest = async (
    values: CreateTicketValues,
    resetForm: () => void
  ) => {
    try {
      const { data } = await createTicketAction({
        variables: {
          input: {
            subject: values?.subject,
            comment: values?.description,
            requester: {
              name: values?.name ?? '',
              email: values?.email,
            },
          },
        },
      });
      if (data?.createTicket?.success) {
        resetForm();
        toast.success(data?.createTicket?.message);
      } else {
        toast.error(data?.createTicket?.message);
      }
    } catch (err: any) {
      console.log('err', err?.message);
      toast.error('An error occurred while creating the ticket.');
    }
  };

  return { handleSubmitRequest, createTicketLoading };
};
