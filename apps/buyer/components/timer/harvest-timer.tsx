import { useCountdownTimer } from 'apps/buyer/hooks/useCountdownTimer';
import { Clock, CheckCircle2 } from 'lucide-react';

const HarvestTimer = (props: any) => {
  const { item, endTime, startTime, productype, futureHarvestStatus } = props;

  const { days, hours, minutes, seconds } = useCountdownTimer(
    endTime,
    startTime,
    productype==="main"?"AUCTION":item?.orderType
  );

  const isExpired = days === 0 && hours === 0 && minutes === 0 && seconds === 0;
  const isHarvestReady = (isExpired && productype === "main") || futureHarvestStatus === "harvested";

  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      timeZone: 'UTC',
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <div className={`harvest-timer-card ${isHarvestReady ? 'harvest-ready' : ''}`}>
      {productype === "main" && startTime && endTime && (
        <div className="harvest-period">
          Harvest Period: {formatDate(startTime)} – {formatDate(endTime)}
        </div>
      )}
      {isHarvestReady ? (
        <div className="harvest-status-badge">
          <CheckCircle2 className="harvest-status-icon" />
          <span className="harvest-status-text">Harvest is Ready!</span>
        </div>
      ) : (
        <>
          <div className="harvest-timer-header">
            <Clock className="harvest-timer-icon" />
            <span className="harvest-timer-label">
              {productype === "main" ? "Harvest starts in:" : "Ending in:"}
            </span>
          </div>
          <div className="harvest-timer-grid">
            <div className="harvest-timer-box days-box">
              <span className="harvest-timer-value">{String(days).padStart(2, '0')}</span>
              <span className="harvest-timer-unit">DAYS</span>
            </div>
            <div className="harvest-timer-separator">:</div>
            <div className="harvest-timer-box">
              <span className="harvest-timer-value">{String(hours).padStart(2, '0')}</span>
              <span className="harvest-timer-unit">HOUR</span>
            </div>
            <div className="harvest-timer-separator">:</div>
            <div className="harvest-timer-box">
              <span className="harvest-timer-value">{String(minutes).padStart(2, '0')}</span>
              <span className="harvest-timer-unit">MIN</span>
            </div>
            <div className="harvest-timer-separator">:</div>
            <div className="harvest-timer-box">
              <span className="harvest-timer-value">{String(seconds).padStart(2, '0')}</span>
              <span className="harvest-timer-unit">SEC</span>
            </div>
          </div>
        </>
      )}
      {isExpired && productype !== "main" && (
        <div className="harvest-timer-expired">Order Expired</div>
      )}
    </div>
  );
};
export default HarvestTimer;
