# API Express avec MongoDB et cache Redis

Import des produits de dummyjson.com dans MongoDB, consultation paginée et cache Redis.

## Prérequis
- Node.js 20.6 ou plus
- Une base MongoDB (par exemple MongoDB Atlas)
- Une base Redis (par exemple Redis Cloud)

## Installation
```bash
npm install
```
Copier `.env.example` en `.env`, puis renseigner `MONGODB_URI` et `REDIS_URL`.

## Lancement
```bash
npm start
```

## Endpoints
| URL | Rôle |
|---|---|
| `GET /seed/products` | Ajoute les produits absents de la base |
| `GET /products?limit=10&skip=0` | Liste paginée (limit de 1 à 100) |

Exemple de réponse de `/products` :
```json
{ "products": [], "total": 0, "skip": 0, "limit": 10, "cache": "MISS", "duration": "12.34 ms" }
```

## Cache
La clé est construite à partir de l'URL et expire après 60 secondes. Le premier appel
renvoie `MISS`, les suivants `HIT`. Le cache est vidé quand le seed insère des produits.
Si Redis est indisponible, les données viennent de MongoDB.

## Lancement avec Docker
Aucun fichier `.env` n'est nécessaire.
```bash
docker compose up --build
```
L'API, MongoDB et Redis démarrent ensemble sur http://localhost:3000.
