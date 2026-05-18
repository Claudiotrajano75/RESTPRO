<?php

namespace App\Http\Requests\Caixa;

use Illuminate\Foundation\Http\FormRequest;

class RegistrarVendaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'forma_pagamento' => 'required|in:dinheiro,pix,cartao,voucher',
            'valor'           => 'required|numeric|min:0.01',
        ];
    }
}
