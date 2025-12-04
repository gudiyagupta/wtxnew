import { ArrowLeft } from 'lucide-react';
import React from 'react';
import kyxcomplete from '../../../assets/auth/kyxcomplete.png';
import Image from 'next/image';

interface KycCompleteModalProps {
  close: () => void;
}

const KycCompleteModal: React.FC<KycCompleteModalProps> = ({close}) => {
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.25)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999999,
    }}>
      <div
      style={{
        width: '583px',
        height: '600px',
        borderRadius: '20px',
        backgroundColor: '#FFFFFF',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
      
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      }}
      >
      {/* Header */}
      <div style={{ width: '100%', padding: '20px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', borderBottom: '1px solid #E0E0E0' }}>
        <ArrowLeft size={20}
          onClick={close}
        />
        <p style={{ margin: 0, fontWeight: '600', fontSize: '18px', color: '#333', textAlign:"center", width:"100%" }}>KYC Verification</p>
      </div>

      {/* Illustration Circle - Placeholder */}
      <div
        style={{
        width: '280px',
        height: '280px',
        borderRadius: '50%',
        border: '2px solid #E8F4F0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '40px 0',
        backgroundColor: '#F0F0F0',
        overflow: 'hidden',
        position: 'relative',
        }}
      >
        <Image
          src={kyxcomplete}
          alt={"kyc complete illustration"}
          fill
          sizes="280px"
          style={{ objectFit: 'cover' }}
          priority
        />
      </div>

      {/* Congratulations Text */}
      <div
        style={{
        textAlign: 'center',
        fontSize: '16px',
        fontWeight: '400',
        color: '#888',
        marginBottom: '60px',
        fontFamily:"sans-serif"
        }}
      >
        Congratulations! Your KYC verification is complete
      </div>
      </div>
    </div>

  );
};

export default KycCompleteModal;
