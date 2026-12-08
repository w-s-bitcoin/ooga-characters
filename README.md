# My Oogas

My characters for [Ooga Booga Land](https://oogabooga.land), kept to the island's character repository standard
(`docs/character-repos.md` in [OogaBoogaX/oogaboogaland](https://github.com/OogaBoogaX/oogaboogaland)).

## Layout

```
ooga.json                         the one character this repository holds: your own Ooga
characters/<handle>/character.json  the baked character: the only file the island reads
characters/<handle>/src/            what it is built from (read by people, never by the island)
```

The island reads this repository at its default branch's head commit, checks every `character.json` with its
validator and shows the result. Nothing here is run by the island or by anyone's browser: a baked character is plain
data (meshes, colours, look fields, voice lines and switches from a fixed list).

## Changing a character

1. Edit `characters/<handle>/src/<handle>.js` (the same file format as the island's `src/characters/`).
2. Copy it into a checkout of oogaboogaland's `src/characters/`, run `npm run build`, then
   `npm run character:bake -- <handle> <path to this repository>/characters/<handle>/character.json`.
   Remove the copy afterwards.
3. Commit and push. The bake tool already ran the island's validator; the island runs it again when it reads this.

Each `character.json` is baked against one body version (`"body"` in the file). When the island moves to a new body
version, its migration guide says what to change before baking again.
