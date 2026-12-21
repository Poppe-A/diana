# Déploiement VPS – Diana

## Architecture

```
Internet ──443──▶ nginx (natif, certbot)
                   ├─ diana.apoppe.com          → 127.0.0.1:3101 → conteneur diana frontend
                   └─ diana-backend.apoppe.com  → 127.0.0.1:3100 → conteneur diana backend ──┐ réseau Docker « shared-db »
                                                                                              ▼
                                                    conteneur mysql (stack infra du VPS, partagée avec LogMe)
```

- Même organisation que LogMe : un domaine pour le front, un pour l'API. Le front est compilé avec `VITE_API_URL=https://diana-backend.apoppe.com/api/v1`.
- CORS : `ALLOWED_ORIGINS=https://diana.apoppe.com`. Les cookies `secure` + `sameSite=strict` circulent entre les deux sous-domaines (même site `apoppe.com`).
- Le backend utilise le **MySQL mutualisé** (stack `~/infra`, voir le repo LogMe `deploy/vps/infra`) : hôte `mysql`, base `diana`, utilisateur `diana_user`.
- Ports publiés **uniquement sur `127.0.0.1`** : rien n'est joignable depuis Internet hors nginx.
- La base est incluse automatiquement dans la sauvegarde quotidienne (`~/infra/backup.sh`).

| Fichier | Rôle |
|---|---|
| `deploy/vps/diana/docker-compose.prod.yml` | copié par la CI dans `~/diana/docker-compose.prod.yml` |
| `deploy/vps/diana/.env.example` | modèle pour `~/diana/.env` (créé à la main, jamais commité) |
| `/etc/nginx/sites-available/diana-frontend` | `diana.apoppe.com` → `localhost:3101` (sur le VPS, comme `logme-frontend`) |
| `/etc/nginx/sites-available/diana-backend` | `diana-backend.apoppe.com` → `localhost:3100` (sur le VPS, comme `logme-backend`) |

## Déploiement automatique
Chaque push sur `main` lance `.github/workflows/deploy.yml` :
1. construction et push des images `antoinepoppe/diana-backend` et `antoinepoppe/diana-frontend` (`VITE_API_URL=https://diana-backend.apoppe.com/api/v1`) ;
2. copie de `deploy/vps/diana` dans `~/diana` ;
3. `docker compose pull` + `up -d` dans `~/diana`.

Au démarrage, le backend joue les migrations TypeORM (`start.sh`).

---

## Mise en place initiale (une seule fois, avant le premier merge sur `main`)

### 1. Secrets GitHub (Settings → Secrets and variables → Actions)
`DOCKERHUB_USERNAME`, `DOCKERHUB_PASSWORD`, `SSH_HOST`, `SSH_USERNAME`, `SSH_KEY` — mêmes valeurs que le repo LogMe.

### 2. DNS
Enregistrements **A** `diana.apoppe.com` et `diana-backend.apoppe.com` → `146.59.158.219`. Vérifier : `dig +short diana.apoppe.com diana-backend.apoppe.com`.

### 3. Base de données (sur le VPS)
```bash
~/infra/create-app-db.sh diana diana_user     # laisser vide pour générer le mot de passe, le noter
```

### 4. Fichier d'environnement (sur le VPS)
```bash
mkdir -p ~/diana && cd ~/diana
nano .env          # reprendre deploy/vps/diana/.env.example
chmod 600 .env
```
- `MYSQL_PASSWORD` : celui de l'étape 3.
- `ACCESS_JWT_SECRET`, `REFRESH_JWT_SECRET`, `HEALTH_DATA_SECRET` : `openssl rand -base64 48`, une valeur différente pour chacun.

### 5. nginx + HTTPS (sur le VPS, une fois le DNS propagé)
Les configs `diana-frontend` et `diana-backend` (copiées sur le modèle LogMe) référencent des certificats : il faut les **obtenir avant d'activer les sites**, sinon `nginx -t` échoue.
```bash
sudo certbot certonly --nginx -d diana.apoppe.com
sudo certbot certonly --nginx -d diana-backend.apoppe.com
sudo ln -s /etc/nginx/sites-available/diana-frontend /etc/nginx/sites-enabled/
sudo ln -s /etc/nginx/sites-available/diana-backend  /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```
Renouvellement automatique : `certbot.timer` (déjà actif pour LogMe).

### 6. Premier déploiement
Merger la PR sur `main`, attendre la fin de la CI, puis vérifier (étape suivante).

---

## Vérifications
```bash
# Sur le VPS
docker compose -f ~/diana/docker-compose.prod.yml ps
docker compose -f ~/diana/docker-compose.prod.yml logs backend | grep -E "successfully started|ERROR"
ss -ltn | grep -E ':(3100|3101)\b'           # uniquement 127.0.0.1:…
```
```bash
# Depuis le poste de dev
curl -s -o /dev/null -w "%{http_code}\n" https://diana.apoppe.com                        # 200
curl -s -o /dev/null -w "%{http_code}\n" https://diana-backend.apoppe.com/api/v1/auth/me  # 401 (non connecté)
nc -zv -w3 146.59.158.219 3100; nc -zv -w3 146.59.158.219 3101               # timeout attendu
```
Puis créer le premier compte depuis l'écran d'inscription de https://diana.apoppe.com.

## Accès à la base
Via le tunnel SSH du VPS (voir LogMe) : `127.0.0.1:33066`, utilisateur `diana_user`, base `diana`.
