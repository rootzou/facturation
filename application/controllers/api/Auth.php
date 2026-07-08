<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Auth extends MY_Controller
{
    public function __construct()
    {
        parent::__construct();
        $this->load->library('Auth_lib');
        $this->load->model('User_model');
        $this->load->model('Company_model');
        $this->load->model('Subscription_model');
        $this->load->model('Plan_model');
    }

    public function login()
    {
        $input = $this->get_input();

        if (empty($input['email']) || empty($input['password'])) {
            $this->error('Email et mot de passe requis');
        }

        $result = $this->auth_lib->attempt($input['email'], $input['password']);

        if (!$result) {
            $this->error('Identifiants invalides', 401);
        }

        $this->success($result, 'Connexion reussie');
    }

    public function register()
    {
        $input = $this->get_input();

        $this->load->helper('email');
        $this->load->library('form_validation');
        $this->form_validation->set_data($input);
        $this->form_validation->set_rules('company_name', 'Nom entreprise', 'required|min_length[2]');
        $this->form_validation->set_rules('firstname', 'Prenom', 'required');
        $this->form_validation->set_rules('lastname', 'Nom', 'required');
        $this->form_validation->set_rules('email', 'Email', 'required|valid_email');
        $this->form_validation->set_rules('password', 'Mot de passe', 'required|min_length[6]');

        if ($this->form_validation->run() == false) {
            $this->error('Donnees invalides', 422, $this->form_validation->error_array());
        }

        if ($this->User_model->get_by_email($input['email'])) {
            $this->error('Cet email est deja utilise');
        }

        $company_data = [
            'name' => $input['company_name'],
            'slug' => url_title($input['company_name'], '-', true) . '-' . substr(uniqid(), -4),
            'email' => $input['email']
        ];
        $company_id = $this->Company_model->create($company_data);

        $free_plan = $this->Plan_model->get_by_code('free');
        if ($free_plan) {
            $this->Subscription_model->create([
                'company_id' => $company_id,
                'plan_id' => $free_plan->id,
                'status' => 'active',
                'billing_cycle' => 'monthly',
                'starts_at' => date('Y-m-d H:i:s')
            ]);

            $modules = json_decode($free_plan->modules, true);
            if (is_array($modules) && !in_array('agenda', $modules, true)) {
                $modules[] = 'agenda';
            }

            if (is_array($modules)) {
                foreach ($modules as $module) {
                    $this->db->insert('company_modules', [
                        'company_id' => $company_id,
                        'module_code' => $module,
                        'enabled' => 1
                    ]);
                }
            }
        }

        $user_data = [
            'company_id' => $company_id,
            'firstname' => $input['firstname'],
            'lastname' => $input['lastname'],
            'email' => $input['email'],
            'password' => $input['password'],
            'role' => 'admin'
        ];
        $this->User_model->create($user_data);

        $result = $this->auth_lib->attempt($input['email'], $input['password']);

        $this->success($result, 'Inscription reussie');
    }

    public function me()
    {
        if (!$this->auth_lib->validate_token()) {
            $this->error('Non authentifie', 401);
        }

        $user = $this->User_model->get($this->user_id);
        $company = $this->Company_model->get($this->company_id);
        $subscription = $this->Subscription_model->get_active_by_company($this->company_id);

        unset($user->password);

        $modules = $subscription ? json_decode($subscription->plan_modules, true) : [];
        if (!is_array($modules)) $modules = [];
        if ($subscription && $subscription->plan_code === 'free' && !in_array('agenda', $modules, true)) {
            $modules[] = 'agenda';
        }

        $this->success([
            'user' => $user,
            'company' => $company,
            'subscription' => $subscription,
            'modules' => $modules
        ]);
    }

    public function logout()
    {
        $this->auth_lib->logout();
        $this->success(null, 'Deconnexion reussie');
    }
}
