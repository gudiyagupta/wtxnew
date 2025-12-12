'use client';
// third party modules
import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { useMutation, useQuery } from '@apollo/client';
// custom
import { Spinner, TableHeader } from '@wtx/shared/ui';
import disputeListData from '../../../data/disputeList.json';
import { capitalizeString, formatDate } from 'apps/ppd/utils';
import CreateRequestModal from './CreateRequestModal';
import PaginatedItems from 'apps/ppd/components/pagination/pagination';
import FilterModal from 'apps/ppd/components/modal/DisputeFilter';
// api
import { CREATE_CLIENT_API } from 'apps/ppd/graphql/mutation/disputes';
import { GET_USER_DATA } from 'apps/ppd/graphql/queries';
import { LIST_TICKET_API } from 'apps/ppd/graphql/queries/disputes';
import Cookies from 'js-cookie';
import styles from './dispute-list.module.css';

const summaryConfig = [
  { label: 'New', keys: ['new'] },
  { label: 'Open', keys: ['open'] },
  { label: 'In Progress', keys: ['in_progress', 'pending'] },
  { label: 'Closed', keys: ['closed'] },
  { label: 'Resolved', keys: ['solved', 'resolved'] },
];

const summaryIconMap: Record<string, JSX.Element> = {
  New: (
    <span className={styles.summaryNewBadge} aria-hidden>
      NEW
    </span>
  ),
  Open: (
    <svg
      width="28"
      height="28"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle
        cx="16"
        cy="16"
        r="14"
        stroke="#374151"
        strokeWidth="1.5"
        fill="none"
      />
      <path
        d="M11 21L21 11"
        stroke="#374151"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M17 11H21V15"
        stroke="#374151"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ),
  'In Progress': (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle
        cx="12"
        cy="12"
        r="8.5"
        stroke="#374151"
        strokeWidth="1.5"
      />
      <path
        d="M12 6V12L16 14"
        stroke="#374151"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ),
  Closed: (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect
        x="5"
        y="5"
        width="14"
        height="14"
        rx="2"
        stroke="#374151"
        strokeWidth="1.5"
      />
      <path
        d="M12 7V13"
        stroke="#374151"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M9.5 11.5L12 14L14.5 11.5"
        stroke="#374151"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  ),
  Resolved: (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle
        cx="12"
        cy="12"
        r="8.5"
        stroke="#374151"
        strokeWidth="1.5"
      />
      <path
        d="M8 12.5L10.5 15L16 9.5"
        stroke="#374151"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ),
};

