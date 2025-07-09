import axios from 'axios';
import { ELASTIC_SEARCH_URL } from '../constants';

// Define types
interface FetchRFQParams {
  queryBody: object;
  sellerId?: string;
  quoteSenderId?: string;
}

interface ElasticsearchResponse<T = any> {
  took: number;
  timed_out: boolean;
  _shards: {
    total: number;
    successful: number;
    skipped: number;
    failed: number;
  };
  hits: {
    total: { value: number; relation: string };
    max_score: number;
    hits: Array<{ _source: T }>;
  };
}

export async function fetchSellerRFQs<T = any>({
  queryBody,
  sellerId,
  quoteSenderId,
}: FetchRFQParams): Promise<ElasticsearchResponse<T>> {
  const resolvedQuery = JSON.parse(
    JSON.stringify(queryBody)
      .replace(/<sellerId>/g, sellerId || '')
      .replace(/<quoteSenderId>/g, quoteSenderId || '')
  );
  const token = Buffer.from(
    `${process.env.NEXT_PUBLIC_USER_NAME}:${process.env.NEXT_PUBLIC_USER_PASSWORD}`,
    'utf8'
  ).toString('base64');
  const config = {
    headers: {
      Authorization: `Basic ${token}`,
      'Content-Type': 'application/json',
    },
  };
  try {
    const response = await axios.post(
      `${ELASTIC_SEARCH_URL}seller-rfq/_search`,
      resolvedQuery,
      config
    );
    return response.data;
  } catch (error: any) {
    console.error('Elasticsearch query failed:', error.message);
    throw error;
  }
}
