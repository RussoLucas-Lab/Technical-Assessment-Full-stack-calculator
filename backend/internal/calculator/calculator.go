// Package calculator runs single arithmetic operations on float64 values.
package calculator

import (
	"errors"
	"math"
)

// Operation names one of the supported operations.
type Operation string

const (
	Add        Operation = "add"
	Subtract   Operation = "subtract"
	Multiply   Operation = "multiply"
	Divide     Operation = "divide"
	Power      Operation = "power"
	Sqrt       Operation = "sqrt"
	Percentage Operation = "percentage"
)

var (
	ErrUnknownOperation = errors.New("unknown operation")
	ErrOperandCount     = errors.New("wrong number of operands")
	ErrDivisionByZero   = errors.New("division by zero")
	ErrUndefinedResult  = errors.New("undefined result")
	ErrOutOfRange       = errors.New("result out of range")
)

type definition struct {
	operands int
	compute  func(x []float64) (float64, error)
}

var definitions = map[Operation]definition{
	Add:        {2, func(x []float64) (float64, error) { return x[0] + x[1], nil }},
	Subtract:   {2, func(x []float64) (float64, error) { return x[0] - x[1], nil }},
	Multiply:   {2, func(x []float64) (float64, error) { return x[0] * x[1], nil }},
	Divide:     {2, divide},
	Power:      {2, power},
	Sqrt:       {1, func(x []float64) (float64, error) { return math.Sqrt(x[0]), nil }},
	Percentage: {2, percentage},
}

// Calculate runs op on operands. The result is always finite and never
// negative zero; when there is no such result it returns one of the package's
// errors.
func Calculate(op Operation, operands []float64) (float64, error) {
	def, ok := definitions[op]
	if !ok {
		return 0, ErrUnknownOperation
	}
	if len(operands) != def.operands {
		return 0, ErrOperandCount
	}

	result, err := def.compute(operands)
	switch {
	case err != nil:
		return 0, err
	case math.IsNaN(result):
		return 0, ErrUndefinedResult
	case math.IsInf(result, 0):
		return 0, ErrOutOfRange
	case result == 0:
		return 0, nil // -0 == 0, so this also drops the sign.
	}
	return result, nil
}

func divide(x []float64) (float64, error) {
	if x[1] == 0 {
		return 0, ErrDivisionByZero
	}
	return x[0] / x[1], nil
}

func power(x []float64) (float64, error) {
	// math.Pow returns infinity here, which would be reported as an overflow.
	if x[0] == 0 && x[1] < 0 {
		return 0, ErrUndefinedResult
	}
	return math.Pow(x[0], x[1]), nil
}

// percentage returns x[0] percent of x[1]. Multiplying first is more accurate,
// but the product can overflow when the result does not.
func percentage(x []float64) (float64, error) {
	product := x[0] * x[1]
	if math.IsInf(product, 0) {
		return x[0] / 100 * x[1], nil
	}
	return product / 100, nil
}
