'use client';
// third party modules
import { useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { useMutation, useQuery } from '@apollo/client';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
// custom
import { SkeletonBone, Spinner, TableHeader } from '@wtx/shared/ui';
import {
  pageEnterVariants,
  pageChildVariants,
  statCardVariants,
  tableRowVariants,
  paginationVariants,
} from 'apps/ppd/utils/motionVariants';
import disputeListData from '../../../data/disputeList.json';
import { capitalizeString, formatLocalDate } from 'apps/ppd/utils';
import CreateRequestModal from './CreateRequestModal';
import PaginatedItems from 'apps/ppd/components/pagination/pagination';
// api
import { CREATE_CLIENT_API } from 'apps/ppd/graphql/mutation/disputes';
import { GET_USER_DATA } from 'apps/ppd/graphql/queries';
import {
  LIST_TICKET_API,
  GET_TICKET_STATUS_COUNTS,
} from 'apps/ppd/graphql/queries/disputes';
import Cookies from 'js-cookie';
import styles from './dispute-list.module.css';
import archiveIcon from '../../../assets/Vector.png';
import progressIcon from '../../../assets/Progress.png';
const INLINE_BONE_STYLE: React.CSSProperties = {
  display: 'inline-block',
  verticalAlign: 'middle',
};

const summaryConfig = [
  { label: 'Open', key: 'open' },
  { label: 'Pending', key: 'pending' },
  { label: 'Closed', key: 'closed' },
  { label: 'Resolved', key: 'solved' },
];

const summaryIconMap: Record<string, JSX.Element> = {
  Open: (
    <ArrowUpRight size={22} strokeWidth={1.8} />
  ),
  Pending: (
    <Image src={progressIcon} alt="Pending Icon" width={24} height={24} />
  ),
  Closed: (
    <Image src={archiveIcon} alt="Closed Icon" width={24} height={24} />
  ),
  Resolved: (
    <CheckCircle2 size={22} strokeWidth={1.8} />
  ),
};

const formatCount = (count: number) => count.toString().padStart(2, '0');

const normalizeStatus = (status: string | null) =>
  status?.toLowerCase().replace(/\s+/g, '_') || null;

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
  // pagination
  const [itemOffset, setItemOffset] = useState<number>(0);
  const [itemsPerPage] = useState(10);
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

  const filteredTickets = mergedList;
  const currentItems = filteredTickets.slice(indexOfFirstItem, indexOfLastItem);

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

  const normalizedFilters = useMemo(() => {
    const normalizedStatus = normalizeStatus(filters.status);
    return {
      ...(filters.subject ? { subject: filters.subject } : {}),
      ...(normalizedStatus ? { status: normalizedStatus } : {}),
    };
  }, [filters]);

  const {
    data: ticketListData,
    loading: ticketListLoading,
    refetch: refetchTicketList,
  } = useQuery(LIST_TICKET_API, {
    variables: {
      sortOrder: sortingParam,
      filters: normalizedFilters,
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

  const statusCounts = statusCountsData?.getTicketStatusCounts?.statusCounts;
  const countsLoading = !clientCreated || statusCountsLoading;

  const summaryCards = useMemo(
    () =>
      summaryConfig.map((config) => ({
        ...config,
        count: formatCount(statusCounts?.[config.key] ?? 0),
        icon: summaryIconMap[config.label],
      })),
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
      <motion.div
        className={styles.page}
        variants={pageEnterVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div className={styles.pageHeader} variants={pageChildVariants}>
          <h2 className={styles.pageTitle}>Disputes</h2>
        </motion.div>

        <motion.div className={styles.summaryRow} variants={pageChildVariants}>
          <div className={styles.summaryGrid}>
            {summaryCards.map((item, index) => (
              <motion.div
                key={item.label}
                className={styles.summaryCard}
                custom={index}
                variants={statCardVariants}
                initial="hidden"
                animate="visible"
              >
                <div className={styles.summaryMeta}>
                  <span className={styles.summaryLabel}>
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
                  </span>
                  <span className={styles.summaryValue}>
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
                  </span>
                </div>
                {countsLoading ? (
                  <SkeletonBone
                    width={24}
                    height={24}
                    radius={6}
                    style={INLINE_BONE_STYLE}
                  />
                ) : (
                  item.icon && (
                    <span className={styles.summaryIcon}>{item.icon}</span>
                  )
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div className={styles.actionRow} variants={pageChildVariants}>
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
                openFilterModal();
              }}
            />
          </div>
        </motion.div>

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

        <motion.div className={`card h-100 card-lg  disputes-card ${styles.card}`} variants={pageChildVariants}>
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
                      currentItems?.map((ticket: any, index: number) => (
                        <motion.tr
                          className={styles.tableRow}
                          key={ticket?.id}
                          custom={index}
                          variants={tableRowVariants}
                          initial="hidden"
                          animate="visible"
                        >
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
                              ? formatLocalDate(ticket?.created_at)
                              : 'N/A'}
                          </td>
                          <td className={styles.actionCell}>
                            <button
                              type="button"
                              className={styles.viewButton}
                              onClick={() => {
                                router.push(`/app/disputes/${ticket?.id}`);
                              }}
                            >
                              View
                            </button>
                          </td>
                        </motion.tr>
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

              <AnimatePresence>
                {recordCount > 10 && (
                  <motion.div
                    className={styles.paginationWrap}
                    variants={paginationVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                  >
                    <PaginatedItems
                      itemsPerPage={itemsPerPage}
                      items={filteredTickets}
                      setItemOffset={setItemOffset}
                      currentPage={itemOffset}
                      previousLabel={null}
                      nextLabel={null}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </Spinner>
        </motion.div>
      </motion.div>

      {openCreateRequestModal && (
        <CreateRequestModal
          userEmail={userEmail as string}
          handleSuccess={(newTicket: any) => {
            setOptimisticTickets((prev) => [{ ...newTicket, _optimistic: true }, ...prev]);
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