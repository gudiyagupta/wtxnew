'use client';
// third party modules
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useMutation, useQuery } from '@apollo/client';
// custom
import { Spinner } from '@wtx/shared/ui';
import CreateRequestModal from './CreateRequestModal';
import disputeListData from '../../../data/disputeList.json';
import { capitalizeString, formatDate } from 'apps/seller/utils/functions';
import PaginatedItems from 'apps/seller/components/pagination/pagination';
// api
import { GET_USER_DETAILS } from 'apps/seller/graphql/queries/profile';
import { CREATE_CLIENT_API } from 'apps/seller/graphql/mutation/disputes';
import { LIST_TICKET_API } from 'apps/seller/graphql/queries/disputes';
import TableHeader from 'apps/seller/components/table-header/TableHeader';
import FilterModal from 'apps/seller/components/modal/DisputeFilter';
import Cookies from 'js-cookie';

const DisputeList = () => {
  // states
  const [openCreateRequestModal, setOpenCreateRequestModal] =
    useState<boolean>(false);
  const [currentSeller, setcurrentSeller] = useState<any>(null);
  const [clientCreated, setClientCreated] = useState<boolean>(false);
  const [ticketList, setTicketList] = useState<any>([]);
  const [optimisticTickets, setOptimisticTickets] = useState<any[]>([]);
  // pagination
  const [itemOffset, setItemOffset] = useState<number>(0);
  const [itemsPerPage] = useState(10); // Set the number of items per page
  const [open, setOpen] = useState<boolean>(false);
  const [filters, setFilters] = useState<{ subject: string | null; status: string | null }>({
    subject: null,
    status: null,
  });
  const [sortingParam, setSortingParam] = useState<'asc' | 'desc' | null>('desc');
  const indexOfLastItem = (itemOffset + 1) * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const mergedList = [
    ...optimisticTickets,
    ...ticketList.filter((t: any) => !optimisticTickets.some((o: any) => o.id === t.id)),
  ];

  const currentItems = mergedList
    ? mergedList!.slice(indexOfFirstItem, indexOfLastItem)
    : [];

  // api - create client
  const [createClientAction] = useMutation(CREATE_CLIENT_API);

  // api - get seller details by id
  const { data, refetch: refetchUserDetails } = useQuery(GET_USER_DETAILS, {
    variables: {
      sellerId: currentSeller,
    },
    skip: !currentSeller,
  });

  // api - get tickets list
  const {
    data: ticketListData,
    loading: ticketListLoading,
    refetch: refetchTicketList,
  } = useQuery(LIST_TICKET_API, {
    variables: {
      sortOrder: sortingParam,
      filters: {
        ...(filters.subject ? { subject: filters.subject } : {}),
        ...(filters.status ? { status: filters.status } : {}),
      },
    },
    skip: !clientCreated,
    fetchPolicy: 'network-only',
  });

  // Get details from local storage
  const userEmail =
    typeof window !== 'undefined' && localStorage.getItem('email') !== 'null'
      ? localStorage.getItem('email')
      : null;

  const userName =
    typeof window !== 'undefined' && localStorage.getItem('userName') !== 'null'
      ? localStorage.getItem('userName')
      : null;

  // function to handle request modal
  const handleOpenRequestModal = () => {
    if (!clientCreated) {
      toast.error('Zendesk client is not created for your account');
    } else {
      setOpenCreateRequestModal(true);
    }
  };

  // function to handle create client of not created
  const handleCreateClient = async () => {
    if (!userEmail || !userName) {
      toast.error('User name or email not available');
      return;
    }
    try {
      // api call - create client
      const { data } = await createClientAction({
        variables: {
          input: {
            email: userEmail,
            name: userName,
          },
        },
      });

      // handle response
      if (data?.createClient?.success) {
        refetchUserDetails();
      } else {
        toast.error(data?.createClient?.message);
      }
    } catch (err: any) {
      console.log(err?.message);
    }
  };

  // token to get user details
  useEffect(() => {
    const getToken = Cookies.get('userId');
    if (getToken) {
      setcurrentSeller(getToken);
    }
  }, []);

  // check if zendesk id is available
  useEffect(() => {
    if (data?.getSellerDetailsById?.data) {
      const zendeskUserId = data?.getSellerDetailsById?.data?.zendeskUserId;

      // if id not available - create client
      if (!zendeskUserId) {
        // api call - create client
        handleCreateClient();
      } else {
        setClientCreated(true);
      }
    }
  }, [data?.getSellerDetailsById?.data]);

  // update ticket list
  useEffect(() => {
    if (
      ticketListData?.listTicket?.data &&
      ticketListData?.listTicket?.data?.results?.length
    ) {
      const serverTickets = ticketListData?.listTicket?.data?.results;
      setTicketList(serverTickets);
      // reconcile optimistic ones that now exist on server (by id)
      setOptimisticTickets((prev) => prev.filter((ot) => !serverTickets.some((st: any) => st.id === ot.id)));
    } else {
      setTicketList([])
    }
  }, [ticketListData]);

  return (
    <>
      <div>
        {/* page title */}
        <div className="d-flex justify-content-between align-items-center mt-5">
          <div>
            <h2>Disputes</h2>
          </div>
          <div className='d-flex align-items-center'>
            <button className="btn btn-dark text-nowrap" onClick={handleOpenRequestModal}>
              Create New Support Ticket
            </button>
            <TableHeader
              isCalendar={false}
              customFilter
              onFilter={() => {
                setOpen(!open);
              }}
            />
          </div>
        </div>
      </div>
      <div className="row mt-2">
        <div className="col-xl-12 col-12 mb-5">
          <div className="card h-100 card-lg py-3 disputes-card">
            <Spinner show={ticketListLoading}>
              <div className="card-body pt-2">
                <div className="table-responsive">
                  <table className="table table-centered table-striped text-nowrap table-borderless mb-0 table-with-checkbox">
                    <thead className="bg-primary-subtle">
                      <tr>
                        {disputeListData?.data[
                          disputeListData?.data?.length - 1
                        ].tableColumn?.map((column: any) => (
                          <th key={column?.name}>
                            <span>{column?.name}</span>
                            <span
                              className={`${!column?.status && 'd-none'
                                } cursor-pointer`}
                              style={{ marginLeft: '5px' }}
                            >
                              <i className="fa fa-fw fa-sort"></i>
                            </span>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {currentItems?.length !== 0 ? (
                        currentItems?.map((ticket: any, index: number) => {
                          return (
                            <tr key={ticket?.id}>
                              {/* Ticket ID */}
                              <td>{ticket?.id}</td>
                              {/* Subject */}
                              <td className="text-truncate-container">
                                {ticket?.subject ?? 'N/A'}
                              </td>
                              {/* Description */}
                              <td className="text-truncate-container">
                                {ticket?.description ?? 'N/A'}
                              </td>
                              {/* Status */}
                              <td>
                                {ticket?.status
                                  ? capitalizeString(ticket?.status)
                                  : 'N/A'}
                              </td>
                              {/* Created On */}
                              <td>
                                {ticket?.created_at
                                  ? formatDate(ticket?.created_at)
                                  : 'N/A'}
                              </td>
                              {/* action */}
                              <td
                                className="link_button view-link cursor-pointer"
                                onClick={() => {
                                  window.location.href = `/app/disputes/${ticket?.id}`;
                                }}
                              >
                                View
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr className="text-center py-15">
                          <td colSpan={10}>
                            <h3 className="m-0 text-muted py-4">
                              <i className="fa fa-warning me-2" />
                              No Tickets Found
                            </h3>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* pagination */}
                {ticketList && ticketList?.length > 0 && (
                  <PaginatedItems
                    itemsPerPage={itemsPerPage}
                    items={ticketList}
                    setItemOffset={setItemOffset}
                    currentPage={itemOffset}
                  />
                )}
              </div>
            </Spinner>
          </div>
        </div>
      </div>

      {/* request modal */}
      {openCreateRequestModal && (
        <CreateRequestModal
          userEmail={userEmail as string}
          handleSuccess={(newTicket: any) => {
            // put at top as optimistic ticket
            setOptimisticTickets((prev) => [{ ...newTicket, _optimistic: true }, ...prev]);
            // refetch to pick up server copy when ready
            refetchTicketList();
          }}
          handleClose={() => setOpenCreateRequestModal(false)}
        />
      )}
      {open && (
        <FilterModal
          onClose={() => {
            setOpen(false);
          }} currentFilters={filters}
          currentSort={sortingParam}
          onApply={(newFilters, newSort) => {
            setFilters(newFilters);
            setSortingParam(newSort);
            setOpen(false);
          }}
        />
      )}
    </>
  );
};

export default DisputeList;
