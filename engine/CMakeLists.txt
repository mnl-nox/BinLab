cmake_minimum_required(VERSION 3.16)
project(binlab_logic_engine VERSION 0.1.0 LANGUAGES C)

set(CMAKE_C_STANDARD 17)
set(CMAKE_C_STANDARD_REQUIRED ON)
set(CMAKE_C_EXTENSIONS OFF)

option(BINLAB_ENABLE_SANITIZERS "Enable AddressSanitizer and UndefinedBehaviorSanitizer" OFF)

add_library(binlab_logic STATIC src/logic.c src/sequential.c)
target_include_directories(binlab_logic PUBLIC ${CMAKE_CURRENT_SOURCE_DIR}/include)
target_compile_options(binlab_logic PRIVATE
  -Wall -Wextra -Wpedantic -Wconversion -Wshadow -Wstrict-prototypes
  -Werror
)

if(BINLAB_ENABLE_SANITIZERS AND CMAKE_C_COMPILER_ID MATCHES "GNU|Clang")
  target_compile_options(binlab_logic PUBLIC -fsanitize=address,undefined -fno-omit-frame-pointer)
  target_link_options(binlab_logic PUBLIC -fsanitize=address,undefined)
endif()

enable_testing()
add_executable(binlab_logic_tests tests/test_logic.c)
target_link_libraries(binlab_logic_tests PRIVATE binlab_logic)
target_compile_options(binlab_logic_tests PRIVATE -Wall -Wextra -Wpedantic -Wconversion -Wshadow -Werror)
add_test(NAME binlab_logic_tests COMMAND binlab_logic_tests)
