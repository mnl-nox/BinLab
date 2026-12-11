#include "binlab/logic.h"

#include <assert.h>
#include <stdio.h>

static void test_two_input_truth_tables(void) {
    const bl_logic_value inputs[4][2] = {
        { BL_LOW, BL_LOW }, { BL_LOW, BL_HIGH },
        { BL_HIGH, BL_LOW }, { BL_HIGH, BL_HIGH }
    };
    const bl_logic_value and_expected[]  = { BL_LOW, BL_LOW, BL_LOW, BL_HIGH };
    const bl_logic_value or_expected[]   = { BL_LOW, BL_HIGH, BL_HIGH, BL_HIGH };
    const bl_logic_value xor_expected[]  = { BL_LOW, BL_HIGH, BL_HIGH, BL_LOW };
    const bl_logic_value xnor_expected[] = { BL_HIGH, BL_LOW, BL_LOW, BL_HIGH };
    const bl_logic_value nand_expected[] = { BL_HIGH, BL_HIGH, BL_HIGH, BL_LOW };
    const bl_logic_value nor_expected[]  = { BL_HIGH, BL_LOW, BL_LOW, BL_LOW };
    const struct {
        bl_gate_type gate;
        const bl_logic_value *expected;
    } cases[] = {
        { BL_GATE_AND, and_expected }, { BL_GATE_OR, or_expected },
        { BL_GATE_XOR, xor_expected }, { BL_GATE_XNOR, xnor_expected },
        { BL_GATE_NAND, nand_expected }, { BL_GATE_NOR, nor_expected }
    };
    bl_status status = BL_OK;
    for (size_t gate = 0; gate < sizeof(cases) / sizeof(cases[0]); ++gate) {
        for (size_t row = 0; row < 4; ++row) {
            assert(bl_gate_evaluate(cases[gate].gate, inputs[row], 2, &status) == cases[gate].expected[row]);
            assert(status == BL_OK);
        }
    }
}

static void test_unknown_semantics_and_arity(void) {
    const bl_logic_value and_inputs[] = { BL_LOW, BL_UNKNOWN };
    const bl_logic_value or_inputs[] = { BL_HIGH, BL_UNKNOWN };
    const bl_logic_value xor_inputs[] = { BL_HIGH, BL_UNKNOWN };
    const bl_logic_value not_input[] = { BL_UNKNOWN };
    bl_status status = BL_OK;
    assert(bl_gate_evaluate(BL_GATE_AND, and_inputs, 2, &status) == BL_LOW);
    assert(bl_gate_evaluate(BL_GATE_OR, or_inputs, 2, &status) == BL_HIGH);
    assert(bl_gate_evaluate(BL_GATE_XOR, xor_inputs, 2, &status) == BL_UNKNOWN);
    assert(bl_gate_evaluate(BL_GATE_NOT, not_input, 1, &status) == BL_UNKNOWN);
    assert(bl_gate_evaluate(BL_GATE_NOT, NULL, 0, &status) == BL_UNKNOWN);
    assert(status == BL_ERR_INVALID_GATE);
}

static void test_circuit(void) {
    bl_component components[] = {
        { .id = 1, .type = BL_GATE_INPUT, .input_count = 0, .output = BL_HIGH },
        { .id = 2, .type = BL_GATE_INPUT, .input_count = 0, .output = BL_LOW },
        { .id = 3, .type = BL_GATE_XOR, .input_count = 2, .output = BL_UNKNOWN },
        { .id = 4, .type = BL_GATE_OUTPUT, .input_count = 1, .output = BL_UNKNOWN }
    };
    const bl_wire wires[] = {
        { .source_id = 1, .destination_id = 3, .destination_pin = 0 },
        { .source_id = 2, .destination_id = 3, .destination_pin = 1 },
        { .source_id = 3, .destination_id = 4, .destination_pin = 0 }
    };
    bl_diagnostic diagnostic;
    assert(bl_circuit_evaluate(components, 4, wires, 3, &diagnostic) == BL_OK);
    assert(components[3].output == BL_HIGH);
}

