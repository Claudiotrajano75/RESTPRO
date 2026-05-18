<?php

namespace App\Http\Requests\Caixa;

use Illuminate\Foundation\Http\FormRequest;

class MovimentoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'tipo'    => 'required|in:suprimento,sangria,desconto,cancelamento,retirada,estorno',
            'valor'   => 'required|numeric|min:0.01',
            'subtipo' => 'nullable|in:dinheiro,pix,cartao,voucher',
            'motivo'  => 'nullable|string|max:500',
        ];
    }

    public function messages(): array
    {
        return [
            'tipo.required' => 'Informe o tipo de movimento.',
            'tipo.in'       => 'Tipo de movimento inválido.',
            'valor.required'=> 'Informe o valor.',
            'valor.min'     => 'O valor deve ser maior que zero.',
        ];
    }
}
