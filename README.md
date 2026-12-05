# ChessInsights.ai translations

Community translations for the [ChessInsights.ai](https://chess-insights.app)
browser extension and desktop reader. This repository contains translations and
contribution tooling only, not the application source code or website translations.

## Contribute

1. Fork this repository and create a branch.
2. Edit `pl.json` to improve extension Polish or `desktop/pl.json` for the
   desktop reader. To add a language, copy the corresponding English catalog
   (`en.json` or `desktop/en.json`) to a new locale filename such as `de.json`.
3. Translate each `message` value. Keep the message keys unchanged.
4. Run `bun run validate` (Bun 1.4.2 or newer).
5. Create the commit with `bun run commit` (see below).
6. Open a pull request describing the language and changes.

English (`en.json` and `desktop/en.json`) is the source of truth for each
catalog. Each locale within a catalog must have the same keys. Desktop-only
messages live in `desktop/` so they do not inflate extension translation
coverage or ship in the extension.
Keep placeholders such as `$1` and `$NAME$`, any placeholder definitions, URLs,
and markup intact. Do not translate product names such as ChessInsights.ai,
Lichess, or Chess.com. Prefer clear, concise wording that fits buttons and menus.

Example:

```json
{
  "analyze": {
    "message": "Analyze"
  }
}
```

You can edit files directly on GitHub; the validation workflow checks pull
requests without needing access to the extension's private repository.
Only maintainers should add, remove, or rename source keys to match app changes.

## Commit messages

This repository uses [Commitizen](https://github.com/commitizen/cz-cli) with the
[Conventional Commits](https://www.conventionalcommits.org/) adapter so pull
requests get a consistent, readable title and history.

```sh
bun install
bun run commit
```

`bun run commit` prompts for the change type, scope, short description, and
optional body instead of opening `git commit` directly. For example:

```text
feat(pl): add translations for game and course links
```

Typical change types are `feat` for new translations or keys, `fix` for wording
corrections, and `docs` or `chore` for tooling and documentation changes.

## Releases and integration

The extension consumes a pinned commit of this repository as a Git submodule.
The desktop reader imports only `desktop/*.json` from that same pinned commit;
it does not import the validation scripts or extension messages. Merged
translations appear in a future app release after maintainers update that pin;
they are not downloaded at runtime.

## License

MIT — see [LICENSE](LICENSE). Contributions are provided under the same license.
This license covers this repository only, not the extension or its other assets.
