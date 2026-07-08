<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Companies extends MY_Controller
{
    public function __construct()
    {
        parent::__construct();
        $this->load->model('Company_model');
        $this->load->model('Subscription_model');
        $this->load->model('Plan_model');
        $this->load->library('Auth_lib');
    }

    public function index()
    {
        if (!$this->auth_lib->validate_token()) {
            $this->error('Non authentifié', 401);
        }

        $companies = $this->Company_model->get_all();
        $this->success($companies);
    }

    public function show($id)
    {
        if (!$this->auth_lib->validate_token()) {
            $this->error('Non authentifié', 401);
        }

        $company = $this->Company_model->get($id);
        if (!$company) $this->error('Entreprise introuvable', 404);

        $company->stats = $this->Company_model->get_stats($id);
        $company->subscription = $this->Subscription_model->get_active_by_company($id);

        $this->success($company);
    }

    public function update($id)
    {
        if (!$this->auth_lib->validate_token()) {
            $this->error('Non authentifié', 401);
        }

        $input = $this->get_input();
        $allowed = ['name', 'email', 'phone', 'address', 'logo', 'tax_id', 'currency', 'timezone', 'locale'];

        $data = [];
        foreach ($allowed as $field) {
            if (isset($input[$field])) {
                $data[$field] = $input[$field];
            }
        }

        if (empty($data)) $this->error('Aucune donnée é mettre é jour');

        $this->Company_model->update($id, $data);
        $this->success(null, 'Entreprise mise é jour');
    }

    public function modules($id)
    {
        if (!$this->auth_lib->validate_token()) {
            $this->error('Non authentifié', 401);
        }

        $modules = $this->Company_model->get_modules($id);

        // Get subscription plan modules as well
        $subscription = $this->Subscription_model->get_active_by_company($id);
        $plan_modules = $subscription ? json_decode($subscription->plan_modules, true) : [];
        if ($subscription && $subscription->plan_code === 'free') {
            if (!is_array($plan_modules)) $plan_modules = [];
            if (!in_array('agenda', $plan_modules, true)) $plan_modules[] = 'agenda';
        }

        $this->success([
            'enabled' => $modules,
            'plan_modules' => $plan_modules
        ]);
    }

    public function subscription($id)
    {
        if (!$this->auth_lib->validate_token()) {
            $this->error('Non authentifié', 401);
        }

        $subscription = $this->Subscription_model->get_active_by_company($id);

        if (!$subscription) {
            $this->error('Aucun abonnement actif', 404);
        }

        $this->success($subscription);
    }

    public function change_plan($id)
    {
        if (!$this->auth_lib->validate_token()) {
            $this->error('Non authentifié', 401);
        }

        $input = $this->get_input();
        if (empty($input['plan_id'])) $this->error('Plan requis');

        $plan = $this->Plan_model->get($input['plan_id']);
        if (!$plan) $this->error('Plan introuvable', 404);

        $subscription = $this->Subscription_model->get_active_by_company($id);
        if (!$subscription) $this->error('Aucun abonnement actif', 404);

        $this->Subscription_model->update($subscription->id, ['plan_id' => $plan->id]);

        // Sync modules
        $this->db->where('company_id', $id)->delete('company_modules');
        $modules = json_decode($plan->modules, true);
        if ($plan->code === 'free') {
            if (!is_array($modules)) $modules = [];
            if (!in_array('agenda', $modules, true)) $modules[] = 'agenda';
        }
        if (is_array($modules)) {
            foreach ($modules as $module) {
                $this->db->insert('company_modules', [
                    'company_id' => $id,
                    'module_code' => $module,
                    'enabled' => 1
                ]);
            }
        }

        $this->success(null, 'Plan changé avec succès');
    }
}
