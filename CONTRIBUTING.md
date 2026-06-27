# Contributing to noesismirror-web

Thank you for your interest in contributing!

## Getting Started

```bash
git clone https://github.com/Sheshiyer/noesismirror-web.git
cd noesismirror-web
npm install
npm run dev
```

## Development Workflow

1. Create a feature branch from `main`.
2. Make your changes.
3. Add or update tests.
4. Run `npm test` and `npm run build` locally.
5. Open a pull request.

## Code Style

- TypeScript strict mode is enabled.
- Use Tailwind CSS for styling.
- Follow the existing component and store patterns.
- Lint with `npm run lint` (Oxlint).

## Testing

We use Vitest with jsdom and React Testing Library.

```bash
npm test
npm run test:watch
```

## Branch Strategy

- `main` is the default branch.
- Use descriptive branch names: `feature/beacon-placement`, `fix/avatar-input`, etc.

## Pull Request Process

- Keep changes focused and minimal.
- Reference related issues.
- Ensure CI checks pass (once enabled).

## Code of Conduct

Be respectful and constructive.