static void test_invalid_graphs(void) {
    bl_diagnostic diagnostic;
    bl_component cyclic[] = {
        { .id = 1, .type = BL_GATE_NOT, .input_count = 1, .output = BL_HIGH }
    };
    const bl_wire loop[] = {{ .source_id = 1, .destination_id = 1, .destination_pin = 0 }};
    assert(bl_circuit_evaluate(cyclic, 1, loop, 1, &diagnostic) == BL_ERR_CYCLE);
    assert(cyclic[0].output == BL_HIGH); /* errors must not partially mutate state */

    bl_component driven[] = {
        { .id = 1, .type = BL_GATE_INPUT, .input_count = 0, .output = BL_HIGH },
        { .id = 2, .type = BL_GATE_INPUT, .input_count = 0, .output = BL_LOW },
        { .id = 3, .type = BL_GATE_NOT, .input_count = 1, .output = BL_UNKNOWN }
    };
    const bl_wire conflict[] = {
        { .source_id = 1, .destination_id = 3, .destination_pin = 0 },
        { .source_id = 2, .destination_id = 3, .destination_pin = 0 }
    };
    assert(bl_circuit_evaluate(driven, 3, conflict, 2, &diagnostic) == BL_ERR_MULTIPLE_DRIVERS);

    bl_component duplicate[] = {
        { .id = 7, .type = BL_GATE_INPUT, .input_count = 0, .output = BL_LOW },
        { .id = 7, .type = BL_GATE_INPUT, .input_count = 0, .output = BL_HIGH }
    };
    assert(bl_circuit_evaluate(duplicate, 2, NULL, 0, &diagnostic) == BL_ERR_DUPLICATE_ID);

    bl_component missing_pin[] = {
        { .id = 8, .type = BL_GATE_NOT, .input_count = 1, .output = BL_HIGH }
    };
    assert(bl_circuit_evaluate(missing_pin, 1, NULL, 0, &diagnostic) == BL_ERR_BAD_PIN);
    assert(missing_pin[0].output == BL_HIGH);
}

static void test_d_flip_flop_edges_and_reset(void) {
    bl_dff_state state = { .q = BL_LOW, .previous_clock = BL_LOW };
    assert(bl_dff_step(&state, BL_HIGH, BL_LOW, BL_LOW) == BL_OK);
    assert(state.q == BL_LOW);
    assert(bl_dff_step(&state, BL_HIGH, BL_HIGH, BL_LOW) == BL_OK);
    assert(state.q == BL_HIGH);
    assert(bl_dff_step(&state, BL_LOW, BL_HIGH, BL_LOW) == BL_OK);
    assert(state.q == BL_HIGH); /* no new edge: hold state */
    assert(bl_dff_step(&state, BL_LOW, BL_LOW, BL_LOW) == BL_OK);
    assert(bl_dff_step(&state, BL_LOW, BL_HIGH, BL_LOW) == BL_OK);
    assert(state.q == BL_LOW);
    assert(bl_dff_step(&state, BL_HIGH, BL_HIGH, BL_HIGH) == BL_OK);
    assert(state.q == BL_LOW); /* asynchronous reset dominates clock */
    assert(bl_dff_step(&state, BL_HIGH, BL_LOW, BL_LOW) == BL_OK);
    assert(bl_dff_step(&state, BL_HIGH, BL_HIGH, BL_LOW) == BL_OK);
    assert(state.q == BL_HIGH);
    assert(bl_dff_step(&state, BL_LOW, BL_UNKNOWN, BL_LOW) == BL_OK);
    assert(state.q == BL_UNKNOWN);

    bl_dff_state unchanged = { .q = BL_HIGH, .previous_clock = BL_LOW };
    assert(bl_dff_step(&unchanged, (bl_logic_value)9, BL_HIGH, BL_LOW) == BL_ERR_ARGUMENT);
    assert(unchanged.q == BL_HIGH && unchanged.previous_clock == BL_LOW);
    assert(bl_dff_step(NULL, BL_LOW, BL_LOW, BL_LOW) == BL_ERR_ARGUMENT);
}

static void test_invalid_arguments(void) {
    bl_status status = BL_OK;
    assert(bl_gate_evaluate(BL_GATE_NOT, NULL, 1, &status) == BL_UNKNOWN);
    assert(status == BL_ERR_ARGUMENT);
    assert(bl_gate_evaluate((bl_gate_type)99, NULL, 0, &status) == BL_UNKNOWN);
    assert(status == BL_ERR_INVALID_GATE);
    assert(bl_logic_abi_version() == BL_LOGIC_ABI_VERSION);
    assert(bl_circuit_evaluate(NULL, 1, NULL, 0, NULL) == BL_ERR_ARGUMENT);
}

int main(void) {
    test_two_input_truth_tables();
    test_unknown_semantics_and_arity();
    test_circuit();
    test_invalid_graphs();
    test_d_flip_flop_edges_and_reset();
    test_invalid_arguments();
    puts("BinLab C logic engine tests: OK");
    return 0;
}
