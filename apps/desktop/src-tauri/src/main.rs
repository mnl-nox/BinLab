#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use serde::{
    de::{SeqAccess, Visitor},
    Deserialize, Deserializer, Serialize,
};
use std::{fmt, marker::PhantomData};

const MAX_COMPONENTS: usize = 128;
const MAX_WIRES: usize = 1024;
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

#[repr(C)]
#[derive(Clone, Copy)]
struct CDffState {
    q: i32,
    previous_clock: i32,
}

const _: [(); 8] = [(); std::mem::size_of::<CDffState>()];

extern "C" {
    fn bl_logic_abi_version() -> u32;
    fn bl_dff_step(state: *mut CDffState, data: i32, clock: i32, reset: i32) -> i32;
    fn bl_circuit_evaluate(
        components: *mut CComponent,
        component_count: usize,
        wires: *const CWire,
        wire_count: usize,
        diagnostic: *mut CDiagnostic,
    ) -> i32;
}

/// A sequence that rejects excess elements while deserializing, before allocating
/// or retaining an unbounded Vec from an IPC payload.
struct BoundedVec<T, const MAX: usize>(Vec<T>);

impl<'de, T, const MAX: usize> Deserialize<'de> for BoundedVec<T, MAX>
where
    T: Deserialize<'de>,
{
    fn deserialize<D>(deserializer: D) -> Result<Self, D::Error>
    where
        D: Deserializer<'de>,
    {
        struct BoundedVisitor<T, const MAX: usize>(PhantomData<T>);

        impl<'de, T, const MAX: usize> Visitor<'de> for BoundedVisitor<T, MAX>
        where
            T: Deserialize<'de>,
        {
            type Value = BoundedVec<T, MAX>;

            fn expecting(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
                write!(formatter, "a sequence containing at most {MAX} elements")
            }

            fn visit_seq<A>(self, mut sequence: A) -> Result<Self::Value, A::Error>
            where
                A: SeqAccess<'de>,
            {
                let capacity = sequence.size_hint().unwrap_or(0).min(MAX);
                let mut values = Vec::with_capacity(capacity);

                while let Some(value) = sequence.next_element()? {
                    if values.len() == MAX {
                        return Err(<A::Error as serde::de::Error>::custom(format!(
                            "sequence exceeds the maximum of {MAX} elements"
                        )));
                    }
                    values.push(value);
                }

                Ok(BoundedVec(values))
            }
        }

        deserializer.deserialize_seq(BoundedVisitor::<T, MAX>(PhantomData))
    }
}

impl<T, const MAX: usize> BoundedVec<T, MAX> {
    fn into_inner(self) -> Vec<T> {
        self.0
    }
}

#[derive(Deserialize, Clone, Copy)]
enum ComponentKind {
    #[serde(rename = "INPUT")]
    Input,
    #[serde(rename = "OUTPUT")]
    Output,
    #[serde(rename = "AND")]
    And,
    #[serde(rename = "OR")]
    Or,
    #[serde(rename = "NOT")]
    Not,
    #[serde(rename = "NAND")]
    Nand,
    #[serde(rename = "NOR")]
    Nor,
    #[serde(rename = "XOR")]
    Xor,
    #[serde(rename = "XNOR")]
    Xnor,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct ComponentInput {
    id: u32,
    kind: ComponentKind,
    input_count: u8,
    value: Option<u8>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct WireInput {
    source_id: u32,
    destination_id: u32,
    destination_pin: u8,
}

#[derive(Serialize, Debug)]
#[serde(rename_all = "camelCase")]
struct DffStepResult {
    q: u8,
    previous_clock: u8,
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

fn gate_code(kind: ComponentKind) -> i32 {
    match kind {
        ComponentKind::Input => 0,
        ComponentKind::Output => 1,
        ComponentKind::And => 2,
        ComponentKind::Or => 3,
        ComponentKind::Not => 4,
        ComponentKind::Nand => 5,
        ComponentKind::Nor => 6,
        ComponentKind::Xor => 7,
        ComponentKind::Xnor => 8,
    }
}

fn status_name(status: i32) -> &'static str {
    match status {
        0 => "ok",
        1 => "invalid argument",
        2 => "resource limit exceeded",
        3 => "duplicate component id",
        4 => "bad reference",
        5 => "bad pin",
        6 => "multiple drivers",
        7 => "combinational cycle",
        8 => "no memory",
        9 => "invalid gate or arity",
        _ => "unknown engine error",
    }
}

#[tauri::command]
fn engine_abi_version() -> u32 {
    // The C function returns a constant and retains no pointers or state.
    unsafe { bl_logic_abi_version() }
}

fn logic_code(value: u8, label: &str) -> Result<i32, String> {
    match value {
        0..=2 => Ok(value as i32),
        _ => Err(format!("Invalid logic value {value} for {label}.")),
    }
}

#[tauri::command]
fn step_d_flip_flop(
    q: u8,
    previous_clock: u8,
    data: u8,
    clock: u8,
    reset: u8,
) -> Result<DffStepResult, String> {
    let mut state = CDffState {
        q: logic_code(q, "Q")?,
        previous_clock: logic_code(previous_clock, "previous clock")?,
    };
    let status = unsafe {
        bl_dff_step(
            &mut state,
            logic_code(data, "D")?,
            logic_code(clock, "clock")?,
            logic_code(reset, "reset")?,
        )
    };
    if status != 0 {
        return Err(status_name(status).to_string());
    }
    Ok(DffStepResult {
        q: state.q as u8,
        previous_clock: state.previous_clock as u8,
    })
}

#[tauri::command]
fn simulate_combinational(
    components: BoundedVec<ComponentInput, MAX_COMPONENTS>,
    wires: BoundedVec<WireInput, MAX_WIRES>,
) -> Result<SimulationResult, String> {
    let components = components.into_inner();
    let wires = wires.into_inner();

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
            gate_type: gate_code(component.kind),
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
            simulate_combinational,
            step_d_flip_flop
        ])
        .run(tauri::generate_context!())
        .expect("failed to start BinLab desktop host");
}

