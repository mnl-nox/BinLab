#include "binlab/logic.h"

#include <assert.h>
#include <stdio.h>
#include <string.h>

static void test_truth_tables(void) {
    const bl_logic_value pair[] = { BL_HIGH, BL_LOW };
    bl_status status = BL_OK;
    assert(bl_gate_evaluate(BL_GATE_AND, pair, 2, &status) == BL_LOW && status == BL_OK);
    assert(bl_gate_evaluate(BL_GATE_OR, pair, 2, &status) == BL_HIGH && status == BL_OK);
    assert(bl_gate_evaluate(BL_GATE_XOR, pair, 2, &status) == BL_HIGH && status == BL_OK);
    assert(bl_gate_evaluate(BL_GATE_XNOR, pair, 2, &status) == BL_LOW && status == BL_OK);
    assert(bl_gate_evaluate(BL_GATE_NAND, pair, 2, &status) == BL_HIGH && status == BL_OK);
    assert(bl_gate_evaluate(BL_GATE_NOR, pair, 2, &status) == BL_LOW && status == BL_OK);
    assert(bl_gate_evaluate(BL_GATE_NOT, pair, 1, &status) == BL_LOW && status == BL_OK);
}

static void test_unknown_semantics(void) {
    const bl_logic_value and_inputs[] = { BL_LOW, BL_UNKNOWN };
    const bl_logic_value or_inputs[] = { BL_HIGH, BL_UNKNOWN };
    const bl_logic_value xor_inputs[] = { BL_HIGH, BL_UNKNOWN };
    bl_status status = BL_OK;
    assert(bl_gate_evaluate(BL_GATE_AND, and_inputs, 2, &status) == BL_LOW);
    assert(bl_gate_evaluate(BL_GATE_OR, or_inputs, 2, &status) == BL_HIGH);
    assert(bl_gate_evaluate(BL_GATE_XOR, xor_inputs, 2, &status) == BL_UNKNOWN);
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

static void test_cycle_and_multiple_driver(void) {
    bl_component cyclic[] = {
        { .id = 1, .type = BL_GATE_NOT, .input_count = 1, .output = BL_UNKNOWN }
    };
    const bl_wire loop[] = {{ .source_id = 1, .destination_id = 1, .destination_pin = 0 }};
    bl_diagnostic diagnostic;
    assert(bl_circuit_evaluate(cyclic, 1, loop, 1, &diagnostic) == BL_ERR_CYCLE);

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
}

static void test_invalid_arguments(void) {
    bl_status status = BL_OK;
    assert(bl_gate_evaluate(BL_GATE_NOT, NULL, 1, &status) == BL_UNKNOWN);
    assert(status == BL_ERR_ARGUMENT);
    assert(bl_logic_abi_version() == BL_LOGIC_ABI_VERSION);
    assert(bl_gate_evaluate((bl_gate_type)99, NULL, 0, &status) == BL_UNKNOWN);
    assert(status == BL_ERR_INVALID_GATE);
}

int main(void) {
    test_truth_tables();
    test_unknown_semantics();
    test_circuit();
    test_cycle_and_multiple_driver();
    test_invalid_arguments();
    puts("BinLab C logic engine tests: OK");
    return 0;
}
