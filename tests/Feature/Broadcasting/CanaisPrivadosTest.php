<?php

namespace Tests\Feature\Broadcasting;

use App\Events\ContaSolicitadaEvent;
use App\Events\PedidoItemAtualizadoEvent;
use App\Models\Mesa;
use App\Models\Pedido;
use App\Models\PedidoItem;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CanaisPrivadosTest extends TestCase
{
    use RefreshDatabase;

    public function test_pedido_item_atualizado_usa_canal_privado_por_empresa(): void
    {
        $empresa = $this->criarEmpresa();
        $mesa = Mesa::factory()->create(['empresa_id' => $empresa->id]);
        $produto = \App\Models\CardapioItem::factory()->create(['empresa_id' => $empresa->id]);

        $pedido = Pedido::create([
            'mesa_id'    => $mesa->id,
            'empresa_id' => $empresa->id,
            'status'     => 'pendente',
            'total'      => 0,
            'comanda_numero' => 1,
        ]);
        $item = PedidoItem::create([
            'pedido_id'      => $pedido->id,
            'empresa_id'     => $empresa->id,
            'item_id'        => $produto->id,
            'quantidade'     => 1,
            'preco_unitario' => 0,
            'valor_total'    => 0,
            'setor'          => 'cozinha',
            'status_kds'     => 'pendente',
        ]);

        $event = new PedidoItemAtualizadoEvent($pedido, $item);
        $canais = $event->broadcastOn();

        $this->assertCount(1, $canais);
        $this->assertInstanceOf(PrivateChannel::class, $canais[0]);
        $this->assertSame(
            "private-empresa.{$empresa->id}.kds.cozinha",
            $canais[0]->name
        );
    }

    public function test_conta_solicitada_usa_canal_publico_escopado_por_empresa(): void
    {
        $empresa = $this->criarEmpresa();
        $mesa = Mesa::factory()->create(['empresa_id' => $empresa->id]);
        $pedido = Pedido::create([
            'mesa_id'    => $mesa->id,
            'empresa_id' => $empresa->id,
            'status'     => 'pendente',
            'total'      => 50,
            'comanda_numero' => 1,
        ]);

        $event = new ContaSolicitadaEvent($pedido);
        $canais = $event->broadcastOn();

        $this->assertCount(1, $canais);
        // Canal público escopado por empresa: app garçom não tem auth Laravel.
        $this->assertSame(
            "empresa.{$empresa->id}.garcom-alertas",
            $canais[0]->name
        );
    }

    public function test_canal_kds_so_autoriza_usuario_da_mesma_empresa(): void
    {
        $empresaA = $this->criarEmpresa();
        $empresaB = $this->criarEmpresa();

        $adminA = $this->criarAdmin($empresaA);
        $adminB = $this->criarAdmin($empresaB);
        $superAdmin = $this->criarSuperAdmin();

        // Lê o callback registrado em routes/channels.php para o canal KDS.
        $broadcaster = app(\Illuminate\Contracts\Broadcasting\Broadcaster::class);
        $reflection = new \ReflectionClass($broadcaster);
        $prop = $reflection->getProperty('channels');
        $prop->setAccessible(true);
        $channels = $prop->getValue($broadcaster);

        $callback = $channels['empresa.{empresaId}.kds.{setor}'] ?? null;
        $this->assertNotNull($callback, 'Canal empresa.{empresaId}.kds.{setor} deve estar registrado.');

        $this->assertTrue((bool) $callback($adminA, $empresaA->id, 'cozinha'),
            'Admin da empresa A deve poder escutar o KDS da empresa A.');

        $this->assertFalse((bool) $callback($adminB, $empresaA->id, 'cozinha'),
            'Admin da empresa B NÃO pode escutar o KDS da empresa A.');

        $this->assertTrue((bool) $callback($superAdmin, $empresaA->id, 'cozinha'),
            'Super admin pode escutar qualquer KDS.');
    }
}
