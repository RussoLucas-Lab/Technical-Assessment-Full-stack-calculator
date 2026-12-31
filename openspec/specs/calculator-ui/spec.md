# calculator-ui Specification

## Purpose

Lets a person enter one calculation at a time in the browser, by touch, mouse or keyboard, and read the result or a clear error.

## Requirements

### Requirement: Two-operand calculations
The UI SHALL let the user enter a number, choose add, subtract, multiply, divide, power or percentage, enter a second number and press equals to see the result.

#### Scenario: Addition
- **WHEN** the user enters `2`, `+`, `3` and `=`
- **THEN** the display shows `5`

#### Scenario: Percentage
- **WHEN** the user enters `10`, `% of`, `200` and `=`
- **THEN** the display shows `20`

#### Scenario: Operator changed before the second number
- **WHEN** the user enters `8`, `+`, `-`, `3` and `=`
- **THEN** the display shows `5`

### Requirement: Square root
The UI SHALL compute the square root of the displayed number as soon as the user presses the square root key.

#### Scenario: Square root of nine
- **WHEN** the user enters `9` and presses the square root key
- **THEN** the display shows `3`

### Requirement: Visible expression
The UI SHALL show the first number and the chosen operation while the user enters the second number.

#### Scenario: Pending percentage
- **WHEN** the user enters `10` and `% of`
- **THEN** the expression line reads `10 % of`

### Requirement: Continue from a result
The UI SHALL use a result as the first number of the next calculation when the user presses an operation, at full precision rather than as displayed. Operations chain from left to right, without precedence.

#### Scenario: Reuse a result
- **WHEN** the display shows the result `5` and the user enters `*`, `2` and `=`
- **THEN** the display shows `10`

#### Scenario: Left-to-right chain
- **WHEN** the user enters `2`, `+`, `3`, `*`, `4` and `=`
- **THEN** the display shows `20`

#### Scenario: Start a new number after a result
- **WHEN** the display shows the result `5` and the user enters `7`
- **THEN** the display shows `7`

### Requirement: Number entry rules
The UI SHALL accept only well-formed decimal numbers of at most 15 significant digits, and SHALL offer keys for the sign, delete last digit and clear.

#### Scenario: Second decimal point
- **WHEN** the user enters `1`, `.`, `5`, `.` and `2`
- **THEN** the display shows `1.52`

#### Scenario: Too many digits
- **WHEN** the user enters a sixteenth significant digit
- **THEN** the display keeps the first 15

#### Scenario: Negative number
- **WHEN** the user enters `4` and presses the sign key
- **THEN** the display shows `-4`

#### Scenario: Equals without a second number
- **WHEN** the user enters `4`, `+` and `=`
- **THEN** no request is sent and the pending expression stays

### Requirement: Result formatting
The UI SHALL round a displayed result to 15 significant digits, drop trailing zeros and use scientific notation when the digits do not fit.

#### Scenario: Floating-point noise
- **WHEN** the user enters `0.1`, `+`, `0.2` and `=`
- **THEN** the display shows `0.3`

#### Scenario: Very large result
- **WHEN** the user enters `10`, power, `20` and `=`
- **THEN** the display shows `1e+20`

### Requirement: Calculation errors
The UI SHALL show a message that explains why a calculation has no result, and SHALL let the user start again without reloading.

#### Scenario: Division by zero
- **WHEN** the user enters `1`, `/`, `0` and `=`
- **THEN** the UI shows a message saying that division by zero is not possible

#### Scenario: Recover from an error
- **WHEN** an error is shown and the user enters `7`
- **THEN** the error disappears and the display shows `7`

### Requirement: Connection errors
The UI SHALL tell the user when the server cannot be reached or gives an unexpected answer, and SHALL keep the calculation so equals can retry it.

#### Scenario: Server unreachable
- **WHEN** the user presses `=` and the request fails to connect
- **THEN** the UI says the server could not be reached and keeps the numbers entered

### Requirement: One request at a time
The UI SHALL ignore calculator input while a request is in progress and SHALL show that it is working.

#### Scenario: Equals pressed twice
- **WHEN** the user presses `=` twice before the first response arrives
- **THEN** the UI sends one request

### Requirement: Keyboard and assistive technology
The UI SHALL accept digits, `.`, `+`, `-`, `*`, `/`, `^`, `%`, `=`, Enter, Backspace and Escape from the keyboard, give every key an accessible name, and announce results and errors to screen readers.

#### Scenario: Keyboard calculation
- **WHEN** the user types `6*7` and presses Enter
- **THEN** the display shows `42` and a screen reader announces it

### Requirement: Small screens
The UI SHALL fit viewports from 320 px wide without horizontal scrolling, with touch targets of at least 44 by 44 px.

#### Scenario: Narrow phone
- **WHEN** the page is opened in a 320 by 568 px viewport
- **THEN** every key is visible without horizontal scrolling
