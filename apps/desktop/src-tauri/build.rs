fn main() {
    cc::Build::new()
        .file("../../../engine/src/logic.c")
        .file("../../../engine/src/sequential.c")
        .include("../../../engine/include")
        .std("c17")
        .warnings(true)
        .extra_warnings(true)
        .warnings_into_errors(true)
        .compile("binlab_logic");

    // Keep the native IPC surface explicit. New #[tauri::command] handlers
    // must be reviewed and added here intentionally before the frontend can call them.
    tauri_build::try_build(
        tauri_build::Attributes::new().app_manifest(
            tauri_build::AppManifest::new().commands(&[
                "engine_abi_version",
                "simulate_combinational",
                "step_d_flip_flop",
            ]),
        ),
    )
    .expect("failed to build Tauri application manifest");
}
