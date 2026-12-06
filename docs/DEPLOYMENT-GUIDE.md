# Deploying LeadRadar AI V1

The initial Public Portfolio Demo was deployed to Vercel through GitHub integration from `main` at release commit [`4cb58d2`](https://github.com/avneesht7/leadradar-ai/commit/4cb58d2). The app is available in production and the repository is public. The first-time setup steps below document how to reproduce the deployment for a new project or fork. For the existing project, use [Future updates](#future-updates). [Live demo](https://leadradar-ai-three.vercel.app/) · [GitHub repository](https://github.com/avneesht7/leadradar-ai)

## 1. Prepare and test locally

Use Node.js 24, npm, and Git. Run the commands below from the repository root. A clean install uses the checked-in `package-lock.json`. V1 requires no environment variables or service accounts.

```bash
node --version
npm --version
git --version
npm ci
npm run dev
```

Open [the local app](http://localhost:3000). Before publishing, check lint, types, tests, and the production build. If the development server is running in the same checkout, use a separate checkout for the build to keep the two build directories independent.

```bash
npm run lint
npx --no-install tsc --noEmit
npm test
npm run build
npm run start -- --port 3001
```

Open [the local production build](http://localhost:3001). Port 3001 allows the production server to run alongside a development server using port 3000.

## 2. Prepare the Git release

Check the branch, history, remote, and file list. If the project has no Git repository, initialize it with `git init -b main`. For an existing checkout, preserve its history and use `main` as the production branch.

```bash
git status --short
git branch --show-current
git log -5 --oneline
git remote -v
```

Review the full history and the staged content before making the repository public. Confirm that `.gitignore` covers local environment files, credentials, build outputs, and deployment metadata. Check Git commit identity and use a public-safe address, such as the GitHub-provided no-reply address. Stage only reviewed files, including the npm lockfile and required project configuration.

```bash
git add -- README.md docs/ src/ public/ tests/ package.json package-lock.json
git add -- .gitignore next.config.ts tsconfig.json eslint.config.mjs
git diff --cached --check
git diff --cached --stat
git diff --cached
git commit -m "Release LeadRadar AI V1 portfolio demo"
git rev-parse --short HEAD
```

Adjust the staging list to the files you reviewed and record the resulting release SHA.

## 3. Authenticate to GitHub CLI on macOS

With Homebrew installed, install `gh` and authenticate using the browser flow. Complete the prompt in your browser and keep the one-time code private. Use the GitHub CLI credential helper for HTTPS Git operations. [Homebrew formula](https://formulae.brew.sh/formula/gh) · [GitHub CLI login](https://cli.github.com/manual/gh_auth_login) · [Credential helper setup](https://cli.github.com/manual/gh_auth_setup-git)

```bash
brew install gh
gh auth login --hostname github.com --git-protocol https --web
gh auth status --hostname github.com
gh auth setup-git --hostname github.com
```

## 4. Create a public repository and publish main

For first-time publication, create an empty public repository under the intended GitHub account. In the GitHub UI, leave the README, license, and ignore template unselected when publishing an existing local history. The CLI equivalent is `gh repo create OWNER/REPOSITORY --public`, with `OWNER` and `REPOSITORY` replaced by the actual names. [GitHub repository creation](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository) · [GitHub CLI repository creation](https://cli.github.com/manual/gh_repo_create)

If `origin` is absent, add it. If it already exists, inspect its URL first and reuse it when it points to the intended repository. Run the push only when the release is approved for publication.

```bash
git remote add origin https://github.com/OWNER/REPOSITORY.git
git remote -v
git push -u origin main
```

Check GitHub for the `main` branch and expected release SHA. Use the existing repository for this project.

## 5. Import into Vercel and deploy

In the Vercel dashboard, add a project, connect the intended GitHub account, and import the repository. Grant the GitHub integration access to the repository it needs. Use these settings for a fresh V1 project. [Vercel Git deployments](https://vercel.com/docs/git) · [Vercel build configuration](https://vercel.com/docs/builds/configure-a-build) · [Vercel Node.js versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)

| Setting | V1 configuration |
| --- | --- |
| Framework preset | Next.js |
| Root directory | Repository root |
| Node.js version | 24.x |
| Package installation | npm using the committed lockfile. Use `npm ci` if setting an explicit install command. |
| Build command | `npm run build` |
| Output directory | Next.js preset default |
| Environment variables | None required |
| Production branch | `main` |

Select **Deploy** for the initial release. In Vercel, wait for the Production deployment to reach **Ready**, then verify that its Git commit matches the release. Open the production URL directly and run the checks below.

## 6. Smoke-test production

Use a clean browser profile for persistence and reset checks. Use fictional contact information throughout.

| Area | What to check |
| --- | --- |
| Overview | Open the dashboard and check the baseline KPIs, charts, and recent companies. |
| Company Database | Check search, filters, sorting, pagination, fictional prospect edits, and CSV export. |
| Workflow Execution | Run local scenarios and verify progress, outcomes, and simulated errors. |
| Activity Logs and notifications | Check run history, details, and simulated notifications. |
| About Project | Verify the page loads and its links work. |
| Data persistence and responsiveness | Reload to check saved state and inspect key flows at narrow widths. Use isolated data for reset checks. |

Record the URL, deployed commit, and outcomes. The project owner confirmed 26 of 26 checks on the initial production release. [QA release report](QA-RELEASE-REPORT.md#production-verification)

## Future updates

1. Branch from up-to-date `main`, run the local checks, and push the branch for review.
2. Review the Vercel Preview deployment when one is created. Test the affected routes and use fictional data on its separate origin.
3. Merge the approved change to `main`. Vercel's Git integration is expected to build and deploy the production branch automatically. Automatic redeployment has **not been tested** for LeadRadar AI.
4. Verify the deployment status and commit in Vercel, then repeat the production smoke checks. [Vercel branch deployment behavior](https://vercel.com/docs/git#production-branch)

## Troubleshooting and security

- **GitHub access or push fails.** Check `gh auth status`, repository permissions, the remote URL, and the current branch. If Git reports a non-fast-forward update, inspect both histories before integrating the changes. Avoid force-pushing as a troubleshooting shortcut.
- **Vercel cannot find the repository or build it.** Check GitHub integration access and the intended account or team. Review the first actionable build error and compare the Node version, root directory, preset, and lockfile against the local build. [Vercel build troubleshooting](https://vercel.com/docs/deployments/troubleshoot-a-build)
- **The production URL shows an old version.** Check the production branch, latest deployment status, and deployed commit before retrying.
- **Saved demo data differs by URL or device.** localStorage is scoped to the browser profile and origin. Preview, production, and localhost each have independent data.
- **Keep public artifacts free of secrets.** Review history, staged files, and screenshots for credentials and confidential data. Keep authentication codes and tokens out of docs and logs. If a credential is ever published, revoke or rotate it immediately and coordinate removal from history.
- **Keep V1 fictional.** Workflow runs and Telegram notifications are simulated. V1 needs no live n8n webhook, Sheets, Groq, Wikipedia API, or Telegram credentials.
