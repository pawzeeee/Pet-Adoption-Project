<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Pet extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'name',
        'species',
        'breed',
        'gender',
        'age',
        'food',
        'allergies',
        'description',
        'image',
        'status'
    ];

    protected $dates = ['deleted_at'];
}