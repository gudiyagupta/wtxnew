const numbersToWords: { [key: number]: string } = {
  0: "zero",
  1: "one",
  2: "two",
  3: "three",
  4: "four",
  5: "five",
  6: "six",
  7: "seven",
  8: "eight",
  9: "nine",
  10: "ten",
  11: "eleven",
  12: "twelve",
  13: "thirteen",
  14: "fourteen",
  15: "fifteen",
  16: "sixteen",
  17: "seventeen",
  18: "eighteen",
  19: "nineteen",
  20: "twenty",
  30: "thirty",
  40: "forty",
  50: "fifty",
  60: "sixty",
  70: "seventy",
  80: "eighty",
  90: "ninety",
};

// Define a function to capitalize the first letter of each word
function capitalizeFirstLetters(str: string): string {
  return str.replace(/\b\w/g, char => char.toUpperCase());
}

// Define the convertNumberToWords function
function convertNumberToWords(number: number): string {
  if (number in numbersToWords) return numbersToWords[number];

  let words = "";

  if (number >= 100) {
    words += convertNumberToWords(Math.floor(number / 100)) + " hundred";
    number %= 100;
  }

  if (number > 0) {
    if (words !== "") words += " and ";
    if (number < 20) words += numbersToWords[number];
    else {
      words += numbersToWords[Math.floor(number / 10) * 10];
      if (number % 10 > 0) {
        words += "-" + numbersToWords[number % 10];
      }
    }
  }

  return words;
}

// Function to convert amount to words including dollars and cents
function convertAmountToWords(amount: number): string {
  const dollars = Math.floor(amount);
  const cents = Math.round((amount - dollars) * 100);
  let words = "";

  if (dollars > 0) {
    words += convertNumberToWords(dollars) + (dollars === 1 ? " dollar" : " dollars");
  }

  if (cents > 0) {
    if (words !== "") words += " and ";
    words += convertNumberToWords(cents) + (cents === 1 ? " cent" : " cents");
  }

  words = capitalizeFirstLetters(words) + " only";

  return words;
}

export { convertAmountToWords };

