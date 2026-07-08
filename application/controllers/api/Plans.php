<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Plans extends MY_Controller
{
    public function __construct()
    {
        parent::__construct();
        $this->load->model('Plan_model');
        $this->load->library('Auth_lib');
    }

    public function index()
    {
        $plans = $this->Plan_model->get_active();
        $this->success($plans);
    }

    public function show($id)
    {
        $plan = $this->Plan_model->get($id);
        if (!$plan) $this->error('Plan introuvable', 404);
        $this->success($plan);
    }
}
