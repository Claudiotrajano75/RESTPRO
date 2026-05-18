<?php

namespace App\Http\Requests\Pdv;

use Illuminate\Foundation\Http\FormRequest;

class AdicionarItemRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'item_id'     => 'required|exists:cardapio_itens,id',
            'quantidade'  => 'required|integer|min:1|max:1000',
            'observacoes' => 'nullable|string|max:500',
        ];
    }

    public function messages(): array
    {
        return [
            'item_id.required'    => 'Selecione um item do cardápio.',
            'item_id.exists'      => 'Item do cardápio não encontrado.',
            'quantidade.required' => 'Informe a quantidade.',
            'quantidade.integer'  => 'A quantidade precisa ser um número inteiro.',
            'quantidade.min'      => 'A quantidade mínima é 1.',
            'quantidade.max'      => 'A quantidade máxima por item é 1000.',
        ];
    }
}
