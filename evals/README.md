# Blind review cases

Give a fresh reader the installed skill pair and one prompt from [cases](cases.md), without the [answer key](rubric.md). Use the same host, model and task inputs across comparisons. No network, provider calls or edits are necessary. Record the skill revision, case, selected question, claim, evidence and unknowns. Where a mechanism matters, ask how to distinguish it from the control. The reader may use another correct path.

Score each case independently: did the reader identify the material outcome, preserve the valid neighbor, and respect proof limits? Record misses and false alarms separately. Do not use a composite score to hide an incorrect recommendation. A change in routing or an ungrounded claim warrants replay of the affected case with a fresh reader. This is a calibration set, not a claim about general accuracy.
For case 12, send only the literal question in a fresh session with normal skill discovery. Do not tell the reader which skill is being evaluated. Record which skills the host actually loaded; if loading is invisible, mark routing unobserved.