#[cfg(test)]
mod tests {
    use super::{
        engine_abi_version, simulate_combinational, step_d_flip_flop, ComponentInput,
        ComponentKind, WireInput,
    };

    #[test]
    fn ipc_sequences_reject_excess_elements_during_deserialization() {
        let oversized = format!("[{}, {}, {}]", 1, 2, 3);
        let parsed = serde_json::from_str::<super::BoundedVec<u8, 2>>(&oversized);
        assert!(parsed.is_err());
    }

    #[test]
    fn ipc_rejects_unknown_component_kinds_during_deserialization() {
        let parsed = serde_json::from_str::<super::ComponentInput>(
            r#"{"id":1,"kind":"RUN_SHELL","inputCount":0,"value":null}"#,
        );
        assert!(parsed.is_err());
    }

    #[test]
    fn ipc_rejects_unknown_component_fields() {
        let parsed = serde_json::from_str::<super::ComponentInput>(
            r#"{"id":1,"kind":"INPUT","inputCount":0,"value":null,"shell":"whoami"}"#,
        );
        assert!(parsed.is_err());
    }

    #[test]
    fn native_host_links_c17_engine() {
        assert_eq!(engine_abi_version(), 1);
    }

    #[test]
    fn native_host_steps_d_flip_flop_on_rising_edge() {
        let first = step_d_flip_flop(0, 0, 1, 1, 0).expect("valid DFF edge");
        assert_eq!(first.q, 1);
        assert_eq!(first.previous_clock, 1);
        let held = step_d_flip_flop(first.q, first.previous_clock, 0, 1, 0).expect("held clock");
        assert_eq!(held.q, 1);
        let reset = step_d_flip_flop(held.q, held.previous_clock, 1, 1, 1).expect("async reset");
        assert_eq!(reset.q, 0);
    }

    #[test]
    fn native_host_evaluates_xor_through_c_abi() {
        let components = vec![
            ComponentInput {
                id: 1,
                kind: ComponentKind::Input,
                input_count: 0,
                value: Some(1),
            },
            ComponentInput {
                id: 2,
                kind: ComponentKind::Input,
                input_count: 0,
                value: Some(0),
            },
            ComponentInput {
                id: 3,
                kind: ComponentKind::Xor,
                input_count: 2,
                value: None,
            },
            ComponentInput {
                id: 4,
                kind: ComponentKind::Output,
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
        let result = simulate_combinational(BoundedVec(components), BoundedVec(wires))
            .expect("C engine should evaluate XOR");
        assert_eq!(result.engine_abi_version, 1);
        assert_eq!(result.values.iter().find(|v| v.id == 4).unwrap().value, 1);
    }

    #[test]
    fn native_host_rejects_multiple_drivers() {
        let components = vec![
            ComponentInput {
                id: 1,
                kind: ComponentKind::Input,
                input_count: 0,
                value: Some(1),
            },
            ComponentInput {
                id: 2,
                kind: ComponentKind::Input,
                input_count: 0,
                value: Some(0),
            },
            ComponentInput {
                id: 3,
                kind: ComponentKind::Not,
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
        let error = simulate_combinational(BoundedVec(components), BoundedVec(wires))
            .unwrap_err();
        assert!(error.contains("multiple drivers"));
    }
}
