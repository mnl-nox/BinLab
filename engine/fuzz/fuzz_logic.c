#include "binlab/logic.h"

#include <stddef.h>
#include <stdint.h>
#include <stdlib.h>

#define FUZZ_COMPONENTS 16u
#define FUZZ_WIRES 64u

int LLVMFuzzerTestOneInput(const uint8_t *data, size_t size) {
    if (data == NULL || size < 2u) return 0;

    const size_t component_count = (size_t)(data[0] % FUZZ_COMPONENTS) + 1u;
    const size_t wire_count = (size_t)(data[1] % (FUZZ_WIRES + 1u));
    const size_t required = 2u + component_count * 2u + wire_count * 3u;
    if (size < required) return 0;

    bl_component components[FUZZ_COMPONENTS] = {0};
    bl_wire wires[FUZZ_WIRES] = {0};
    size_t offset = 2u;

    for (size_t i = 0; i < component_count; ++i) {
        const bl_gate_type type = (bl_gate_type)(data[offset++] % 9u);
        const uint8_t output = (uint8_t)(data[offset++] % 3u);
        uint8_t input_count = 2u;
        if (type == BL_GATE_INPUT) input_count = 0u;
        else if (type == BL_GATE_NOT || type == BL_GATE_OUTPUT) input_count = 1u;

        components[i].id = (uint32_t)(i + 1u);
        components[i].type = type;
        components[i].input_count = input_count;
        components[i].output = (bl_logic_value)output;
        for (size_t pin = 0; pin < BL_MAX_GATE_INPUTS; ++pin) {
            components[i].inputs[pin] = BL_UNKNOWN;
        }
    }

    for (size_t i = 0; i < wire_count; ++i) {
        wires[i].source_id = (uint32_t)(data[offset++] % component_count) + 1u;
        wires[i].destination_id = (uint32_t)(data[offset++] % component_count) + 1u;
        wires[i].destination_pin = (uint8_t)(data[offset++] % BL_MAX_GATE_INPUTS);
    }

    bl_diagnostic diagnostic = {0};
    const bl_status status = bl_circuit_evaluate(
        components, component_count, wires, wire_count, &diagnostic
    );

    if (status == BL_OK) {
        for (size_t i = 0; i < component_count; ++i) {
            if (components[i].output < BL_LOW || components[i].output > BL_UNKNOWN) {
                abort();
            }
            for (size_t pin = 0; pin < components[i].input_count; ++pin) {
                if (components[i].inputs[pin] < BL_LOW ||
                    components[i].inputs[pin] > BL_UNKNOWN) {
                    __builtin_trap();
                }
            }
        }
    }

    return 0;
}
