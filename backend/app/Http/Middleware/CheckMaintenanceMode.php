<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Bloque absolument toutes les requêtes (site public ET back-office agent/admin)
 * tant que le mode maintenance est actif, y compris la connexion.
 *
 * Volontairement placé en tête du groupe de middleware "api" pour s'exécuter
 * avant l'authentification : aucun token, aucun rôle (même ADMIN) ne permet
 * de passer outre. La seule façon de désactiver la maintenance est de repasser
 * MAINTENANCE_MODE=false dans le .env du serveur.
 */
class CheckMaintenanceMode
{
    public function handle(Request $request, Closure $next): Response
    {
        if (! config('maintenance.enabled')) {
            return $next($request);
        }

        return response()->json([
            'maintenance' => true,
            'message'     => config('maintenance.message'),
        ], 503);
    }
}