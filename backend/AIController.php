<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class AIController extends Controller
{
    /**
     * Analyze a room image and return poster recommendations.
     */
    public function analyzeRoom(Request $request)
    {
        $request->validate([
            'image' => 'required|string', // Base64 encoded image
            'catalog' => 'required|array'
        ]);

        $apiKey = env('GEMINI_API_KEY');
        if (!$apiKey) {
            return response()->json(['error' => 'API Key not configured'], 500);
        }

        $base64Image = $request->input('image');
        $catalog = $request->input('catalog');

        // Extract mime type and base64 data
        list($type, $data) = explode(';', $base64Image);
        list(, $data)      = explode(',', $data);
        $mimeType = str_replace('data:', '', $type);

        $prompt = "
            You are an expert interior designer and AI spatial analyst.
            Analyze this room image carefully. 
            1. Identify the interior design style, color palette, and lighting.
            2. Find a prominent, completely EMPTY wall space suitable for hanging a poster. The space MUST NOT overlap with windows, doors, furniture, lamps, or existing art.
            
            Here is our catalog of available posters:
            " . json_encode($catalog) . "
            
            Select the 2 best posters from the catalog that would match the room.
            THEN, invent 1 completely custom poster that would be the ABSOLUTE PERFECT fit for this specific room, which doesn't exist in the catalog.
            
            For each of the 3 recommendations, provide:
            1. The product 'id' (use 'custom' for the invented one)
            2. A recommended 'size' (e.g., '18x24', '24x36', '30x40')
            3. A 'reason' explaining exactly why it fits the room's specific colors and style.
            4. A 'box' representing the bounding box [ymin, xmin, ymax, xmax] (normalized 0-1000) of where to place the poster on the EMPTY wall. 
               CRITICAL: The box MUST be on a flat wall surface. Do NOT place it over a window, door, or furniture. 
               The box should have a portrait aspect ratio (taller than it is wide) to match our posters.
               Use the EXACT SAME box coordinates for all 3 recommendations so they appear in the same spot.
            5. 'isCustom': true ONLY for the invented poster, false otherwise.
            6. 'customPrompt': If isCustom is true, write a highly detailed image generation prompt to create this perfect poster. Describe the art style, colors, subject matter, and mood. Leave empty if not custom.
            7. 'title': The title of the poster (invent a catchy title for the custom one, or use the catalog title).
        ";

        try {
            $response = Http::withHeaders([
                'Content-Type' => 'application/json',
            ])->post("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-pro-preview:generateContent?key={$apiKey}", [
                'contents' => [
                    [
                        'role' => 'user',
                        'parts' => [
                            ['inlineData' => ['data' => $data, 'mimeType' => $mimeType]],
                            ['text' => $prompt]
                        ]
                    ]
                ],
                'generationConfig' => [
                    'responseMimeType' => 'application/json',
                    'responseSchema' => [
                        'type' => 'ARRAY',
                        'items' => [
                            'type' => 'OBJECT',
                            'properties' => [
                                'id' => ['type' => 'STRING'],
                                'size' => ['type' => 'STRING'],
                                'reason' => ['type' => 'STRING'],
                                'box' => [
                                    'type' => 'ARRAY',
                                    'items' => ['type' => 'NUMBER'],
                                    'description' => '[ymin, xmin, ymax, xmax] normalized 0-1000'
                                ],
                                'isCustom' => ['type' => 'BOOLEAN'],
                                'customPrompt' => ['type' => 'STRING'],
                                'title' => ['type' => 'STRING']
                            ],
                            'required' => ['id', 'size', 'reason', 'box', 'title']
                        ]
                    ]
                ]
            ]);

            if ($response->successful()) {
                $result = $response->json();
                $text = $result['candidates'][0]['content']['parts'][0]['text'] ?? '[]';
                return response()->json(json_decode($text, true));
            }

            Log::error('Gemini API Error', ['response' => $response->body()]);
            return response()->json(['error' => 'Failed to analyze room'], 500);

        } catch (\Exception $e) {
            Log::error('Gemini API Exception', ['message' => $e->getMessage()]);
            return response()->json(['error' => 'An error occurred during analysis'], 500);
        }
    }

    /**
     * Generate a custom poster image using tokens.
     */
    public function generateCustomArt(Request $request)
    {
        $request->validate([
            'prompt' => 'required|string',
            'style' => 'required|string'
        ]);

        $user = $request->user();

        // Check token balance
        if ($user->tokens < 1) {
            return response()->json(['error' => 'Insufficient tokens'], 403);
        }

        $apiKey = env('GEMINI_API_KEY');
        $fullPrompt = "Create a high-quality poster artwork in a {$request->style} style. Subject: {$request->prompt}. It must be suitable for hanging on a wall as a premium art print.";

        try {
            $response = Http::withHeaders([
                'Content-Type' => 'application/json',
            ])->post("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-image-preview:generateContent?key={$apiKey}", [
                'contents' => [
                    [
                        'role' => 'user',
                        'parts' => [
                            ['text' => $fullPrompt]
                        ]
                    ]
                ],
                'generationConfig' => [
                    'responseMimeType' => 'application/json'
                ]
            ]);

            if ($response->successful()) {
                $result = $response->json();
                $parts = $result['candidates'][0]['content']['parts'] ?? [];
                
                $imageUrl = null;
                foreach ($parts as $part) {
                    if (isset($part['inlineData'])) {
                        $imageUrl = "data:{$part['inlineData']['mimeType']};base64,{$part['inlineData']['data']}";
                        break;
                    }
                }

                if ($imageUrl) {
                    // Deduct token
                    $user->decrement('tokens', 1);
                    
                    // Log transaction
                    $user->tokenTransactions()->create([
                        'amount' => -1,
                        'type' => 'usage',
                        'description' => 'Generated custom art: ' . substr($request->prompt, 0, 50)
                    ]);

                    return response()->json(['imageUrl' => $imageUrl, 'tokensRemaining' => $user->tokens]);
                }
            }

            Log::error('Gemini Image API Error', ['response' => $response->body()]);
            return response()->json(['error' => 'Failed to generate image'], 500);

        } catch (\Exception $e) {
            Log::error('Gemini Image API Exception', ['message' => $e->getMessage()]);
            return response()->json(['error' => 'An error occurred during generation'], 500);
        }
    }
}
