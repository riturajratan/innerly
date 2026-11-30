# Languages and question wording

The revised Q01–Q36 text is in `copy/workbook-v2-locales/`. Each file has
one question per line. `npm run build` validates that all 20 languages have
36 distinct nonempty questions and generates the module used by the site.
The response scale, question IDs and six areas are shared with the original test.

New check-ins use `innerly-workbook-v2`. Existing drafts and reports keep their
version and question language. Original drafts remain readable from the
existing encrypted array format. Revised drafts save the version together
with the answers in the encrypted payload. Exact comparisons only combine
records with the same questionnaire version and original question language.

Language selection is remembered for the site, and public navigation carries
it forward. An unfinished check-in continues in the language it started with.
The main website, check-in, report overview and answer record, sample report,
history and comparison controls, and public how-to and FAQ views have localized
copy. Arabic and Urdu use right-to-left direction. The two public guides use
short localized versions with a link to the full English article.

Current 36-question reports include per-question interpretations and suggested
next steps in all 20 languages. The advanced legacy report layouts and
interactive historical sample use the existing English and Hindi views.

The public Privacy Policy and Terms offer automated translations with links
to the full original English text. Feedback forms and site account dialogs
follow the selected language. The embedded Clerk sign-in uses its localization
packs where available, with custom Urdu and Marathi copy for common Google and
email sign-in steps. Provider-hosted screens and provider emails have their own
language settings.

The homepage shows a one-million check-in goal and two illustrative figures.
The activity card and floating notice share the same five-second cycle. The
feedback example stays fixed. The wording identifies each example in the
selected language. Example figures do not enter the recorded aggregates.
