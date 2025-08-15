import java.util.Scanner;
import java.util.HashMap;
import java.util.InputMismatchException;
import java.text.DecimalFormat;


public class CurrencyConverter {
    
    
    private static final HashMap<String, Double> EXCHANGE_RATES = new HashMap<>();
    
    
    private static final HashMap<String, String> CURRENCY_SYMBOLS = new HashMap<>();
    
    
    private static final HashMap<String, String> CURRENCY_NAMES = new HashMap<>();
    
    private static Scanner scanner = new Scanner(System.in);
    
    
    static {
        
        EXCHANGE_RATES.put("USD", 1.0);
        EXCHANGE_RATES.put("INR", 83.25);
        EXCHANGE_RATES.put("EUR", 0.92);
        EXCHANGE_RATES.put("GBP", 0.79);
        EXCHANGE_RATES.put("JPY", 149.50);
        
        
        CURRENCY_SYMBOLS.put("USD", "$");
        CURRENCY_SYMBOLS.put("INR", "₹");
        CURRENCY_SYMBOLS.put("EUR", "€");
        CURRENCY_SYMBOLS.put("GBP", "£");
        CURRENCY_SYMBOLS.put("JPY", "¥");
        
        
        CURRENCY_NAMES.put("USD", "US Dollar");
        CURRENCY_NAMES.put("INR", "Indian Rupee");
        CURRENCY_NAMES.put("EUR", "Euro");
        CURRENCY_NAMES.put("GBP", "British Pound");
        CURRENCY_NAMES.put("JPY", "Japanese Yen");
    }
    
    public static void main(String[] args) {
        System.out.println("=================================================");
        System.out.println("    WELCOME TO CURRENCY CONVERTER APPLICATION    ");
        System.out.println("=================================================");
        
        boolean continueProgram = true;
        
        while (continueProgram) {
            displayMainMenu();
            int choice = getMenuChoice();
            
            switch (choice) {
                case 1:
                    performCurrencyConversion();
                    break;
                case 2:
                    displayAllCurrencies();
                    break;
                case 3:
                    displayExchangeRates();
                    break;
                case 4:
                    System.out.println("\nThank you for using Currency Converter!");
                    System.out.println("Goodbye!");
                    continueProgram = false;
                    break;
                default:
                    System.out.println("\n❌ Invalid option! Please choose 1-4.");
            }
            
            if (continueProgram) {
                System.out.println("\nPress Enter to continue...");
                scanner.nextLine();
            }
        }
        
        scanner.close();
    }
    
    private static void displayMainMenu() {
        System.out.println("\n=== MAIN MENU ===");
        System.out.println("1. Convert Currency");
        System.out.println("2. View Available Currencies");
        System.out.println("3. View Exchange Rates");
        System.out.println("4. Exit");
        System.out.print("\nEnter your choice (1-4): ");
    }
    
    private static int getMenuChoice() {
        try {
            int choice = scanner.nextInt();
            scanner.nextLine();
            return choice;
        } catch (InputMismatchException e) {
            scanner.nextLine();
            return -1;
        }
    }
    
    private static void performCurrencyConversion() {
        System.out.println("\n=== CURRENCY CONVERSION ===");
        
        String sourceCurrency = getValidCurrency("Enter source currency code: ");
        if (sourceCurrency == null) return;
        
        String targetCurrency = getValidCurrency("Enter target currency code: ");
        if (targetCurrency == null) return;
        
        if (sourceCurrency.equals(targetCurrency)) {
            System.out.println("❌ Source and target currencies cannot be the same!");
            return;
        }
        
        double amount = getValidAmount("Enter amount to convert: ");
        if (amount == -1) return;
        
        double convertedAmount = convertCurrency(sourceCurrency, targetCurrency, amount);
        
        displayConversionResult(sourceCurrency, targetCurrency, amount, convertedAmount);
    }
    
