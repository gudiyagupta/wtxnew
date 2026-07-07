/* eslint-disable react-hooks/exhaustive-deps */
'use client';
// third party modules
import { useEffect, useMemo, useState } from 'react';
import {
  usePathname,
  useRouter,
  useRouter as useNextRouter,
  useSearchParams,
} from 'next/navigation';
import toast from 'react-hot-toast';
import { useMutation, useQuery } from '@apollo/client';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
// custom
import { Spinner } from '@wtx/shared/ui';
import CreateRequestModal from './CreateRequestModal';
import { capitalizeString, formatDate } from 'apps/buyer/utils/functions';
import PaginatedItems from 'apps/buyer/components/pagination/pagination';
// api
import { GET_PROFILE_INFO } from 'apps/buyer/graphql/queries';
import { CREATE_CLIENT_API } from 'apps/buyer/graphql/mutation/disputes';
import { LIST_TICKET_API } from 'apps/buyer/graphql/queries/disputes';
import Cookies from 'js-cookie';
import styles from './dispute-list.module.css';
import archiveIcon from "../../../assets/Vector.png"
import progressIcon from "../../../assets/Progress.png"



const columns = [
  { name: 'Ticket ID', key: 'ticketID', status: false },
  { name: 'Subject', key: 'subject', status: false },
  { name: 'Status', key: 'status', status: false },
  { name: 'Created On', key: 'createdAt', status: false },
  { name: 'Action', key: 'action', status: false },
];

const summaryConfig = [
  { label: 'Open', keys: ['open'] },
  { label: 'Pending', keys: ['in_progress', 'pending'] },
  { label: 'Closed', keys: ['closed'] },
  { label: 'Resolved', keys: ['solved', 'resolved'] },
];

const summaryIconMap: Record<string, JSX.Element> = {
  Open: (
    <ArrowUpRight size={22} strokeWidth={1.8} />
  ),
  'In Progress': (
    <img src={progressIcon.src} alt="progress Icon" width={24} height={24}/>
  ),
  Closed: (
    <img src={archiveIcon.src} alt="archive Icon" width={24} height={24}/>
  ),
  Resolved: (
    <CheckCircle2 size={22} strokeWidth={1.8} />
  ),
};

const normalizeStatus = (status: string | null) =>
  status?.toLowerCase().replace(/\s+/g, '_') || null;

type IssueTypeFilterValue = 'all' | 'payment related' | 'order related' | 'generic';
type StatusFilterValue =
  | 'all'
  | 'open'
  | 'pending'
  | 'closed'
  |  'solved';
type SortOrderValue = 'asc' | 'desc';
type SortOrderDraftValue = SortOrderValue | '';

const issueTypeOptions: Array<{ label: string; value: IssueTypeFilterValue }> = [
  { label: 'Payment related', value: 'payment related' },
  { label: 'Order related', value: 'order related' },
  { label: 'Generic', value: 'generic' },
];

const statusFilterOptions: Array<{ label: string; value: StatusFilterValue }> = [
  { label: 'Open', value: 'open' },
  { label: 'Pending', value: 'pending' },
   { label: 'Closed', value: 'closed' },
  { label: 'Resolved', value: 'solved' },
];

const sortOptions: Array<{ label: string; value: SortOrderValue }> = [
  { label: 'Latest To Oldest', value: 'desc' },
  { label: 'Oldest To Latest', value: 'asc' },
];

type FilterDraft = {
  sortOrder: SortOrderDraftValue;
  issueType: IssueTypeFilterValue;
  status: StatusFilterValue;
};

