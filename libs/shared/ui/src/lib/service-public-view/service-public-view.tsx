'use client';

import { useEffect, useMemo, useState } from 'react';
import clsx from 'clsx';
import styles from './service-public-view.module.css';
import { DropdownMenu, DropdownMenuItem } from '../dropdown-menu';
import AttachmentViewer from 'apps/ppd/components/message/attachment-viewer';

export type ServicePublicUseCase = {
  id: string;
  title: string;
  description?: string;
  orderSize?: string;
  market?: string;
  tags?: string[];
};

export type ServicePublicMedia = {
  id: string;
  title?: string;
  imageUrl: string;
};

export type ServicePublicDoc = {
  id: string;
  name: string;
  sizeLabel?: string;
  statusLabel?: string;
  url?: string;
  /** Short badge text for the file type, e.g. 'PDF' or 'PNG'. Defaults to 'PDF'. */
  formatLabel?: string;
};

export type ServicePublicRelated = {
  id: string;
  title: string;
  description?: string;
  imageUrl?: string;
  href?: string;
};

export type ServicePublicViewProps = {
  backHref?: string;
  backLabel?: string;
  showPreviewBar?: boolean;
  showPreviewBack?: boolean;
  previewLabel?: string;
  actionLabel?: string;
  onActionClick?: () => void;
  actionItems?: DropdownMenuItem[];
  service: {
    category?: string;
    title: string;
    summary?: string;
    description?: string;
  };
  provider: {
    name: string;
    logoText?: string;
    logoUrl?: string;
    note?: string;
    ctaLabel?: string;
    onCtaClick?: () => void;
  };
  useCases?: ServicePublicUseCase[];
  gallery?: ServicePublicMedia[];
  complianceDocs?: ServicePublicDoc[];
  relatedServices?: ServicePublicRelated[];
  showProviderCta?: boolean;
  providerCtaDisabled?: boolean;
};

const defaultTabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'compliance', label: 'Compliance' },
] as const;

type TabId = (typeof defaultTabs)[number]['id'];

