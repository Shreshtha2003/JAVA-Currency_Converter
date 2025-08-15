const EXCHANGE_RATES = {
    'USD': 1.0,
    'EUR': 0.92,
    'GBP': 0.79,
    'INR': 83.25,
    'JPY': 149.50
};

const CURRENCY_SYMBOLS = {
    'USD': '$',
    'EUR': '€',
    'GBP': '£',
    'INR': '₹',
    'JPY': '¥'
};

const CURRENCY_NAMES = {
    'USD': 'US Dollar',
    'EUR': 'Euro',
    'GBP': 'British Pound',
    'INR': 'Indian Rupee',
    'JPY': 'Japanese Yen'
};

const amountInput = document.getElementById('amount');
const fromCurrencySelect = document.getElementById('fromCurrency');
const toCurrencySelect = document.getElementById('toCurrency');
const convertButton = document.getElementById('convertButton');
const swapButton = document.getElementById('swapButton');
const resultSection = document.getElementById('resultSection');
const fromAmountDisplay = document.getElementById('fromAmount');
const toAmountDisplay = document.getElementById('toAmount');
const exchangeRateDisplay = document.getElementById('exchangeRate');
const buttonLoader = document.getElementById('buttonLoader');
const ratesGrid = document.getElementById('ratesGrid');

document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    populateExchangeRates();
    performInitialConversion();
});

function initializeApp() {
    amountInput.value = '100';
    fromCurrencySelect.value = 'USD';
    toCurrencySelect.value = 'INR';
    
    amountInput.addEventListener('input', validateAmount);
}

function setupEventListeners() {
    convertButton.addEventListener('click', handleConversion);
    swapButton.addEventListener('click', swapCurrencies);
    amountInput.addEventListener('input', debounce(handleConversion, 500));
    fromCurrencySelect.addEventListener('change', handleConversion);
    toCurrencySelect.addEventListener('change', handleConversion);
    
    amountInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            handleConversion();
        }
    });
}

function validateAmount() {
    const value = parseFloat(amountInput.value);
    
    if (isNaN(value) || value < 0) {
        amountInput.setCustomValidity('Please enter a valid positive number');
        convertButton.disabled = true;
    } else {
        amountInput.setCustomValidity('');
        convertButton.disabled = false;
    }
}

async function handleConversion() {
    const amount = parseFloat(amountInput.value);
    const fromCurrency = fromCurrencySelect.value;
    const toCurrency = toCurrencySelect.value;
    
    if (isNaN(amount) || amount <= 0) {
        showError('Please enter a valid amount');
        return;
    }
    
    if (fromCurrency === toCurrency) {
        showError('Please select different currencies');
        return;
    }
    
    showLoading(true);
    
    try {
        await new Promise(resolve => setTimeout(resolve, 800));
        
        const convertedAmount = convertCurrency(fromCurrency, toCurrency, amount);
        const exchangeRate = calculateExchangeRate(fromCurrency, toCurrency);
        
        displayConversionResult(fromCurrency, toCurrency, amount, convertedAmount, exchangeRate);
        
    } catch (error) {
        showError('Conversion failed. Please try again.');
        console.error('Conversion error:', error);
    } finally {
        showLoading(false);
    }
}

function convertCurrency(fromCurrency, toCurrency, amount) {
    const amountInUSD = amount / EXCHANGE_RATES[fromCurrency];
    const convertedAmount = amountInUSD * EXCHANGE_RATES[toCurrency];
    
    return convertedAmount;
}

function calculateExchangeRate(fromCurrency, toCurrency) {
    return EXCHANGE_RATES[toCurrency] / EXCHANGE_RATES[fromCurrency];
}