const defaultFilterDraft: FilterDraft = {
  sortOrder: 'desc',
  issueType: 'all',
  status: 'all',
};
const DisputeList = () => {
  // routing - used to read the `openModal` query param set by "Raise Dispute"
  const searchParams = useSearchParams();
  const nextRouter = useNextRouter();
  const router = useRouter();
  const pathname = usePathname();
  // states
  const [openCreateRequestModal, setOpenCreateRequestModal] =
    useState<boolean>(false);
  const [disputeOrderId, setDisputeOrderId] = useState<string | null>(null);
  const [disputeOrderName, setDisputeOrderName] = useState<string | null>(null);
  const [pendingDisputeOrderId, setPendingDisputeOrderId] = useState<string | null>(null);
  const [pendingDisputeOrderName, setPendingDisputeOrderName] = useState<string | null>(null);
  // when navigated here with ?openModal=true, auto-open the modal once ready
  const [autoOpenPending, setAutoOpenPending] = useState<boolean>(
    () => searchParams?.get('openModal') === 'true'
  );
  const [currentSeller, setcurrentSeller] = useState<any>(null);
  const [clientCreated, setClientCreated] = useState<boolean>(false);
  const [ticketList, setTicketList] = useState<any>([]);
  const [optimisticTickets, setOptimisticTickets] = useState<any[]>([]);
  // pagination
  const [itemOffset, setItemOffset] = useState<number>(0);
  const [itemsPerPage] = useState(10); // Set the number of items per page
  const [showFilterModal, setShowFilterModal] = useState<boolean>(false);
  const [filterDraft, setFilterDraft] = useState<FilterDraft>(() => ({
    ...defaultFilterDraft,
  }));
  const [filters, setFilters] = useState<{ subject: string | null; status: string | null }>({
    subject: null,
    status: null,
  });
  const [sortingParam, setSortingParam] = useState<SortOrderValue>('desc');
  const indexOfLastItem = (itemOffset + 1) * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const mergedList = [
    ...optimisticTickets,
    ...ticketList.filter((t: any) => !optimisticTickets.some((o: any) => o.id === t.id)),
  ];

  const filteredTickets = useMemo(
    () =>
      mergedList.filter((ticket: any) => {
        if (filters.status) {
          const normalizedStatus = normalizeStatus(ticket?.status);
          if (normalizedStatus !== normalizeStatus(filters.status)) {
            return false;
          }
        }

        if (filters.subject) {
          const normalizedSubject = (ticket?.subject ?? '').toLowerCase();
          if (normalizedSubject !== filters.subject.toLowerCase()) {
            return false;
          }
        }

        return true;
      }),
    [mergedList, filters]
  );

  const currentItems = filteredTickets.slice(indexOfFirstItem, indexOfLastItem);

  const toggleSortOrder = () => {
    setSortingParam((current) => (current === 'asc' ? 'desc' : 'asc'));
    setItemOffset(0);
  };

  const openFilterModal = () => {
    const currentIssueType =
      issueTypeOptions.find(
        (option) =>
          option.value.toLowerCase() === (filters.subject ?? '').toLowerCase()
      )?.value ?? 'all';
    const currentStatus =
      statusFilterOptions.find(
        (option) =>
          option.value.toLowerCase() === (filters.status ?? '').toLowerCase()
      )?.value ?? 'all';

    setFilterDraft({
      sortOrder: sortingParam,
      issueType: currentIssueType,
      status: currentStatus,
    });
    setShowFilterModal(true);
  };

  const closeFilterModal = () => {
    setShowFilterModal(false);
  };

  const resetDraftFilters = () => {
    setFilterDraft({ ...defaultFilterDraft });
  };

  const applyFilters = () => {
    setSortingParam(filterDraft.sortOrder || 'desc');
    setFilters({
      subject: filterDraft.issueType === 'all' ? null : filterDraft.issueType,
      status: filterDraft.status === 'all' ? null : filterDraft.status,
    });
    setItemOffset(0);
    setShowFilterModal(false);
  };

  useEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }
    const body = document.body;
    if (showFilterModal) {
      body.style.overflow = 'hidden';
    } else {
      body.style.overflow = '';
    }
    return () => {
      body.style.overflow = '';
    };
  }, [showFilterModal]);

  // api - create client
  const [createClientAction] = useMutation(CREATE_CLIENT_API);

  // api - get buyer details by id
  const { data, loading: profileLoading, error: profileError, refetch: refetchUserDetails } = useQuery(GET_PROFILE_INFO, {
    variables: {
      getBuyerId: currentSeller,
    },
    skip: !currentSeller,
  });

  const normalizedFilters = useMemo(() => {
    const normalizedStatus = normalizeStatus(filters.status);
    return {
      ...(filters.subject ? { subject: filters.subject } : {}),
      ...(normalizedStatus ? { status: normalizedStatus } : {}),
    };
  }, [filters]);

  // api - get tickets list
  const {
    data: ticketListData,
    loading: ticketListLoading,
    refetch: refetchTicketList,
  } = useQuery(LIST_TICKET_API, {
    variables: {
      sortOrder: sortingParam || 'desc',
      filters: normalizedFilters,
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
      setDisputeOrderId(null);
      setOpenCreateRequestModal(true);
    }
  };

  // auto-open the create-ticket modal when arriving from "Raise Dispute"
  // (?openModal=true). Wait until the Zendesk client is ready, then strip the
  // query param so a refresh doesn't re-open the modal.
  useEffect(() => {
    if (!autoOpenPending || !clientCreated) {
      return;
    }
    setOpenCreateRequestModal(true);
    setAutoOpenPending(false);

    const params = new URLSearchParams(
      Array.from(searchParams?.entries() ?? [])
    );
    params.delete('openModal');
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname);
  }, [autoOpenPending, clientCreated]);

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

  // capture orderId from URL param — hold it until API is ready, then open modal
  useEffect(() => {
    const orderId = searchParams.get('orderId');
    if (orderId) {
      setPendingDisputeOrderId(orderId);
      setPendingDisputeOrderName(searchParams.get('orderName'));
      // clean the URL immediately so refreshing doesn't re-trigger this
      nextRouter.replace('/app/disputes');
    }
  }, [searchParams]);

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

  // open modal once API is ready and a pending orderId is waiting
  useEffect(() => {
    if (clientCreated && pendingDisputeOrderId) {
      setDisputeOrderId(pendingDisputeOrderId);
      setDisputeOrderName(pendingDisputeOrderName);
      setPendingDisputeOrderId(null);
      setPendingDisputeOrderName(null);
      setOpenCreateRequestModal(true);
    }
  }, [clientCreated, pendingDisputeOrderId]);

  // if profile API fails while waiting to open dispute modal, clear pending state gracefully
  useEffect(() => {
    if (profileError && pendingDisputeOrderId) {
      setPendingDisputeOrderId(null);
      toast.error('Unable to load your account details. Please try again.');
    }
  }, [profileError, pendingDisputeOrderId]);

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

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    filteredTickets.forEach((ticket: any) => {
      const key =
        ticket?.status?.toLowerCase?.().replace(/\s+/g, '_') || '';
      counts[key] = (counts[key] || 0) + 1;
    });
    return counts;
  }, [filteredTickets]);

  const formatCount = (count: number) => count.toString().padStart(2, '0');
  const summaryCards = summaryConfig.map((item) => {
    const count = item.keys.reduce((acc, key) => acc + (statusCounts[key] || 0), 0);
    return {
      ...item,
      count: formatCount(count),
      icon: summaryIconMap[item.label],
    };
  });

  const recordCount = filteredTickets.length;

  return (
    <>
      <div className={styles.page}>
        <div className={styles.pageHeader}>
          <h2 className={styles.pageTitle}>Disputes</h2>
        </div>

        <div className={styles.summaryRow}>
          <div className={styles.summaryGrid}>
            {summaryCards.map((item) => {
              return (
                <div key={item.label} className={styles.summaryCard}>
                  <p style={{ display: 'flex', flexDirection:"column", gap: '15px' }}>
                    <span className={styles.summaryLabel}>{item.label}</span><span className={styles.summaryValue}>{item.count}</span>
                  </p>
                  {item.icon && (
                    <span className={styles.summaryIcon}>{item.icon}</span>
                  )}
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
              onClick={openFilterModal}
            >
              <span className={styles.filterButtonIcon} aria-hidden="true">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none">
                  <path
                    d="M3 4h18l-7 9.5v6l-4-3.5v-2L3 4Z"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span>Filters</span>
            </button>
          </div>
        </div>

        {showFilterModal && (
          <div
            className={styles.filterModalBackdrop}
            onClick={closeFilterModal}
          >
            <div
              className={styles.filterModal}
              onClick={(event) => event.stopPropagation()}
            >
              <div className={styles.filterModalHeader}>
                <h3>Filter Tickets</h3>
                <button
                  type="button"
                  className={styles.filterModalClose}
                  onClick={closeFilterModal}
                  aria-label="Close filter modal"
                >
                  <i className="bi bi-x-lg" aria-hidden="true" />
                </button>
              </div>

              <div className={styles.filterSection}>
                <p className={styles.filterSectionTitle}>Sort Order</p>
                <div className={styles.filterRadioList}>
                  {sortOptions.map((option) => (
                    <label
                      key={option.value}
                      className={styles.filterRadioLabel}
                    >
                      <input
                        type="radio"
                        name="filter-sort-order"
                        value={option.value}
                        checked={filterDraft.sortOrder === option.value}
                        onChange={() => {
                          setFilterDraft((prev) => ({
                            ...prev,
                            sortOrder: option.value,
                          }));
                        }}
                      />
                      <span>{option.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className={styles.filterSection}>
                <p className={styles.filterSectionTitle}>Issue Type</p>
                <div className={styles.filterRadioList}>
                  {issueTypeOptions.map((option) => {
                    const checked = filterDraft.issueType === option.value;
                    return (
                      <label
                        key={option.value}
                        className={styles.filterRadioLabel}
                      >
                        <input
                          type="radio"
                          name="filter-issue-type"
                          value={option.value}
                          checked={checked}
                          onChange={() =>
                            setFilterDraft((prev) => ({
                              ...prev,
                              issueType: option.value,
                            }))
                          }
                        />
                        <span>{option.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className={styles.filterSection}>
                <p className={styles.filterSectionTitle}>Status</p>
                <div className={styles.filterRadioList}>
                  {statusFilterOptions.map((option) => (
                    <label
                      key={option.value}
                      className={styles.filterRadioLabel}
                    >
                      <input
                        type="radio"
                        name="filter-status"
                        value={option.value}
                        checked={filterDraft.status === option.value}
                        onChange={() =>
                          setFilterDraft((prev) => ({
                            ...prev,
                            status: option.value,
                          }))
                        }
                      />
                      <span>{option.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className={styles.filterFooter}>
                <button
                  type="button"
                  className={styles.filterResetButton}
                  onClick={resetDraftFilters}
                >
                  Reset
                </button>
                <button
                  type="button"
                  className={styles.filterApplyButton}
                  onClick={applyFilters}
                >
                  Apply
                </button>
              </div>
            </div>
          </div>
        )}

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
                      <tr className={styles.emptyStateRow}>
                        <td colSpan={columns.length} className={styles.emptyStateCell}>
                          <h3 className={styles.emptyStateText}>
                            <i
                              className={`fa fa-warning ${styles.emptyStateIcon}`}
                              aria-hidden="true"
                            />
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
                  />
                </div>
              )}
            </div>
          </Spinner>
        </div>
      </div>

      {/* skeleton overlay while waiting for API before auto-opening dispute modal */}
      {pendingDisputeOrderId && (profileLoading || !currentSeller) && (
        <div className={styles.skeletonOverlay}>
          <div className={styles.skeletonCard}>
            <div className={styles.skeletonTitle} />
            <div className={styles.skeletonField} />
            <div className={styles.skeletonField} style={{ width: '70%' }} />
            <div className={styles.skeletonField} style={{ width: '85%' }} />
            <div className={styles.skeletonButton} />
          </div>
        </div>
      )}

      {/* request modal */}
      {openCreateRequestModal && (
        <CreateRequestModal
          userEmail={userEmail as string}
          initialOrderId={disputeOrderId ?? undefined}
          initialOrderName={disputeOrderName ?? undefined}
          handleSuccess={(newTicket: any) => {
            // put at top as optimistic ticket
            setOptimisticTickets((prev) => [{ ...newTicket, _optimistic: true }, ...prev]);
            // refetch to pick up server copy when ready
            refetchTicketList();
          }}
          handleClose={() => {
            setOpenCreateRequestModal(false);
            setDisputeOrderId(null);
            setDisputeOrderName(null);
          }}
        />
      )}
    </>
  );
};

export default DisputeList;
