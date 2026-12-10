# Aniba

Application web pour parcourir et rechercher des anime par saison. Les données viennent de l'API AniList et sont stockées dans une base de données PostgreSQL hébergée sur Supabase.

**Statut :** projet personnel en cours de développement.

## Fonctionnalités

- Navigation par saison, de l'hiver 2022 à l'hiver 2027
- Recherche avec filtres par tags
- 3004 anime chargés dans la base, avec leurs tags

## Technologies

- **Front-end et back-end :** Next.js
- **Base de données :** Supabase (PostgreSQL)
- **ORM :** Drizzle ORM
- **Source des données :** API AniList

## Base de données

Le schéma contient 8 tables, défini avec Drizzle ORM. La migration est appliquée sur Supabase.

## Synchronisation avec AniList

Un script récupère les anime saison par saison depuis l'API AniList et les enregistre dans la base. Il gère les réessais en cas d'erreur ou de limite de requêtes, pour que la synchronisation aille jusqu'au bout sans perdre de données.

## Lancer le projet en local

Prérequis : Node.js 18 ou plus et un projet Supabase.

```bash
git clone https://github.com/vinoria-sawadogo/aniba.git
cd aniba
npm install
```

Crée un fichier `.env.local` avec l'adresse de ta base de données :

```
DATABASE_URL=postgresql://...
```

Applique la migration, puis lance l'application :

```bash
npx drizzle-kit migrate
npm run dev
```

L'application est disponible sur http://localhost:3000.

## Auteure

Jerielle Vinoria SAWADOGO, École Centrale Casablanca.
