<?php

namespace App\Http\Requests\Caixa;

use Illuminate\Foundation\Http\FormRequest;

class AbrirCaixaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'saldo_inicial' => 'required|numeric|min:0',
            'observacao'    => 'nullable|string|max:500',
        ];
    }

    public function messages(): array
    {
        return [
            'saldo_inicial.required' => 'Informe o saldo inicial do caixa.',
            'saldo_inicial.min'      => 'O saldo inicial não pode ser negativo.',
        ];
    }
}
