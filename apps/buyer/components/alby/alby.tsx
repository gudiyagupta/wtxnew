'use client';
import React, { useState, useEffect } from 'react';
import FaqList from './faqlist';
import ProductDetailsWithFaq from './productDataList';
import { useQuery,} from '@apollo/client';
import { ALBY_URL } from 'apps/buyer/constants/env';
import { GET_PROMPTS_BY_PRODUCT_ID } from 'apps/buyer/graphql/queries/order';

const AlbyData: React.FC<{ productDetail: any }> = ({ productDetail }) => {
  const [selectedQuestion, setSelectedQuestion] = useState<string>('');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [uniqueFaqs, setUniqueFaqs] = useState<any[]>([]);

  const { data, loading, error } = useQuery(GET_PROMPTS_BY_PRODUCT_ID, {
    variables: { productId: productDetail?.id || '' },
    skip: !productDetail?.id, // ✅ only skip if ID is missing
  });

  // Filter unique prompts to avoid duplicates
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
        isFutureHarvest: productDetail?.keywords,
        futureHarvestStatus: productDetail?.futureHarvestStatus,
        futureHarvestDateRange: productDetail?.futureHarvestDateRange,
      },
    };

    // Add sessionId if it exists
    if (sessionId) payload.sessionId = sessionId;

    try {
      const response = await fetch(`${ALBY_URL}chatbot`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      console.log('Chatbot response:', result);

      // Save sessionId for subsequent requests
      if (!sessionId && result.sessionId) {
        setSessionId(result.sessionId);
      }

      // Add new question to badge list if it's unique
      if (!uniqueFaqs.some((f) => f.prompt === selectedQuestion)) {
        setUniqueFaqs((prev) => [
          ...prev,
          { _id: Date.now(), prompt: selectedQuestion },
        ]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <p>Loading FAQs...</p>;
  if (error) return <p>Error loading FAQs: {error.message}</p>;

  return (
    <div className="container py-4">
      <FaqList
        faqs={uniqueFaqs.map((f) => ({ id: f._id, question: f.prompt }))}
      />

      <ProductDetailsWithFaq
        details={productDetail}
        faqs={uniqueFaqs.map((f) => ({ id: f._id, question: f.prompt }))}
        selectedQuestion={selectedQuestion}
        setSelectedQuestion={setSelectedQuestion}
        handleSendQuestion={handleSendQuestion}
      />
    </div>
  );
};

export default AlbyData;