const formatCount = (count: number) => count.toString().padStart(2, '0');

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
  const [itemsPerPage] = useState(10);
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

  const filteredTickets = mergedList;
  const currentItems = filteredTickets.slice(indexOfFirstItem, indexOfLastItem);

  // api - create client
  const [createClientAction] = useMutation(CREATE_CLIENT_API);

  // api - get ppd details by id
  const { data, refetch: refetchUserDetails } = useQuery(GET_USER_DATA, {
    variables: {
      getUserId: currentSeller,
    },
    skip: !currentSeller,
  });

  const columns =
    disputeListData?.data?.[
      disputeListData?.data?.length - 1
    ]?.tableColumn ?? [];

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

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    filteredTickets.forEach((ticket: any) => {
      const key = ticket?.status?.toLowerCase?.().replace(/\s+/g, '_') || '';
      if (!key) {
        return;
      }
      counts[key] = (counts[key] || 0) + 1;
    });
    return counts;
  }, [filteredTickets]);

  const summaryCards = useMemo(
    () =>
      summaryConfig.map((config) => {
        const total = config.keys.reduce(
          (acc, key) => acc + (statusCounts[key] || 0),
          0
        );
        return {
          ...config,
          count: formatCount(total),
          icon: summaryIconMap[config.label],
        };
      }),
    [statusCounts]
  );

  const recordCount = filteredTickets.length;

  // get details from local storage
  const userEmail =
    typeof window !== 'undefined' && localStorage.getItem('email') !== 'null'
      ? localStorage.getItem('email')
      : null;

  const userName =
    typeof window !== 'undefined' && localStorage.getItem('userName') !== 'null'
      ? localStorage.getItem('userName')
      : null;

  const handleOpenRequestModal = () => {
    if (!clientCreated) {
      toast.error('Zendesk client is not created for your account');
    } else {
      setOpenCreateRequestModal(true);
    }
  };

  const handleCreateClient = async () => {
    if (!userEmail || !userName) {
      toast.error('User name or email not available');
      return;
    }
    try {
      const { data } = await createClientAction({
        variables: {
          input: {
            email: userEmail,
            name: userName,
          },
        },
      });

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
    const getToken = Cookies?.get('userId');
    if (getToken) {
      setcurrentSeller(getToken);
    }
  }, []);

  // check if zendesk id is available
  useEffect(() => {
    if (data?.getUser?.data) {
      const zendeskUserId = data?.getUser?.data?.zendeskUserId;

      if (!zendeskUserId) {
        handleCreateClient();
      } else {
        setClientCreated(true);
      }
    }
  }, [data?.getUser?.data]);

  // update ticket list
  useEffect(() => {
    if (
      ticketListData?.listTicket?.data &&
      ticketListData?.listTicket?.data?.results?.length
    ) {
      const serverTickets = ticketListData?.listTicket?.data?.results;
      setTicketList(serverTickets);
      setOptimisticTickets((prev) =>
        prev.filter((ot) => !serverTickets.some((st: any) => st.id === ot.id))
      );
    } else {
      setTicketList([]);
    }
  }, [ticketListData]);

  return (
    <>
      <div className={styles.page}>
        <div className={styles.pageHeader}>
          <h2 className={styles.pageTitle}>Disputes</h2>
        </div>

        <div className={styles.summaryRow}>
          <div className={styles.summaryGrid}>
            {summaryCards.map((item) => (
              <div key={item.label} className={styles.summaryCard}>
                <span className={styles.summaryLabel}>{item.label}</span>
                <div className={styles.summaryFooter}>
                  <span className={styles.summaryValue}>{item.count}</span>
                  {item.icon && (
                    <span className={styles.summaryIcon}>{item.icon}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.actionRow}>
          <p className={styles.recordsText}>
            {recordCount} {recordCount === 1 ? 'Record Found' : 'Records Found'}
          </p>
          <div className={styles.headerActions}>
            <button
              type="button"
              className={styles.primaryButton}
              onClick={handleOpenRequestModal}
            >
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

        <div className={`card h-100 card-lg py-3 disputes-card ${styles.card}`}>
          <Spinner show={ticketListLoading}>
            <div className={`card-body ${styles.cardBody}`}>
              <div className={styles.tableContainer}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {columns?.map((column: any) => (
                        <th key={column?.name} className={styles.tableHeader}>
                          {column?.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {currentItems?.length !== 0 ? (
                      currentItems?.map((ticket: any) => (
                        <tr className={styles.tableRow} key={ticket?.id}>
                          <td className={styles.ticketId}>{ticket?.id}</td>
                          <td className="text-truncate-container">
                            {ticket?.subject ?? 'N/A'}
                          </td>
                          <td className="text-truncate-container">
                            {ticket?.description ?? 'N/A'}
                          </td>
                          <td className={styles.statusText}>
                            {ticket?.status
                              ? capitalizeString(ticket?.status)
                              : 'N/A'}
                          </td>
                          <td>
                            {ticket?.created_at
                              ? formatDate(ticket?.created_at)
                              : 'N/A'}
                          </td>
                          <td className={styles.actionCell}>
                            <button
                              type="button"
                              className={styles.viewButton}
                              onClick={() => {
                                window.location.href = `/app/disputes/${ticket?.id}`;
                              }}
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      ))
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

              {recordCount > 0 && (
                <div className={styles.paginationWrap}>
                  <PaginatedItems
                    itemsPerPage={itemsPerPage}
                    items={filteredTickets}
                    setItemOffset={setItemOffset}
                    currentPage={itemOffset}
                    previousLabel={null}
                    nextLabel={null}
                  />
                </div>
              )}
            </div>
          </Spinner>
        </div>
      </div>

      {openCreateRequestModal && (
        <CreateRequestModal
          userEmail={userEmail as string}
          handleSuccess={(newTicket: any) => {
            setOptimisticTickets((prev) => [{ ...newTicket, _optimistic: true }, ...prev]);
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
            setSortingParam(newSort);
            setOpen(false);
          }}
        />
      )}
    </>
  );
};

export default DisputeList;
