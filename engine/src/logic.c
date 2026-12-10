#include "binlab/logic.h"

#include <stdlib.h>
#include <string.h>

_Static_assert(sizeof(bl_gate_type) == sizeof(int), "C gate enum ABI mismatch");
_Static_assert(sizeof(bl_logic_value) == sizeof(int), "C logic enum ABI mismatch");
_Static_assert(sizeof(bl_status) == sizeof(int), "C status enum ABI mismatch");
_Static_assert(sizeof(bl_component) == 48u, "bl_component ABI layout changed");
_Static_assert(sizeof(bl_wire) == 12u, "bl_wire ABI layout changed");
_Static_assert(sizeof(bl_diagnostic) == 12u, "bl_diagnostic ABI layout changed");

typedef struct bl_component_ref {
    uint32_t id;
    size_t index;
} bl_component_ref;

static int compare_component_ref(const void *left, const void *right) {
    const bl_component_ref *a = left;
    const bl_component_ref *b = right;
    if (a->id < b->id) return -1;
    if (a->id > b->id) return 1;
    return 0;
}

static size_t find_component(const bl_component_ref *refs, size_t count, uint32_t id) {
    size_t low = 0, high = count;
    while (low < high) {
        size_t middle = low + (high - low) / 2;
        if (refs[middle].id == id) return refs[middle].index;
        if (refs[middle].id < id) low = middle + 1;
        else high = middle;
    }
    return count;
}

static int is_valid_value(bl_logic_value value) {
    return value == BL_LOW || value == BL_HIGH || value == BL_UNKNOWN;
}

uint32_t bl_logic_abi_version(void) {
    return BL_LOGIC_ABI_VERSION;
}

const char *bl_status_string(bl_status status) {
    switch (status) {
        case BL_OK: return "ok";
        case BL_ERR_ARGUMENT: return "invalid argument";
        case BL_ERR_LIMIT: return "resource limit exceeded";
        case BL_ERR_DUPLICATE_ID: return "duplicate component id";
        case BL_ERR_BAD_REFERENCE: return "wire references an unknown component";
        case BL_ERR_BAD_PIN: return "wire references an invalid pin";
        case BL_ERR_MULTIPLE_DRIVERS: return "input pin has multiple drivers";
        case BL_ERR_CYCLE: return "combinational cycle detected";
        case BL_ERR_NO_MEMORY: return "memory allocation failed";
        case BL_ERR_INVALID_GATE: return "invalid gate type or arity";
        default: return "unknown status";
    }
}

bl_logic_value bl_gate_evaluate(bl_gate_type type,
                                const bl_logic_value *inputs,
                                size_t input_count,
                                bl_status *status) {
    if (status != NULL) *status = BL_OK;
    if (input_count > BL_MAX_GATE_INPUTS || (input_count > 0 && inputs == NULL)) {
        if (status != NULL) *status = BL_ERR_ARGUMENT;
        return BL_UNKNOWN;
    }
    for (size_t i = 0; i < input_count; ++i) {
        if (!is_valid_value(inputs[i])) {
            if (status != NULL) *status = BL_ERR_ARGUMENT;
            return BL_UNKNOWN;
        }
    }

    if (type == BL_GATE_INPUT) {
        if (status != NULL) *status = BL_ERR_INVALID_GATE;
        return BL_UNKNOWN;
    }
    if (type == BL_GATE_NOT) {
        if (input_count != 1) {
            if (status != NULL) *status = BL_ERR_INVALID_GATE;
            return BL_UNKNOWN;
        }
        if (inputs[0] == BL_UNKNOWN) return BL_UNKNOWN;
        return inputs[0] == BL_HIGH ? BL_LOW : BL_HIGH;
    }
    if (type == BL_GATE_OUTPUT) {
        if (input_count != 1) {
            if (status != NULL) *status = BL_ERR_INVALID_GATE;
            return BL_UNKNOWN;
        }
        return inputs[0];
    }
    if (input_count < 2) {
        if (status != NULL) *status = BL_ERR_INVALID_GATE;
        return BL_UNKNOWN;
    }

    int saw_unknown = 0;
    int saw_low = 0;
    int saw_high = 0;
    unsigned parity = 0;
    for (size_t i = 0; i < input_count; ++i) {
        if (inputs[i] == BL_UNKNOWN) {
            saw_unknown = 1;
            continue;
        }
        if (inputs[i] == BL_HIGH) {
            saw_high = 1;
            parity ^= 1u;
        } else {
            saw_low = 1;
        }
    }

    switch (type) {
        case BL_GATE_AND:
            if (saw_low) return BL_LOW;
            return saw_unknown ? BL_UNKNOWN : BL_HIGH;
        case BL_GATE_NAND:
            if (saw_low) return BL_HIGH;
            return saw_unknown ? BL_UNKNOWN : BL_LOW;
        case BL_GATE_OR:
            if (saw_high) return BL_HIGH;
            return saw_unknown ? BL_UNKNOWN : BL_LOW;
        case BL_GATE_NOR:
            if (saw_high) return BL_LOW;
            return saw_unknown ? BL_UNKNOWN : BL_HIGH;
        case BL_GATE_XOR:
            return saw_unknown ? BL_UNKNOWN : (parity ? BL_HIGH : BL_LOW);
        case BL_GATE_XNOR:
            return saw_unknown ? BL_UNKNOWN : (parity ? BL_LOW : BL_HIGH);
        default:
            (void)saw_high;
            if (status != NULL) *status = BL_ERR_INVALID_GATE;
            return BL_UNKNOWN;
    }
}

