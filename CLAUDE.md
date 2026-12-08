# Project rules

## No comments

Every file in this repository is comment-free: code, tests, config, workflows, shell scripts, SVGs and ignore files alike. Carry meaning in names, types and tests, and put the reasoning behind a change in its commit message or pull request.

The only exceptions are lines a tool needs to work: a shebang (`#!/usr/bin/env node`) and TypeScript's `/// <reference types="..." />`.

`npx expo lint` enforces this for JavaScript and TypeScript through the `project/no-comments` rule in `eslint.config.js`. Code copied in from elsewhere, such as a new shadcn component in `components/ui/`, has its comments removed before it lands.
