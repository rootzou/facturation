<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class MY_Controller extends CI_Controller
{
    protected $data = array();
    public $company_id = null;
    public $user_id = null;
    public $user_role = null;
    protected $user = null;

    public function __construct()
    {
        parent::__construct();
        header('Content-Type: application/json; charset=utf-8');
        header('Access-Control-Allow-Origin: *');
        header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Company-Id');

        if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
            http_response_code(200);
            exit();
        }
    }

    protected function json_response($data, $status = 200)
    {
        http_response_code($status);
        echo json_encode($data, JSON_UNESCAPED_UNICODE);
        exit();
    }

    protected function success($data = null, $message = 'Succès')
    {
        $this->json_response(['success' => true, 'message' => $message, 'data' => $data]);
    }

    protected function error($message = 'Erreur', $status = 400, $errors = null)
    {
        $response = ['success' => false, 'message' => $message];
        if ($errors) $response['errors'] = $errors;
        $this->json_response($response, $status);
    }

    protected function get_input()
    {
        return json_decode(file_get_contents('php://input'), true);
    }
}
