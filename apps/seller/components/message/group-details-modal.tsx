import React from 'react';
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

  const getInitials = (name: string) => {
    if (!name) return 'NA';
    const words = name.trim().split(' ');
    if (words.length === 1) {
      return words[0].substring(0, 2).toUpperCase();
    }
    return (words[0][0] + words[words.length - 1][0]).toUpperCase();
  };

  const getAvatarColor = (name: string) => {
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A',
      '#98D8C8', '#6C5CE7', '#A29BFE', '#FD79A8'
    ];
    const index = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[index % colors.length];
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
                      {participant.avatar ? (
                        <img
                          src={participant.avatar}
                          alt={participant.businessName}
                          className="avatar-img"
                        />
                      ) : (
                        <div
                          className="avatar-initials"
                          style={{ backgroundColor: getAvatarColor(participant.businessName) }}
                        >
                          {getInitials(participant.businessName)}
                        </div>
                      )}
                    </div>
                    <div className="participant-info">
                      <div className="participant-business-name">{participant.businessName}</div>
                      {participant.individualName && (
                        <div className="participant-individual-name">{participant.individualName}</div>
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
                      {participant.avatar ? (
                        <img
                          src={participant.avatar}
                          alt={participant.businessName}
                          className="avatar-img"
                        />
                      ) : (
                        <div
                          className="avatar-initials"
                          style={{ backgroundColor: getAvatarColor(participant.businessName) }}
                        >
                          {getInitials(participant.businessName)}
                        </div>
                      )}
                    </div>
                    <div className="participant-info">
                      <div className="participant-business-name">{participant.businessName}</div>
                      {participant.individualName && (
                        <div className="participant-individual-name">{participant.individualName}</div>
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
                      {participant.avatar ? (
                        <img
                          src={participant.avatar}
                          alt={participant.businessName}
                          className="avatar-img"
                        />
                      ) : (
                        <div
                          className="avatar-initials"
                          style={{ backgroundColor: getAvatarColor(participant.businessName) }}
                        >
                          {getInitials(participant.businessName)}
                        </div>
                      )}
                    </div>
                    <div className="participant-info">
                      <div className="participant-business-name">{participant.businessName}</div>
                      {participant.individualName && (
                        <div className="participant-individual-name">{participant.individualName}</div>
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
                      {participant.avatar ? (
                        <img
                          src={participant.avatar}
                          alt={participant.businessName}
                          className="avatar-img"
                        />
                      ) : (
                        <div
                          className="avatar-initials"
                          style={{ backgroundColor: getAvatarColor(participant.businessName) }}
                        >
                          {getInitials(participant.businessName)}
                        </div>
                      )}
                    </div>
                    <div className="participant-info">
                      <div className="participant-business-name">{participant.businessName}</div>
                      {participant.individualName && (
                        <div className="participant-individual-name">{participant.individualName}</div>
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
