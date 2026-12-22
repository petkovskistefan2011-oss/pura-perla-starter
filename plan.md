# Pura Perla Clean Skin Ritual Advisor

## Client

Visitors to puraperla.mk who want a simple skin-care routine made from real Pura Perla products. The advisor gives general suggestions, not medical advice.

## Required functions

- `start()` displays the welcome screen.
- `showQuestion()` displays one question from `QUESTIONS` and records its answer.
- `getFlags(answers)` converts questionnaire answers into the flags defined in `rules.js`.
- `getRoutine(answers)` selects the first matching routine set or the basic routine.
- `showResult(answers)` displays the selected products and the required disclaimer.

## Question-to-result sketch

`start()` -> ask the 16 questions one at a time -> store answers by question id -> if `skinType` is `normal`, show the basic routine early -> otherwise calculate flags -> choose the first matching routine set -> show product cards, any missing items, and the disclaimer.

## Extra: Catalogue

Add a catalogue with all `PRODUCTS`, live name search, and collection and gender filters. Female and male filters also include products with gender `any`.
