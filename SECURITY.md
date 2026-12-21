# Security

Throughline runs on your own computer. It reads the film folder you work in, opens local files in a headless browser
and writes pictures, sound and video back into that folder.

It uses the network only when you ask for something that lives there: `tl setup` installs packages and, if you have no
browser, a headless Chromium; the first cut-out without macOS Vision downloads its model from the model's own release
page; `tl posters` reads public thumbnails. A finished preview loads nothing from the network, and `tl play` checks that.

To report a vulnerability, use **Report a vulnerability** under this repository's Security tab.
Please do not open a public issue for it.
