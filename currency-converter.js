const readline = require('readline');

const EXCHANGE_RATES = {
    'USD': 1.0,
    'INR': 83.25,
    'EUR': 0.92,
    'GBP': 0.79,
    'JPY': 149.50
};

const CURRENCY_SYMBOLS = {
    'USD': '$',
    'INR': '₹',
    'EUR': '€',
    'GBP': '£',
    'JPY': '¥'
};

const CURRENCY_NAMES = {
    'USD': 'US Dollar',
    'INR': 'Indian Rupee',
    'EUR': 'Euro',
    'GBP': 'British Pound',
    'JPY': 'Japanese Yen'
};

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

async function main() {
    console.log("=================================================");
    console.log("    WELCOME TO CURRENCY CONVERTER APPLICATION    ");
    console.log("=================================================");
    
    let continueProgram = true;
    
    while (continueProgram) {
        displayMainMenu();
        const choice = await getMenuChoice();
        
        switch (choice) {
            case 1:
                await performCurrencyConversion();
                break;
            case 2:
                displayAllCurrencies();
                break;
            case 3:
                displayExchangeRates();
                break;
            case 4:
                console.log("\nThank you for using Currency Converter!");
                console.log("Goodbye!");
                continueProgram = false;
                break;
            default:
                console.log("\n❌ Invalid option! Please choose 1-4.");
        }
        
        if (continueProgram) {
            await waitForEnter();
        }
    }
    
    rl.close();
}

function displayMainMenu() {
    console.log("\n=== MAIN MENU ===");
    console.log("1. Convert Currency");
    console.log("2. View Available Currencies");
    console.log("3. View Exchange Rates");
    console.log("4. Exit");
}

function getMenuChoice() {
    return new Promise((resolve) => {
        rl.question("\nEnter your choice (1-4): ", (answer) => {
            const choice = parseInt(answer.trim());
            resolve(isNaN(choice) ? -1 : choice);
        });
    });
}

async function performCurrencyConversion() {
    console.log("\n=== CURRENCY CONVERSION ===");
    
    const sourceCurrency = await getValidCurrency("Enter source currency code: ");
    if (!sourceCurrency) return;
    
    const targetCurrency = await getValidCurrency("Enter target currency code: ");
    if (!targetCurrency) return;
    
    if (sourceCurrency === targetCurrency) {
        console.log("❌ Source and target currencies cannot be the same!");
        return;
    }
    
    const amount = await getValidAmount("Enter amount to convert: ");
    if (amount === -1) return;
    
    const convertedAmount = convertCurrency(sourceCurrency, targetCurrency, amount);
    
    displayConversionResult(sourceCurrency, targetCurrency, amount, convertedAmount);
}

function getValidCurrency(prompt) {
    return new Promise((resolve) => {
        rl.question(prompt, (answer) => {
            const currency = answer.toUpperCase().trim();
            
            if (isValidCurrency(currency)) {
                resolve(currency);
            } else {
                console.log("❌ Invalid currency code: " + currency);
                console.log("Available currencies: " + Object.keys(EXCHANGE_RATES).join(", "));
                resolve(null);
            }
        });
    });
}

function getValidAmount(prompt) {
    return new Promise((resolve) => {
        rl.question(prompt, (answer) => {
            const amount = parseFloat(answer.trim());
            
            if (isNaN(amount) || amount <= 0) {
                console.log("❌ Invalid amount! Please enter a positive number.");
                resolve(-1);
            } else {
                resolve(amount);
            }
        });
    });
}

function isValidCurrency(currency) {
    return EXCHANGE_RATES.hasOwnProperty(currency);
}

function convertCurrency(sourceCurrency, targetCurrency, amount) {
    const sourceToUsd = amount / EXCHANGE_RATES[sourceCurrency];
    const convertedAmount = sourceToUsd * EXCHANGE_RATES[targetCurrency];
    
    return convertedAmount;
}

function displayConversionResult(sourceCurrency, targetCurrency, originalAmount, convertedAmount) {
    console.log("\n=== CONVERSION RESULT ===");
    
    const formattedOriginal = formatCurrency(sourceCurrency, originalAmount);
    const formattedConverted = formatCurrency(targetCurrency, convertedAmount);
    
    console.log("✅ " + formattedOriginal + " = " + formattedConverted);
    
    const exchangeRate = convertedAmount / originalAmount;
    console.log("Exchange rate: 1 " + sourceCurrency + " = " + 
               formatNumber(exchangeRate, targetCurrency === "JPY" ? 2 : 4) + " " + targetCurrency);
}

function formatCurrency(currency, amount) {
    const symbol = CURRENCY_SYMBOLS[currency];
    let formattedAmount;
    
    if (currency === "JPY") {
        formattedAmount = formatNumber(amount, 0);
    } else {
        formattedAmount = formatNumber(amount, 2);
    }
    
    return formattedAmount + " " + currency + " (" + symbol + ")";
}

function formatNumber(number, decimalPlaces) {
    return number.toLocaleString('en-US', {
        minimumFractionDigits: decimalPlaces,
        maximumFractionDigits: decimalPlaces
    });
}

function displayAllCurrencies() {
    console.log("\n=== AVAILABLE CURRENCIES ===");
    console.log("Code | Symbol | Currency Name");
    console.log("-----|--------|---------------------------");
    
    for (const code of Object.keys(EXCHANGE_RATES)) {
        const symbol = CURRENCY_SYMBOLS[code];
        const name = CURRENCY_NAMES[code];
        console.log(`${code.padEnd(4)} | ${symbol.padEnd(6)} | ${name}`);
    }
}

function displayExchangeRates() {
    console.log("\n=== EXCHANGE RATES (Base: USD) ===");
    console.log("Currency | Rate (1 USD = X Currency)");
    console.log("---------|-------------------------");
    
    for (const currency of Object.keys(EXCHANGE_RATES)) {
        const rate = EXCHANGE_RATES[currency];
        const symbol = CURRENCY_SYMBOLS[currency];
        
        if (currency === "USD") {
            console.log(`${currency.padEnd(8)} | 1.0000 ${symbol} (Base Currency)`);
        } else {
            const formattedRate = currency === "JPY" ? 
                formatNumber(rate, 2) : formatNumber(rate, 4);
            console.log(`${currency.padEnd(8)} | ${formattedRate} ${symbol}`);
        }
    }
    
    console.log("\nNote: Exchange rates are approximate and for demonstration purposes only.");
}

function waitForEnter() {
    return new Promise((resolve) => {
        rl.question("\nPress Enter to continue...", () => {
            resolve();
        });
    });
}

main().catch(console.error);