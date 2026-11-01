# Poster Wall Art Pro - Backend Deployment Guide

This directory contains the necessary backend files to deploy the application on a **Namecheap Stellar Plus Shared Hosting environment using cPanel**.

## Architecture Overview

*   **Frontend:** The React (Vite) application is built as a static Single Page Application (SPA). It will be hosted in your `public_html` directory.
*   **Backend:** The backend is designed for **PHP 8.x** (Laravel framework recommended). It handles secure API calls (Gemini, Stripe, PayPal), database interactions, and token logic.
*   **Database:** MySQL.

## Deployment Steps

### 1. Database Setup (MySQL)

1.  Log in to your cPanel.
2.  Navigate to **MySQL Databases**.
3.  Create a new database (e.g., `posterwall_db`).
4.  Create a new database user and assign a strong password.
5.  Add the user to the database with **All Privileges**.
6.  Navigate to **phpMyAdmin** in cPanel.
7.  Select your newly created database.
8.  Click the **Import** tab.
9.  Upload and import the `schema.sql` file provided in this directory.

### 2. Backend Setup (Laravel)

The provided PHP files (`AIController.php`, `TokenController.php`, `CheckoutController.php`) are structured as Laravel controllers.

1.  **Install Laravel:** If you haven't already, install a fresh Laravel project on your hosting environment (you can often use Softaculous in cPanel for a 1-click install, or install via SSH/Composer). Ensure it uses PHP 8.x.
2.  **Copy Controllers:** Copy the provided `.php` files into your Laravel project's `app/Http/Controllers/` directory.
3.  **Configure Environment (`.env`):** Update your Laravel `.env` file with the following critical credentials:
    ```env
    DB_CONNECTION=mysql
    DB_HOST=127.0.0.1
    DB_PORT=3306
    DB_DATABASE=your_database_name
    DB_USERNAME=your_database_user
    DB_PASSWORD=your_database_password

    GEMINI_API_KEY=your_gemini_api_key
    STRIPE_KEY=your_stripe_public_key
    STRIPE_SECRET=your_stripe_secret_key
    STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret
    ```
4.  **Define Routes:** In your Laravel `routes/api.php` file, define the routes that point to these controllers:
    ```php
    use App\Http\Controllers\AIController;
    use App\Http\Controllers\TokenController;
    use App\Http\Controllers\CheckoutController;

    Route::post('/analyze-room', [AIController::class, 'analyzeRoom']);
    
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/generate-custom-art', [AIController::class, 'generateCustomArt']);
        Route::post('/buy-tokens', [TokenController::class, 'buyTokens']);
    });

    Route::post('/create-checkout-session', [CheckoutController::class, 'createCheckoutSession']);
    
    // Webhooks (ensure CSRF protection is disabled for these routes in VerifyCsrfToken middleware)
    Route::post('/webhooks/stripe/tokens', [TokenController::class, 'handleStripeWebhook']);
    Route::post('/webhooks/stripe/checkout', [CheckoutController::class, 'handleStripeWebhook']);
    ```

### 3. Frontend Deployment

1.  In your local development environment, run the build command for the React app: `npm run build`
2.  This will generate a `dist` folder containing the static assets.
3.  Upload the contents of the `dist` folder to your cPanel `public_html` directory (or a subdirectory if you prefer).
4.  **Important:** Ensure your React app's API calls are pointed to your new Laravel backend URL (e.g., `https://yourdomain.com/api/...`). You may need to update the `fetch` calls in the React components to use your production API URL.

## Security Notes

*   **Never expose your `GEMINI_API_KEY` or `STRIPE_SECRET` in the frontend React code.** The current frontend implementation uses the Gemini API directly for demonstration purposes in this preview environment. For production deployment, you **must** route these calls through the provided PHP backend controllers to keep your keys secure.
*   Ensure your Stripe webhook endpoints are publicly accessible but verify the Stripe signature to prevent spoofing.
