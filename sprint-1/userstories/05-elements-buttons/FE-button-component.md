# Story #17: Implement Button UI Component

**Workstream**: Frontend (FE)
**Priority**: P0
**Dependencies**: Story #2 (FE-frontend-init)

## Description

As a **frontend developer**, I want a reusable Button component with CVA variants so that all buttons across the app have consistent styling and accessibility.

## BDD Scenarios

```gherkin
Feature: Button UI Component

  Scenario: Button renders with default variant
    Given I render a Button component
    Then it renders as a <button> element
    And it has the default variant styling (primary background)
    And it has the default size (h-10 px-4 py-2)

  Scenario: Button supports all variants
    Given I render a Button with each variant
    Then the following variants render correctly:
      | Variant      | Visual Style                    |
      | default      | Primary background              |
      | destructive  | Red/destructive background      |
      | outline      | Border with transparent background |
      | secondary    | Secondary background            |
      | ghost        | Transparent, hover shows accent |
      | link         | Text with underline on hover    |

  Scenario: Button supports all sizes
    Given I render a Button with each size
    Then the following sizes render correctly:
      | Size    | Dimensions  |
      | default | h-10 px-4   |
      | sm      | h-9 px-3    |
      | lg      | h-11 px-8   |
      | icon    | h-10 w-10   |

  Scenario: Button supports disabled state
    Given I render a Button with disabled prop
    Then the button has pointer-events-none and opacity-50
    And it is not clickable

  Scenario: Button shows focus ring
    Given I focus a Button via keyboard
    Then a focus ring (focus-visible:ring-2) is visible

  Scenario: Button accepts ref prop
    Given I pass a ref to the Button (React 19 style, no forwardRef)
    Then the ref is attached to the underlying <button> element

  Scenario: Button merges custom className
    Given I pass a custom className to the Button
    Then the custom class is merged with variant classes via cn()
```

## Acceptance Criteria

- [ ] `src/components/ui/Button.tsx`:
  - Uses CVA (class-variance-authority) for variant definitions
  - 6 variants: default, destructive, outline, secondary, ghost, link
  - 4 sizes: default, sm, lg, icon
  - Extends `React.ButtonHTMLAttributes<HTMLButtonElement>`
  - Accepts `ref` as regular prop (React 19 pattern, NO forwardRef)
  - Uses `cn()` to merge className
  - `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`
  - `disabled:pointer-events-none disabled:opacity-50`
  - Transition on colors
- [ ] Also create `src/components/ui/Input.tsx`, `src/components/ui/Label.tsx`:
  - Input: error state via `aria-invalid`, associated with Label
  - Label: accessible `<label>` component
- [ ] Unit tests: renders all variants/sizes, disabled state, className merge, ref

## Definition of Done

- [ ] Button renders all 6 variants × 4 sizes correctly
- [ ] Disabled state works (visual + interaction)
- [ ] Focus ring visible on keyboard focus
- [ ] ref prop works without forwardRef
- [ ] cn() merges custom classNames
- [ ] All unit tests pass
