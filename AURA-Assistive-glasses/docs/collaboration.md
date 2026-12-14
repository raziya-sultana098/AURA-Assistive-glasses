# Two-person collaboration

Use this lightweight workflow so both contributors can work safely in the
same repository.

## Branch and pull request workflow

1. Start from the latest default branch and create a focused branch such as
   `feat/visual-assistance-layout` or `docs/accessibility-guidance`.
2. Keep commits limited to one coherent change and avoid committing generated
   files or secrets.
3. Open a pull request with the repository's pull request template. State the
   purpose, affected area, and how the change was checked.
4. The other contributor reviews the change, checks accessibility and scope,
   and leaves actionable feedback. The author addresses it and requests a
   re-review.
5. Merge only after approval and any applicable checks pass. Delete the
   merged branch if it is no longer needed.

## Coordinating work

- Agree on ownership of files or folders before making overlapping changes.
- Keep shared design tokens in `styles/design-tokens.css`; discuss changes to
  tokens before using local overrides.
- If work conflicts, compare the intended behavior together and resolve it in
  the pull request rather than overwriting either contributor's changes.
- Use issues or pull requests to record decisions that affect both areas.

## Review checklist

- The change stays within the approved software-only prototype scope.
- Content is understandable without relying on color, and keyboard focus is
  visible.
- Layout and text remain usable on narrow screens.
- No personal data, credentials, or unlicensed assets are included.
