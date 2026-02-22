# Server Setup — pehs.dk

Dokument over serveropsætning, Docker-infrastruktur og nginx-konfiguration for Hetzner-serveren der hoster alle pehs.dk-projekter.

---

## Server

| Egenskab       | Værdi                          |
|----------------|-------------------------------|
| Udbyder        | Hetzner                        |
| IP             | `37.27.218.143`                |
| Hostname       | `Ubuntu1`                      |
| OS             | Ubuntu 24.04.3 LTS (Noble)     |
| Kernel         | `6.8.0-100-generic x86_64`     |
| RAM            | 3,7 GB (1,4 GB i brug)         |
| Disk           | 38 GB (13 GB brugt, 35%)       |
| Swap           | Ingen                          |
| SSH-bruger     | `erik`                         |

---

## Overordnet arkitektur

```
Internet (port 80/443)
        │
        ▼
┌─────────────────────────┐
│   nginx-proxy           │  Docker container: nginx:alpine
│   /home/erik/nginx-proxy│  Lytter på 80 + 443
│                         │  TLS-terminering via Let's Encrypt
└────────────┬────────────┘
             │ Proxy-pass via Docker-netværk (container hostname)
             │
     ┌───────┴────────────────────────────────────────┐
     │                                                │
     ▼               ▼              ▼        ...      ▼
nanna-spil      guitar-app     madplan            indmeldelse
(nginx:alpine)  (Node/app)    (Python/uvicorn)   (Python/uvicorn)
```

Al indgående trafik rammer **nginx-proxy** som terminerer TLS og sender requesten videre til den rigtige container via Docker's interne netværk. Hvert projekt har sit eget Docker-netværk — nginx-proxy er koblet til alle relevante netværk.

---

## nginx-proxy

**Placering:** `/home/erik/nginx-proxy/`

**Filer:**
```
nginx-proxy/
├── docker-compose.yml
├── nginx.conf                        ← aktiv konfiguration
├── nginx.conf.bak                    ← seneste backup
├── nginx.conf.bak.20260216-202045    ← automatisk backup
├── nginx.conf.bak.20260216-202955
├── nginx.conf.bak.20260216-203332
├── nginx.conf.new                    ← evt. kladde
└── certbot/
    ├── conf/                         ← Let's Encrypt certifikater
    └── www/                          ← ACME challenge webroot
```

### docker-compose.yml

```yaml
services:
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
      - ./certbot/conf:/etc/letsencrypt:ro
      - ./certbot/www:/var/www/certbot:ro
    networks:
      - guitar-net
      - genesys-net
      - football-net
      - indmeldelse-net
      - ttt-net
      - madplan-net
    restart: unless-stopped

  certbot:
    image: certbot/certbot
    volumes:
      - ./certbot/conf:/etc/letsencrypt
      - ./certbot/www:/var/www/certbot
```

> ⚠️ **OBS:** `nanna-spil_default` er **ikke** i docker-compose.yml's `networks`-sektion. nginx er koblet til det netværk manuelt via `docker network connect`. Det betyder at forbindelsen tabes ved `docker compose down/up` på nginx-proxy. Se afsnittet [Kendte issues](#kendte-issues).

### nginx.conf — domæne-oversigt

| Domæne                  | Protocol | Backend container                          |
|-------------------------|----------|--------------------------------------------|
| `nanna.pehs.dk`         | HTTPS    | `nanna-spil-nanna-spil-1:80`               |
| `guitar.pehs.dk`        | HTTPS    | `guitar-app-guitar-app-1:8080`             |
| `g-admin.pehs.dk`       | HTTPS    | `genesys-datatable-admin-frontend-1:80` + `/api/` → `backend-1:8000` |
| `indmeldelse.pehs.dk`   | HTTPS    | `indmeldelse-indmeldelse-1:8000`           |
| `ttt.pehs.dk`           | HTTPS    | `tale-til-tekst-frontend-1:80` + `/api/` → `backend-1:8000` |
| `madplan.pehs.dk`       | HTTPS    | `madplan:8000`                             |
| `oskar.pehs.dk`         | HTTPS    | `football-training:3000`                   |
| Alle andre              | HTTP/S   | `444` (connection close — bloker scannere) |

