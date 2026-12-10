#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use serde::{Deserialize, Serialize};

const MAX_COMPONENTS: usize = 4096;
const MAX_WIRES: usize = 16384;
const MAX_GATE_INPUTS: u8 = 8;

#[repr(C)]
#[derive(Clone, Copy)]
struct CComponent {
    id: u32,
    gate_type: i32,
    input_count: u8,
    padding: [u8; 3],
    inputs: [i32; 8],
    output: i32,
}

#[repr(C)]
#[derive(Clone, Copy)]
struct CWire {
    source_id: u32,
    destination_id: u32,
    destination_pin: u8,
    padding: [u8; 3],
}

#[repr(C)]
struct CDiagnostic {
    status: i32,
    component_id: u32,
    wire_index: u32,
}

const _: [(); 48] = [(); std::mem::size_of::<CComponent>()];
const _: [(); 12] = [(); std::mem::size_of::<CWire>()];
const _: [(); 12] = [(); std::mem::size_of::<CDiagnostic>()];

extern "C" {
    fn bl_logic_abi_version() -> u32;
    fn bl_circuit_evaluate(
        components: *mut CComponent,
        component_count: usize,
        wires: *const CWire,
        wire_count: usize,
        diagnostic: *mut CDiagnostic,
    ) -> i32;
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct ComponentInput {
    id: u32,
    kind: String,
    input_count: u8,
    value: Option<u8>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct WireInput {
    source_id: u32,
    destination_id: u32,
    destination_pin: u8,
}

#[derive(Serialize, Debug)]
#[serde(rename_all = "camelCase")]
struct SignalValue {
    id: u32,
    value: u8,
}

#[derive(Serialize, Debug)]
#[serde(rename_all = "camelCase")]
struct SimulationResult {
    engine_abi_version: u32,
    values: Vec<SignalValue>,
}

fn gate_code(kind: &str) -> Result<i32, String> {
    match kind {
        "INPUT" => Ok(0),
        "OUTPUT" => Ok(1),
        "AND" => Ok(2),
        "OR" => Ok(3),
        "NOT" => Ok(4),
        "NAND" => Ok(5),
        "NOR" => Ok(6),
        "XOR" => Ok(7),
        "XNOR" => Ok(8),
        _ => Err(format!("Unsupported component type: {kind}")),
    }
}

fn status_name(status: i32) -> &'static str {
    match status {
        0 => "ok",
        1 => "invalid argument",
        2 => "resource limit exceeded",
        3 => "duplicate component id",
        4 => "unknown component reference",
        5 => "invalid pin",
        6 => "multiple drivers",
        7 => "combinational cycle",
        8 => "out of memory",
        9 => "invalid gate or arity",
        _ => "unknown engine error",
    }
}

#[tauri::command]
fn engine_abi_version() -> u32 {
    // The C function returns a constant and retains no pointers or state.
    unsafe { bl_logic_abi_version() }
}

#[tauri::command]
fn simulate_combinational(
    components: Vec<ComponentInput>,
    wires: Vec<WireInput>,
) -> Result<SimulationResult, String> {
    if components.is_empty() || components.len() > MAX_COMPONENTS {
        return Err(format!(
            "Component count must be between 1 and {MAX_COMPONENTS}."
        ));
    }
    if wires.len() > MAX_WIRES {
        return Err(format!("Wire count exceeds {MAX_WIRES}."));
    }

    let mut native_components = Vec::with_capacity(components.len());
    for component in components {
        if component.input_count > MAX_GATE_INPUTS {
            return Err(format!(
                "Component {} exceeds the input pin limit.",
                component.id
            ));
        }
        let value = match component.value {
            Some(0) => 0,
            Some(1) => 1,
            Some(2) | None => 2,
            Some(other) => {
                return Err(format!(
                    "Invalid logic value {other} for component {}.",
                    component.id
                ));
            }
        };
        native_components.push(CComponent {
            id: component.id,
            gate_type: gate_code(&component.kind)?,
            input_count: component.input_count,
            padding: [0; 3],
            inputs: [2; 8],
            output: value,
        });
    }

    let native_wires: Vec<CWire> = wires
        .into_iter()
        .map(|wire| CWire {
            source_id: wire.source_id,
            destination_id: wire.destination_id,
            destination_pin: wire.destination_pin,
            padding: [0; 3],
        })
        .collect();

    let mut diagnostic = CDiagnostic {
        status: 0,
        component_id: 0,
        wire_index: 0,
    };
    let status = unsafe {
        bl_circuit_evaluate(
            native_components.as_mut_ptr(),
            native_components.len(),
            native_wires.as_ptr(),
            native_wires.len(),
            &mut diagnostic,
        )
    };
    if status != 0 {
        return Err(format!(
            "{} (component {}, wire {})",
            status_name(status),
            diagnostic.component_id,
            diagnostic.wire_index
        ));
    }

    let values = native_components
        .into_iter()
        .map(|component| SignalValue {
            id: component.id,
            value: component.output as u8,
        })
        .collect();

    Ok(SimulationResult {
        engine_abi_version: engine_abi_version(),
        values,
    })
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            engine_abi_version,
            simulate_combinational
        ])
        .run(tauri::generate_context!())
        .expect("failed to start BinLab desktop host");
}

#[cfg(test)]
mod tests {
    use super::{engine_abi_version, simulate_combinational, ComponentInput, WireInput};

    #[test]
    fn native_host_links_c17_engine() {
        assert_eq!(engine_abi_version(), 1);
    }

    #[test]
    fn native_host_evaluates_xor_through_c_abi() {
        let components = vec![
            ComponentInput {
                id: 1,
                kind: "INPUT".into(),
                input_count: 0,
                value: Some(1),
            },
            ComponentInput {
                id: 2,
                kind: "INPUT".into(),
                input_count: 0,
                value: Some(0),
            },
            ComponentInput {
                id: 3,
                kind: "XOR".into(),
                input_count: 2,
                value: None,
            },
            ComponentInput {
                id: 4,
                kind: "OUTPUT".into(),
                input_count: 1,
                value: None,
            },
        ];
        let wires = vec![
            WireInput {
                source_id: 1,
                destination_id: 3,
                destination_pin: 0,
            },
            WireInput {
                source_id: 2,
                destination_id: 3,
                destination_pin: 1,
            },
            WireInput {
                source_id: 3,
                destination_id: 4,
                destination_pin: 0,
            },
        ];
        let result =
            simulate_combinational(components, wires).expect("C engine should evaluate XOR");
        assert_eq!(result.engine_abi_version, 1);
        assert_eq!(result.values.iter().find(|v| v.id == 4).unwrap().value, 1);
    }

    #[test]
    fn native_host_rejects_multiple_drivers() {
        let components = vec![
            ComponentInput {
                id: 1,
                kind: "INPUT".into(),
                input_count: 0,
                value: Some(1),
            },
            ComponentInput {
                id: 2,
                kind: "INPUT".into(),
                input_count: 0,
                value: Some(0),
            },
            ComponentInput {
                id: 3,
                kind: "NOT".into(),
                input_count: 1,
                value: None,
            },
        ];
        let wires = vec![
            WireInput {
                source_id: 1,
                destination_id: 3,
                destination_pin: 0,
            },
            WireInput {
                source_id: 2,
                destination_id: 3,
                destination_pin: 0,
            },
        ];
        let error = simulate_combinational(components, wires).unwrap_err();
        assert!(error.contains("multiple drivers"));
    }
}
