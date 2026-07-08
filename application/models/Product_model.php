<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Product_model extends MY_Model
{
    public $table = 'products';
    public $company_field = 'company_id';
    public $searchable = ['name', 'reference', 'description'];
    public $sortable = ['id', 'name', 'unit_price', 'reference', 'created_at'];
}
