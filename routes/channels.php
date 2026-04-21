<?php

use Illuminate\Support\Facades\Broadcast;

// Desabilitado temporariamente por performance
// Broadcast::channel('App.Models.User.{id}', function ($user, $id) {
//     return (int) $user->id === (int) $id;
// });
