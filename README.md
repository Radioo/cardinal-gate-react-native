# Cardinal Gate

A React Native mobile app for viewing arcade game scores and statistics, built with Expo.

Supports tracking play data for:
- **IIDX** (beatmania IIDX) - play history, clear types, scores
- **SDVX** (Sound Voltex) - play history, volforce, scores
- **GITADORA** - skill points, drum/guitar profiles

## Setup

```bash
npm install
npx expo start
```

## Development

- Built with [Expo](https://expo.dev) and [Expo Router](https://docs.expo.dev/router/introduction/) for file-based routing
- Uses [@tanstack/react-query](https://tanstack.com/query) for data fetching
- Supports dark/light themes with customizable accent color

### Mock API

`scripts/mock-api/` is a dependency-free Node server that fakes every endpoint the app uses, with generated fixture data. Development builds offer a fourth environment, **Mock**, that points at it.

```bash
npm run mock-api      # serves on port 4010
npx expo start        # then add an account on the Mock environment
```

- Log in with any username and password. Each username gets its own token and data, so switching accounts is visible. Username `fail` returns a login error.
- `curl -X POST localhost:4010/__mock/expire` makes the next authenticated request return 401, so you can test the session-expired flow.
- The plays endpoints accept an optional `per_page` (default 10, capped at 200).
- `MOCK_API_PORT` changes the port. `MOCK_API_DELAY` sets artificial latency in ms (default 300).

## Testing

```bash
npm test
```
