<?php

namespace App\Http\Requests\Pdv;

use Illuminate\Foundation\Http\FormRequest;

class AtualizarQuantidadeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'quantidade' => 'required|integer|min:1|max:1000',
        ];
    }

    public function messages(): array
    {
        return [
            'quantidade.required' => 'Informe a quantidade.',
            'quantidade.integer'  => 'A quantidade precisa ser um número inteiro.',
            'quantidade.min'      => 'A quantidade mínima é 1.',
            'quantidade.max'      => 'A quantidade máxima por item é 1000.',
        ];
    }
}
