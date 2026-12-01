# five-bays-channel-setup

Client-facing setup guide for Five Bays Insurance Agency: creating the ChatGPT Ads
and Spotify Ads accounts, inviting Scalero, and installing the conversion pixels.

Live: https://five-bays-channel-setup.vercel.app/?key=<token>

## Access

`middleware.js` is a Vercel Routing Middleware token gate. Only the SHA-256 of the
token is stored here. A valid `?key=` sets a 60-day cookie and redirects to strip the
key from the address bar; anything else gets a 404.

To rotate the token: replace `TOKEN_SHA256` with the SHA-256 of the new token and push.

Deploy via Git only. Vercel Drop uploads skip the build step, which leaves
`middleware.js` served as a static file and the page open.
