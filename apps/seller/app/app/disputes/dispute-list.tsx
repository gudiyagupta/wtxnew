'use client';
// third party modules
import { useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { useMutation, useQuery } from '@apollo/client';
import { motion, AnimatePresence } from 'framer-motion';
// custom
import { tableRowVariants, filterOverlayVariants, filterDrawerVariants, zeroResultsVariants, pageEnterVariants, pageChildVariants, statCardVariants } from 'apps/seller/utils/motionVariants';
import CreateRequestModal from './CreateRequestModal';
import {
  capitalizeString,
  formatLocalDate,
} from 'apps/seller/utils/functions';
import PaginatedItems from 'apps/seller/components/pagination/pagination';
// api
import { GET_USER_DETAILS } from 'apps/seller/graphql/queries/profile';
import { CREATE_CLIENT_API } from 'apps/seller/graphql/mutation/disputes';
import {
  LIST_TICKET_API,
  GET_TICKET_STATUS_COUNTS,
} from 'apps/seller/graphql/queries/disputes';
import Cookies from 'js-cookie';
import styles from './dispute-list.module.css';
import { SkeletonBone } from '@wtx/shared/ui';
import { ArrowUpRight, CheckCircle2, Clock, Archive } from 'lucide-react';

const columns = [
  { name: 'Ticket ID', key: 'ticketID', status: false },
  { name: 'Subject', key: 'subject', status: false },
  { name: 'Status', key: 'status', status: false },
  { name: 'Created On', key: 'createdAt', status: false },
  { name: 'Action', key: 'action', status: false },
];
const INLINE_BONE_STYLE: React.CSSProperties = {
  display: 'inline-block',
  verticalAlign: 'middle',
};

const summaryConfig = [
  {
    label: 'Open',
    key: 'open',
    icon: <ArrowUpRight size={22} strokeWidth={1.8} />,
  },
  {
    label: 'Pending',
    key: 'pending',
    icon: <Clock size={22} strokeWidth={1.8} />,
  },
  {
    label: 'Closed',
    key: 'closed',
    icon: <Archive size={22} strokeWidth={1.8} />,
  },
  {
    label: 'Resolved',
    key: 'solved',
    icon: <CheckCircle2 size={22} strokeWidth={1.8} />,
  },
];


type IssueTypeFilterValue = 'all' | 'payment related' | 'order related' | 'generic';
type StatusFilterValue =
  | 'all'
  | 'open'
  | 'pending'
  | 'closed'
  | 'solved';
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
  const router = useRouter();
  const pathname = usePathname();
  // states
  const [openCreateRequestModal, setOpenCreateRequestModal] =
    useState<boolean>(false);
  // when navigated here with ?openModal=true, auto-open the modal once ready
  const [autoOpenPending, setAutoOpenPending] = useState<boolean>(
    () => searchParams?.get('openModal') === 'true'
  );
  const [currentSeller, setcurrentSeller] = useState<any>(null);
  const [clientCreated, setClientCreated] = useState<boolean>(false);
  const [ticketList, setTicketList] = useState<any>([]);
  const [optimisticTickets, setOptimisticTickets] = useState<any[]>([]);
  // hasFetched: stays false until LIST_TICKET_API has returned its first real
  // response. The query is gated behind a 2-step waterfall (cookie → user
  // details → clientCreated), so ticketListLoading is false the whole time the
  // chain is resolving. Without this flag currentItems=[] immediately, which
  // renders "No Tickets Found" before any fetch has happened.
  const [hasFetched, setHasFetched] = useState<boolean>(false);
  const [issueTypeFilter, setIssueTypeFilter] =
    useState<IssueTypeFilterValue>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilterValue>('all');
  const [showFilterModal, setShowFilterModal] = useState<boolean>(false);
  const [filterDraft, setFilterDraft] = useState<FilterDraft>(() => ({
    ...defaultFilterDraft,
  }));
  // pagination
  const [itemOffset, setItemOffset] = useState<number>(0);
  const [itemsPerPage] = useState(10); // Set the number of items per page
  const [sortingParam, setSortingParam] = useState<SortOrderValue>('desc');
  const indexOfLastItem = (itemOffset + 1) * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const mergedList = [
    ...optimisticTickets,
    ...ticketList.filter((t: any) => !optimisticTickets.some((o: any) => o.id === t.id)),
  ];

  const toggleSortOrder = () => {
    setSortingParam((current) => (current === 'asc' ? 'desc' : 'asc'));
    setItemOffset(0);
  };

  const filteredTickets = useMemo(() => {
    return mergedList.filter((ticket: any) => {
      if (statusFilter !== 'all') {
        const normalizedStatus =
          ticket?.status?.toLowerCase().replace(/\s+/g, '_') ?? '';
        if (normalizedStatus !== statusFilter) {
          return false;
        }
      }

      if (issueTypeFilter !== 'all') {
        const normalizedIssue = (ticket?.subject ?? '').toLowerCase();
        if (normalizedIssue !== issueTypeFilter) {
          return false;
        }
      }

      return true;
    });
  }, [mergedList, statusFilter, issueTypeFilter]);
  const currentItems = filteredTickets?.slice(indexOfFirstItem, indexOfLastItem);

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
      sortOrder: sortingParam || 'desc',
      filters: {},
    },
    skip: !clientCreated,
    fetchPolicy: 'network-only',
  });
  const {
    data: statusCountsData,
    loading: statusCountsLoading,
    refetch: refetchStatusCounts,
  } = useQuery(GET_TICKET_STATUS_COUNTS, {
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

  const openFilterModal = () => {
    setFilterDraft({
      sortOrder: sortingParam,
      issueType: issueTypeFilter,
      status: statusFilter,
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
    setIssueTypeFilter(filterDraft.issueType);
    setStatusFilter(filterDraft.status);
    setItemOffset(0);
    setShowFilterModal(false);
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
    if (ticketListData !== undefined) {
      // Mark as fetched as soon as we have any response (data or empty)
      setHasFetched(true);
    }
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

  const statusCounts = statusCountsData?.getTicketStatusCounts?.statusCounts;
  const countsLoading = !clientCreated || statusCountsLoading;

  const formatCount = (count: number) => count.toString().padStart(2, '0');
  const summaryCards = summaryConfig.map((item) => ({
    ...item,
    count: formatCount(statusCounts?.[item.key] ?? 0),
  }));

  const recordCount = filteredTickets.length;

  // Inline skeleton helper — avoids adding CSS classes for a single-use animation
  const skeletonBase: React.CSSProperties = {
    display: 'inline-block',
    background: 'linear-gradient(90deg,#f0f2f5 25%,#e4e8ee 50%,#f0f2f5 75%)',
    backgroundSize: '800px 100%',
    animation: 'disputeShimmer 1.4s ease-in-out infinite',
    borderRadius: 6,
  };
  const skeletonBone = (w: string, h: string, extra?: React.CSSProperties): React.CSSProperties => ({
    ...skeletonBase, width: w, height: h, ...extra,
  });

  return (
    <>
      <style>{`
        @keyframes disputeShimmer {
          0%   { background-position: -800px 0; }
          100% { background-position:  800px 0; }
        }
      `}</style>
      <motion.div
        className={styles.page}
        variants={pageEnterVariants}
        initial="hidden"
        animate="visible"
      >
        {/* 1. Page Title — first in reveal hierarchy */}
        <motion.div className={styles.pageHeader} variants={pageChildVariants}>
          <h2 className={styles.pageTitle}>Disputes</h2>
        </motion.div>

        {/* 2. Primary Data — summary stat cards hydrate from skeleton */}
        <motion.div className={styles.summaryRow} variants={pageChildVariants}>
          <div className={styles.summaryGrid}>
            {summaryCards.map((item, cardIdx) => {
              return (
                <motion.div
                  key={item.label}
                  className={styles.summaryCard}
                  custom={cardIdx}
                  variants={statCardVariants}
                  initial="hidden"
                  animate="visible"
                >
                  <div>
                    <p className={styles.summaryLabel}>
                      {countsLoading ? (
                        <SkeletonBone
                          width={64}
                          height={13}
                          radius={6}
                          style={INLINE_BONE_STYLE}
                        />
                      ) : (
                        item.label
                      )}
                    </p>
                    <p className={styles.summaryValue}>
                      {countsLoading ? (
                        <SkeletonBone
                          width={40}
                          height={26}
                          radius={8}
                          style={INLINE_BONE_STYLE}
                        />
                      ) : (
                        item.count
                      )}
                    </p>
                  </div>
                  {countsLoading ? (
                    <SkeletonBone
                      width={22}
                      height={22}
                      radius={6}
                      style={INLINE_BONE_STYLE}
                    />
                  ) : (
                    item?.icon
                  )}
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* 3. Secondary Data — records row with actions */}
        <motion.div className={styles.recordsRow} variants={pageChildVariants}>
          <div className={styles.recordsText}>
            {hasFetched
              ? `${recordCount} ${recordCount === 1 ? 'Record Found' : 'Records Found'}`
              : <span style={{ display: 'inline-block', width: 100, height: 14, borderRadius: 6, background: 'linear-gradient(90deg,#f0f2f5 25%,#e4e8ee 50%,#f0f2f5 75%)', backgroundSize: '800px 100%', animation: 'disputeShimmer 1.4s ease-in-out infinite', verticalAlign: 'middle' }} />
            }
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
        </motion.div>

        <AnimatePresence>
        {showFilterModal && (
          <motion.div
            className={styles.filterModalBackdrop}
            variants={filterOverlayVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={closeFilterModal}
          >
            <motion.div
              className={styles.filterModal}
              variants={filterDrawerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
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

              <div className={styles.filterModalBody}>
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
                    return(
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
                  )})}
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
            </motion.div>
          </motion.div>
        )}
        </AnimatePresence>

        {/* 4. Supporting Content — table with skeleton hydration and row recomposition */}
        <motion.div variants={pageChildVariants}>
        <div className={`card h-100 card-lg  disputes-card ${styles.card}`}>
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
                    {!hasFetched ? (
                      /* Skeleton hydration: rows stagger in with premium settling */
                      Array.from({ length: 6 }).map((_, i) => (
                        <motion.tr
                          key={i}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1 - i * 0.1, y: 0 }}
                          transition={{ duration: 0.3, delay: i * 0.04, ease: [0.22, 1, 0.36, 1] }}
                        >
                          <td className={styles.ticketId}><span style={skeletonBone('90px', '13px')} /></td>
                          <td><span style={skeletonBone('55%', '13px')} /></td>
                          <td><span style={skeletonBone('64px', '22px', { borderRadius: 999 })} /></td>
                          <td><span style={skeletonBone('80px', '13px')} /></td>
                          <td className={styles.actionCell}><span style={skeletonBone('64px', '32px', { borderRadius: 10 })} /></td>
                        </motion.tr>
                      ))
                    ) : currentItems?.length !== 0 ? (
                      currentItems?.map((ticket: any, rowIndex: number) => {
                        return (
                          <motion.tr
                            className={styles.tableRow}
                            key={ticket?.id}
                            custom={rowIndex}
                            variants={tableRowVariants}
                            initial="hidden"
                            animate="visible"
                          >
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
                                ? formatLocalDate(ticket?.created_at)
                                : 'N/A'}
                            </td>
                            {/* action */}
                            <td className={styles.actionCell}>
                              <motion.button
                                className={styles.viewButton}
                                onClick={() => {
                                  router.push(`/app/disputes/${ticket?.id}`);
                                }}
                                type="button"
                                whileTap={{ scale: 0.97 }}
                              >
                                View
                              </motion.button>
                            </td>
                          </motion.tr>
                        );
                      })
                    ) : (
                      <motion.tr
                        className="text-center"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.24, ease: [0.0, 0.0, 0.2, 1] }}
                      >
                        <td colSpan={5}>
                          <div style={{ padding: '32px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                            <span style={{ fontSize: '1.6rem', opacity: 0.3 }}>🎫</span>
                            <p style={{ margin: 0, fontWeight: 600, color: '#4b5563', fontSize: '0.9375rem' }}>No Tickets Found</p>
                            <p style={{ margin: 0, color: '#9ca3af', fontSize: '0.875rem' }}>Create a new support ticket to get started.</p>
                          </div>
                        </td>
                      </motion.tr>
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
                    previousLabel={null}
                    nextLabel={null}
                  />
                </div>
              )}
            </div>
        </div>
        </motion.div>
      </motion.div>

      {/* request modal */}
      {openCreateRequestModal && (
        <CreateRequestModal
          userEmail={userEmail as string}
          handleSuccess={(newTicket: any) => {
            // put at top as optimistic ticket
            setOptimisticTickets((prev) => [{ ...newTicket, _optimistic: true }, ...prev]);
            // refetch to pick up server copy when ready
            refetchTicketList();
            refetchStatusCounts();
          }}
          handleClose={() => setOpenCreateRequestModal(false)}
        />
      )}
    </>
  );
};

export default DisputeList;
