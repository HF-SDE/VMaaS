# vmaas-fs

LittleFS mounting, whole-file text reading and atomic whole-file writing
(`storage.h`), plus `LittleFsPort` (`file_io.h`), the device-side `FilePort`
the vmaas-events journal runs on.

```c++
#include "storage.h"

if (vmaas::fs::mount("storage", "/storage"))
{
    static char text[2048];
    const int n = vmaas::fs::read_text_file("/storage/config.json", text, sizeof(text));
    // n >= 0: bytes read.  -1: cannot open or read.  -2: does not fit.
}
```

`mount()` never formats. A partition that will not mount is a fault to report,
not damage to paper over; the caller decides what to do about it.
Main-Controller logs and falls back to its config defaults; Motorcontrol then
finds no config.json and goes into its config-error state (it has no default
wiring).

`read_text_file()` rejects a file larger than the buffer rather than shortening it.
`write_text_file()` writes `<path>.tmp` and renames it over the target, so a
power cut leaves either the old file or the new one whole.

## No host tests

This library is ESP-IDF only and has no `platform = native` suite. Everything
here is a thin wrapper over `esp_littlefs` and stdio, so a mock of it would
test the mock. `mount()` and `read_text_file()` are covered on hardware by the
config-loading checks in each firmware: a good file, a missing file, a
malformed file, and a file larger than the buffer.
