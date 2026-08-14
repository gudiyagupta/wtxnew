/**
 * Public blockchain explorer deeplinks.
 *
 * The explorer is public (no auth), so these links can be shared/scanned by
 * anyone — that is exactly what the DSR QR code relies on.
 *
 * Link shape follows the latest Blockchain BRD (same format the Chain Log
 * modal already uses): <explorer>/?tab=transactions&transId=<txHash>
 */

const EXPLORER_BASE_URL = String(
  process.env.NEXT_PUBLIC_BASE_URL_TXN_EXPLORER || ''
).trim();

export interface BlockchainExplorerLogLike {
  txHash?: string | null;
  blockNumber?: string | number | null;
  createdAt?: string | null;
}

/** Builds the public explorer deeplink for a single transaction hash. */
export const getBlockchainTxnExplorerUrl = (txHash?: string | null) => {
  const normalizedHash = String(txHash || '').trim();

  if (!EXPLORER_BASE_URL || !normalizedHash) {
    return '';
  }

  return `${EXPLORER_BASE_URL.replace(/\/+$/, '')}/?tab=transactions&transId=${normalizedHash}`;
};

const toBlockNumber = (value?: string | number | null) => {
  const parsed = Number(String(value ?? '').trim());
  return Number.isFinite(parsed) ? parsed : -1;
};

const toTimestamp = (value?: string | null) => {
  const parsed = new Date(String(value || '')).getTime();
  return Number.isNaN(parsed) ? -1 : parsed;
};

/**
 * Picks the most recent on-chain transaction hash from a set of blockchain
 * logs. The API order is not guaranteed, so highest block number wins and
 * createdAt breaks ties.
 */
export const getLatestBlockchainTxHash = (
  logs?: BlockchainExplorerLogLike[] | null
) => {
  const candidates = (Array.isArray(logs) ? logs : []).filter((log) =>
    String(log?.txHash || '').trim()
  );

  if (candidates.length === 0) {
    return '';
  }

  const latest = candidates.reduce((newest, log) => {
    const newestBlock = toBlockNumber(newest?.blockNumber);
    const currentBlock = toBlockNumber(log?.blockNumber);

    if (currentBlock !== newestBlock) {
      return currentBlock > newestBlock ? log : newest;
    }

    return toTimestamp(log?.createdAt) > toTimestamp(newest?.createdAt)
      ? log
      : newest;
  });

  return String(latest?.txHash || '').trim();
};

/**
 * Latest explorer deeplink for an order. Falls back to the DSR mint hash when
 * no status logs exist yet, so a freshly minted DSR still resolves on-chain.
 */
export const getLatestBlockchainExplorerUrl = (
  logs?: BlockchainExplorerLogLike[] | null,
  fallbackTxHash?: string | null
) =>
  getBlockchainTxnExplorerUrl(
    getLatestBlockchainTxHash(logs) || fallbackTxHash
  );
