#!/bin/sh
# Issues or renews the certificate for athena.seanstudio.site and reloads nginx when it changed.
# Installed as /usr/local/sbin/athena-cert, run daily by /etc/cron.d/athena-cert.
# Extra arguments go to certbot, e.g. --dry-run.
set -eu
d=athena.seanstudio.site
certs=/opt/nginx/certs
mkdir -p "$certs/acme" /opt/certbot

docker run --rm -v /opt/certbot:/etc/letsencrypt -v "$certs/acme:/var/www" certbot/certbot certonly \
  --webroot -w /var/www -d "$d" --keep-until-expiring --non-interactive --agree-tos \
  --register-unsafely-without-email "$@"

live=/opt/certbot/live/$d
[ -f "$live/fullchain.pem" ] || exit 0
cmp -s "$live/fullchain.pem" "$certs/$d.pem" && exit 0
install -m 644 "$live/fullchain.pem" "$certs/$d.pem"
install -m 600 "$live/privkey.pem" "$certs/$d.key"
docker exec nginx-nginx-1 nginx -t
docker exec nginx-nginx-1 nginx -s reload
