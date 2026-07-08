<?php
defined('BASEPATH') OR exit('No direct script access allowed');

/**
 * Paymee Tunisian Payment Gateway Integration
 *
 * API Docs: https://docs.paymee.tn/
 * Sandbox: https://sandbox.paymee.tn/
 * Production: https://api.paymee.tn/
 */
class Paymee_lib
{
    private $api_key;
    private $api_token;
    private $sandbox_mode;
    private $api_base;

    public function __construct()
    {
        $this->sandbox_mode = getenv('PAYMEE_SANDBOX') !== 'false';
        $this->api_key = getenv('PAYMEE_API_KEY') ?: 'sandbox_api_key';
        $this->api_token = getenv('PAYMEE_API_TOKEN') ?: 'sandbox_api_token';
        $this->api_base = $this->sandbox_mode
            ? 'https://sandbox.paymee.tn/api/v1'
            : 'https://api.paymee.tn/api/v1';
    }

    /**
     * Create a payment request to Paymee
     *
     * @param array $data {
     *     amount      => float (required)
     *     reference   => string (required) - unique order reference
     *     note        => string (optional)
     *     first_name  => string (optional)
     *     last_name   => string (optional)
     *     email       => string (optional)
     *     phone       => string (optional)
     *     url_return => string (optional) - redirect URL after payment
     *     url_cancel => string (optional) - redirect URL on cancel
     * }
     * @return array { success, token, transaction_id, payment_url, message }
     */
    public function createPayment($data)
    {
        $return_url = $data['url_return'] ?? base_url('api/subscription-payments/return');
        $cancel_url = $data['url_cancel'] ?? base_url('api/subscription-payments/return?status=cancelled');

        $payload = [
            'api_key'           => $this->api_key,
            'token'             => $this->api_token,
            'amount'            => (float) $data['amount'],
            'reference'         => $data['reference'],
            'note'              => $data['note'] ?? 'Paiement abonnement',
            'first_name'        => $data['first_name'] ?? 'Client',
            'last_name'         => $data['last_name'] ?? '',
            'email'             => $data['email'] ?? '',
            'phone'             => $data['phone'] ?? '',
            'url_return'        => $return_url,
            'url_cancel'        => $cancel_url,
        ];

        $response = $this->callAPI('/payments/create', $payload);
        return $this->parseResponse($response);
    }

    /**
     * Verify payment status with Paymee
     *
     * @param string $token Paymee payment token
     * @return array { success, status, message }
     */
    public function verifyPayment($token)
    {
        $payload = [
            'api_key' => $this->api_key,
            'token'   => $this->api_token,
        ];

        $response = $this->callAPI('/payments/' . $token . '/check', $payload);
        return $this->parseVerification($response);
    }

    /**
     * Make HTTP call to Paymee API
     */
    private function callAPI($endpoint, $data)
    {
        $url = $this->api_base . $endpoint;

        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_HTTPHEADER     => ['Content-Type: application/json'],
            CURLOPT_POST           => true,
            CURLOPT_POSTFIELDS     => json_encode($data),
            CURLOPT_TIMEOUT        => 30,
            CURLOPT_CONNECTTIMEOUT => 10,
            CURLOPT_SSL_VERIFYPEER => !$this->sandbox_mode,
        ]);

        $response = curl_exec($ch);
        $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $error = curl_error($ch);
        curl_close($ch);

        if ($error) {
            return ['http_code' => 0, 'body' => null, 'error' => $error];
        }

        return [
            'http_code' => $http_code,
            'body'      => json_decode($response, true),
            'error'     => null,
        ];
    }

    /**
     * Parse create payment response
     */
    private function parseResponse($response)
    {
        if ($response['error']) {
            return [
                'success' => false,
                'message' => 'Erreur de connexion a Paymee: ' . $response['error'],
            ];
        }

        $body = $response['body'];

        if (isset($body['status']) && $body['status'] === true) {
            return [
                'success'        => true,
                'token'          => $body['data']['token'] ?? '',
                'transaction_id' => $body['data']['transaction_id'] ?? '',
                'payment_url'    => ($this->sandbox_mode
                    ? 'https://sandbox.paymee.tn/checkout/'
                    : 'https://checkout.paymee.tn/') . ($body['data']['token'] ?? ''),
                'message'        => $body['message'] ?? '',
            ];
        }

        return [
            'success' => false,
            'message' => $body['message'] ?? 'Erreur de paiement Paymee',
        ];
    }

    /**
     * Parse verify payment response
     */
    private function parseVerification($response)
    {
        if ($response['error']) {
            return [
                'success' => false,
                'status'  => 'unknown',
                'message' => 'Erreur de verification: ' . $response['error'],
            ];
        }

        $body = $response['body'];

        if (isset($body['status']) && $body['status'] === true) {
            $payment_status = $body['data']['payment_status'] ?? 'pending';

            $status_map = [
                'confirmed'    => 'confirmed',
                'completed'    => 'confirmed',
                'success'      => 'confirmed',
                'pending'      => 'pending',
                'in_progress'  => 'pending',
                'failed'       => 'failed',
                'cancelled'    => 'failed',
                'canceled'     => 'failed',
                'expired'      => 'failed',
            ];

            return [
                'success' => true,
                'status'  => $status_map[$payment_status] ?? 'pending',
                'message' => $body['message'] ?? '',
            ];
        }

        return [
            'success' => false,
            'status'  => 'unknown',
            'message' => $body['message'] ?? 'Erreur de verification',
        ];
    }
}
