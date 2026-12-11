#include "binlab/logic.h"

_Static_assert(sizeof(bl_dff_state) == 8u, "bl_dff_state ABI layout changed");

static int valid_value(bl_logic_value value) {
    return value == BL_LOW || value == BL_HIGH || value == BL_UNKNOWN;
}

bl_status bl_dff_step(bl_dff_state *state, bl_logic_value data,
                      bl_logic_value clock, bl_logic_value reset) {
    if (state == NULL || !valid_value(data) || !valid_value(clock) ||
        !valid_value(reset) || !valid_value(state->q) ||
        !valid_value(state->previous_clock)) {
        return BL_ERR_ARGUMENT;
    }

    if (reset == BL_HIGH) {
        state->q = BL_LOW;
    } else if (reset == BL_UNKNOWN) {
        state->q = BL_UNKNOWN;
    } else if (clock == BL_UNKNOWN || state->previous_clock == BL_UNKNOWN) {
        state->q = BL_UNKNOWN;
    } else if (state->previous_clock == BL_LOW && clock == BL_HIGH) {
        state->q = data;
    }

    state->previous_clock = clock;
    return BL_OK;
}
