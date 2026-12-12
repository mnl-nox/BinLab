# Product scope — BinLab Digital Logic Simulator

## Product statement

BinLab is a local-first desktop application for constructing, simulating and understanding digital logic circuits. Its primary user workflow is: place components, connect pins, configure inputs and clock, run the simulation, inspect propagation and state, then save or export the experiment.

## In scope

### Logic primitives
- Inputs and outputs with explicit logic levels.
- AND, OR, NOT, NAND, NOR, XOR and XNOR gates.
- Multi-input gates with documented arity and pin ordering.
- Inverters and fan-out connections.

### Circuit construction
- Canvas with pan, zoom, selection and grid.
- Component placement, rotation, deletion and property editing.
- Pin-to-pin connections with validation.
- Wire routing and visual indication of signal values.
- Undo/redo and project save/load.

### Simulation
- Deterministic combinational evaluation.
- Explicit event ordering and propagation semantics.
- Sequential state: latches, edge-triggered flip-flops and registers.
- Clock configuration and edge-triggered state transitions.
- Detection/reporting of invalid graphs and combinational loops.
- Bounded event queues and resource limits.

### Learning and inspection
- Live truth tables and component properties.
- Signal animation driven by the authoritative engine state.
- Timing diagrams and step/run/pause/reset controls.
- Guided tutorials and reference circuits.
- Export of circuit diagrams and timing data.

## Explicitly out of scope

The active product will not include the old numerical converter, generic binary artifact reader, source/assembly inspection, general-purpose CPU/OS/network/security/AI labs, arbitrary script execution, remote account service or cloud collaboration in the first deliverable. The old code is preserved under `archive/` and in Git history; it is not a dependency of the new simulator.

## Semantic decisions required before stable release

The following are architectural contracts, not UI implementation details:
1. Logic value model: at minimum LOW, HIGH and UNKNOWN; HIGH-IMPEDANCE is considered only if bus modeling requires it.
2. Driver resolution: define how multiple drivers are detected and reported.
3. Combinational loops: reject by default or report non-convergence under a bounded fixed-point policy. The initial implementation should reject unsupported cycles.
4. Propagation: define whether gates are zero-delay or use explicit configurable delays. The initial deterministic engine may use delta cycles; visual animation must not change simulation semantics.
5. Sequential update: define sampling edge, reset behavior and simultaneous state update.
6. Width and arity: define supported input counts and vector widths, with hard limits.

## Acceptance gates

A feature is complete only when its semantics are documented, tests cover nominal and adversarial inputs, UI behavior is accessible, and documentation/tutorial examples match the shipped behavior. Release gates are maintained in [ROADMAP.md](ROADMAP.md).
