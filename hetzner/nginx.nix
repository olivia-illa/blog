{ ... }:
let
  domain = "oliviailla.blog";
  # GoatCounter dashboard and counting endpoint; must match `goatcounter:`
  # in the blog's _config.yml.
  statsDomain = "stats.oliviailla.blog";
  applesPort = 8090;
  goatcounterPort = 8081;
in
{
  # The blog's own module clones github.com/olivia-illa/blog, builds it with
  # Jekyll on a timer and points /var/lib/making-utter-sense/current at the
  # newest build. We serve that with nginx instead of the module's Caddy.
  services.making-utter-sense = {
    enable = true;
    inherit domain;
    caddy = false;
    apples = {
      enable = true;
      port = applesPort;
    };
  };

  # Page view stats. Create the site and the login on first visit to the
  # stats domain (or with `goatcounter db create site`).
  services.goatcounter = {
    enable = true;
    port = goatcounterPort;
    proxy = true;
  };

  services.nginx = {
    enable = true;
    recommendedGzipSettings = true;
    recommendedOptimisation = true;
    recommendedTlsSettings = true;
    serverTokens = false;
    # Keeps scripted apple voting slow: 2 votes/s per IP, short bursts allowed.
    appendHttpConfig = ''
      # This is the public edge. Replace client-supplied forwarding headers.
      proxy_http_version 1.1;
      proxy_set_header Connection "";
      proxy_set_header Host $host;
      proxy_set_header X-Real-IP $remote_addr;
      proxy_set_header X-Forwarded-For $remote_addr;
      proxy_set_header X-Forwarded-Proto $scheme;
      proxy_set_header X-Forwarded-Host $host;
      proxy_set_header Forwarded "";
      add_header X-Content-Type-Options nosniff always;
      add_header X-Frame-Options SAMEORIGIN always;
      add_header Referrer-Policy strict-origin-when-cross-origin always;
      add_header Strict-Transport-Security "max-age=2592000" always;

      limit_req_zone $binary_remote_addr zone=apples:10m rate=2r/s;
      limit_req_status 429;
    '';
    # Requests for the bare IP or unknown names: refuse the TLS handshake
    # (so no certificate reveals the hosted domains) and drop plain HTTP.
    virtualHosts."_" = {
      default = true;
      rejectSSL = true;
      extraConfig = "return 444;";
    };

    # Add serverAliases = [ "www.${domain}" ] once www has a DNS record
    # pointing here; the certificate request fails for names that don't.
    virtualHosts.${domain} = {
      root = "/var/lib/making-utter-sense/current";
      enableACME = true;
      forceSSL = true;
      # Allow the atomic current link, but never follow links inside a release.
      locations."/".extraConfig = ''
        disable_symlinks on from=$document_root;
      '';
      locations."~ (^|/)\\.".return = "404";
      locations."~ ^/(AGENTS\\.md|README\\.md|MUSIC\\.md|preview\\.sh)$".return = "404";
      locations."/api/".return = "404";
      locations."= /api/apples" = {
        proxyPass = "http://127.0.0.1:${toString applesPort}";
        extraConfig = ''
          limit_req zone=apples burst=20 nodelay;
          client_max_body_size 4k;
        '';
      };
    };

    virtualHosts.${statsDomain} = {
      enableACME = true;
      forceSSL = true;
      locations."/".proxyPass = "http://127.0.0.1:${toString goatcounterPort}";
    };
  };

  security.acme.acceptTerms = true;

  networking.firewall.allowedTCPPorts = [ 80 443 ];
}