    private static String getValidCurrency(String prompt) {
        System.out.print(prompt);
        String currency = scanner.nextLine().toUpperCase().trim();
        
        if (isValidCurrency(currency)) {
            return currency;
        } else {
            System.out.println("❌ Invalid currency code: " + currency);
            System.out.println("Available currencies: " + String.join(", ", EXCHANGE_RATES.keySet()));
            return null;
        }
    }
    
    private static double getValidAmount(String prompt) {
        try {
            System.out.print(prompt);
            double amount = scanner.nextDouble();
            scanner.nextLine();
            
            if (amount <= 0) {
                System.out.println("❌ Amount must be greater than zero!");
                return -1;
            }
            
            return amount;
        } catch (InputMismatchException e) {
            scanner.nextLine();
            System.out.println("❌ Invalid amount! Please enter a valid number.");
            return -1;
        }
    }
    
    private static boolean isValidCurrency(String currency) {
        return EXCHANGE_RATES.containsKey(currency);
    }
    
    private static double convertCurrency(String sourceCurrency, String targetCurrency, double amount) {
        double sourceToUsd = amount / EXCHANGE_RATES.get(sourceCurrency);
        double convertedAmount = sourceToUsd * EXCHANGE_RATES.get(targetCurrency);
        
        return convertedAmount;
    }
    
    private static void displayConversionResult(String sourceCurrency, String targetCurrency, 
                                              double originalAmount, double convertedAmount) {
        System.out.println("\n=== CONVERSION RESULT ===");
        
        String formattedOriginal = formatCurrency(sourceCurrency, originalAmount);
        String formattedConverted = formatCurrency(targetCurrency, convertedAmount);
        
        System.out.println("✅ " + formattedOriginal + " = " + formattedConverted);
        
        double exchangeRate = convertedAmount / originalAmount;
        System.out.println("Exchange rate: 1 " + sourceCurrency + " = " + 
                          formatNumber(exchangeRate, targetCurrency.equals("JPY") ? 2 : 4) + " " + targetCurrency);
    }
    
    private static String formatCurrency(String currency, double amount) {
        String symbol = CURRENCY_SYMBOLS.get(currency);
        String formattedAmount;
        
        if (currency.equals("JPY")) {
            formattedAmount = formatNumber(amount, 0);
        } else {
            formattedAmount = formatNumber(amount, 2);
        }
        
        return formattedAmount + " " + currency + " (" + symbol + ")";
    }
    
    private static String formatNumber(double number, int decimalPlaces) {
        StringBuilder pattern = new StringBuilder("#,##0");
        if (decimalPlaces > 0) {
            pattern.append(".");
            for (int i = 0; i < decimalPlaces; i++) {
                pattern.append("0");
            }
        }
        
        DecimalFormat formatter = new DecimalFormat(pattern.toString());
        return formatter.format(number);
    }
    
    private static void displayAllCurrencies() {
        System.out.println("\n=== AVAILABLE CURRENCIES ===");
        System.out.println("Code | Symbol | Currency Name");
        System.out.println("-----|--------|---------------------------");
        
        for (String code : EXCHANGE_RATES.keySet()) {
            String symbol = CURRENCY_SYMBOLS.get(code);
            String name = CURRENCY_NAMES.get(code);
            System.out.printf("%-4s | %-6s | %s%n", code, symbol, name);
        }
    }
    
    private static void displayExchangeRates() {
        System.out.println("\n=== EXCHANGE RATES (Base: USD) ===");
        System.out.println("Currency | Rate (1 USD = X Currency)");
        System.out.println("---------|-------------------------");
        
        for (String currency : EXCHANGE_RATES.keySet()) {
            double rate = EXCHANGE_RATES.get(currency);
            String symbol = CURRENCY_SYMBOLS.get(currency);
            
            if (currency.equals("USD")) {
                System.out.printf("%-8s | 1.0000 %s (Base Currency)%n", currency, symbol);
            } else {
                String formattedRate = currency.equals("JPY") ? 
                    formatNumber(rate, 2) : formatNumber(rate, 4);
                System.out.printf("%-8s | %s %s%n", currency, formattedRate, symbol);
            }
        }
        
        System.out.println("\nNote: Exchange rates are approximate and for demonstration purposes only.");
    }
}