import { jwtDecode } from 'jwt-decode';

export const decodeJWTToken = (jwtToken: string) => {
  const decodedToken = jwtDecode(jwtToken);
  // console.log('🎈 decodedToken ', decodedToken);
  return decodedToken
};
