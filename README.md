# The simple example of usage AI to generate auto-tests in Typescript and Playwright

## Installation
- Read and execute the instruction from Installation section of plan/CLAUDE.md
- Go ahead and install the environment according to the plan

## Test generation

### Alert

Generate the tests described in prompts/scenarios/alert.scenario.md for Playwright typescript framework and put them into src\tests\alert.spec.ts
Do not write the tests for Suggested missing tests sections

### Notes

All tests are built on native dialog handling: page.waitForEvent('dialog') and .accept()/dismiss()
BASE_URL defaults to http://localhost:3000, override via ALERT_APP_URL env var if needed
For result assertions, using body text checks (match with actual app’s result display)

### Next steps

Run:

npx playwright test src/tests/alert.spec.ts
If you need, I can now help tune selectors to your app structure (#result container, page elements, etc.).

### Button

Generate the tests described in prompts/scenarios/button.scenario.md for Playwright typescript framework and put them into src\tests\button.spec.ts
Do not write the tests for Suggested missing tests sections

### Reminders

Uses BASE_URL default http://localhost:3000, override with BUTTON_APP_URL if needed.
Uses semantic roles (button, link, combobox) based on scenario statements.

### Next steps

Run:

npx playwright test src/tests/button.spec.ts

### Checkbox

Generate the tests described in prompts/scenarios/checkbox.scenario.md for Playwright typescript framework and put them into src\tests\checkbox.spec.ts
Do not write the tests for Suggested missing tests sections

### Next steps

Uses BASE_URL = process.env.CHECKBOX_APP_URL || 'http://localhost:3000'
Uses #result as result container selector (adjust if your app uses a different target)
Submit looked up as button[name="Submit"] and checkbox labels via ARIA label text

Run:

npx playwright test src/tests/checkbox.spec.ts
Then share failures for selector/value tweaks.

### Dragndrop

Generate the tests described in prompts/scenarios/dragndrop.scenario.md for Playwright typescript framework and put them into src\tests\dragndrop.spec.ts
Do not write the tests for Suggested missing tests sections

### Notes

Selector fallbacks added for unknown app structure ([data-testid=box], .box, .square, div).
Drop check uses Dropped! text expectation.
URL remains http://localhost:3000 unless DRAGNDROP_APP_URL is set.

### Next steps

Run: 

npx playwright test src/tests/dragndrop.spec.ts 
and I can adjust locators to your actual UI if needed.

### Iframe

Generate the tests described in prompts/scenarios/iframe.scenario.md for Playwright typescript framework and put them into src\tests\iframe.spec.ts
Do not write the tests for Suggested missing tests sections

### Next steps

Run:

npx playwright test src/tests/iframe.spec.ts

If the app’s iframe structure is different (e.g., iframes within shadow DOM or not accessible due cross-origin), I can refine selectors and assertions for your exact UI.

### Input

Generate the tests described in prompts/scenarios/input.scenario.md for Playwright typescript framework and put them into src\tests\input.spec.ts
Do not write the tests for Suggested missing tests sections

### Next steps

Run:

npx playwright test src/tests/input.spec.ts


### New_tab

Generate the tests described in prompts/scenarios/newTab.scenario.md for Playwright typescript framework and put them into src\tests\newTab.spec.ts
Do not write the tests for Suggested missing tests sections

### Notes

If the page has custom selectors, adjust:
page.getByRole('link', { name: /new tab/i })
page.getByRole('button', { name: /new tab/i })
right-click context menu is implemented as a right-click event check (native browser menu not script-accessible in Playwright).

### Next steps

Run:

npx playwright test src/tests/newTab.spec.ts
Then share failures for selector/value tweaks.

### Popup

Generate the tests described in prompts/scenarios/popUp.scenario.md for Playwright typescript framework and put them into src\tests\popUp.spec.ts
Do not write the tests for Suggested missing tests sections

### Next steps

npx playwright test src/tests/popUp.spec.ts
Share any selector mismatches or page-specific behaviors to fine-tune the tests.

### Select

Generate the tests described in prompts/scenarios/select.scenario.md for Playwright typescript framework and put them into src\tests\select.spec.ts
Do not write the tests for Suggested missing tests sections

### Next steps

npx playwright test src/tests/select.spec.ts
then share any failing selectors or UI-specific adjustments.

### Textarea

Generate the tests described in prompts/scenarios/textarea.scenario.md for Playwright typescript framework and put them into src\tests\textarea.spec.ts
Do not write the tests for Suggested missing tests sections

### Next steps

npx playwright test src/tests/textarea.spec.ts
Then report any selector or UI behavior tweaks needed.
