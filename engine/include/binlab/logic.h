#ifndef BINLAB_LOGIC_H
#define BINLAB_LOGIC_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define BL_LOGIC_ABI_VERSION 1u
#define BL_MAX_COMPONENTS 4096u
#define BL_MAX_WIRES 16384u
#define BL_MAX_GATE_INPUTS 8u

typedef enum bl_status {
    BL_OK = 0,
    BL_ERR_ARGUMENT = 1,
    BL_ERR_LIMIT = 2,
    BL_ERR_DUPLICATE_ID = 3,
    BL_ERR_BAD_REFERENCE = 4,
    BL_ERR_BAD_PIN = 5,
    BL_ERR_MULTIPLE_DRIVERS = 6,
    BL_ERR_CYCLE = 7,
    BL_ERR_NO_MEMORY = 8,
    BL_ERR_INVALID_GATE = 9
} bl_status;

typedef enum bl_logic_value {
    BL_LOW = 0,
    BL_HIGH = 1,
    BL_UNKNOWN = 2
} bl_logic_value;

typedef enum bl_gate_type {
    BL_GATE_INPUT = 0,
    BL_GATE_OUTPUT = 1,
    BL_GATE_AND = 2,
    BL_GATE_OR = 3,
    BL_GATE_NOT = 4,
    BL_GATE_NAND = 5,
    BL_GATE_NOR = 6,
    BL_GATE_XOR = 7,
    BL_GATE_XNOR = 8
} bl_gate_type;

typedef struct bl_component {
    uint32_t id;
    bl_gate_type type;
    uint8_t input_count;
    bl_logic_value inputs[BL_MAX_GATE_INPUTS];
    bl_logic_value output;
} bl_component;

typedef struct bl_wire {
    uint32_t source_id;
    uint32_t destination_id;
    uint8_t destination_pin;
} bl_wire;

typedef struct bl_dff_state {
    bl_logic_value q;
    bl_logic_value previous_clock;
} bl_dff_state;

typedef struct bl_diagnostic {
    bl_status status;
    uint32_t component_id;
    uint32_t wire_index;
} bl_diagnostic;

uint32_t bl_logic_abi_version(void);

/*
 * Steps a positive-edge-triggered D flip-flop with active-high asynchronous
 * reset. State is caller-owned and survives between calls. UNKNOWN clock or
 * reset propagates conservatively to Q.
 */
bl_status bl_dff_step(bl_dff_state *state, bl_logic_value data,
                      bl_logic_value clock, bl_logic_value reset);
const char *bl_status_string(bl_status status);
bl_logic_value bl_gate_evaluate(bl_gate_type type,
                                const bl_logic_value *inputs,
                                size_t input_count,
                                bl_status *status);

/*
 * Evaluates a combinational circuit in deterministic topological order.
 * INPUT component outputs are supplied by the caller. OUTPUT components
 * expose their single connected input as output. The function mutates only
 * component input/output values; topology and IDs remain unchanged.
 */
bl_status bl_circuit_evaluate(bl_component *components,
                              size_t component_count,
                              const bl_wire *wires,
                              size_t wire_count,
                              bl_diagnostic *diagnostic);

#ifdef __cplusplus
}
#endif

#endif
