import { Metadata } from 'next';
import TransactionList from './transaction-list';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `Transaction List - World TradeX`,
  };
}

const Transactions = () => {
  return (
    <>
      <TransactionList />
    </>
  );
};

export default Transactions;
