# In Codex

The process, the references and the tools are the same. Three things differ: where the tools may run, how a command is written, and what the person sees.

## Run every `TL` command outside the sandbox

The tools draw in a headless browser, serve pages on `127.0.0.1`, fetch footage and keep things in `~/.throughline`. The sandbox stops all four. Allowing network and folders is not enough: on a Mac the browser still does not start in it.

- Ask to run `TL` commands outside the sandbox from the first one on, `TL doctor` included. Say why in one line.
- "Operation not permitted", `EPERM`, "Permission denied (1100)" or "Target page, context or browser has been closed" mean that the sandbox stopped a command, not that the tool is broken. Run the same command again outside it. Never draw, check or render the film in some other way instead.
- If the person does not allow it, stop and say what cannot be made without it.

## Write each command in full

Set the working directory of the command instead of using `cd`: the project for `doctor`, `setup`, `update`, `new` and `brand`, the film's folder for everything else (and for `brand brief`, `brand record` and `brand use ... --film`). Write the command itself out:

```
node /full/path/to/throughline/tools/tl.mjs frames work/look.jpg 1 2 3
```

No variable or function for `TL`, no `~`, no `cd ... &&`, no redirection, no pipe, one command at a time. Codex compares a command with what the person has allowed word by word from its start, so anything else asks them again.

If they are asked too often, show them "In Codex" in the [README](../README.md#in-codex-experimental): it has the rule that allows these tools for good, and says what that means. They add it, not you. Never write to `~/.codex` for them.

## What the person sees

- **No button, no side panel.** Leave out whatever these pages say about them. Settings are `TL brand` and `TL habits`, in the chat; the library is `TL library open`, in their browser.
- **You say where the film is.** At the end of each step say in one line which of the eleven is done and which comes next.
- **The preview is a file.** Give its full path and say that a double click opens it. **Send to Codex** in it copies their changes; they paste them into the chat. Save the JSON at the end of that message as `work/asked.json` in the film's folder, then `TL change`.
- **Look at pictures yourself.** Open every still you make with your image tool, at full size. A still that you have only written to disk has not been checked.
- **`TL final` is long.** If it is cut off, run the same command again: finished frames are kept.
