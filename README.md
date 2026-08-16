<p align="center"><a href="https://laravel.com" target="_blank"><img src="https://raw.githubusercontent.com/laravel/art/master/logo-lockup/5%20SVG/2%20CMYK/1%20Full%20Color/laravel-logolockup-cmyk-red.svg" width="400" alt="Laravel Logo"></a></p>

<p align="center">
<a href="https://github.com/laravel/framework/actions"><img src="https://github.com/laravel/framework/workflows/tests/badge.svg" alt="Build Status"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/dt/laravel/framework" alt="Total Downloads"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/v/laravel/framework" alt="Latest Stable Version"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/l/laravel/framework" alt="License"></a>
</p>

## About Laravel

Laravel is a web application framework with expressive, elegant syntax. We believe development must be an enjoyable and creative experience to be truly fulfilling. Laravel takes the pain out of development by easing common tasks used in many web projects, such as:

- [Simple, fast routing engine](https://laravel.com/docs/routing).
- [Powerful dependency injection container](https://laravel.com/docs/container).
- Multiple back-ends for [session](https://laravel.com/docs/session) and [cache](https://laravel.com/docs/cache) storage.
- Expressive, intuitive [database ORM](https://laravel.com/docs/eloquent).
- Database agnostic [schema migrations](https://laravel.com/docs/migrations).
- [Robust background job processing](https://laravel.com/docs/queues).
- [Real-time event broadcasting](https://laravel.com/docs/broadcasting).

Laravel is accessible, powerful, and provides tools required for large, robust applications.

## Learning Laravel

Laravel has the most extensive and thorough [documentation](https://laravel.com/docs) and video tutorial library of all modern web application frameworks, making it a breeze to get started with the framework. You can also check out [Laravel Learn](https://laravel.com/learn), where you will be guided through building a modern Laravel application.

If you don't feel like reading, [Laracasts](https://laracasts.com) can help. Laracasts contains thousands of video tutorials on a range of topics including Laravel, modern PHP, unit testing, and JavaScript. Boost your skills by digging into our comprehensive video library.

## Laravel Sponsors

We would like to extend our thanks to the following sponsors for funding Laravel development. If you are interested in becoming a sponsor, please visit the [Laravel Partners program](https://partners.laravel.com).

### Premium Partners

- **[Vehikl](https://vehikl.com)**
- **[Tighten Co.](https://tighten.co)**
- **[Kirschbaum Development Group](https://kirschbaumdevelopment.com)**
- **[64 Robots](https://64robots.com)**
- **[Curotec](https://www.curotec.com/services/technologies/laravel)**
- **[DevSquad](https://devsquad.com/hire-laravel-developers)**
- **[Redberry](https://redberry.international/laravel-development)**
- **[Active Logic](https://activelogic.com)**

## Contributing

Thank you for considering contributing to the Laravel framework! The contribution guide can be found in the [Laravel documentation](https://laravel.com/docs/contributions).

## Code of Conduct

In order to ensure that the Laravel community is welcoming to all, please review and abide by the [Code of Conduct](https://laravel.com/docs/contributions#code-of-conduct).

## Security Vulnerabilities

If you discover a security vulnerability within Laravel, please send an e-mail to Taylor Otwell via [taylor@laravel.com](mailto:taylor@laravel.com). All security vulnerabilities will be promptly addressed.

## License

The Laravel framework is open-sourced software licensed under the [MIT license](https://opensource.org/licenses/MIT).






1. Painel de Mesas e PDV (Ponto de Venda)
O que foi pedido: Abertura de comandas, visão em tempo real, divisão de contas, taxa de serviço, agrupamento e PDV rápido.
Viabilidade (React + Laravel): Alta. O React é perfeito para criar interfaces de PDV super ágeis, que não recarregam a página e respondem instantaneamente a cliques e toques em telas touch. Leitores de código de barras funcionam nativamente (simulam teclado).
Como faríamos: O painel de mesas seria uma tela visual no React onde cada "mesa" é um componente moderno. A matemática de contas e divisões roda no backend de forma segura e o frontend apenas exibe os resultados com agilidade.
2. Painel de Bar e Cozinha (KDS)
O que foi pedido: Telas dedicadas para cozinha, controle de tempo, alertas sonoros, e zero papel.
Viabilidade: Altíssima.
Como faríamos: Utilizaríamos WebSockets (Laravel Reverb ou Echo). Isso significa que assim que o garçom clicar em "Enviar" no salão, a tela do KDS na cozinha pisca e toca um aviso sonoro no mesmo milissegundo, sem que o cozinheiro precise atualizar a página. Essa é uma das tecnologias mais poderosas modernas.
3. Pedidos dos Garçons (App / Mobile)
O que foi pedido: Uso em smartphone/tablets pelos garçons.
Viabilidade: Alta.
Como faríamos: Não precisaríamos criar um aplicativo "nativo" separado nas lojas (App Store/Google Play) no começo. Projetaríamos a interface do Inertia/React com design Responsivo (PWA). O garçom acessaria o sistema pelo navegador do celular com atalho na tela inicial. Funcionará exatamente como um App moderno, leve e rápido.
4. Controle de Estoque (Ficha Técnica)
O que foi pedido: Ficha técnica dos pratos, baixa automática de ingredientes, alertas de falta e cálculos de CMV.
Viabilidade: Padrão / Excelente.
Como faríamos: O Laravel brilharia aqui. A modelagem de banco de dados relacional (MySQL) é feita sob medida para lidar com "Receitas" que contém "Insumos". A importação de XML de Notas Fiscais (NF-e) de compras é facilmente feita lendo o arquivo XML via PHP para dar entrada no estoque sem digitar nada.
5. Integrações (Delivery) e Financeiro
O que foi pedido: Integração iFood, fluxo de caixa, DRE.
Viabilidade: Alta.
Como faríamos: iFood e outros apps possuem "APIs" abertas. O Laravel permite criarmos robôs (Jobs rodando em segundo plano) que ficam conferindo se há pedidos novos no iFood a cada segundo, jogando-os direto no seu KDS. A parte financeira (DRE, Caixa) seria resolvida por consultas otimizadas no banco de dados e uso de bibliotecas de gráficos (Chart.js ou Recharts) para dashboards deslumbrantes no React.
6. Fiscal (NFC-e / NF-e)
O que foi pedido: Emissão fiscal e integração contábil.
Viabilidade: Complexa, mas perfeitamente possível.
Como faríamos: Emissão de Notas Fiscais no Brasil é burocrático, mas a linguagem PHP (Laravel) possui o maior e mais maduro ecossistema de bibliotecas de código aberto do país para lidar com a SEFAZ (como a biblioteca NFePHP). Tudo, desde o certificado digital A1 até o envio XML/PDF em milissegundos, é implementável.
Resumo e Conclusão
Sua stack tecnológica (Laravel 11 + React) é o famoso "padrão ouro" da indústria de SaaS atual. Ela escala para milhões de requisições, é segura e entrega uma experiência incrivelmente premium para o usuário.

Principais desafios técnicos para se atentar no futuro:

Emissão Fiscal: Exige estudo tributário e integração correta da biblioteca.
Tempo Real (WebSockets): O servidor precisará de um pouquinho mais de cuidado para gerenciar e despachar eventos em tempo real do garçom para a cozinha.
PDV Offline: Diferente de sistemas instalados no Windows, sistemas Web requerem internet. É possível aplicar caches de navegador ou transformar o PDV num software Desktop (Electron) no futuro, caso operações em locais sem internet sejam obrigatórias.
Quando você estiver pronto para desenhar esses próximos módulos, a estrutura limpa e profissional que começamos hoje (tanto de código quanto de design) nos permitirá escalar nessas tecnologias sem bloqueios!

para rodar o app dos garçons precisa esta rodando
php artisan serve
npm run build
php artisan reverb:start --host=0.0.0.0 --port=8080
php artisan queue:work --queue=default
php artisan serve --host=0.0.0.0 --port=8000

<!-- BUSCA E BAIXAR IMAGENS DO CARDAPIO -->
php artisan cardapio:buscar-imagens --empresa=1

// bash
php artisan cardapio:gerar-codigos --empresa=5


Credenciais de teste:
  Super Admin: trajano75@hotmail.com / 230310
  Admin empresa: admin@bomsabor.com / empresa123



php artisan serve
php artisan reverb:start --host=0.0.0.0 --port=8080
php artisan queue:work --queue=default
php artisan serve --host=0.0.0.0 --port=8000