HTTP → HTTPS redirect er aktiv for alle kendte domæner.

### TLS / Let's Encrypt

Certifikater ligger i `certbot/conf/live/<domæne>/`. Certbot kører som container og fornyer via ACME HTTP-01 challenge på `/.well-known/acme-challenge/` (serveret fra `certbot/www/`).

**Forny manuelt:**
```bash
cd /home/erik/nginx-proxy
docker compose run --rm certbot renew
docker compose exec nginx nginx -s reload
```

---

## Kørende containers

```
CONTAINER                             IMAGE                              PORTE (host→container)
─────────────────────────────────────────────────────────────────────────────────────
nginx-proxy-nginx-1                   nginx:alpine                       0.0.0.0:80→80, 0.0.0.0:443→443
nanna-spil-nanna-spil-1               nanna-spil-nanna-spil (bygget)     0.0.0.0:8080→80
madplan                               madplan-web (bygget)               127.0.0.1:8000→8000
tale-til-tekst-frontend-1             tale-til-tekst-frontend (bygget)   (intern)
tale-til-tekst-backend-1              tale-til-tekst-backend (bygget)    (intern)
genesys-datatable-admin-frontend-1    genesys-datatable-admin-frontend   (intern)
genesys-datatable-admin-backend-1     genesys-datatable-admin-backend    (intern)
indmeldelse-indmeldelse-1             indmeldelse-indmeldelse (bygget)   (intern)
football-training                     football-app (bygget)              127.0.0.1:3000→3000
guitar-app-guitar-app-1               guitar-app-guitar-app (bygget)     8080/tcp (intern)
```

---

## Docker-netværk

Hvert projekt har sit eget bridge-netværk. nginx-proxy kobles til alle netværk den skal proxy til.

```
NETVÆRK                          SUBNET         CONTAINERS
──────────────────────────────────────────────────────────────────────
nanna-spil_default               172.21.0.0/16  nanna-spil-nanna-spil-1 (.2)
                                                nginx-proxy-nginx-1 (.3) ⚠️ manuelt koblet
football_default                 172.22.0.0/16  football-training (.2), nginx-proxy (.3)
genesys-datatable-admin_default  172.18.0.0/16  frontend (.3), backend (.2), nginx-proxy (.4)
guitar-app_default               172.19.0.0/16  guitar-app (.2), nginx-proxy (.3)
indmeldelse_default              172.24.0.0/16  indmeldelse (.2), nginx-proxy (.3)
madplan_default                  172.26.0.0/16  madplan (.2), nginx-proxy (.3)
tale-til-tekst_default           172.25.0.0/16  frontend (.3), backend (.2), nginx-proxy (.4)
nginx-proxy_default              172.20.0.0/16  (nginx's eget standardnetværk)
```

---

## Projekter

### nanna-spil — `nanna.pehs.dk`

| Egenskab    | Værdi                                    |
|-------------|------------------------------------------|
| Placering   | `/opt/nanna-spil/`                       |
| Ejer        | `erik:erik` (tidligere `root:root`)      |
| GitHub      | `https://github.com/Helvard/Nanna_spil` |
| Port (host) | `8080` (nginx-proxy bruger intern :80)   |
| Stack       | Static HTML/CSS/JS serveret via nginx    |

**Dockerfile** — multi-stage build:
1. `node:18-alpine` kopierer filer og evt. npm-pakker
2. `nginx:alpine` serverer filerne statisk

**Deploy-procedure:**
```bash
ssh erik@37.27.218.143
git -C /opt/nanna-spil pull origin main
cd /opt/nanna-spil && docker compose build && docker compose up -d
# Genkobl proxy-netværket (nødvendigt pga. kendte issue):
docker network connect nanna-spil_default nginx-proxy-nginx-1
docker exec nginx-proxy-nginx-1 nginx -s reload
```

---

### guitar-app — `guitar.pehs.dk`

| Egenskab  | Værdi                          |
|-----------|-------------------------------|
| Placering | `/home/erik/guitar-app/`       |
| Stack     | Custom app, port 8080 intern   |

---

### g-admin / genesys-datatable-admin — `g-admin.pehs.dk`

