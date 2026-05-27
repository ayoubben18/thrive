# Thrive

Thrive captures what a person does each day, learns which activities energize versus
drain them, and guides them toward doing more of — and scaling — the energizing ones.
Single bounded context.

## Language

**User**:
The person using Thrive, whose activities are tracked.
_Avoid_: account, profile (those belong to authentication, see note below)

**Activity**:
Something a User did, logged against a day.
_Avoid_: task, event, entry

**Energy**:
How an Activity made the User feel — exactly one of **Exhausting**, **Neutral**, or
**Energizing**. These three labels are canonical.
_Avoid_: mood, rating, score

**Pursuit**:
A higher-level area the system extracts from a User's Activities (e.g. "hiking",
"writing"). The thing a User repeatedly does and could grow.
_Avoid_: domain (collides with the software/DDD sense — never use "domain" for this),
category, topic, interest

**Pattern**:
A recurring Activity or behaviour the system recognises across multiple days.
_Avoid_: habit, trend

**Suggestion**:
A system-generated recommendation for how to do more of, grow, or monetise an
Energizing **Pursuit** (e.g. "make content about hiking", "start a hiking group").
_Avoid_: tip, recommendation, insight

## Relationships

- A **User** logs many **Activities**
- Each **Activity** has exactly one **Energy** (Exhausting | Neutral | Energizing)
- The system extracts **Pursuits** from a User's **Activities**
- A **Pattern** is recognised across recurring **Activities**
- A **Suggestion** targets an Energizing **Pursuit**

## Example dialogue

> **Dev:** "When the AI reads a week of **Activities** and pulls out 'hiking', what do we
> call 'hiking'?"
> **Domain expert:** "That's a **Pursuit**. The individual 'went hiking Saturday' lines
> are **Activities**; 'hiking' as a recurring theme is the **Pursuit**."
> **Dev:** "And the idea to start a hiking group?"
> **Domain expert:** "That's a **Suggestion** — it always hangs off an Energizing
> **Pursuit**, never off a single Activity."

## Flagged ambiguities

- The product brief called the extracted areas "domains". Resolved: the canonical term is
  **Pursuit**. "Domain" is reserved for the software sense and must not name a product
  concept.
- **User** (the human the product is about) is distinct from the authentication identity
  (Better Auth's `user`/`session`/`account` tables). The auth identity is plumbing; the
  product **User** is the domain concept. Keep them conceptually separate even though the
  auth identity is the current source of a User's id.

---

_Note: this glossary is forward-looking. The current task scaffolds the monorepo and an
authentication tracer bullet; no Activity/Pursuit/Suggestion code exists yet. The terms
are recorded now so future domain tasks speak the canonical language from day one._
