export const setAiQuery = (query:string) => {
    try{
        sessionStorage.setItem('aiQuery', query);
    } catch (error) {
        console.error('Error storing AI query', error);
    }
}

export const getAiQuery = () => {
  try {
    return sessionStorage.getItem('aiQuery');
  } catch (error) {
    console.error('Error retrieving AI query:', error);
    return null;
  }
};

export const clearAiQuery = () => {
  try {
    sessionStorage.removeItem('aiQuery');
  } catch (error) {
    console.error('Error clearing AI query:', error);
  }
};