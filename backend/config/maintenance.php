<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Mode maintenance
    |--------------------------------------------------------------------------
    |
    | Lorsque MAINTENANCE_MODE=true dans le .env, toutes les routes API
    | (site public ET back-office) renvoient une réponse 503 avec ce message,
    | au lieu d'exécuter la moindre opération. Réactivation uniquement via
    | modification du .env sur le serveur (pas de bouton dans l'interface).
    |
    */

    'enabled' => env('MAINTENANCE_MODE', false),

    'message' => env(
        'MAINTENANCE_MESSAGE',
        "Le site est actuellement en maintenance. Merci de réessayer un peu plus tard."
    ),

];