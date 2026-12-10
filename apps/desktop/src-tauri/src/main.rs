#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

extern "C" {
    fn bl_logic_abi_version() -> u32;
}

#[tauri::command]
fn engine_abi_version() -> u32 {
    // The C function returns a constant and retains no pointers or state.
    unsafe { bl_logic_abi_version() }
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![engine_abi_version])
        .run(tauri::generate_context!())
        .expect("failed to start BinLab desktop host");
}

#[cfg(test)]
mod tests {
    use super::engine_abi_version;

    #[test]
    fn native_host_links_c17_engine() {
        assert_eq!(engine_abi_version(), 1);
    }
}
