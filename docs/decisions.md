# Design decisions

## Go standard library, no web framework

The API has two routes. `net/http` and `encoding/json` cover them, so Gin, Echo or chi would add a dependency for little use. The cost is writing and testing the validation by hand.

## One calculate endpoint

`POST /api/v1/calculate` receives the operation and an `operands` array, because all seven operations share the same flow: validate, compute, answer. One route per operation is easier to discover and closer to the brief's "endpoints", but repeats the same handler seven times. `operands` is an array because the square root takes one number and the rest take two.

## float64, rounded only for display

Binary floating point gives `0.30000000000000004` for `0.1 + 0.2`. The API returns that value and the frontend rounds it to 15 significant digits. A decimal library gives exact sums, but adds a dependency and still has to round square roots and fractional powers. API users who print results have to round them.

## Percentage means X percent of Y

The brief lists percentage without defining it. 10 and 200 give 20. Dividing by 100 (`10 %` gives 0.1) leaves the user to multiply, and the phone behavior (`200 + 10 %` gives 220) depends on the previous operator, which a stateless API does not know. The key is labelled `% of` to make this clear.

## Keypad, evaluated from left to right

A keypad works by touch, mouse and keyboard, and prevents most invalid input. A form with two fields and a selector is less code, but slower to use. Each operation is one request, so `2 + 3 × 4` computes `2 + 3` first and gives 20. Precedence would need an expression parser that the brief does not ask for.

## One Docker image

A multi-stage build puts the Go server and the built frontend in one image on port 8080. The shared origin removes the need for CORS. Docker Compose with nginx would let each layer deploy separately, at the cost of a second image and a proxy configuration, and the brief asks for one Dockerfile.

## Visual style

Flat, light and Apple-inspired: a white panel on a gray page, with blue for operations. Where the reference design had low contrast or small targets, accessibility decided: text has a contrast of at least 4.5:1, touch targets are at least 44 px, and errors use an icon and text as well as color. The values are in the UI change's design.

The visual reference is [DESIGN.md](DESIGN.md).

