# Déploiement VPS – Diana

## Architecture

```
Internet ──443──▶ nginx (natif, certbot) ── diana.apoppe.com
                   ├─ /api/  → 127.0.0.1:3100 → conteneur diana backend ──┐ réseau Docker « shared-db »
                   └─ /      → 127.0.0.1:3101 → conteneur diana frontend   ▼
                                                     conteneur mysql (stack infra du VPS, partagée avec LogMe)
```

- Front et API sur **le même domaine** : pas de CORS inter-domaines, cookies `secure` + `sameSite=strict` en production.
- Le backend utilise le **MySQL mutualisé** (stack `~/infra`, voir le repo LogMe `deploy/vps/infra`) : hôte `mysql`, base `diana`, utilisateur `diana_user`.
- Ports publiés **uniquement sur `127.0.0.1`** : rien n'est joignable depuis Internet hors nginx.
- La base est incluse automatiquement dans la sauvegarde quotidienne (`~/infra/backup.sh`).

| Fichier du repo | Destination sur le VPS |
|---|---|
| `deploy/vps/diana/docker-compose.prod.yml` | `~/diana/docker-compose.prod.yml` (copié par la CI) |
| `deploy/vps/diana/.env.example` | modèle pour `~/diana/.env` (créé à la main, jamais commité) |
| `deploy/vps/nginx/diana.conf` | `/etc/nginx/sites-available/diana` |

## Déploiement automatique
Chaque push sur `main` lance `.github/workflows/deploy.yml` :
1. construction et push des images `antoinepoppe/diana-backend` et `antoinepoppe/diana-frontend` (`VITE_API_URL=/api/v1`) ;
2. copie de `deploy/vps/diana` dans `~/diana` ;
3. `docker compose pull` + `up -d` dans `~/diana`.

Au démarrage, le backend joue les migrations TypeORM (`start.sh`).

---

## Mise en place initiale (une seule fois, avant le premier merge sur `main`)

### 1. Secrets GitHub (Settings → Secrets and variables → Actions)
`DOCKERHUB_USERNAME`, `DOCKERHUB_PASSWORD`, `SSH_HOST`, `SSH_USERNAME`, `SSH_KEY` — mêmes valeurs que le repo LogMe.

### 2. DNS
Enregistrement **A** `diana.apoppe.com` → `146.59.158.219`. Vérifier : `dig +short diana.apoppe.com`.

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
Copier `deploy/vps/nginx/diana.conf` (depuis le poste de dev) :
```bash
scp -i ~/.ssh/perso deploy/vps/nginx/diana.conf antoine@146.59.158.219:~/diana.conf
```
Puis sur le VPS :
```bash
sudo mv ~/diana.conf /etc/nginx/sites-available/diana
sudo ln -s /etc/nginx/sites-available/diana /etc/nginx/sites-enabled/diana
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d diana.apoppe.com     # choisir la redirection HTTP → HTTPS
```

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
curl -s -o /dev/null -w "%{http_code}\n" https://diana.apoppe.com            # 200
nc -zv -w3 146.59.158.219 3100; nc -zv -w3 146.59.158.219 3101               # timeout attendu
```
Puis créer le premier compte depuis l'écran d'inscription de https://diana.apoppe.com.

## Accès à la base
Via le tunnel SSH du VPS (voir LogMe) : `127.0.0.1:33066`, utilisateur `diana_user`, base `diana`.
