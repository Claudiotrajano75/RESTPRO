Essa é uma excelente ideia e é uma prática muito comum em restaurantes de médio e grande porte para organizar o fluxo de trabalho e evitar erros.

Respondendo às suas perguntas: Sim, é totalmente possível e é uma implementação relativamente segura que não deve afetar o seu sistema de fechamento, que já está rodando bem.

Aqui está uma análise técnica de como isso pode ser feito e o que você precisa considerar:

1. Como pode ser feito? (Arquitetura)
Para implementar essa restrição de visibilidade por setor, precisaríamos de três passos principais:

Vincular Mesas a Setores: Adicionar um campo setor_id na tabela de mesas. Assim, você define que a Mesa 01 pertence ao "Salão 1", a Mesa 20 ao "Terraço", etc.
Vincular Garçons a Setores: Criar uma relação entre o Usuário (Garçom) e os Setores. O ideal é que um garçom possa ser vinculado a um ou mais setores (ex: o garçom João atende o "Salão 1" e o "Bar").
Filtrar a Listagem: No código que busca as mesas (o MesaController), adicionamos uma lógica simples:
Se for Admin/Gerente: Vê todas as mesas de todos os setores.
Se for Garçom: O sistema verifica quais setores ele tem permissão e traz apenas as mesas desses setores.
2. Vai afetar o fechamento ou o que já está feito?
Não deve afetar, desde que a lógica seja aplicada apenas na visibilidade (listagem).

Fechamento: O processo de fechamento hoje é baseado no Pedido e no Atendimento. Como esses registros já gravam qual é a mesa e quem é o garçom, a conta continuará sendo calculada corretamente. O valor total, itens e taxas não dependem do setor da mesa para serem processados.
Segurança: Se um garçom do Setor A abrir uma mesa, e depois ele for trocado para o Setor B, a mesa continuará ocupada e com o pedido aberto. O Gerente (que vê tudo) conseguirá fechar a conta normalmente.
3. Pontos de atenção (Casos Especiais)
Para que a implementação seja "lisa", precisamos prever alguns cenários:

Transferência de Mesas: Se o garçom tentar transferir uma mesa do seu setor para uma mesa de um setor que ele não atende (ex: cliente quer mudar do salão para o terraço). Precisamos decidir se o garçom pode fazer isso ou se precisa de autorização.
Mesas sem Setor: Se você criar uma mesa e esquecer de atribuir um setor, ela ficaria "invisível" para os garçons. Teríamos que ter um setor "Geral" ou permitir que mesas sem setor sejam vistas por todos.
Cobertura de Folgas: Às vezes um garçom precisa cobrir o setor de outro. O sistema precisaria permitir que o Gerente altere rapidamente os setores vinculados a cada garçom no cadastro de usuários.
Conclusão
É uma funcionalidade que traz muito mais profissionalismo e foco para a equipe. O garçom não se perde em uma lista de 50 mesas se ele só atende 10.

Como você pediu apenas informações, não farei nada agora. Mas, tecnicamente, estamos prontos para avançar com a criação dessa estrutura de "Permissões por Setor" quando você desejar.

O que acha dessa abordagem? Faz sentido para a operação do seu restaurante?