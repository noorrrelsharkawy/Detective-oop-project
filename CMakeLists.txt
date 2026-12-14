cmake_minimum_required(VERSION 3.16)
project(TheLastClue LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

if(NOT CMAKE_BUILD_TYPE AND NOT CMAKE_CONFIGURATION_TYPES)
    set(CMAKE_BUILD_TYPE Release CACHE STRING "" FORCE)
endif()

if(MSVC)
    add_compile_options(/W4)
else()
    add_compile_options(-Wall -Wextra)
endif()

# ---- the console build: the original team files, unchanged ----
add_executable(TheLastClueConsole main.cpp Project.cpp)

# ---- the graphical build: the same model, SFML on top ----
add_executable(TheLastClue
    gui/main_gui.cpp
    gui/GameUI.cpp
    gui/Draw.cpp
    gui/Assets.cpp
    gui/Widgets.cpp
    Project.cpp
)
target_include_directories(TheLastClue PRIVATE
    ${CMAKE_CURRENT_SOURCE_DIR}
    ${CMAKE_CURRENT_SOURCE_DIR}/gui)

find_package(SFML 2.5 COMPONENTS graphics window system REQUIRED)
target_link_libraries(TheLastClue PRIVATE sfml-graphics sfml-window sfml-system)

add_custom_command(TARGET TheLastClue POST_BUILD
    COMMAND ${CMAKE_COMMAND} -E copy_directory
            ${CMAKE_CURRENT_SOURCE_DIR}/assets
            $<TARGET_FILE_DIR:TheLastClue>/assets
    COMMENT "Copying assets next to the executable")

if(WIN32)
    get_filename_component(SFML_PREFIX "${SFML_DIR}/../../.." ABSOLUTE)
    set(SFML_BIN_DIR "${SFML_PREFIX}/bin")
    message(STATUS "SFML DLLs are in: ${SFML_BIN_DIR}")
    foreach(DLL sfml-graphics-2 sfml-window-2 sfml-system-2)
        add_custom_command(TARGET TheLastClue POST_BUILD
            COMMAND ${CMAKE_COMMAND} -E copy_if_different
                    ${SFML_BIN_DIR}/${DLL}.dll
                    $<TARGET_FILE_DIR:TheLastClue>)
    endforeach()
endif()
