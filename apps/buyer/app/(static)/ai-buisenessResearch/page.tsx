'use client';
import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Package, Building2, Link as LinkIcon, Send } from 'lucide-react';
import '../ai-product/productStyle.css';
import './buisnessResearch.css';
import CenteredLoader from 'apps/buyer/components/analyzer-loader/CenteredLoader';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAiQuery } from 'apps/buyer/utils/functions';
import { Copy } from 'lucide-react'; // or any other icon lib
import BusinessCard from 'apps/buyer/components/buisnessCard/BusinessCard';
import PackageDetailCard from 'apps/buyer/components/buisnessCard/PackageDetailCard';

const BusinessResearch = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [businessData, setBusinessData] = useState<any>([]);
  const [followUpQuestion, setFollowUpQuestion] = useState('');
  const [loading, setLoading] = useState(true);
  const AiData = useSelector((state: any) => state?.AiQueryData);
  const data: any = sessionStorage.getItem('LocalAiData');
  const LocalAiData = data && JSON?.parse(data);
  const latestResultRef = useRef<HTMLDivElement | null>(null);
  const getLoggedUser = () => {
    return window.localStorage.getItem('accessToken') || '';
  };
  const buisnessSearch = businessData?.filter(
    (item: any) => item?.source === 'gpt'
  );
  const dynamoDbItems = businessData?.filter(
    (item: any) => item?.indent === ''
  );

  useEffect(() => {
    const token = getLoggedUser();
    if (token) {
      if (AiData?.length > 0) {
        setBusinessData(AiData);
      }
    } else {
      setBusinessData(LocalAiData || []);
    }
  }, [AiData, data]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!loading && latestResultRef.current) {
      latestResultRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  }, [businessData, loading]);

  const formatSummary: any = (text: string) => {
    const lines = text?.split('\n');

    return lines?.map((line, index) => {
      // Match [text](url) style
      const mdLinkMatch = line.match(/\[([^\]]+)\]\(([^)]+)\)/);

      if (mdLinkMatch) {
        const linkText = mdLinkMatch[1];
        let rawUrl = mdLinkMatch[2].trim();

        // Fix malformed scheme like "https:/"
        if (/^https?:\/[^/]/i.test(rawUrl)) {
          rawUrl = rawUrl.replace(/^https?:\//, (match) => match + '/');
        }

        // Ensure URL is valid
        try {
          new URL(rawUrl);
        } catch {
          return (
            <div key={index} className="mb-2">
              {line}
            </div>
          );
        }

        const parts = line.split(mdLinkMatch[0]);

        return (
          <div key={index} className="mb-2">
            {parts[0]}
            <a
              href={rawUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              {linkText}
            </a>
            {parts[1]}
          </div>
        );
      }

      return (
        <div key={index} className="mb-2">
          {line}
        </div>
      );
    });
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (followUpQuestion.trim()) {
      setLoading(true);
      try {
        const response = await fetchAiQuery(followUpQuestion, dispatch);
        if (response?.source === 'elasticsearch')
          window.location.href = '/ai-product';
        setLoading(false);
        setFollowUpQuestion('');
      } catch (error) {
        console.error('Error fetching data', error);
        setLoading(false);
      }
    }
  };
  console.log('businessData', businessData);

  const navigateToProductSearch = () => {
    router.push('/ai-product');
  };

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 1500); // Hide "Copied!" after 1.5s
  };
  console.log('busimessdata', businessData);

  return (
    <>
      <div className="mt-14">
        <div className="container py-4">
          {/* Search Tabs */}
          <div className="search-tabs">
            <div className="search-tab" onClick={navigateToProductSearch}>
              <Package size={20} /> Product search
            </div>
            <div className="search-tab active">
              <Building2 size={20} /> Business research
            </div>
          </div>

          {loading && (
            <CenteredLoader message="Analyzing business research data..." />
          )}

          {buisnessSearch?.length === 0 && !loading && (
            <>
              <h2 className="text-center">No business has been searched yet</h2>
            </>
          )}

          {!loading && businessData?.length > 0 && (
            <div className="research-page">
              {businessData?.map((item: any, index: any) => {
                const isLastItem = index === businessData.length - 1;

                return item?.source === 'gpt' ? (
                  <>
                    <div
                      key={`other-${index}`}
                      ref={isLastItem ? latestResultRef : null}
                    >
                      <h1 className="research-title mt-3">{item?.query}</h1>
                      <div className="relative research-content">
                        <div className="d-flex justify-content-end mb-3 gap-2">
                          {copiedIndex === index && (
                            <div className="mr-2">
                              <p>Text Copied!</p>
                            </div>
                          )}
                          <Copy
                            size={22}
                            className="cursor-pointer"
                            onClick={() => handleCopy(item?.response, index)}
                          />
                        </div>
                        {formatSummary(item?.response)}
                      </div>
                    </div>
                  </>
                ) : (item?.intent === 'Gox' || item?.intent === 'ppd') &&
                  item?.source === 'dynamodb' ? (
                  <>
                    <h1 className="research-title mt-3">{item?.query}</h1>
                    <div
                      className="mt-4 p-3 bg-light rounded"
                      style={{ maxHeight: '400px', overflowY: 'auto' }}
                    >
                      {item?.response?.map((itemdata: any, index: number) => (
                        <div
                          key={`dynamo-${index}`}
                          className="cursor-pointer"
                          onClick={() => {
                            const token=getLoggedUser();
                            if(item?.intent === 'ppd' &&  item?.source === 'dynamodb'){

                              if(token){
  
                                window.location.href = '/app/rfq/raise-rfq-ppd';
                              }
                              else{
                                window.location.href = '/login';
                              }
                            }
                          }}
                        >
                          <BusinessCard
                            name={itemdata?.businessName}
                            rating={itemdata?.averageRating}
                            phone={
                              item.intent === 'Gox'
                                ? itemdata?.phoneNo
                                : itemdata?.phone
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </>
                ) : (item?.intent === 'price-comparison-product' ||
                    item?.intent === 'price-comparison') &&
                  item?.source === 'dynamodb' ? (
                  <>
                    <h1 className="research-title mt-3">{item?.query}</h1>
                    <div
                      className="mt-4 p-3 bg-light rounded"
                      style={{ maxHeight: '400px', overflowY: 'auto' }}
                    >
                      {item?.response?.map(
                        (PackageData: any, index: number) => (
                          <div key={`dynamo-${index}`}>
                            <PackageDetailCard
                              packageName={PackageData?.packageName}
                              dimensions={PackageData?.packageDimensions?`${PackageData?.packageDimensions?.length}x${PackageData?.packageDimensions?.width}x${PackageData?.packageDimensions?.height} ${PackageData?.packageDimensions?.dimensionUnit}`:""}
                              weightRange={`${PackageData?.minWeight}- ${PackageData?.maxWeight}`}
                              pricePerWeight={PackageData?.pricePerWeight}
                              transitTime={PackageData?.transitEstimatedDays}
                              shipmentType={PackageData?.shipmentType}
                              fuelCharge={PackageData?.fuelCharge}
                              flightType={PackageData?.flightType}
                              truckType={PackageData?.truckType}
                              freightType={PackageData?.frieghtType}
                              priority={PackageData?.priority}
                            />
                          </div>
                        )
                      )}
                    </div>
                  </>
                ) : (
                  ''
                );
              })}
            </div>
          )}

          <div className="research-input-container">
            <form onSubmit={handleSearch}>
              <input
                type="text"
                className="research-input"
                value={followUpQuestion}
                onChange={(e) => setFollowUpQuestion(e.target.value)}
                placeholder="Ask a follow-up question..."
              />
              <button type="submit" className="microphone-btn">
                <Send size={20} />
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default BusinessResearch;
