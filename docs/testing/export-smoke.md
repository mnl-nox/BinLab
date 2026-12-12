# Export smoke tests — Web and Tauri

## Automated coverage

The Web test suite covers:
- JSON project serialization and parsing (project.test.ts): round-trip, schema version, malformed JSON, invalid IDs, dangling references, invalid pins, multiple drivers, invalid logic values and the 1 MiB limit.
- SVG rendering (svg.test.ts): XML/SVG document structure, dimensions, component/wire rendering, evaluated signal labels, active-wire styling and rejection of invalid canvas dimensions.

Run:

```bash
cd apps/web
npm ci
npm test
npm run build
```

## Browser smoke test

Run npm run dev or serve the production build with npm run preview in Chromium.

- [ ] Create an AND circuit with two inputs and one output.
- [ ] Export project; confirm the filename ends in .binlab.json.
- [ ] Import the exported project; confirm components, coordinates, values and wires are preserved.
- [ ] Import a legacy .json project and confirm backward-compatible parsing.
- [ ] Import malformed JSON and a file larger than 1 MiB; confirm a visible error and that the current circuit is not replaced.
- [ ] Export SVG; open it in a browser and verify title, nodes, wires, dimensions and labels.
- [ ] Export PNG; open it in an image viewer and verify dimensions and legibility.
- [ ] Test a circuit with the maximum supported canvas dimensions; verify PNG export is bounded to 4096 px per dimension.
- [ ] Repeat exports after toggling input values and after moving nodes; confirm the exported diagram reflects the current state.
- [ ] Verify object URLs are revoked and repeated exports do not accumulate visible downloads or console errors.

## Tauri WebView smoke test

Build and launch the desktop app in a graphical Linux session. Repeat the browser export/import tests and additionally verify:
- [ ] The WebView Content Security Policy permits the SVG data URI used by PNG export.
- [ ] File downloads are delivered to the desktop browser's download destination.
- [ ] Import file picker works and accepts both .binlab.json and .json.
- [ ] Export works without network access.
- [ ] No WebKit console errors, blank canvas or unhandled promise rejection occurs.

## Release evidence

Attach browser version, distro/version, desktop environment, WebView/WebKitGTK version, test result and screenshots/logs to the release report. Automated string tests do not replace visual verification of PNG rasterization or desktop file dialogs.