| Egenskab  | Værdi                                          |
|-----------|------------------------------------------------|
| Placering | (ikke i `/home/erik/` — sandsynligvis `/opt/`) |
| Stack     | Frontend (nginx) + Backend (Python/uvicorn)    |
| CSP       | Tillader framing fra Genesys Cloud-domæner     |

---

### indmeldelse — `indmeldelse.pehs.dk`

| Egenskab  | Værdi                          |
|-----------|-------------------------------|
| Placering | `/home/erik/indmeldelse/`      |
| Stack     | Python/uvicorn, port 8000      |
| Upload    | `client_max_body_size 50M`     |

---

### tale-til-tekst — `ttt.pehs.dk`

| Egenskab  | Værdi                                       |
|-----------|---------------------------------------------|
| Placering | `/home/erik/tale-til-tekst/`                |
| Stack     | Frontend (nginx) + Backend (Python/uvicorn) |

---

### madplan — `madplan.pehs.dk`

| Egenskab  | Værdi                     |
|-----------|--------------------------|
| Placering | `/home/erik/madplan/`     |
| Stack     | Python/uvicorn, port 8000 |

---

### football / oskar — `oskar.pehs.dk`

| Egenskab  | Værdi                     |
|-----------|--------------------------|
| Placering | `/home/erik/football/`    |
| Stack     | Node.js, port 3000        |

---

## Nyttige kommandoer

```bash
# Se alle kørende containers
docker ps

# Se logs for en container
docker logs <container-navn> --tail 50

# Reload nginx (uden nedetid)
docker exec nginx-proxy-nginx-1 nginx -s reload

# Se hvilke netværk nginx er koblet til
docker inspect nginx-proxy-nginx-1 --format '{{json .NetworkSettings.Networks}}' | python3 -m json.tool | grep -E '"[a-z]|Network'

# Tjek en specifik container er tilgængelig fra nginx
docker exec nginx-proxy-nginx-1 curl -s -o /dev/null -w "%{http_code}" http://<container-navn>:<port>/

# Forny TLS-certifikater
cd /home/erik/nginx-proxy && docker compose run --rm certbot renew && docker compose exec nginx nginx -s reload
```

---

## Kendte issues

### 1. `nanna-spil_default` mangler i nginx-proxy docker-compose.yml

**Problem:** `nanna-spil` er ikke listet under `networks:` i `/home/erik/nginx-proxy/docker-compose.yml`. nginx er koblet til netværket manuelt med:
```bash
docker network connect nanna-spil_default nginx-proxy-nginx-1
```
Denne kobling tabes hvis nginx-proxy genstartes via `docker compose down && docker compose up`.

**Fix:** Tilføj følgende til `/home/erik/nginx-proxy/docker-compose.yml`:

```yaml
# Under services.nginx.networks:
      - nanna-net

# Under networks: (øverste niveau)
  nanna-net:
    name: nanna-spil_default
    external: true
```

### 2. nanna-spil placeret i `/opt/` ikke `/home/erik/`

Alle andre projekter ligger i `/home/erik/<projekt>/`. `nanna-spil` ligger i `/opt/nanna-spil/` og ejedes tidligere af `root`. Ejerskab er nu ændret til `erik:erik`.

### 3. Ingen swap

Serveren har 0 swap. Ved spikes i hukommelsesforbrug kan OOM-killer afbryde containers. Overvej at tilføje en swap-fil:
```bash
sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile
sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

---

## Tilføj nyt projekt (opskrift)

1. Opret projektmappe og `docker-compose.yml` i `/home/erik/<projekt>/`
2. Byg og start container: `docker compose up -d`
3. Tilføj netværket til nginx-proxy's `docker-compose.yml`:
   ```yaml
   # services.nginx.networks:
         - <projekt>-net
   # networks:
     <projekt>-net:
       name: <projekt>_default
       external: true
   ```
4. Tilføj `server`-blok i `nginx.conf` med `proxy_pass http://<container-navn>:<port>`
5. Hent TLS-certifikat:
   ```bash
   docker compose run --rm certbot certonly --webroot -w /var/www/certbot -d <domæne>
   ```
6. Reload nginx: `docker exec nginx-proxy-nginx-1 nginx -s reload`
