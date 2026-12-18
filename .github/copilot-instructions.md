# Aboutus

## Project direction

- Aboutus is a browser-based guessing game for teams. The goal is to spark positive, respectful conversation by having people match personal facts to the teammates who shared them. Use [draft.md](../draft.md) as the product brief.
- Develop and test locally first. Hosting and deployment decisions are deferred.
- Design the game for modern browsers and for groups that may display it on a shared screen. Keep facts, matching choices, and results readable in that setting.
- Use Safari for manual checks. The [workspace Playwright MCP configuration](../.vscode/mcp.json) uses Playwright's WebKit browser for automated checks; it does not launch Safari itself.

## Local prototype

- The current demo is a single-browser round with sample teammates, not a shared room. The Node server only serves static assets over loopback; the round lives in browser memory. Keep the simulated ballots clearly labeled.
- See [README.md](../README.md) for VS Code launch configurations and terminal commands, including how to run a single scoring test.

## Game flow and round rules

1. Participants join via a shareable link, enter a display name and one fact, and choose or upload an avatar. Starting the round does not require a separate agreement checkbox.
2. When the round starts, lock each participant's fact until the round ends. Show the facts for matching without revealing who submitted them. Each name can be assigned to only one fact, and guesses remain editable until the player finalises them. Keep the default pace relaxed; a timer is optional.
3. After the round, rank the same facts by the number of people who matched them correctly. Show counts without naming players or exposing individual guesses. Frame missed matches as opportunities to learn about teammates.

When implementing scoring or tests, account for players knowing their own fact. Do not assume every correct match reflects knowledge of another teammate.
