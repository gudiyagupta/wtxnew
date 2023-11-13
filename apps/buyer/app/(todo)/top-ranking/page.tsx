import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import TopRankingProducts from './TopRankingProducts';

export const metadata: Metadata = {
  title: `Top Ranking - ${PAGE_TITLE}`,
  description: '',
};

function TopRanking() {


  return (
    <h1 className='text-center my-5'>
      <TopRankingProducts />
    </h1>
  );
}

export default TopRanking;