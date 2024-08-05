// function numberToWords(number: number): string {
//   const words: string[] = [
//     '',
//     'one',
//     'two',
//     'three',
//     'four',
//     'five',
//     'six',
//     'seven',
//     'eight',
//     'nine',
//     'ten',
//     'eleven',
//     'twelve',
//     'thirteen',
//     'fourteen',
//     'fifteen',
//     'sixteen',
//     'seventeen',
//     'eighteen',
//     'nineteen',
//   ];
//   const tens: string[] = [
//     '',
//     '',
//     'twenty',
//     'thirty',
//     'forty',
//     'fifty',
//     'sixty',
//     'seventy',
//     'eighty',
//     'ninety',
//   ];
//   const scales: string[] = [
//     '',
//     'thousand',
//     'million',
//     'billion',
//     'trillion',
//     'quadrillion',
//     'quintillion',
//     'sextillion',
//     'septillion',
//     'octillion',
//     'nonillion',
//     'decillion',
//   ];

//   if (number === 0) return 'zero';

//   let wordsStr: string = '';
//   for (let i = 0; number > 0; i++) {
//     if (number % 1000 !== 0) {
//       wordsStr = `${convertChunk(number % 1000)} ${scales[i]} ${wordsStr}`;
//     }
//     number = Math.floor(number / 1000);
//   }

//   return wordsStr.trim();

//   function convertChunk(num: number): string {
//     if (num === 0) return '';
//     if (num < 20) return words[num];
//     if (num < 100) return `${tens[Math.floor(num / 10)]} ${words[num % 10]}`;
//     return `${words[Math.floor(num / 100)]} hundred ${convertChunk(num % 100)}`;
//   }
// }
function numberToWords(number: number): string {
  const words: string[] = [
    '',
    'one',
    'two',
    'three',
    'four',
    'five',
    'six',
    'seven',
    'eight',
    'nine',
    'ten',
    'eleven',
    'twelve',
    'thirteen',
    'fourteen',
    'fifteen',
    'sixteen',
    'seventeen',
    'eighteen',
    'nineteen',
  ];
  const tens: string[] = [
    '',
    '',
    'twenty',
    'thirty',
    'forty',
    'fifty',
    'sixty',
    'seventy',
    'eighty',
    'ninety',
  ];
  const scales: string[] = [
    '',
    'thousand',
    'million',
    'billion',
    'trillion',
    'quadrillion',
    'quintillion',
    'sextillion',
    'septillion',
    'octillion',
    'nonillion',
    'decillion',
  ];

  if (number === 0) return 'zero';

  // Split the number into integer and decimal parts
  const parts = number?.toString()?.split('.');
  const integerPart = parseInt(parts[0]);
  const decimalPart = parts?.length > 1 ? parts[1] : null;

  let wordsStr: string = '';

  // Handle the integer part
  if (integerPart) {
    let tempIntegerPart = integerPart; // Use a separate variable for iteration
    for (let i = 0; tempIntegerPart > 0; i++) {
      if (tempIntegerPart % 1000 !== 0) {
        wordsStr = `${convertChunk(tempIntegerPart % 1000)} ${scales[i]} ${wordsStr}`;
      }
      tempIntegerPart = Math.floor(tempIntegerPart / 1000);
    }
  } else {
    wordsStr = 'zero';
  }

  // Handle the decimal part
  if (decimalPart) {
    wordsStr += ' point';
    for (const digit of decimalPart) {
      wordsStr += ` ${words[parseInt(digit)]}`;
    }
  }

  return wordsStr.trim();

  function convertChunk(num: number): string {
    if (num === 0) return '';
    if (num < 20) return words[num];
    if (num < 100) return `${tens[Math.floor(num / 10)]} ${words[num % 10]}`;
    return `${words[Math.floor(num / 100)]} hundred ${convertChunk(num % 100)}`;
  }
}



export default numberToWords;
