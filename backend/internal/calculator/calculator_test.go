package calculator

import (
	"errors"
	"math"
	"testing"
)

func TestCalculate(t *testing.T) {
	tests := []struct {
		name     string
		op       Operation
		operands []float64
		want     float64
	}{
		{"addition", Add, []float64{2, 3}, 5},
		{"addition is not rounded", Add, []float64{0.1, 0.2}, 0.30000000000000004},
		{"subtraction respects order", Subtract, []float64{2, 5}, -3},
		{"multiplication", Multiply, []float64{4, 2.5}, 10},
		{"zero has no sign", Multiply, []float64{0, -5}, 0},
		{"underflow has no sign", Multiply, []float64{1e-200, -1e-200}, 0},
		{"division respects order", Divide, []float64{10, 4}, 2.5},
		{"exponentiation", Power, []float64{2, 10}, 1024},
		{"negative exponent", Power, []float64{2, -1}, 0.5},
		{"negative base, whole exponent", Power, []float64{-2, 3}, -8},
		{"zero to the power of zero", Power, []float64{0, 0}, 1},
		{"square root", Sqrt, []float64{9}, 3},
		{"square root of zero", Sqrt, []float64{0}, 0},
		{"percentage", Percentage, []float64{10, 200}, 20},
		{"percentage with a large first operand", Percentage, []float64{1e308, 50}, 5e307},
		{"percentage with a large second operand", Percentage, []float64{50, 1e308}, 5e307},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := Calculate(tt.op, tt.operands)
			if err != nil {
				t.Fatalf("Calculate(%q, %v) returned error %v", tt.op, tt.operands, err)
			}
			if got != tt.want {
				t.Errorf("Calculate(%q, %v) = %v, want %v", tt.op, tt.operands, got, tt.want)
			}
			if got == 0 && math.Signbit(got) {
				t.Errorf("Calculate(%q, %v) returned negative zero", tt.op, tt.operands)
			}
		})
	}
}

func TestCalculateErrors(t *testing.T) {
	tests := []struct {
		name     string
		op       Operation
		operands []float64
		want     error
	}{
		{"unknown operation", "modulo", []float64{5, 3}, ErrUnknownOperation},
		{"too many operands", Sqrt, []float64{9, 4}, ErrOperandCount},
		{"too few operands", Add, []float64{1}, ErrOperandCount},
		{"no operands", Add, nil, ErrOperandCount},
		{"division by zero", Divide, []float64{1, 0}, ErrDivisionByZero},
		{"zero divided by zero", Divide, []float64{0, 0}, ErrDivisionByZero},
		{"square root of a negative number", Sqrt, []float64{-1}, ErrUndefinedResult},
		{"negative base, fractional exponent", Power, []float64{-8, 0.5}, ErrUndefinedResult},
		{"zero to a negative exponent", Power, []float64{0, -1}, ErrUndefinedResult},
		{"power overflow", Power, []float64{10, 400}, ErrOutOfRange},
		{"negative overflow", Multiply, []float64{-1e308, 10}, ErrOutOfRange},
		{"percentage overflow", Percentage, []float64{1e308, 1e308}, ErrOutOfRange},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if got, err := Calculate(tt.op, tt.operands); !errors.Is(err, tt.want) {
				t.Errorf("Calculate(%q, %v) = %v, %v; want error %v", tt.op, tt.operands, got, err, tt.want)
			}
		})
	}
}
