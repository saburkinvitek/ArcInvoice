#!/usr/bin/env bash
set -euo pipefail

DOMAIN="arcinvoiceapp.xyz"
WWW_DOMAIN="www.arcinvoiceapp.xyz"
SERVER_IP="109.206.243.135"
CRON_FILE="/etc/cron.d/arcinvoice-certbot-bootstrap"

has_expected_dns() {
  local host="$1"
  dig +short "$host" A | grep -qx "$SERVER_IP"
}

if [[ -f "/etc/letsencrypt/live/$DOMAIN/fullchain.pem" ]]; then
  rm -f "$CRON_FILE"
  exit 0
fi

if ! has_expected_dns "$DOMAIN" || ! has_expected_dns "$WWW_DOMAIN"; then
  echo "Waiting for DNS: $DOMAIN and $WWW_DOMAIN must resolve to $SERVER_IP"
  exit 0
fi

certbot --nginx \
  --non-interactive \
  --agree-tos \
  --register-unsafely-without-email \
  --redirect \
  -d "$DOMAIN" \
  -d "$WWW_DOMAIN"

rm -f "$CRON_FILE"
