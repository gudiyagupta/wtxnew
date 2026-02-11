'use client';

import { useMemo } from 'react';
import { useParams } from 'next/navigation';
import ServiceForm, { ServiceFormData } from '../../create/service-form';
import manufacturingImage from 'apps/ppd/assets/manufacturing.jpg';
import orderPlacementImage from 'apps/ppd/assets/order_placement.jpg';

const buildServiceData = (serviceId: string): ServiceFormData => {
  if (serviceId === 'srv-001') {
    return {
      title: 'Export-Ready Juice Bottling & Labeling',
      shortDescription:
        'Complete bottling solution for fruit juices including pasteurization and export-compliant labeling.',
      detailDescription:
        'Our facility offers end-to-end bottling services for fruit juices, nectars, and functional beverages. We handle everything from raw material intake to final packaging. Our line is equipped with flash pasteurization technology to ensure shelf stability without compromising flavor. We specialize in export compliance, offering multi-language labeling and nutritional analysis to meet FDA and EU standards. Capacity allows for runs from 1,000 to 50,000 units per shift.',
      useCases: [
        {
          id: 'usecase-edit-1',
          title: 'Organic Orange Juice for EU Market',
          orderSize: 'Medium Scale',
          productTypes: ['Beverages', 'Fruits'],
          markets: ['Europe'],
          description:
            'Processing raw organic oranges into pasteurized juice, bottled in 500ml glass bottles with EU-compliant organic certification labeling.',
        },
        {
          id: 'usecase-edit-2',
          title: 'Private Label Smoothie Line',
          orderSize: 'Bulk',
          productTypes: ['Beverages', 'Frozen Products'],
          markets: ['USA', 'Global'],
          description:
            'Cold-fill smoothie production with branded packaging, nutrition facts panel, and export-ready carton configuration.',
        },
      ],
      serviceMedia: [
        {
          id: 'media-edit-1',
          name: 'service-bottling.jpg',
          url: manufacturingImage.src,
          type: 'image/jpeg',
        },
        {
          id: 'media-edit-2',
          name: 'service-factory.jpg',
          url: orderPlacementImage.src,
          type: 'image/jpeg',
        },
      ],
      complianceDocs: [
        {
          id: 'compliance-edit-1',
          name: 'ISO 22000 Certificate.pdf',
          type: 'application/pdf',
        },
        {
          id: 'compliance-edit-2',
          name: 'Organic Handling Plan.pdf',
          type: 'application/pdf',
        },
      ],
    };
  }

  return {
    title: 'Export Documentation & Compliance',
    shortDescription:
      'End-to-end documentation support, customs clearance guidance, and trade compliance checks.',
    detailDescription:
      'Support for trade documentation, customs clearance prep, and export compliance checks tailored to destination requirements.',
    useCases: [
      {
        id: 'usecase-edit-default',
        title: 'Customs Clearance Prep',
        orderSize: 'Sample',
        productTypes: ['Grains'],
        markets: ['USA'],
        description: 'Document verification and HS code validation for multi-modal exports.',
      },
    ],
    serviceMedia: [],
    complianceDocs: [],
  };
};

const EditServicePage = () => {
  const params = useParams();
  const serviceId = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const initialData = useMemo(() => buildServiceData(serviceId ?? 'unknown'), [serviceId]);

  return <ServiceForm mode="edit" initialData={initialData} />;
};

export default EditServicePage;
