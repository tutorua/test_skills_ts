# Installation Plan

## 1) Install Node.js dependencies

```bash
npm init -y
npm install -D playwright typescript ts-node @playwright/test allure-playwright allure-commandline
```

## 2) Initialize Playwright and TypeScript

```bash
npx playwright install
npx playwright install-deps
npx tsc --init
```

## 3) Configure Playwright in package.json scripts

```json
"scripts": {
  "test": "npx playwright test",
  "allure:generate": "npx allure generate allure-results --clean -o allure-report",
  "allure:serve": "npx allure serve allure-results"
}
```

## 4) Create a peer review agent for command validation

- Name: `installation-command-reviewer`
- Purpose: Verify commands in `plan/installation.plan.md` are correct and follow repository conventions.
- Criteria:
  - Ensure Playwright + TypeScript + Allure install commands are accurate.
  - Check `package.json` scripts for convenience.
  - Confirm Node.js version is supported (>=18).
