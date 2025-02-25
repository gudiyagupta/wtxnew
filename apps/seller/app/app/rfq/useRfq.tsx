import Cookies from "js-cookie";

const useRfq = () => {
    const payxRefreshToken = Cookies.get('payxRefreshToken') as string;
    return { payxRefreshToken }
}

export default useRfq;
