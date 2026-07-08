<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Auth_lib
{
    protected $ci;

    public function __construct()
    {
        $this->ci =& get_instance();
        $this->ci->load->model('User_model');
        $this->ci->load->model('Company_model');
        $this->ci->load->model('Subscription_model');
    }

    public function attempt($email, $password)
    {
        $user = $this->ci->User_model->authenticate($email, $password);
        if (!$user) return false;

        $token = generate_token();
        $this->ci->User_model->update_last_login($user->id);

        $session_data = [
            'token' => $token,
            'user_id' => $user->id,
            'company_id' => $user->company_id,
            'email' => $user->email,
            'role' => $user->role,
            'expires_at' => time() + $this->ci->config->item('jwt_expiry')
        ];

        $this->ci->session->set_userdata('auth_token', $session_data);

        // Check subscription
        $subscription = $this->ci->Subscription_model->get_active_by_company($user->company_id);
        if ($subscription) {
            $modules = $subscription->plan_modules ? json_decode($subscription->plan_modules, true) : [];
            if (!is_array($modules)) $modules = [];
            if ($subscription->plan_code === 'free' && !in_array('agenda', $modules, true)) {
                $modules[] = 'agenda';
            }
            $subscription->plan_modules = json_encode(array_values(array_unique($modules)));
        }

        return [
            'token' => $token,
            'user' => [
                'id' => $user->id,
                'uuid' => $user->uuid,
                'firstname' => $user->firstname,
                'lastname' => $user->lastname,
                'email' => $user->email,
                'role' => $user->role,
                'avatar' => $user->avatar
            ],
            'company' => [
                'id' => $user->company_id,
                'name' => $user->company_name,
                'slug' => $user->company_slug
            ],
            'subscription' => $subscription
        ];
    }

    public function validate_token()
    {
        $auth_header = $this->ci->input->get_request_header('Authorization', true);

        if (!$auth_header) {
            $session = $this->ci->session->userdata('auth_token');
            if (!$session) return false;

            if ($session['expires_at'] < time()) {
                $this->ci->session->unset_userdata('auth_token');
                return false;
            }

            $this->ci->company_id = $session['company_id'];
            $this->ci->user_id = $session['user_id'];
            $this->ci->user_role = $session['role'];
            return true;
        }

        $token = str_replace('Bearer ', '', $auth_header);
        $session = $this->ci->session->userdata('auth_token');

        if (!$session || !isset($session['token']) || $session['token'] !== $token) {
            return false;
        }

        if ($session['expires_at'] < time()) {
            $this->ci->session->unset_userdata('auth_token');
            return false;
        }

        $this->ci->company_id = $session['company_id'];
        $this->ci->user_id = $session['user_id'];
        $this->ci->user_role = $session['role'];

        // Check company active
        $company = $this->ci->Company_model->get($session['company_id']);
        if (!$company || !$company->active) return false;

        return true;
    }

    public function require_role($roles)
    {
        if (!is_array($roles)) $roles = [$roles];

        if (!$this->ci->user_role || !in_array($this->ci->user_role, $roles)) {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'Accés non autorisé']);
            exit();
        }
    }

    public function logout()
    {
        $this->ci->session->unset_userdata('auth_token');
    }
}
