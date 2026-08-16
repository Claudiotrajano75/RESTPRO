<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">

        <title inertia>{{ config('app.name', 'RestPro') }}</title>
        <meta name="csrf-token" content="{{ csrf_token() }}" />
        <meta name="description" content="Sistema completo de gestão para restaurantes" />
        <meta name="theme-color" content="#2563eb" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        @if(request()->is('app/garcom*'))
            <link rel="manifest" href="/manifest-garcom.json" />
            <meta name="apple-mobile-web-app-title" content="App Garçom" />
            <link rel="apple-touch-icon" href="/icons/garcom-icon-192x192.png" />
        @elseif(request()->is('cardapio/*'))
            <link rel="manifest" href="/manifest-cardapio.json" />
            <meta name="apple-mobile-web-app-title" content="Cardápio" />
            <link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
            <meta name="mobile-web-app-capable" content="yes" />
        @else
            <link rel="manifest" href="/manifest.json" />
            <meta name="apple-mobile-web-app-title" content="RestPro" />
            <link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
        @endif

        <!-- Fonts -->
        <link rel="preconnect" href="https://fonts.bunny.net">
        <link href="https://fonts.bunny.net/css?family=figtree:400,500,600&display=swap" rel="stylesheet" />

        <!-- Scripts -->
        @routes
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css" integrity="sha512-..." crossorigin="anonymous" referrerpolicy="no-referrer" />
        @vite(['resources/js/app.jsx'])
        @inertiaHead
    </head>
    <body class="font-sans antialiased">
        @inertia
    </body>
</html>
