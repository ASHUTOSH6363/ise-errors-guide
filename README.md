Cisco ISE & Catalyst Errors — Interactive Guide

Overview

This lightweight static site documents common Cisco ISE message codes, troubleshooting steps, and packet-flow diagrams. It includes an interactive log simulator to filter and inspect example events.

Files

- index.html — Main page (interactive UI)
- styles.css — Light theme and layout
- script.js — Client-side logic: filters, logs, Mermaid rendering

Usage

1. Open `index.html` in your browser (double-click or serve via a static server).
2. Use the "Interactive Logs" section to filter by message code or search text.
3. Click "Details" on any log to view a quick payload summary.

Notes

- The page uses Mermaid for packet-flow diagrams. Diagrams render in modern browsers with network access to the Mermaid CDN.
- To deploy internally, host the files on any static webserver or copy into a web content directory.

Next steps (optional)

- Add more sample logs from your MnT export and map code counts to dashboards.
- Expand the troubleshooting section with runbook commands and CLI snippets.
