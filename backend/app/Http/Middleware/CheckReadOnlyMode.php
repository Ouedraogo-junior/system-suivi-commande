<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Mode « lecture seule » (consultation uniquement).
 *
 * Contrairement au mode maintenance (qui bloque TOUT), ce mode laisse le site
 * public et le back-office agent/admin entièrement consultables : toutes les
 * requêtes de lecture (GET, HEAD, OPTIONS) passent normalement.
 *
 * En revanche, toute requête qui modifie quelque chose (POST, PUT, PATCH,
 * DELETE) est refusée avec un code 423 (Locked), quel que soit le rôle de
 * l'utilisateur (même ADMIN) : création de commande, versement, client,
 * agent, transaction, génération de document, modification du profil, etc.
 *
 * Seules exceptions : la connexion et la déconnexion, pour que les agents et
 * l'admin puissent entrer dans le back-office et le consulter.
 *
 * Activation / désactivation uniquement via READ_ONLY_MODE dans le .env.
 */
class CheckReadOnlyMode
{
    /** Méthodes HTTP qui ne modifient rien et restent autorisées. */
    private const READ_METHODS = ['GET', 'HEAD', 'OPTIONS'];

    /** Routes d'écriture tout de même autorisées (chemins relatifs). */
    private const ALLOWED_PATHS = [
        'api/auth/login',
        'api/auth/logout',
    ];

    public function handle(Request $request, Closure $next): Response
    {
        if (! config('maintenance.read_only.enabled')) {
            return $next($request);
        }

        if (in_array($request->method(), self::READ_METHODS, true)) {
            return $next($request);
        }

        if ($request->is(...self::ALLOWED_PATHS)) {
            return $next($request);
        }

        return response()->json([
            'read_only' => true,
            'message'   => config('maintenance.read_only.message'),
        ], 423);
    }
}
