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
    recommendedProxySettings = true;
    # Keeps scripted apple voting slow: 2 votes/s per IP, short bursts allowed.
    appendHttpConfig = ''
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
      locations."/api/" = {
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
