# Goal prompt checklist

A small local site that checks a Claude "goal prompt" against seven parts, using
[TypeSafe's Jev](https://docs.typesafe.ai) to judge each one.

The seven parts come from Duncan Rogoff's video
[Give Me 13 Minutes and I'll Make You Disgustingly Good With Claude](https://www.youtube.com/watch?v=OUbEeJOxjyw&t=342s),
put here in other words. This project isn't affiliated with them.

## Run it

Needs Node 22.9 or newer and a TypeSafe API key. There is nothing to install.

```sh
cp .env.example .env    # then add your key; skip if you already have .env
npm start               # open http://localhost:4817
```

The page sends your prompt to the local server, which sends it to TypeSafe. The key stays
on the server, which only listens on your machine.

## How it judges

One request asks a yes/no question for each thing a part needs. A part is ticked when every
answer is at least 0.7, missing when any is 0.3 or lower, and unclear otherwise.
Questions, tips and thresholds are in [`lib/checklist.js`](lib/checklist.js).

## Develop

```sh
npm test        # offline
npm run probe   # sample prompts against the live API (uses your key)
```
