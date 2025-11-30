'use client';
// third party modules
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useMutation, useQuery } from '@apollo/client';
import Image from 'next/image';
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
import Cookies from 'js-cookie';
import SEARCHBAR_ICON from 'apps/seller/components/table-header/Search.png';
import styles from './dispute-list.module.css';

const DisputeList = () => {
  // states
  const [openCreateRequestModal, setOpenCreateRequestModal] =
    useState<boolean>(false);
  const [currentSeller, setcurrentSeller] = useState<any>(null);
  const [clientCreated, setClientCreated] = useState<boolean>(false);
  const [ticketList, setTicketList] = useState<any>([]);
  const [optimisticTickets, setOptimisticTickets] = useState<any[]>([]);
  const [searchValue, setSearchValue] = useState<string>('');
  const [debouncedSearch, setDebouncedSearch] = useState<string>('');
  // pagination
  const [itemOffset, setItemOffset] = useState<number>(0);
  const [itemsPerPage] = useState(10); // Set the number of items per page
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

  const normalizedSearch = debouncedSearch.trim().toLowerCase();
  const filteredTickets = mergedList.filter((ticket: any) => {
    if (!normalizedSearch) return true;
    return (
      ticket?.subject?.toLowerCase?.().includes(normalizedSearch) ||
      ticket?.description?.toLowerCase?.().includes(normalizedSearch) ||
      ticket?.id?.toString()?.toLowerCase?.().includes(normalizedSearch)
    );
  });

  const currentItems = filteredTickets?.slice(indexOfFirstItem, indexOfLastItem);

  const columns = disputeListData?.data?.[disputeListData?.data?.length - 1]?.tableColumn || [];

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

  // debounce search
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchValue);
    }, 400);
    return () => clearTimeout(handler);
  }, [searchValue]);

  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      subject: debouncedSearch ? debouncedSearch : null,
    }));
    setItemOffset(0);
  }, [debouncedSearch]);

  // keep pagination in range if results shrink
  useEffect(() => {
    const pageCount = Math.ceil(filteredTickets.length / itemsPerPage);
    if (pageCount === 0) {
      if (itemOffset !== 0) {
        setItemOffset(0);
      }
      return;
    }
    if (itemOffset > pageCount - 1) {
      setItemOffset(pageCount - 1);
    }
  }, [filteredTickets.length, itemsPerPage, itemOffset]);

  const toggleSortOrder = () => {
    setSortingParam((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    setItemOffset(0);
  };

  const recordCount = filteredTickets.length;

  return (
    <>
      <div className={styles.page}>
        <div className={styles.pageHeader}>
          <h2 className={styles.pageTitle}>Disputes</h2>
        </div>

        <div className={styles.controlsRow}>
          <div className={styles.searchWrapper}>
            <Image
              src={SEARCHBAR_ICON}
              className={styles.searchIcon}
              alt="search"
              width={16}
              height={16}
            />
            <input
              className={styles.searchInput}
              type="search"
              placeholder="Search by product name"
              aria-label="Search disputes"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
            />
          </div>
          <button
            className={styles.primaryButton}
            onClick={handleOpenRequestModal}
            type="button"
          >
            Create New Support Ticket
          </button>
        </div>

        <div className={styles.recordsText}>
          {recordCount} {recordCount === 1 ? 'Record Found' : 'Records Found'}
        </div>

        <div className={`card h-100 card-lg py-3 disputes-card ${styles.card}`}>
          <Spinner show={ticketListLoading}>
            <div className={`card-body ${styles.cardBody}`}>
              <div className={styles.tableContainer}>
                <table className={`table ${styles.table}`}>
                  <thead>
                    <tr>
                      {columns?.map((column: any) => (
                        <th
                          key={column?.name}
                          className={
                            column?.name === 'Action' ? styles.actionHeader : undefined
                          }
                        >
                          <div className={styles.headerContent}>
                            <span>{column?.name}</span>
                            {column?.status && (
                              <button
                                type="button"
                                className={styles.sortButton}
                                onClick={toggleSortOrder}
                                aria-label="Sort by created date"
                              >
                                <span className={styles.sortIcon}>
                                  <i
                                    className={`bi bi-caret-up-fill ${sortingParam === 'asc' ? styles.sortActive : ''}`}
                                    aria-hidden
                                  />
                                  <i
                                    className={`bi bi-caret-down-fill ${sortingParam === 'desc' ? styles.sortActive : ''}`}
                                    aria-hidden
                                  />
                                </span>
                              </button>
                            )}
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {currentItems?.length !== 0 ? (
                      currentItems?.map((ticket: any) => {
                        return (
                          <tr className={styles.tableRow} key={ticket?.id}>
                            {/* Ticket ID */}
                            <td className={styles.ticketId}>{ticket?.id}</td>
                            {/* Subject */}
                            <td className="text-truncate-container">
                              {ticket?.subject ?? 'N/A'}
                            </td>
                            {/* Description */}
                            <td className="text-truncate-container">
                              {ticket?.description ?? 'N/A'}
                            </td>
                            {/* Status */}
                            <td className={styles.statusText}>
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
                            <td className={styles.actionCell}>
                              <button
                                className={styles.viewButton}
                                onClick={() => {
                                  window.location.href = `/app/disputes/${ticket?.id}`;
                                }}
                                type="button"
                              >
                                View
                              </button>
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
              {recordCount > 0 && (
                <div className={styles.paginationWrap}>
                  <PaginatedItems
                    itemsPerPage={itemsPerPage}
                    items={filteredTickets}
                    setItemOffset={setItemOffset}
                    currentPage={itemOffset}
                    previousLabel={<span aria-label="Previous page">‹</span>}
                    nextLabel={<span aria-label="Next page">›</span>}
                  />
                </div>
              )}
            </div>
          </Spinner>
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
    </>
  );
};

export default DisputeList;
