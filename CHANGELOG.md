# Changelog

Versions follow [semantic versioning](https://semver.org). Before 1.0 a minor version may change how things work.

## 0.1.0

The first version.

- A site in Arabic and English with lessons, a builder, a studio, a prompt lab, a key doctor and stories from real apps.
- Ready apps that run in demo mode without a key and can be downloaded as one HTML file.
- `warsha-core`: a one-file library that moves on when a free model refuses, reads streams, checks JSON, and explains errors in both languages.
- `create-warsha-app`: a command line tool that makes an app in a folder or in one file.
- `deploy/`: two small servers, for Node and for Cloudflare Workers, that keep a key secret and limit how it is used.
