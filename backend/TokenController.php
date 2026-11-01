<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Stripe\Stripe;
use Stripe\Checkout\Session as StripeSession;
use Illuminate\Support\Facades\Log;
use App\Models\User;
use App\Models\TokenTransaction;

class TokenController extends Controller
{
    /**
     * Create a Stripe Checkout session for buying tokens.
     */
    public function buyTokens(Request $request)
    {
        $request->validate([
            'package' => 'required|in:1,5,10'
        ]);

        $packages = [
            '1' => ['price' => 100, 'name' => '1 Token'], // $1.00
            '5' => ['price' => 450, 'name' => '5 Tokens'], // $4.50
            '10' => ['price' => 800, 'name' => '10 Tokens'] // $8.00
        ];

        $selectedPackage = $packages[$request->package];
        $user = $request->user();

        Stripe::setApiKey(env('STRIPE_SECRET'));

        try {
            $session = StripeSession::create([
                'payment_method_types' => ['card'],
                'line_items' => [[
                    'price_data' => [
                        'currency' => 'usd',
                        'product_data' => [
                            'name' => $selectedPackage['name'],
                            'description' => 'Tokens for AI Poster Generation',
                        ],
                        'unit_amount' => $selectedPackage['price'],
                    ],
                    'quantity' => 1,
                ]],
                'mode' => 'payment',
                'success_url' => url('/tokens/success?session_id={CHECKOUT_SESSION_ID}'),
                'cancel_url' => url('/tokens/cancel'),
                'client_reference_id' => $user->id,
                'metadata' => [
                    'token_amount' => $request->package,
                    'user_id' => $user->id
                ]
            ]);

            return response()->json(['id' => $session->id, 'url' => $session->url]);

        } catch (\Exception $e) {
            Log::error('Stripe Session Error', ['message' => $e->getMessage()]);
            return response()->json(['error' => 'Unable to create checkout session'], 500);
        }
    }

    /**
     * Handle Stripe Webhook to fulfill token purchase.
     */
    public function handleStripeWebhook(Request $request)
    {
        $payload = $request->getContent();
        $sigHeader = $request->header('Stripe-Signature');
        $endpointSecret = env('STRIPE_WEBHOOK_SECRET');

        try {
            $event = \Stripe\Webhook::constructEvent(
                $payload, $sigHeader, $endpointSecret
            );
        } catch(\UnexpectedValueException $e) {
            return response()->json(['error' => 'Invalid payload'], 400);
        } catch(\Stripe\Exception\SignatureVerificationException $e) {
            return response()->json(['error' => 'Invalid signature'], 400);
        }

        if ($event->type == 'checkout.session.completed') {
            $session = $event->data->object;
            $userId = $session->metadata->user_id;
            $tokenAmount = $session->metadata->token_amount;

            $user = User::find($userId);
            if ($user) {
                $user->increment('tokens', $tokenAmount);
                
                TokenTransaction::create([
                    'user_id' => $user->id,
                    'amount' => $tokenAmount,
                    'type' => 'purchase',
                    'description' => "Purchased {$tokenAmount} tokens via Stripe",
                    'payment_id' => $session->payment_intent
                ]);
            }
        }

        return response()->json(['status' => 'success']);
    }
}
