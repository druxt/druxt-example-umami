# Contributing

Thanks for helping. This repository is the Druxt Umami demo, Drupal's Umami
food magazine with a Druxt frontend.

## Repositories

| Change | Where it goes |
| --- | --- |
| A Druxt Nuxt module | [druxt/druxt.js](https://github.com/druxt/druxt.js) |
| The Druxt Drupal module | [drupal.org/project/druxt](https://www.drupal.org/project/druxt) |
| The demo's frontend, backend or hosting | This repository |

## Getting set up

```bash
mise install
npm install
npm run hooks:install
```

`npm install` installs the root tooling, and `hooks:install` turns on the
commit hooks.

The backend runs without Docker:

```bash
cd drupal
composer install
.devtools/provision
.devtools/start
```

The frontend runs against it from `nuxt/`, with Yarn 1:

```bash
cd nuxt
yarn install
BASE_URL=http://127.0.0.1:8888 yarn dev
```

## Before you push

```bash
npm run lint              # root ESLint and markdownlint
(cd nuxt && yarn lint)    # the frontend's ESLint and stylelint
(cd drupal && .devtools/test)
```

The pipeline also runs cspell, YAML and JSON lint, a secret scan and commit
message lint, and `test:stack`, which provisions Drupal and starts the site
the way Lagoon does.

## Commit messages

[Conventional Commits](https://www.conventionalcommits.org), title only. The
commit-msg hook checks each message before the commit exists.

## Going live

The live site runs from the `production` branch.

| To | Do this |
| --- | --- |
| Put `1.0.x` live | Open a pull request from `1.0.x` into `production`, and choose **Create a merge commit** |
| Fix the live site | Fix it on `1.0.x` first, then put `1.0.x` live |
| Take a change back | Revert it on `1.0.x`, then put `1.0.x` live. A later merge skips what `production` reverted |

Never squash into `production`. The next pull request would list the same changes again, and could conflict with them.
