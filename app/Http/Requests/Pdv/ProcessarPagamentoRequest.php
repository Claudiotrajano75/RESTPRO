<?php

namespace App\Http\Requests\Pdv;

use Illuminate\Foundation\Http\FormRequest;

class ProcessarPagamentoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'forma_pagamento' => 'required|in:dinheiro,pix,cartao_credito,cartao_debito',
            'valor'           => 'required|numeric|min:0.01',
            'valor_recebido'  => 'nullable|numeric|min:0',
            'troco'           => 'nullable|numeric|min:0',
            'taxa_servico'    => 'nullable|numeric|min:0',
            'couvert'         => 'nullable|numeric|min:0',
            'desconto'        => 'nullable|numeric|min:0',
            'observacoes'     => 'nullable|string|max:500',
            'fechar_conta'    => 'nullable|string',
        ];
    }

    public function messages(): array
    {
        return [
            'forma_pagamento.required' => 'Selecione a forma de pagamento.',
            'forma_pagamento.in'       => 'Forma de pagamento inválida.',
            'valor.required'           => 'Informe o valor pago.',
            'valor.min'                => 'O valor pago deve ser maior que zero.',
        ];
    }
}
