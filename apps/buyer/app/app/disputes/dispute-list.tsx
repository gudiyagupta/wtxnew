'use client';
// third party modules
import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { useMutation, useQuery } from '@apollo/client';
// custom
import { Spinner } from '@wtx/shared/ui';
import CreateRequestModal from './CreateRequestModal';
import { capitalizeString, formatDate } from 'apps/buyer/utils/functions';
import PaginatedItems from 'apps/buyer/components/pagination/pagination';
// api
import { GET_PROFILE_INFO } from 'apps/buyer/graphql/queries';
import { CREATE_CLIENT_API } from 'apps/buyer/graphql/mutation/disputes';
import { LIST_TICKET_API } from 'apps/buyer/graphql/queries/disputes';
import FilterModal from 'apps/buyer/components/modal/DisputeFilter';
import Cookies from 'js-cookie';
import styles from './dispute-list.module.css';

const columns = [
  { name: 'Ticket ID', key: 'ticketID', status: false },
  { name: 'Subject', key: 'subject', status: false },
  { name: 'Description', key: 'description', status: false },
  { name: 'Status', key: 'status', status: false },
  { name: 'Created On', key: 'createdAt', status: false },
  { name: 'Action', key: 'action', status: false },
];

const summaryConfig = [
  {
    label: 'New',
    keys: ['new'],
    iconText: 'NEW',
    iconBg: 'linear-gradient(180deg, #ffe9ef 0%, #ffd0da 100%)',
    iconColor: '#1b1b1b',
  },
  {
    label: 'Open',
    keys: ['open'],
    icon: 'bi-arrow-up-right-circle-fill',
    iconBg: '#d7e6ff',
    iconColor: '#2651a2',
  },
  {
    label: 'In Progress',
    keys: ['in_progress', 'pending'],
    icon: 'bi-stopwatch-fill',
    iconBg: '#fff4d3',
    iconColor: '#c67d0c',
  },
  {
    label: 'Closed',
    keys: ['closed'],
    iconSvg: (
      <svg
        viewBox="0 0 24 24"
        width="24"
        height="24"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        <rect x="3.25" y="3.25" width="17.5" height="17.5" rx="5" />
        <path d="M12 7v5m-2.5-2.5 2.5 2.5 2.5-2.5" />
        <path d="M8 16h8" />
      </svg>
    ),
    iconBg: '#f3f3f7',
    iconColor: '#667085',
  },
  {
    label: 'Resolved',
    keys: ['solved', 'resolved'],
    icon: 'bi-check-circle-fill',
    iconBg: '#dcf4df',
    iconColor: '#1f7c44',
  },
];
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

  const currentItems = mergedList.slice(indexOfFirstItem, indexOfLastItem);

  const toggleSortOrder = () => {
    setSortingParam((current) => (current === 'asc' ? 'desc' : 'asc'));
    setItemOffset(0);
  };

  // api - create client
  const [createClientAction] = useMutation(CREATE_CLIENT_API);

  // api - get buyer details by id
  const { data, refetch: refetchUserDetails } = useQuery(GET_PROFILE_INFO, {
    variables: {
      getBuyerId: currentSeller,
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
      sortOrder: sortingParam || 'desc',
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
    if (data?.getBuyer?.data) {
      const zendeskUserId = data?.getBuyer?.data?.zendeskUserId;

      // if id not available - create client
      if (!zendeskUserId) {
        // api call - create client
        handleCreateClient();
      } else {
        setClientCreated(true);
      }
    }
  }, [data?.getBuyer?.data]);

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
      setTicketList([]);
    }
  }, [ticketListData]);

  useEffect(() => {
    const pageCount = Math.ceil(mergedList.length / itemsPerPage);
    if (pageCount === 0) {
      if (itemOffset !== 0) {
        setItemOffset(0);
      }
      return;
    }
    if (itemOffset > pageCount - 1) {
      setItemOffset(pageCount - 1);
    }
  }, [mergedList.length, itemsPerPage, itemOffset]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    mergedList.forEach((ticket: any) => {
      const key =
        ticket?.status?.toLowerCase?.().replace(/\s+/g, '_') || '';
      counts[key] = (counts[key] || 0) + 1;
    });
    return counts;
  }, [mergedList]);

  const formatCount = (count: number) => count.toString().padStart(2, '0');
  const summaryCards = summaryConfig.map((item) => {
    const count = item.keys.reduce((acc, key) => acc + (statusCounts[key] || 0), 0);
    return {
      ...item,
      count: formatCount(count),
    };
  });

  const recordCount = mergedList.length;

  return (
    <>
      <div className={styles.page}>
        <div className={styles.pageHeader}>
          <h2 className={styles.pageTitle}>Disputes</h2>
        </div>

        <div className={styles.summaryRow}>
          <div className={styles.summaryGrid}>
            {summaryCards.map((item) => {
              const hasIcon = Boolean(item.icon || item.iconText || item.iconSvg);
              return (
                <div key={item.label} className={styles.summaryCard}>
                  <div className={styles.summaryMeta}>
                    <span className={styles.summaryLabel}>{item.label}</span>
                    {hasIcon && (
                      <span
                        className={`${styles.summaryIcon} ${
                          item.iconText ? styles.summaryIconText : ''
                        }`}
                        style={{
                          background: item.iconBg,
                          color: item.iconColor,
                        }}
                        aria-hidden="true"
                      >
                        {item.iconSvg
                          ? item.iconSvg
                          : item.iconText
                          ? item.iconText
                          : <i className={`bi ${item.icon}`} />}
                      </span>
                    )}
                  </div>
                  <span className={styles.summaryValue}>{item.count}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className={styles.recordsRow}>
          <div className={styles.recordsText}>
            {recordCount} {recordCount === 1 ? 'Record Found' : 'Records Found'}
          </div>
          <div className={styles.recordsActions}>
            <button
              className={styles.primaryButton}
              onClick={handleOpenRequestModal}
              type="button"
            >
              Create New Support Ticket
            </button>
            <button
              type="button"
              className={styles.filterButton}
              onClick={() => {
                setOpen(true);
              }}
            >
              <span className={styles.filterButtonIcon} aria-hidden="true">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
                  <path
                    d="M3 4h18l-7 9.5v6l-4-3.5v-2L3 4Z"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span>Filters</span>
            </button>
          </div>
        </div>

        <div className={` h-100 card-lg  disputes-card ${styles.card}`} style={{padding:"0px", border: "1px solid #e8ecf4", background: "#ffffff"}}>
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
                    items={mergedList}
                    setItemOffset={setItemOffset}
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

      {open && (
        <FilterModal
          onClose={() => {
            setOpen(false);
          }}
          currentFilters={filters}
          currentSort={sortingParam}
          onApply={(newFilters, newSort) => {
            setFilters(newFilters);
            setSortingParam(newSort || 'desc');
            setItemOffset(0);
            setOpen(false);
          }}
        />
      )}
    </>
  );
};

export default DisputeList;
