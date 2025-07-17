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

//   // Split the number into integer and decimal parts
//   const parts = number?.toString()?.split('.');
//   const integerPart = parseInt(parts[0]);
//   const decimalPart = parts?.length > 1 ? parts[1] : null;

//   let wordsStr: string = '';

//   // Handle the integer part
//   if (integerPart) {
//     let tempIntegerPart = integerPart; // Use a separate variable for iteration
//     for (let i = 0; tempIntegerPart > 0; i++) {
//       if (tempIntegerPart % 1000 !== 0) {
//         wordsStr = `${convertChunk(tempIntegerPart % 1000)} ${scales[i]} ${wordsStr}`;
//       }
//       tempIntegerPart = Math.floor(tempIntegerPart / 1000);
//     }
//   } else {
//     wordsStr = 'zero';
//   }

//   // Handle the decimal part
//   if (decimalPart) {
//     wordsStr += ' point';
//     for (const digit of decimalPart) {
//       wordsStr += ` ${words[parseInt(digit)]}`;
//     }
//   }

//   return wordsStr.trim();

//   function convertChunk(num: number): string {
//     if (num === 0) return '';
//     if (num < 20) return words[num];
//     if (num < 100) return `${tens[Math.floor(num / 10)]} ${words[num % 10]}`;
//     return `${words[Math.floor(num / 100)]} hundred ${convertChunk(num % 100)}`;
//   }
// }
const numbersToWords: { [key: number]: string } = {
  0: 'zero',
  1: 'one',
  2: 'two',
  3: 'three',
  4: 'four',
  5: 'five',
  6: 'six',
  7: 'seven',
  8: 'eight',
  9: 'nine',
  10: 'ten',
  11: 'eleven',
  12: 'twelve',
  13: 'thirteen',
  14: 'fourteen',
  15: 'fifteen',
  16: 'sixteen',
  17: 'seventeen',
  18: 'eighteen',
  19: 'nineteen',
  20: 'twenty',
  30: 'thirty',
  40: 'forty',
  50: 'fifty',
  60: 'sixty',
  70: 'seventy',
  80: 'eighty',
  90: 'ninety',
};

function capitalizeFirstLetters(str: string): string {
  return str.replace(/\b\w/g, (char) => char.toUpperCase());
}
function convertNumberToWords(number: number): string {
  if (number in numbersToWords) return numbersToWords[number];

  let words = '';

  if (number >= 100) {
    words += convertNumberToWords(Math.floor(number / 100)) + ' hundred';
    number %= 100;
  }

  if (number > 0) {
    if (words !== '') words += ' and ';
    if (number < 20) words += numbersToWords[number];
    else {
      words += numbersToWords[Math.floor(number / 10) * 10];
      if (number % 10 > 0) {
        words += '-' + numbersToWords[number % 10];
      }
    }
  }

  return words;
}

// Function to convert amount to words including dollars and cents
function convertAmountToWords(amount: number): string {
  const dollars = Math.floor(amount);
  const cents = Math.round((amount - dollars) * 100);
  let words = '';

  if (dollars > 0) {
    words +=
      convertNumberToWords(dollars) + (dollars === 1 ? ' dollar' : ' dollars');
  }

  if (cents > 0) {
    if (words !== '') words += ' and ';
    words += convertNumberToWords(cents) + (cents === 1 ? ' cent' : ' cents');
  }

  words = capitalizeFirstLetters(words);

  return words;
}

export { convertAmountToWords };
// export default numberToWords;
