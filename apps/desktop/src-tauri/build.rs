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

    tauri_build::build();
}
