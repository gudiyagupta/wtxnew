import { jwtDecode } from 'jwt-decode';

export const decodeJWTToken = (jwtToken: string) => {
  const decodedToken = jwtDecode(jwtToken);
  // console.log('🎈 decodedToken ', decodedToken);
  return decodedToken
};

// function to remove empty key-value pairs
export const removeEmptyKeys = (obj: any) => {
  return Object.fromEntries(Object.entries(obj).filter(([_, v]) => v !== '' && v !== null && v !== undefined));
};