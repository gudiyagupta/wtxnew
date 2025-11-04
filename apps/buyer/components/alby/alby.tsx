'use client';
import React, { useState, useEffect } from 'react';
import ProductDetailsWithFaq from './productDataList';
import { useQuery } from '@apollo/client';
import { ALBY_URL } from 'apps/buyer/constants/env';
import { GET_PROMPTS_BY_PRODUCT_ID } from 'apps/buyer/graphql/queries/order';
import { AnyARecord } from 'dns';

const AlbyData: React.FC<{ productDetail: any; buyerToken: string }> = ({ productDetail, buyerToken }) => {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [uniqueFaqs, setUniqueFaqs] = useState<any[]>([]);
  const [loadingResponse, setLoadingResponse] = useState(false);
  const [chatHistory, setChatHistory] = useState<{ question: string; answer: string }[]>([]);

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

  // Handle sending question
  const handleSendQuestion:any = async (question?: string, fromBadge = false) => {
    const finalQuestion = question || '';
    if (!finalQuestion) return;

    setLoadingResponse(true);

    const payload: any = {
      query: finalQuestion,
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
        headers: {
          'Content-Type': 'application/json',
          token: `${buyerToken}`,
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!sessionId && result.sessionId) setSessionId(result.sessionId);

      // Add question to unique FAQ if not present
      if (!uniqueFaqs.some((f) => f.prompt === finalQuestion)) {
        setUniqueFaqs((prev) => [...prev, { _id: Date.now(), prompt: finalQuestion }]);
      }

      // Add to chat history
      setChatHistory((prev) => [
        ...prev,
        { question: finalQuestion, answer: result.response || '' },
      ]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingResponse(false);
    }
  };

  if (loading) return <p>Loading FAQs...</p>;
  if (error) return <p>Error loading FAQs: {error.message}</p>;

  return (
    <div className="container py-4 mb-2">
      <ProductDetailsWithFaq
        faqs={uniqueFaqs.map((f) => ({ id: f._id, question: f.prompt,answer:f.response }))}
        handleSendQuestion={handleSendQuestion}
        chatHistory={chatHistory}
        loading={loadingResponse}
      />
    </div>
  );
};

export default AlbyData;