export const ServicePublicView = ({
  backHref = '/app/services',
  backLabel = 'Back to Services',
  showPreviewBar = true,
  showPreviewBack = true,
  previewLabel = 'Preview Mode',
  actionLabel = 'Actions',
  onActionClick,
  actionItems,
  service,
  provider,
  useCases = [],
  gallery = [],
  complianceDocs = [],
  relatedServices = [],
  showProviderCta = true,
  providerCtaDisabled = false,
}: ServicePublicViewProps) => {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerIndex, setViewerIndex] = useState(0);
  const [viewerItems, setViewerItems] = useState<Array<{ id: string; url: string; type: string; name?: string }>>([]);
  const [openMore, setOpenMore] = useState<{ id: string; type: 'tags' | 'market' } | null>(null);

  useEffect(() => {
    if (!openMore) return;
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (target.closest('[data-more-root]')) return;
      setOpenMore(null);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [openMore]);

  const hasOverview = !!service.description || useCases.length > 0;
  const hasGallery = gallery.length > 0;
  const hasCompliance = complianceDocs.length > 0;

  const tabState = useMemo(
    () => ({
      overview: hasOverview,
      gallery: hasGallery,
      compliance: hasCompliance,
    }),
    [hasOverview, hasGallery, hasCompliance]
  );

  const tabs = defaultTabs.filter((tab) => tabState[tab.id]);
  const resolvedTab = tabs.find((tab) => tab.id === activeTab)?.id ?? tabs[0]?.id ?? 'overview';

  const galleryAttachments = useMemo(() => {
    return gallery.map((item) => {
      const ext = item.imageUrl.split('.').pop()?.toLowerCase() || '';
      const isVideo = ['mp4', 'mov', 'webm', 'avi', 'mkv'].includes(ext);
      return {
        id: item.id,
        url: item.imageUrl,
        type: isVideo ? 'video' : 'image',
        name: item.title,
      };
    });
  }, [gallery]);

  const complianceAttachments = useMemo(() => {
    return complianceDocs
      .filter((doc) => !!doc.url)
      .map((doc) => {
        const ext = doc.url?.split('.').pop()?.toLowerCase() || '';
        const isImage = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'avif'].includes(ext);
        const isVideo = ['mp4', 'mov', 'webm', 'avi', 'mkv'].includes(ext);
        const isPdf = ext === 'pdf';
        return {
          id: doc.id,
          url: doc.url || '',
          type: isVideo ? 'video' : isImage ? 'image' : isPdf ? 'pdf' : 'document',
          name: doc.name,
        };
      });
  }, [complianceDocs]);

  return (
    <div className={styles.page}>
      {showPreviewBar && (
        <div className={styles.previewBar}>
          <div className={styles.previewLeft}>
            {showPreviewBack && (
              <a className={styles.previewBack} href={backHref}>
                <span aria-hidden>{'<'}</span>
                {backLabel}
              </a>
            )}
            <span className={styles.previewLabel}>{previewLabel}</span>
          </div>
          {actionItems && actionItems.length > 0 ? (
            <DropdownMenu
              items={actionItems}
              align="right"
              trigger={
                <button type="button" className={styles.previewAction}>
                  <div className={styles.previewActionDots} aria-hidden>
                    &#x2026;
                  </div>
                  <div className={styles.previewActionText}>{actionLabel}</div>
                </button>
              }
            />
          ) : onActionClick ? (
            <button type="button" className={styles.previewAction} onClick={onActionClick}>
              {actionLabel}
            </button>
          ) : null}
        </div>
      )}

      <div className={styles.container}>
        <div className={styles.hero}>
          {service.category && <span className={styles.categoryPill}>{service.category}</span>}
          <h1 className={styles.title}>{service.title}</h1>
          {service.summary && <p className={styles.summary}>{service.summary}</p>}
        </div>

        <div className={styles.mainGrid}>
          <div className={styles.mainContent}>
            {tabs.length > 0 && (
              <div className={styles.tabs}>
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    className={clsx(styles.tabButton, resolvedTab === tab.id && styles.tabButtonActive)}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}

            {resolvedTab === 'overview' && (
              <div className={styles.sectionStack}>
                {service.description && (
                  <section className={styles.section}>
                    <h2 className={styles.sectionTitle}>Service Details</h2>
                    <p className={styles.sectionText}>{service.description}</p>
                  </section>
                )}

                {useCases.length > 0 && (
                  <section className={styles.section}>
                    <h2 className={styles.sectionTitle}>Proven Use Cases</h2>
                    <div className={styles.useCaseList}>
                      {useCases.map((useCase) => (
                        <article key={useCase.id} className={styles.useCaseCard}>
                          <div className={styles.useCaseHeader}>
                            <div>
                              <h3 className={styles.useCaseTitle}>{useCase.title}</h3>
                              {useCase.tags && useCase.tags.length > 0 && (() => {
                                const maxTags = 4;
                                const visibleTags = useCase.tags.slice(0, maxTags);
                                const remaining = useCase.tags.length - visibleTags.length;
                                return (
                                  <div className={styles.tagRow}>
                                    {visibleTags.map((tag) => (
                                      <span key={`${useCase.id}-${tag}`} className={styles.tag}>
                                        {tag}
                                      </span>
                                    ))}
                                    {remaining > 0 && (
                                      <div className={styles.moreWrap} data-more-root>
                                        <button
                                          type="button"
                                          className={styles.tagMuted}
                                          translate="no"
                                          onClick={() =>
                                            setOpenMore(
                                              openMore?.id === useCase.id && openMore?.type === 'tags'
                                                ? null
                                                : { id: useCase.id, type: 'tags' }
                                            )
                                          }
                                        >
                                          {`+${remaining} more`}
                                        </button>
                                        {openMore?.id === useCase.id && openMore?.type === 'tags' && (
                                            <div className={styles.morePopup} data-more-root>
                                            {useCase.tags.slice(maxTags).map((tag) => (
                                              <span key={`${useCase.id}-more-${tag}`} className={styles.moreItem}>
                                                {tag}
                                              </span>
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                );
                              })()}
                            </div>
                            <div className={styles.useCaseMeta}>
                              {useCase.orderSize && (
                                <div>
                                  <span className={styles.metaLabel}>Order Size</span>
                                  <span className={styles.metaValue}>{useCase.orderSize}</span>
                                </div>
                              )}
                              {useCase.market && (
                                <div>
                                  <span className={styles.metaLabel}>Market</span>
                                  {(() => {
                                    const markets = useCase.market.split(',').map((item) => item.trim()).filter(Boolean);
                                    const maxMarkets = 1;
                                    const visibleMarkets = markets.slice(0, maxMarkets);
                                    const remainingMarkets = markets.length - visibleMarkets.length;
                                    return (
                                      <span className={styles.metaValue}>
                                        {visibleMarkets.join(', ')}
                                        {remainingMarkets > 0 && (
                                          <span className={styles.marketMore}>
                                            <span className={styles.moreWrap} data-more-root>
                                              <button
                                                type="button"
                                                className={styles.tagMuted}
                                                translate="no"
                                                onClick={() =>
                                                  setOpenMore(
                                                    openMore?.id === useCase.id && openMore?.type === 'market'
                                                      ? null
                                                      : { id: useCase.id, type: 'market' }
                                                  )
                                                }
                                              >
                                                {`+${remainingMarkets} more`}
                                              </button>
                                              {openMore?.id === useCase.id && openMore?.type === 'market' && (
                                                <div className={styles.morePopup} data-more-root>
                                                  {markets.slice(maxMarkets).map((market) => (
                                                    <span key={`${useCase.id}-market-${market}`} className={styles.moreItem}>
                                                      {market}
                                                    </span>
                                                  ))}
                                                </div>
                                              )}
                                            </span>
                                          </span>
                                        )}
                                      </span>
                                    );
                                  })()}
                                </div>
                              )}
                            </div>
                          </div>
                          {useCase.description && (
                            <p className={styles.useCaseDescription}>{useCase.description}</p>
                          )}
                        </article>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            )}

            {resolvedTab === 'gallery' && (
              <section className={styles.section}>
                <h2 className={styles.sectionTitle}>Gallery</h2>
                <div className={styles.galleryGrid}>
                  {gallery.map((item, index) => (
                    <button
                      key={item.id}
                      type="button"
                      className={styles.galleryButton}
                      onClick={() => {
                        setViewerItems(galleryAttachments);
                        setViewerIndex(index);
                        setViewerOpen(true);
                      }}
                    >
                      <div className={styles.galleryItem}>
                        {(() => {
                          const ext = item.imageUrl.split('.').pop()?.toLowerCase() || '';
                          const isVideo = ['mp4', 'mov', 'webm', 'avi', 'mkv'].includes(ext);
                          if (isVideo) {
                            return (
                              <video className={styles.galleryImage} muted playsInline>
                                <source src={item.imageUrl} />
                              </video>
                            );
                          }
                          return (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.imageUrl}
                              alt={item.title ?? 'Service media'}
                              className={styles.galleryImage}
                            />
                          );
                        })()}
                        {item.title && <p className={styles.galleryCaption}>{item.title}</p>}
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {resolvedTab === 'compliance' && (
              <section className={styles.section}>
                <h2 className={styles.sectionTitle}>Compliance & Certificates</h2>
                <div className={styles.docList}>
                  {complianceDocs.map((doc, index) => (
                    <div
                      key={doc.id}
                      className={styles.docItem}
                      role={doc.url ? 'button' : undefined}
                      tabIndex={doc.url ? 0 : undefined}
                      onClick={() => {
                        if (!doc.url) return;
                        setViewerItems(complianceAttachments);
                        setViewerIndex(index);
                        setViewerOpen(true);
                      }}
                    >
                      <div className={styles.docIcon}>{doc.formatLabel ?? 'PDF'}</div>
                      <div className={styles.docMeta}>
                        <span className={styles.docName}>{doc.name}</span>
                        {(doc.sizeLabel || doc.statusLabel) && (
                          <span className={styles.docSubtext}>
                            {doc.sizeLabel ?? 'PDF Document'}
                            {doc.statusLabel ? ` • ${doc.statusLabel}` : ''}
                          </span>
                        )}
                      </div>
                      {doc.url ? (
                        <a
                          className={styles.docDownload}
                          href={doc.url}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(event) => event.stopPropagation()}
                        >
                          <span className={styles.docDownloadIcon}>↓</span>
                          Download
                        </a>
                      ) : (
                        <button type="button" className={styles.docDownload} disabled>
                          <span className={styles.docDownloadIcon}>↓</span>
                          Download
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className={clsx(styles.sidebar, styles.sidebarAlignTitle)}>
            <div className={styles.providerCard}>
              <p className={styles.providerLabel}>Provided by</p>
              <div className={styles.providerRow}>
                {provider.logoUrl ? (
                  <a
                    className={styles.providerLogoLink}
                    href={provider.logoUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Open ${provider.name} logo`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={provider.logoUrl}
                      alt={provider.name}
                      className={styles.providerLogoImage}
                    />
                  </a>
                ) : (
                  <div className={styles.providerLogo}>
                    {provider.logoText ?? provider.name.slice(0, 3).toUpperCase()}
                  </div>
                )}
                <div>
                  <p className={styles.providerName}>{provider.name}</p>
                  {provider.note && <p className={styles.providerNote}>{provider.note}</p>}
                </div>
              </div>
              {showProviderCta && (
                <button
                  type="button"
                  className={styles.providerCta}
                  onClick={provider.onCtaClick}
                  disabled={providerCtaDisabled}
                  aria-disabled={providerCtaDisabled}
                >
                  {provider.ctaLabel ?? 'Contact PPD'}
                </button>
              )}
            </div>

            {relatedServices.length > 0 && (
              <div className={styles.relatedSection}>
                <h3 className={styles.relatedTitle}>More Services from PPD</h3>
                <div className={clsx(styles.relatedList, relatedServices.length > 10 && styles.relatedListScroll)}>
                  {relatedServices.map((serviceItem) => {
                    const content = (
                      <>
                        {serviceItem.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={serviceItem.imageUrl} alt={serviceItem.title} className={styles.relatedImage} />
                        ) : (
                          <div className={styles.relatedPlaceholder} />
                        )}
                        <div>
                          <p className={styles.relatedName}>{serviceItem.title}</p>
                          {serviceItem.description && (
                            <p className={styles.relatedDescription}>{serviceItem.description}</p>
                          )}
                        </div>
                      </>
                    );

                    if (serviceItem.href) {
                      return (
                        <a
                          key={serviceItem.id}
                          className={clsx(styles.relatedItem, styles.relatedItemLink)}
                          href={serviceItem.href}
                        >
                          {content}
                        </a>
                      );
                    }

                    return (
                      <div key={serviceItem.id} className={styles.relatedItem}>
                        {content}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
      <AttachmentViewer
        isOpen={viewerOpen}
        onClose={() => setViewerOpen(false)}
        attachments={viewerItems.length > 0 ? viewerItems : galleryAttachments}
        initialIndex={viewerIndex}
      />
    </div>
  );
};
