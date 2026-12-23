---
title: OpenID Connect
description: Configure OpenID Connect settings.
sidebar_position: 2.5
---

# OpenID Connect

Seerr supports OpenID Connect (OIDC) for authentication and authorization. 

:::tip

Development is ongoing for a settings interface to configure OpenID Connect support in Seerr. In the meantime, configuration must be done by manually updating the settings in `settings.json`.

:::
To begin setting up OpenID Connect, make the following updates:

```diff title="settings.json"
 {
   ...
-  "oidcLogin": false,
+  "oidcLogin": true,
   ...
   "oidc": {
-    "providers": []
+    "providers": [
+      {
+        "slug": "example",
+        "name": "Example",
+        "issuerUrl": "https://example.com",
+        "clientId": "seerr",
+        "clientSecret": "SUPER_SECRET_STRING",
+        "logo": "https://example.com/logo.png",
+        "newUserLogin": true
+      }
+    ]
   }
   ...
 }
```

## Configuration Options

### Provider Slug (`slug`)

Unique identifier for the provider. This should not be changed after initial setup. 

### Provider Name (`name`)

Name of the provider which appears on the login screen.

### Logo (`logo`)

The logo to display for the provider. Should be a URL or base64 encoded image.

### Issuer URL (`issuerUrl`)
The base URL of the identity provider's OpenID Connect endpoint

### Client ID (`clientId`)

The Client ID assigned to Seerr

### Client Secret (`clientSecret`)

The Client Secret assigned to Seerr

### Scopes (`scopes`)

Space-separated list of scopes to request from the provider

### Required Claims (`requiredClaims`)

Space-separated list of boolean claims that are required to log in

### Allow New Users (`newUserLogin`)

Create accounts for new users logging in with this provider

## Provider Setup

Most OpenID Connect providers follow the same basic setup pattern:

1. **Create a new client/application** in your identity provider using the OAuth 2.0 / OpenID Connect protocol.
2. **Set the client type to confidential** (as opposed to public) so that a client secret is issued.
3. **Add redirect URIs** pointing to your Seerr instance. At minimum, allow:
   - `https://<your-seerr-url>/login`
   - `https://<your-seerr-url>/profile/settings/linked-accounts`
4. **Copy the Client ID and Client Secret** from your provider and enter them in Seerr's provider configuration.
5. **Set the Issuer URL** to the base URL of your provider's OpenID Connect discovery endpoint. Most providers publish a `/.well-known/openid-configuration` document — the Issuer URL is the part before that path.

The default scopes (`openid profile email`) are sufficient for most providers. Only adjust scopes or required claims if your provider requires it.

## Provider Guides

### Authentik

This guide assumes you already have a running Authentik instance. In the Authentik admin interface:

1. **Create the provider.** Go to **Applications → Providers → Create** and select **OAuth2/OpenID Provider**.
   - **Name**: `Seerr` (or any name you prefer).
   - **Client type**: `Confidential`.
   - **Client ID**: `seerr` (or keep the auto-generated value).
   - **Client secret**: copy the generated value (you can regenerate it if needed).
   - **Authorization flow**: leave the default provider authorization flow.
   - **Advanced protocol settings**: choose a **Signing Key** (certificate), and make sure the `openid`, `email`, and `profile` scope mappings are selected.
   - **Redirect URIs**: add the following two URIs with **Strict** matching:
     - `https://<your-seerr-url>/login`
     - `https://<your-seerr-url>/profile/settings/linked-accounts`

2. **Create the application.** Go to **Applications → Create**.
   - **Name**: `Seerr`.
   - **Slug**: `seerr`.
   - **Provider**: select the provider you just created.

   The Issuer URL for Seerr is `https://<authentik-url>/application/o/<application-slug>/` — note the trailing slash. With the slug above, that is `https://<authentik-url>/application/o/seerr/`.

3. **(Optional) Restrict who can sign in.** Open the application and use its **Policy / Group / User Bindings** tab to bind a group (for example, your Jellyfin/Media Server Users group). Authentik's authorization flow will then only allow members of those bindings to sign in.

4. **Configure Seerr.** Add a provider entry to `settings.json` using the Client ID, Client Secret, and Issuer URL from above, and set `"newUserLogin": true` if you want accounts to be created automatically for new users. Existing Seerr accounts can be linked to their Authentik login under **User Settings → Linked Accounts** (this uses the `/profile/settings/linked-accounts` redirect URI).
