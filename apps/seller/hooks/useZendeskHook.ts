// third party
import axios from 'axios';
// custom
import { REACT_APP_ZENDESK, SELLER_ZENDESK_TOKEN } from '../constants/env';

// create ticket URL
const createTicketURL = `${REACT_APP_ZENDESK}/requests.json`;

const useZendeskHook = () => {
  // function to create ticket
  const createTicket = async (
    data: any,
    callback: (response:any) => void,
    handleError: (error:any) => void
  ) => {
    const credentials = `${data?.requester?.email}/token:${SELLER_ZENDESK_TOKEN}`;
    const basicAuth = `Basic ${Buffer.from(credentials).toString('base64')}`;

    const config = {
      Authorization: basicAuth,
      'Content-Type': 'application/json',
    };

    try {
      const response = await axios.post(
        createTicketURL,
        { request: data },
        {
          headers: config,
        }
      );
      //   handle api success
      if (response.status === 201) {
        callback(response);
      }
    } catch (error) {
      handleError(error);
      console.log('error ', error);
    }
  };
  return { createTicket };
};

export default useZendeskHook;
