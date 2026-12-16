# Zonder prototype

Concept prototype of a wound-care visit with an AI assistant and an agent. Dummy data only.

Part of the case study "Designing trust into AI-assisted expert work" by Varenya Raj. It is not a real product and makes no clinical claims. There is no backend, no microphone and no AI: everything is scripted.

## Run it

```bash
npm install
npm run dev      # local development
npm run build    # production build into dist/
```

Stack: React 18, Vite 5, plain CSS, Motion (motion.dev). Deployed on Vercel with the Vite preset.

## Embed it

The page fits itself into any iframe size, with a transparent background, so it sits on the dark case study page:

```html
<div style="max-width:620px;margin:0 auto;aspect-ratio:862/1372;">
  <iframe src="https://YOUR-VERCEL-URL" style="width:100%;height:100%;border:0;"
    loading="lazy" title="Zonder prototype"></iframe>
</div>
```

Opened on its own (not in an iframe), it uses a dark background instead.

## The story path

Part 1, AI assistant: Switch to AI → listening → AI-drafted answers (fix one, confirm) → wound images (correct the flagged detection, confirm).
Part 2, agent: Summary → Draft with agent → the run → photo match (pick another photo) → dressing conflict → Appearance gap → review → submit → end card → Start again.

Buttons off this path show "Not part of this demo." After a wrong tap, the next thing to tap pulses twice with a lavender ring (#8F7CF0), or a white one on the dark agent snackbar. "Skip to the agent →" jumps to Part 2; "← Back to the AI assistant" restarts Part 1.

## Status

First complete version. Everything on the story path works and has been checked in headless Chrome, at full size, inside an iframe, and at phone width.

## Assumptions

- Visual source: Figma file `pgoskJzZMW9eZiifRvNDcz`, sections AI_capture✅, AI_imaginge✅ and Zonder_Agentic_Concept✅.
- In the Summary (Z9), Characteristics of tissue shows "AI draft • Confirmed" with no Check button, because the user confirmed it in Part 1. This differs from the Figma Z9 on purpose.
- The "AI concept" label in the Figma Z9 and Z10 headers is left out: the header's right side is for saving status only.
- In Part 1, AI drafts all six tissue answers. One is wrong on purpose (adherent yellow slough, 1% – 25%); the hint asks the user to change it to 26% – 50%, which then appears in the review.
- On the wound images screen, the second photo's detection is wrong (moist yellow slough). The user corrects it from a menu; the "Please verify" chip then disappears. Confirm is blocked until it is corrected.
- In Z15b, only 05/02 can be picked (the last visit). The other photos explain this in a toast. The "With this photo" box has a fixed height, with an empty state, so the buttons never move.
- Exposed structure is left out (Summary row, wizard step and review line) because it repeats the Appearance input. The tabs still list it, as the app's own navigation.
- The wizard has four progress segments, as in the case study video: three decisions, then the review.
- Wound photos are the blurred images from the Figma file; wizard photos are the gradient placeholders from Figma.
- Copy is taken from Figma as it is, including the two AI notes in Part 1.
