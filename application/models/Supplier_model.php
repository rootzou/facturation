<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Supplier_model extends MY_Model
{
    public $table = 'suppliers';
    public $company_field = 'company_id';
    public $searchable = ['name', 'email', 'phone', 'tax_id'];
    public $sortable = ['id', 'name', 'email', 'created_at'];

    public function create($data)
    {
        $data['uuid'] = uuid_v4();
        return parent::create($data);
    }
}
