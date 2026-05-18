<?php

namespace App\Http\Requests\Caixa;

use Illuminate\Foundation\Http\FormRequest;

class FecharCaixaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'saldo_contado' => 'required|numeric|min:0',
            'observacao'    => 'nullable|string|max:500',
        ];
    }

    public function messages(): array
    {
        return [
            'saldo_contado.required' => 'Informe o saldo contado em caixa.',
            'saldo_contado.min'      => 'O saldo contado não pode ser negativo.',
        ];
    }
}
