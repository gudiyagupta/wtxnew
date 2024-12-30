import { useCountdownTimer } from 'apps/buyer/hooks/useCountdownTimer';

const CountTimer = (props: any) => {
  const { item, endTime, startTime } = props;

  const { days, hours, minutes, seconds } = useCountdownTimer(
    endTime,
    startTime,
    item?.orderType
  );

  return (
    <>
         <span className="badge-2 mx-auto border py-2 px-4 border-primary">
            {/* //   Ending in {days}d:{hours}h:{minutes}m:{seconds}s */}
            {days === 0 && hours === 0 && minutes === 0 && seconds === 0 ? (
              <span className='text-danger'>Order Expired</span>
            ) : (
              <>
                Ending in {days}d:{hours}h:{minutes}m:{seconds}s
              </>
            )}
            </span>
    </>
  );
};
export default CountTimer;
