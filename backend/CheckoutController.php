<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Stripe\Stripe;
use Stripe\Checkout\Session as StripeSession;
use Illuminate\Support\Facades\Log;
use App\Models\Order;
use App\Models\OrderItem;

class CheckoutController extends Controller
{
    /**
     * Create a Stripe Checkout session for an order.
     */
    public function createCheckoutSession(Request $request)
    {
        $request->validate([
            'items' => 'required|array',
            'items.*.id' => 'required|string',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.price' => 'required|numeric',
            'items.*.title' => 'required|string',
            'items.*.size' => 'required|string',
            'items.*.frame' => 'required|string',
            'items.*.isCustom' => 'boolean',
            'items.*.customImageUrl' => 'string|nullable',
            'email' => 'required|email',
            'shipping_address' => 'required|string'
        ]);

        Stripe::setApiKey(env('STRIPE_SECRET'));

        $lineItems = [];
        $totalAmount = 0;

        foreach ($request->items as $item) {
            $lineItems[] = [
                'price_data' => [
                    'currency' => 'usd',
                    'product_data' => [
                        'name' => $item['title'],
                        'description' => "Size: {$item['size']}, Frame: {$item['frame']}",
                    ],
                    'unit_amount' => $item['price'] * 100, // Convert to cents
                ],
                'quantity' => $item['quantity'],
            ];
            $totalAmount += ($item['price'] * $item['quantity']);
        }

        try {
            // Create a pending order record
            $order = Order::create([
                'user_id' => auth()->id(), // null if guest
                'guest_email' => $request->email,
                'status' => 'pending',
                'total_amount' => $totalAmount,
                'shipping_address' => $request->shipping_address,
                'payment_method' => 'stripe'
            ]);

            foreach ($request->items as $item) {
                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $item['isCustom'] ? null : $item['id'],
                    'is_custom' => $item['isCustom'] ?? false,
                    'custom_image_url' => $item['customImageUrl'] ?? null,
                    'quantity' => $item['quantity'],
                    'price' => $item['price'],
                    'size' => $item['size'],
                    'frame' => $item['frame']
                ]);
            }

            $session = StripeSession::create([
                'payment_method_types' => ['card'],
                'line_items' => $lineItems,
                'mode' => 'payment',
                'success_url' => url('/checkout/success?session_id={CHECKOUT_SESSION_ID}'),
                'cancel_url' => url('/checkout/cancel'),
                'customer_email' => $request->email,
                'metadata' => [
                    'order_id' => $order->id
                ]
            ]);

            return response()->json(['id' => $session->id, 'url' => $session->url]);

        } catch (\Exception $e) {
            Log::error('Stripe Checkout Error', ['message' => $e->getMessage()]);
            return response()->json(['error' => 'Unable to create checkout session'], 500);
        }
    }

    /**
     * Handle Stripe Webhook to fulfill order.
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
            $orderId = $session->metadata->order_id;

            $order = Order::find($orderId);
            if ($order) {
                $order->update([
                    'status' => 'paid',
                    'payment_id' => $session->payment_intent
                ]);
                
                // Trigger email confirmation, etc.
            }
        }

        return response()->json(['status' => 'success']);
    }
}