function displayConversionResult(fromCurrency, toCurrency, originalAmount, convertedAmount, exchangeRate) {
    const formattedOriginal = formatCurrency(fromCurrency, originalAmount);
    const formattedConverted = formatCurrency(toCurrency, convertedAmount);
    const formattedRate = formatExchangeRate(fromCurrency, toCurrency, exchangeRate);
    
    fromAmountDisplay.textContent = formattedOriginal;
    toAmountDisplay.textContent = formattedConverted;
    exchangeRateDisplay.textContent = formattedRate;
    
    resultSection.classList.add('show');
    
    const resultCard = resultSection.querySelector('.result-card');
    resultCard.style.animation = 'none';
    setTimeout(() => {
        resultCard.style.animation = 'slideInUp 0.5s ease-out';
    }, 10);
}

function formatCurrency(currency, amount) {
    const symbol = CURRENCY_SYMBOLS[currency];
    let formattedAmount;
    
    if (currency === 'JPY') {
        formattedAmount = Math.round(amount).toLocaleString('en-US');
    } else {
        formattedAmount = amount.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }
    
    return `${formattedAmount} ${currency} (${symbol})`;
}

function formatExchangeRate(fromCurrency, toCurrency, rate) {
    const formattedRate = toCurrency === 'JPY' ? 
        rate.toFixed(2) : rate.toFixed(4);
    
    return `1 ${fromCurrency} = ${formattedRate} ${toCurrency}`;
}

function swapCurrencies() {
    const fromValue = fromCurrencySelect.value;
    const toValue = toCurrencySelect.value;
    
    swapButton.style.transform = 'rotate(180deg)';
    
    fromCurrencySelect.value = toValue;
    toCurrencySelect.value = fromValue;
    
    setTimeout(() => {
        swapButton.style.transform = '';
        handleConversion();
    }, 300);
}

function showLoading(isLoading) {
    if (isLoading) {
        convertButton.classList.add('loading');
        convertButton.disabled = true;
    } else {
        convertButton.classList.remove('loading');
        convertButton.disabled = false;
    }
}

function showError(message) {
    let errorElement = document.querySelector('.error-message');
    
    if (!errorElement) {
        errorElement = document.createElement('div');
        errorElement.className = 'error-message';
        errorElement.style.cssText = `
            background: #fee2e2;
            color: #dc2626;
            padding: 12px 16px;
            border-radius: 8px;
            margin-top: 15px;
            border: 1px solid #fecaca;
            font-weight: 500;
            text-align: center;
        `;
        convertButton.parentNode.appendChild(errorElement);
    }
    
    errorElement.textContent = message;
    errorElement.style.display = 'block';
    
    setTimeout(() => {
        if (errorElement) {
            errorElement.style.display = 'none';
        }
    }, 3000);
}

function populateExchangeRates() {
    ratesGrid.innerHTML = '';
    
    Object.keys(EXCHANGE_RATES).forEach(currency => {
        if (currency !== 'USD') {
            const rateItem = createRateItem(currency, EXCHANGE_RATES[currency]);
            ratesGrid.appendChild(rateItem);
        }
    });
}

function createRateItem(currency, rate) {
    const item = document.createElement('div');
    item.className = 'rate-item';
    
    const symbol = CURRENCY_SYMBOLS[currency];
    const name = CURRENCY_NAMES[currency];
    const formattedRate = currency === 'JPY' ? 
        rate.toFixed(2) : rate.toFixed(4);
    
    item.innerHTML = `
        <div class="rate-currency">${currency} - ${name}</div>
        <div class="rate-value">${formattedRate} ${symbol}</div>
    `;
    
    return item;
}

function performInitialConversion() {
    setTimeout(() => {
        handleConversion();
    }, 500);
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

const style = document.createElement('style');
style.textContent = `
    @keyframes slideInUp {
        from {
            opacity: 0;
            transform: translateY(30px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    .error-message {
        animation: slideInDown 0.3s ease-out;
    }
    
    @keyframes slideInDown {
        from {
            opacity: 0;
            transform: translateY(-10px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
`;
document.head.appendChild(style);