static bl_status fail(bl_diagnostic *diagnostic, bl_status status,
                      uint32_t component_id, uint32_t wire_index) {
    if (diagnostic != NULL) {
        diagnostic->status = status;
        diagnostic->component_id = component_id;
        diagnostic->wire_index = wire_index;
    }
    return status;
}

bl_status bl_circuit_evaluate(bl_component *components,
                              size_t component_count,
                              const bl_wire *wires,
                              size_t wire_count,
                              bl_diagnostic *diagnostic) {
    if (diagnostic != NULL) {
        diagnostic->status = BL_OK;
        diagnostic->component_id = 0;
        diagnostic->wire_index = 0;
    }
    if ((component_count > 0 && components == NULL) ||
        (wire_count > 0 && wires == NULL)) {
        return fail(diagnostic, BL_ERR_ARGUMENT, 0, 0);
    }
    if (component_count == 0 || component_count > BL_MAX_COMPONENTS ||
        wire_count > BL_MAX_WIRES) {
        return fail(diagnostic, BL_ERR_LIMIT, 0, 0);
    }

    size_t *indegree = calloc(component_count, sizeof(*indegree));
    size_t *queue = calloc(component_count, sizeof(*queue));
    size_t *first_out = malloc(component_count * sizeof(*first_out));
    size_t *last_out = malloc(component_count * sizeof(*last_out));
    size_t *next_wire = wire_count > 0 ? malloc(wire_count * sizeof(*next_wire)) : NULL;
    size_t *wire_destinations = wire_count > 0 ? malloc(wire_count * sizeof(*wire_destinations)) : NULL;
    unsigned char *driven = calloc(component_count * BL_MAX_GATE_INPUTS, 1u);
    bl_component_ref *refs = malloc(component_count * sizeof(*refs));

    if (indegree == NULL || queue == NULL || first_out == NULL || last_out == NULL ||
        driven == NULL || refs == NULL ||
        (wire_count > 0 && (next_wire == NULL || wire_destinations == NULL))) {
        free(indegree); free(queue); free(first_out); free(last_out);
        free(next_wire); free(wire_destinations); free(driven); free(refs);
        return fail(diagnostic, BL_ERR_NO_MEMORY, 0, 0);
    }

    for (size_t i = 0; i < component_count; ++i) {
        first_out[i] = SIZE_MAX;
        last_out[i] = SIZE_MAX;
        refs[i].id = components[i].id;
        refs[i].index = i;
    }
    qsort(refs, component_count, sizeof(*refs), compare_component_ref);

    bl_status result = BL_OK;
    for (size_t i = 1; i < component_count; ++i) {
        if (refs[i - 1].id == refs[i].id) {
            result = fail(diagnostic, BL_ERR_DUPLICATE_ID, refs[i].id, 0);
            goto cleanup;
        }
    }

    for (size_t i = 0; i < component_count; ++i) {
        if (components[i].type < BL_GATE_INPUT || components[i].type > BL_GATE_XNOR ||
            components[i].input_count > BL_MAX_GATE_INPUTS) {
            result = fail(diagnostic, BL_ERR_INVALID_GATE, components[i].id, 0);
            goto cleanup;
        }
        if (components[i].type == BL_GATE_INPUT && components[i].input_count != 0) {
            result = fail(diagnostic, BL_ERR_INVALID_GATE, components[i].id, 0);
            goto cleanup;
        }
        if (components[i].type == BL_GATE_NOT && components[i].input_count != 1) {
            result = fail(diagnostic, BL_ERR_INVALID_GATE, components[i].id, 0);
            goto cleanup;
        }
        if ((components[i].type == BL_GATE_OUTPUT && components[i].input_count != 1) ||
            (components[i].type >= BL_GATE_AND && components[i].type <= BL_GATE_XNOR &&
             components[i].type != BL_GATE_NOT && components[i].input_count < 2)) {
            result = fail(diagnostic, BL_ERR_INVALID_GATE, components[i].id, 0);
            goto cleanup;
        }
        if (!is_valid_value(components[i].output)) {
            result = fail(diagnostic, BL_ERR_ARGUMENT, components[i].id, 0);
            goto cleanup;
        }
    }

    for (size_t w = 0; w < wire_count; ++w) {
        size_t src = find_component(refs, component_count, wires[w].source_id);
        size_t dst = find_component(refs, component_count, wires[w].destination_id);
        if (src == component_count || dst == component_count) {
            result = fail(diagnostic, BL_ERR_BAD_REFERENCE, 0, (uint32_t)w);
            goto cleanup;
        }
        if (components[dst].type == BL_GATE_INPUT ||
            wires[w].destination_pin >= components[dst].input_count) {
            result = fail(diagnostic, BL_ERR_BAD_PIN, components[dst].id, (uint32_t)w);
            goto cleanup;
        }
        size_t slot = dst * BL_MAX_GATE_INPUTS + wires[w].destination_pin;
        if (driven[slot] != 0u) {
            result = fail(diagnostic, BL_ERR_MULTIPLE_DRIVERS, components[dst].id, (uint32_t)w);
            goto cleanup;
        }
        driven[slot] = 1u;
        indegree[dst]++;
        wire_destinations[w] = dst;
        next_wire[w] = SIZE_MAX;
        if (first_out[src] == SIZE_MAX) first_out[src] = w;
        else next_wire[last_out[src]] = w;
        last_out[src] = w;
    }

    /* Validate every required input before changing any simulation value. */
    for (size_t i = 0; i < component_count; ++i) {
        for (size_t p = 0; p < components[i].input_count; ++p) {
            if (driven[i * BL_MAX_GATE_INPUTS + p] == 0u) {
                result = fail(diagnostic, BL_ERR_BAD_PIN, components[i].id, 0);
                goto cleanup;
            }
        }
    }

    /* Build a deterministic topological order before evaluating anything. */
    size_t head = 0, tail = 0;
    for (size_t i = 0; i < component_count; ++i) {
        if (indegree[i] == 0) queue[tail++] = i;
    }
    while (head < tail) {
        size_t current = queue[head++];
        for (size_t w = first_out[current]; w != SIZE_MAX; w = next_wire[w]) {
            size_t dst = wire_destinations[w];
            if (indegree[dst] == 0) {
                result = fail(diagnostic, BL_ERR_BAD_REFERENCE, components[dst].id, (uint32_t)w);
                goto cleanup;
            }
            indegree[dst]--;
            if (indegree[dst] == 0) queue[tail++] = dst;
        }
    }
    if (tail != component_count) {
        result = fail(diagnostic, BL_ERR_CYCLE, 0, 0);
        goto cleanup;
    }

    /* A valid order is known; initialize input pins and propagate values. */
    for (size_t i = 0; i < component_count; ++i) {
        for (size_t p = 0; p < components[i].input_count; ++p) {
            components[i].inputs[p] = BL_UNKNOWN;
        }
    }
    for (size_t order = 0; order < component_count; ++order) {
        size_t current = queue[order];
        bl_component *component = &components[current];
        if (component->type != BL_GATE_INPUT) {
            bl_status gate_status = BL_OK;
            component->output = bl_gate_evaluate(component->type, component->inputs,
                                                  component->input_count, &gate_status);
            if (gate_status != BL_OK) {
                result = fail(diagnostic, gate_status, component->id, 0);
                goto cleanup;
            }
        }
        for (size_t w = first_out[current]; w != SIZE_MAX; w = next_wire[w]) {
            size_t dst = wire_destinations[w];
            components[dst].inputs[wires[w].destination_pin] = component->output;
        }
    }

cleanup:
    free(indegree); free(queue); free(first_out); free(last_out);
    free(next_wire); free(wire_destinations); free(driven); free(refs);
    return result;
}
