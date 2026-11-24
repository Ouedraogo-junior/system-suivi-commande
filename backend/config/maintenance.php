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

    /*
    |--------------------------------------------------------------------------
    | Mode lecture seule (consultation uniquement)
    |--------------------------------------------------------------------------
    |
    | Lorsque READ_ONLY_MODE=true dans le .env, le site public et le
    | back-office restent consultables (toutes les requêtes GET passent),
    | mais toute action (création, modification, suppression, génération de
    | document...) est refusée avec un code 423 et ce message.
    | La connexion / déconnexion restent possibles pour pouvoir consulter
    | le back-office. Si MAINTENANCE_MODE est aussi actif, la maintenance
    | l'emporte (tout est bloqué).
    |
    */

    'read_only' => [
        'enabled' => env('READ_ONLY_MODE', false),

        'message' => env(
            'READ_ONLY_MESSAGE',
            "Le site est temporairement en mode consultation : vous pouvez tout consulter, mais aucune action (création, modification, suppression) n'est possible pour le moment."
        ),
    ],

];