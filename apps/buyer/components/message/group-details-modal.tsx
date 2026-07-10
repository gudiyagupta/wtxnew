import React from 'react';
import { ParticipantAvatar } from '@wtx/shared/ui';
import RightSidebarModal from '../modal/RightSidebarModal';
import './group-details-modal.css';

interface Participant {
  businessName: string;
  individualName?: string;
  avatar?: string;
  role: 'Buyer' | 'Seller' | 'PPD' | 'GoX';
}

interface GroupDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  participants: Participant[];
  associatedOrder?: {
    poId: string;
    projectTitle: string;
  };
}

const GroupDetailsModal: React.FC<GroupDetailsModalProps> = ({
  isOpen,
  onClose,
  participants,
  associatedOrder,
}) => {

  const groupedParticipants = {
    Buyer: participants.filter((p) => p.role === 'Buyer'),
    Seller: participants.filter((p) => p.role === 'Seller'),
    PPD: participants.filter((p) => p.role === 'PPD'),
    GoX: participants.filter((p) => p.role === 'GoX'),
  };

  return (
    <RightSidebarModal
      open={isOpen}
      onClose={onClose}
      title="Group Details"
      width={500}
      contentClassName="group-details-content"
    >
      <div className="group-details-body">
          {/* Associated Order Section */}
          {associatedOrder && (
            <div className="mb-4">
              <div
                style={{
                  backgroundColor: '#e3f2fd',
                  padding: '16px',
                  borderRadius: '8px',
                  border: '1px solid #90caf9',
                }}
              >
                <div style={{ fontWeight: 600, fontSize: '16px', color: '#183B59', marginBottom: '4px' }}>
                  {associatedOrder.poId}
                </div>
                <div style={{ fontSize: '14px', color: '#495057' }}>
                  {associatedOrder.projectTitle}
                </div>
              </div>
            </div>
          )}

          {/* Participants Section */}
          <div>
            <h6 className="mb-3" style={{ fontSize: '14px', fontWeight: 600, color: '#495057' }}>
              Participants
            </h6>

            {/* Buyer Section */}
            {groupedParticipants.Buyer.length > 0 && (
              <div className="mb-3">
                <div className="participant-role-header">BUYER</div>
                {groupedParticipants.Buyer.map((participant, index) => (
                  <div key={index} className="participant-item">
                    <div className="participant-avatar">
                      <ParticipantAvatar
                        name={participant.businessName}
                        image={participant.avatar}
                        size={40}
                        alt={participant.businessName}
                      />
                    </div>
                    <div className="participant-info">
                      <div className="participant-business-name" translate="no">{participant.businessName}</div>
                      {participant.individualName && (
                        <div className="participant-individual-name" translate="no">{participant.individualName}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Seller Section */}
            {groupedParticipants.Seller.length > 0 && (
              <div className="mb-3">
                <div className="participant-role-header">SELLER</div>
                {groupedParticipants.Seller.map((participant, index) => (
                  <div key={index} className="participant-item">
                    <div className="participant-avatar">
                      <ParticipantAvatar
                        name={participant.businessName}
                        image={participant.avatar}
                        size={40}
                        alt={participant.businessName}
                      />
                    </div>
                    <div className="participant-info">
                      <div className="participant-business-name" translate="no">{participant.businessName}</div>
                      {participant.individualName && (
                        <div className="participant-individual-name" translate="no">{participant.individualName}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* PPD Section */}
            {groupedParticipants.PPD.length > 0 && (
              <div className="mb-3">
                <div className="participant-role-header">PPD</div>
                {groupedParticipants.PPD.map((participant, index) => (
                  <div key={index} className="participant-item">
                    <div className="participant-avatar">
                      <ParticipantAvatar
                        name={participant.businessName}
                        image={participant.avatar}
                        size={40}
                        alt={participant.businessName}
                      />
                    </div>
                    <div className="participant-info">
                      <div className="participant-business-name" translate="no">{participant.businessName}</div>
                      {participant.individualName && (
                        <div className="participant-individual-name" translate="no">{participant.individualName}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* GoX Section */}
            {groupedParticipants.GoX.length > 0 && (
              <div className="mb-3">
                <div className="participant-role-header">GOX</div>
                {groupedParticipants.GoX.map((participant, index) => (
                  <div key={index} className="participant-item">
                    <div className="participant-avatar">
                      <ParticipantAvatar
                        name={participant.businessName}
                        image={participant.avatar}
                        size={40}
                        alt={participant.businessName}
                      />
                    </div>
                    <div className="participant-info">
                      <div className="participant-business-name" translate="no">{participant.businessName}</div>
                      {participant.individualName && (
                        <div className="participant-individual-name" translate="no">{participant.individualName}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
      </div>
    </RightSidebarModal>
  );
};

export default GroupDetailsModal;
