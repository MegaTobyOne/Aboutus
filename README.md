# Aboutus

Aboutus is a team guessing game. This local prototype opens on a full-screen check-in. Enter a display name and a fact, choose an avatar, then select **Start matching** to play with three sample teammates. Results appear on the matching board as per-fact counts, highest first, and include three simulated ballots. The prototype does not connect players across browsers or save entries after a reload.

Drag names from the roster onto facts, or select a name and activate a fact's slot by tapping, clicking, or using the keyboard. Drag a placed name to move it to an empty slot or swap two names. You can also select a filled slot to return its name to the roster. Matches stay editable until you select **Finalise and see group results**.

## Run and debug locally

Use Node.js 22 or newer and open this folder in VS Code. No dependencies need to be installed.

1. In **Run and Debug**, select **Aboutus: Start local demo** and press **F5**. VS Code starts the server and opens the page in your default browser.
2. Set Safari as your default browser, or open <http://127.0.0.1:4173> in Safari after the server starts. Use Safari's Web Inspector for browser JavaScript breakpoints; VS Code's Node debugger handles the local server.
3. Use **Aboutus: Debug scoring tests** to step through the scoring tests in VS Code. Stop the local demo with **Shift+F5** when finished.

From a terminal, run the demo or tests with:

```sh
node server.mjs
node --test
node --test --test-name-pattern="ranks facts" test/scoring.test.mjs
```

The demo serves the files in [public/](./public/) over loopback. Browser checks can use the workspace [Playwright MCP configuration](./.vscode/mcp.json), which uses WebKit rather than Safari itself.
