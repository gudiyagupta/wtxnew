"use client"
import { GraphQLQuery } from '@aws-amplify/api'
import { API, Auth } from 'aws-amplify'
import {useState, useEffect} from 'react'
import { paymentsByBuyerId } from 'src/graphql/queries'


let index = 1;

const TransactionList = () => {

    const [buyerid, setBuyerId] = useState(null)
    const [listTransactions, setListTransactions] = useState([])
  
    useEffect(() => {
      const buyerUser = JSON.parse(window.localStorage.getItem("buyer") || '')
      setBuyerId(buyerUser?.buyerId)
    }, [buyerid])
    
    useEffect(() =>{
      if(buyerid){
        getTransaction()
      }
    }, [buyerid])
    
    const getTransaction = async () =>{
        try {
            const response = await API.graphql<GraphQLQuery<any>>({
              query: paymentsByBuyerId,
              variables: { buyerId: buyerid }
            });
            setListTransactions(response?.data?.paymentsByBuyerId?.items);
        } catch (error) {
          console.log(error);
        }
    }
  
    if(listTransactions.length === 0){
      return <h2>No Transactions Found</h2>
    }
  
    

  return (
   <table className="table table-bordered">
      <thead>
        <tr>
          <th scope="col"># Id</th>
          <th scope="col">currency</th>
          <th scope="col">amount</th>
          <th scope="col">status</th>
          <th scope="col">createdAt</th>
        </tr>
      </thead>
      <tbody>
        {
          listTransactions?.map((listTransaction:any) => {
            return (
              <>
              <tr>
              <th scope="row">{index++}</th>
              <td>{listTransaction?.currency}</td>
              <td>{listTransaction?.amount}</td>
              <td>{listTransaction?.status}</td>
              <td>{listTransaction?.createdAt.slice(0,10)}</td>
             </tr>
              </>
            )
          })
        }
        
      </tbody>
    </table>
  )
}

export default TransactionList