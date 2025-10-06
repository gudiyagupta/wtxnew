'use client';
import React, { useState, useEffect } from 'react';
import ProductDetailsWithFaq from './productDataList';
import { useQuery } from '@apollo/client';
import { ALBY_URL } from 'apps/buyer/constants/env';
import { GET_PROMPTS_BY_PRODUCT_ID } from 'apps/buyer/graphql/queries/order';

const AlbyData: React.FC<{ productDetail: any ,buyerToken:string}> = ({ productDetail,buyerToken }) => {
  const [selectedQuestion, setSelectedQuestion] = useState<string>('');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [uniqueFaqs, setUniqueFaqs] = useState<any[]>([]);
  const [loadingresponse,setloadingresponse]=useState(false)
  const [chatHistory, setChatHistory] = useState<
    { question: string; answer: string }[]
  >([]); // ✅ new state

  const { data, loading, error } = useQuery(GET_PROMPTS_BY_PRODUCT_ID, {
    variables: { productId: productDetail?.id || '' },
    skip: !productDetail?.id,
  });

  // Filter unique prompts
  useEffect(() => {
    if (data?.getPromptsByProductId?.data) {
      const seen = new Set();
      const unique = data.getPromptsByProductId.data.filter((item: any) => {
        if (seen.has(item.prompt)) return false;
        seen.add(item.prompt);
        return true;
      });
      setUniqueFaqs(unique);
    }
  }, [data]);

  const handleSendQuestion = async () => {
    if (!selectedQuestion) return;
   setloadingresponse(true)
    const payload: any = {
      query: selectedQuestion,
      description: productDetail.description,
      productDescription: {
        name: productDetail?.name,
        description: productDetail?.description,
        unitPrice: productDetail?.unitPrice,
        discountedPrice: productDetail?.discountedPrice,
        minQuantity: productDetail?.minQuantity,
        unitType: productDetail?.unitType,
        attributes: { ...productDetail.attributes },
        keywords: productDetail?.keywords,
        rating: productDetail?.rating,
        stock: productDetail?.stock,
        productCategory: productDetail?.productCategoryId,
        productSubCategory: productDetail?.productSubCategoryId,
        feedbacks: productDetail?.feedbacks,
        moreProducts: productDetail?.moreProducts,
        sampleUnit: productDetail?.sampleUnit,
        sampleAvailability: productDetail?.sampleAvailability,
        sampleQuantityMax: productDetail?.sampleQuantityMax,
        samplePricePerPiece: productDetail?.samplePricePerPiece,
        sampleDescription: productDetail?.sampleDescription,
        storageTypeName: productDetail?.storageTypeName,
        isFutureHarvest: productDetail?.isFutureHarvest,
        futureHarvestStatus: productDetail?.futureHarvestStatus,
        futureHarvestDateRange: productDetail?.futureHarvestDateRange,
      },
    };

    if (sessionId) payload.sessionId = sessionId;

    try {
      const response = await fetch(`${ALBY_URL}chatbot`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json',
          token : `${buyerToken}`
         },
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      console.log('Chatbot response:', result);

      if (!sessionId && result.sessionId) {
        setSessionId(result.sessionId);
      }

      // ✅ Add question to unique FAQs if not exists
      if (!uniqueFaqs.some((f) => f.prompt === selectedQuestion)) {
        setUniqueFaqs((prev) => [
          ...prev,
          { _id: Date.now(), prompt: selectedQuestion },
        ]);
      }

      // ✅ Add to chat history
      setChatHistory((prev) => [
        ...prev,
        { question: selectedQuestion, answer: result.response || '' },
      ]);

      setSelectedQuestion(''); // clear input
      setloadingresponse(false)
    } catch (err) {
      console.error(err);
       setloadingresponse(false)
    }
  };

  if (loading) return <p>Loading FAQs...</p>;
  if (error) return <p>Error loading FAQs: {error.message}</p>;

  console.log('uniqueFaqs', uniqueFaqs);
  console.log('chatHistory', chatHistory);

  return (
    <div className="container py-4 mb-2">
      <ProductDetailsWithFaq
        faqs={uniqueFaqs.map((f) => ({ id: f._id, question: f.prompt }))}
        selectedQuestion={selectedQuestion}
        setSelectedQuestion={setSelectedQuestion}
        handleSendQuestion={handleSendQuestion}
        chatHistory={chatHistory} // ✅ pass chat history for rendering
        loading={loadingresponse}
      />
    </div>
  );
};

export default AlbyData;
