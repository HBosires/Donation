# TBOF Donation Form — File Structure

Split from one 861-line file into focused modules.

```
donation-form/
│
├── DonationForm.jsx               ← Entry point. All state lives here.
│                                    Edit here to add/remove steps or
│                                    change the form shell / layout.
│
├── theme/
│   └── index.js                   ← All colour tokens, dark/light themes.
│                                    Edit here to restyle everything.
│
├── data/
│   └── index.js                   ← CURRENCIES, PRESET_MAP, CAUSES,
│                                    FREQUENCIES, getCurrencyByCountry(),
│                                    formatAmount()
│                                    Edit here to add currencies or causes.
│
├── components/
│   └── index.jsx                  ← Shared UI:
│                                      TBOFMark, ThemeToggle, SectionLabel,
│                                      InputField, CardInput, CurrencySelector
│
└── steps/
    ├── StepOne.jsx                ← Cause picker, frequency, amount presets
    ├── StepTwo.jsx                ← Donor name, email, anonymous toggle
    ├── StepThree.jsx              ← Payment method + donation summary
    └── SuccessScreen.jsx          ← Post-donation confirmation
```

## Quick-edit guide

| I want to…                           | Open this file                     |
|--------------------------------------|------------------------------------|
| Change a colour or font              | `theme/index.js`                   |
| Add/remove a currency                | `data/index.js` → `CURRENCIES`     |
| Change preset donation amounts       | `data/index.js` → `PRESET_MAP`     |
| Add/remove a cause                   | `data/index.js` → `CAUSES`         |
| Change the logo or toggle button     | `components/index.jsx`             |
| Edit the cause/amount picker (step 1)| `steps/StepOne.jsx`                |
| Edit the donor details form (step 2) | `steps/StepTwo.jsx`                |
| Edit payment options (step 3)        | `steps/StepThree.jsx`              |
| Edit the thank-you screen            | `steps/SuccessScreen.jsx`          |
| Add a fourth step                    | Create `steps/StepFour.jsx`,       |
|                                      | import & render in `DonationForm`  |
| Change the header / layout shell     | `DonationForm.jsx`                 |

## Firebase

All Firebase imports come from `../firebase` (the `firebase.js` one level
above this folder). Make sure your `firebaseConfig` is set before running.

## Usage

```jsx
// main.jsx (or wherever you mount your app)
import DonationForm from "./donation-form/DonationForm";
```
