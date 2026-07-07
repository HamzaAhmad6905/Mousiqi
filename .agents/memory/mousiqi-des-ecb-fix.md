---
name: JioSaavn DES-ECB decryption on Node 24
description: Node 24 / OpenSSL 3 dropped DES-ECB support — use crypto-js instead of node:crypto createDecipheriv
---

Node 24 ships with OpenSSL 3 which removed legacy DES-ECB cipher support. Calling `createDecipheriv("des-ecb", ...)` throws `ERR_OSSL_EVP_UNSUPPORTED`.

**Fix:** use `crypto-js` (pure-JS) for DES-ECB instead:
```ts
import CryptoJS from "crypto-js";
const key = CryptoJS.enc.Utf8.parse("38346591");
const ciphertext = CryptoJS.enc.Base64.parse(enc);
const params = CryptoJS.lib.CipherParams.create({ ciphertext });
const decrypted = CryptoJS.DES.decrypt(params, key, {
  mode: CryptoJS.mode.ECB,
  padding: CryptoJS.pad.NoPadding,
});
return decrypted.toString(CryptoJS.enc.Utf8).replace(/\0+$/g, "").trim();
```

**Why:** JioSaavn uses DES-ECB with 8-byte key `38346591` to encrypt audio CDN URLs. The encryption predates modern OpenSSL 3 restrictions.

**How to apply:** Any time JioSaavn audio URL decryption is touched in `artifacts/api-server/src/routes/music.ts`, use `crypto-js`, never `node:crypto` DES.
