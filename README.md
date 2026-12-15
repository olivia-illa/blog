# Making Utter Sense

A minimal, typography-focused static blog for Olivia Illa. Built with Jekyll and designed to be simple, responsive, and easy to maintain.

## Features

- **Minimal Design**: Inspired by Bear Blog, focusing on readability and whitespace.
- **Dark Mode**: Automatically respects your system preferences using CSS media queries.
- **Tag-based Homepage**: Posts are automatically organized into three sections:
  - **Internet Clippings**: Curated links and snippets from the web.
  - **Scattered Thoughts**: Personal reflections and musings.
  - **All Posts**: General blog entries.
- **Mobile Friendly**: Fully responsive layout that looks great on any device.
- **RSS Feed**: Built-in support for RSS subscribers.
- **Automated Deployment**: Powered by GitHub Actions for seamless updates.

## Local Development

You don't need to install Ruby or Jekyll on your machine. With [Nix](https://nixos.org/download/) installed, the flake in this repository builds the exact gems from `Gemfile.lock`; without Nix, `preview.sh` falls back to Docker.

### Running the Preview

1.  Clone the repository.
2.  Run the preview script (it uses Nix when available, otherwise Docker):
    ```bash
    ./preview.sh
    ```
    With Nix you can equally run `nix run` from the repository root.
3.  Open your browser to [http://localhost:4000](http://localhost:4000).

The preview watches for changes and live-reloads the page, so the site refreshes when you save changes to your Markdown files or CSS. Do not run `bundle install` manually; the flake (or Docker) manages dependencies.

Other flake commands:

- `nix run .#build` builds the site into `_site/` the same way CI does.
- `nix develop` opens a shell with `jekyll`, `bundle` and `bundix` on the PATH.
- After changing the `Gemfile`, run `bundle lock` followed by `nix run .#bundix` to refresh `Gemfile.lock` and `gemset.nix`.

## Adding New Content

To create a new blog post, add a Markdown file to the `_posts/` directory using the following naming convention: `YYYY-MM-DD-title.md`.

Each post should include front matter at the top:

```markdown
---
layout: post
title: "My Amazing Post"
date: 2026-06-17 12:00:00 +0000
tags: [scattered-thoughts]
---

Your content goes here...
```

### Notes (formerly thoughts)

Use `layout: thoughts_style` for notes. Their titles are generated automatically
from publication order within each day (Taipei time): `notes`, `more notes`,
`even more notes`, then `even more notes (4)` and onward. The count resets each day.
Do not add a `title:`; the generated title takes precedence.

For example, create `_posts/thoughts/2026-11-16-notes.md`:

```markdown
---
layout: thoughts_style
date: 2026-11-16 09:00:00 +0800
tags: [feeling]
---

Your note goes here...
```

For another note that day, use a unique filename such as
`2026-11-16-notes-v2.md` and a later `date:` timestamp. The filename does not
control the displayed title. Existing thoughts filenames and links still work.
Post lists that display excerpts continue to show the note's opening text.

### Tags
- Use `internet-clippings` to show the post in the "Internet Clippings" section.
- Use `scattered-thoughts` to show the post in the "Scattered Thoughts" section.
- Use any other tag (or none) to show it in the "All Posts" section.

## Deployment

The Hetzner server (`hetz`) checks `main` every five minutes and builds the
blog with Jekyll. Nginx serves the current release at oliviailla.blog, proxies
the apple API and serves GoatCounter at stats.oliviailla.blog. The GitHub Pages
workflow runs separately.

### Publish the blog immediately

Run one of these commands from the repository root with SSH access to `hetz`.
Each waits for the server and prints the active release path.

```sh
./hetzner/deploy-blog.sh          # Fetch GitHub main now, skip an unchanged release
./hetzner/deploy-blog.sh --force  # Fetch and rebuild main even if unchanged
./hetzner/deploy-blog.sh --local  # Publish this checkout to the live site
```

**`--local` is public.** It sends a Git bundle containing the current branch's
history and a snapshot of tracked working files, including unpushed commits,
unstaged edits and deletions. Use `git add <file>` to include a new file.
The snapshot uses the latest working copy of staged files. Untracked files
stay local. The script leaves your branch and staging area unchanged.

The server builds the snapshot offline using its installed Jekyll toolchain.
The normal timer keeps a local release until GitHub advances or the next
Advent window opens. Run `./hetzner/deploy-blog.sh` to return to GitHub
immediately. Use `--force` after changing the server's build dependencies.

The server switches releases only after a successful build. To diagnose a
failure, replace `local` below with `refresh` or `force` for the other modes.

```sh
ssh hetz 'journalctl -u making-utter-sense-local -u making-utter-sense-fetch -n 50 --no-pager'
```

### Deploy the NixOS configuration

Changes to the NixOS module, server settings, packaged gems or apple API
require a server deployment. Restore the Git-ignored `hetzner/configuration.nix`
and `hetzner/hardware-configuration.nix` from the deployment machine first.
With Nix and SSH access to `hetz`, run from the repository root

```sh
nix build --builders '' --no-link 'path:.#nixosConfigurations.hetz.config.system.build.toplevel'
./hetzner/deploy.sh         # activate until reboot
./hetzner/deploy.sh switch  # also make it the boot default
```

The `path:.` form includes ignored files in the local Nix store. Keep private
keys and secrets outside the checkout.

## License

This project is open-source and available under the MIT License.
