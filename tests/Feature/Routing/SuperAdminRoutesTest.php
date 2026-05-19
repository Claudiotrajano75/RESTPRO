<?php

namespace Tests\Feature\Routing;

use Illuminate\Support\Facades\Route;
use Tests\TestCase;

class SuperAdminRoutesTest extends TestCase
{
    /**
     * Apos a Fase 1.3 (unificacao de rotas), todas as rotas de superadmin
     * devem ter o prefixo /super-admin (com hifen) e nao deve sobrar
     * nenhuma versao duplicada com prefixo "superadmin/" sem hifen.
     */
    public function test_todas_rotas_superadmin_usam_o_prefixo_com_hifen(): void
    {
        $todas = collect(Route::getRoutes())->map(fn ($r) => [
            'name' => $r->getName(),
            'uri'  => $r->uri(),
        ])->filter(fn ($r) => str_starts_with($r['name'] ?? '', 'superadmin.'));

        $this->assertNotEmpty($todas, 'Deve haver rotas com nome superadmin.*');

        foreach ($todas as $rota) {
            $this->assertTrue(
                str_starts_with($rota['uri'], 'super-admin/'),
                "Rota {$rota['name']} ({$rota['uri']}) deveria comecar com super-admin/"
            );
        }
    }

    public function test_nao_existem_rotas_duplicadas_no_prefixo_antigo(): void
    {
        $duplicadas = collect(Route::getRoutes())->filter(
            fn ($r) => str_starts_with($r->uri(), 'superadmin/')
        );

        $this->assertCount(
            0,
            $duplicadas,
            'Nao podem sobrar rotas no prefixo antigo "superadmin/" (sem hifen).'
        );
    }

    public function test_rota_toggle_status_de_empresa_existe(): void
    {
        $rota = Route::getRoutes()->getByName('superadmin.empresas.toggle-status');

        $this->assertNotNull($rota, 'A rota superadmin.empresas.toggle-status precisa existir.');
        $this->assertContains('POST', $rota->methods());
    }

    public function test_update_de_empresa_aceita_patch(): void
    {
        $rota = Route::getRoutes()->getByName('superadmin.empresas.update');

        $this->assertNotNull($rota);
        $this->assertContains('PATCH', $rota->methods());
    }
}
