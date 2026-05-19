<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Smoke test: a tela inicial responde para um visitante anonimo.
     */
    public function test_pagina_inicial_responde_com_sucesso(): void
    {
        $response = $this->get('/');

        $response->assertStatus(200);
    }
}
