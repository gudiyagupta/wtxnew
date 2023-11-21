export function handleNext(setNextToken: any, setToken: any, token: string | null) {
    setNextToken(token);
    setToken(null);
}

export function handlePrev(setNextToken: any,setTokens: any,tokens: any ) {
    let temp: any = structuredClone(tokens);
    temp.pop();
    temp.pop();
    setTokens(temp);
    setNextToken(temp.at(-1));
}
export const selectColor = (theme:any) => ({
  ...theme,
  colors: {
    ...theme.colors,
    text: "orangered",
    primary25: "#f0f0f0",
    primary: "#00000",
  },
})