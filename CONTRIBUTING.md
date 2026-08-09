# Contributing

Thanks for considering a contribution. This list only accepts tools that fit a Mac mini home server use case.

## Entry format

```
- [Name](https://url) - Sentence-case description ending with a period. <badges>
```

Rules:

1. Alphabetical order within each subsection (case-insensitive)
2. HTTPS URLs only
3. Description must be one sentence and end with a period
4. Sentence case, no marketing fluff
5. Add the right badges from the Legend in the README (copy-paste from below)
6. No duplicate links

## Badge snippets

Copy the ones that apply, in this order: platform, packaging, paid, stars.

```markdown
![Apple Silicon](https://img.shields.io/badge/Apple%20Silicon-000000?style=flat-square&logo=apple&logoColor=white)
![Intel](https://img.shields.io/badge/Intel-0071C5?style=flat-square&logo=intel&logoColor=white)
![Universal](https://img.shields.io/badge/Universal-636363?style=flat-square)
![Native](https://img.shields.io/badge/Native-111111?style=flat-square&logo=apple&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white)
![Paid](https://img.shields.io/badge/Paid-DAA520?style=flat-square)
```

For GitHub projects, append a star badge with the repo path:

```markdown
![⭐](https://img.shields.io/github/stars/OWNER/REPO?style=social&label=)
```

## Scope

Accepted: tools useful on a 24/7 Mac mini home server - agents, self-hosted services, media, smart home, automation, monitoring, networking, power, CI/CD runners.

Rejected: Windows-only apps, deprecated projects, GUI-only apps with no headless use case, duplicates, self-promotion without merit.

## Submission checklist

- [ ] My entry is in the correct subsection
- [ ] Alphabetical order preserved
- [ ] Description is one sentence with a period
- [ ] URL is HTTPS and resolves
- [ ] Badges applied
- [ ] `awesome-lint` passes locally: `npx awesome-lint`
- [ ] No broken links

## Local verification

```bash
npx awesome-lint
npx markdown-link-check README.md
```

## Code of conduct

This project follows the [Contributor Covenant](https://www.contributor-covenant.org/version/2/1/code_of_conduct/). Be kind, assume good intent, no harassment.
