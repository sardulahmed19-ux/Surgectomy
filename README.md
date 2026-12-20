# SURGECTOMY

Regional anatomy learning and formative assessment prototype for educational use.

## Current implementation

- React and TypeScript application
- Regional anatomy learning prototype
- Local learning progress
- Formative assessment
- Initial speciality registry
- Local audit demonstration
- Interactive clinical case studio with structured synthetic cases
- Local case progress, saved cases and first-completion rewards
- Clinical and hospital environments remain disabled for clinical operations
- ASTRYX Core with the Neutral theme
- URL-hash navigation for direct links to the existing learning areas

The Clinicals learning studio currently includes structured educational drafts for 37 cases across 34 specialties. Every case is synthetic and marked for qualified clinical review. The structured inventory is exported as `clinicalInventory` from `src/clinical/cases.ts`; patient-specific advice, prescribing and clinical workflows are not provided.

## Run

```bash
npm install
npm run dev
```

Open port 4173 in your browser.

## Verify

```bash
npm run typecheck
npm test
npm run build
```

## Important limitations

This is an educational prototype. Browser storage and client-side permissions are not production security controls. There is no cloud authentication, server database, clinical workflow, validated surgical simulator or clinically approved curriculum.

No real patient information should be entered.

Anatomy material is original draft content and requires source verification and clinical review before educational release.
