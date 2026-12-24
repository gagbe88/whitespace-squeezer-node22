# Whitespace Squeezer Node 22

[![make.fun contest](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)
[![contest rank](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/gagbe88/whitespace-squeezer-node22/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)
[![contest reward](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/gagbe88/whitespace-squeezer-node22/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)

This is my entry for the make.fun contest Whitespace Squeezer Node 22 (slug u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36). It is one TypeScript file on Node 22 with the standard library only. The program never decodes the input. It scans bytes and treats only 0x20 and 0x09 as blanks and only 0x0A as a line end, so every other byte is copied exactly, including multibyte UTF-8, a byte order mark, U+2028, U+2029 and the Unicode spaces. Inputs up to 16 MiB are read into one buffer and squeezed in a single pass; larger inputs are squeezed in 1 MiB pieces with the line state carried across the boundary. The file uses CommonJS require and keeps the hot loop branch light, which measured faster than the same logic loaded as an ES module. I benchmarked a byte scan into an output buffer, a regular expression over a latin1 string, a split and join, a 64 KiB stream, a 4 byte word scan and a run based scan, then kept the fastest correct one.

## The rule the kit adds to the brief

The brief starts the program with a path argument and expects the text on stdout. The kit RULES replace both: a run is started with no argument, reads the only file in /input and writes the squeezed text to /output/<id>.out. This program follows the kit. It also exits 0 on an empty input and writes an empty output file.

## Benchmarks

All figures are CPU seconds for the whole run, user plus system, measured with Node 22.23.4 on one core, mean of repeated runs. The copy baseline reads the file and writes it back unchanged, so it is the cost of Node start and the file traffic with no squeezing.

Synthetic mixes of 50 MB each, six files, 300 MB together, mean of 3 runs:

```
copy baseline                          0.790
regex over a latin1 string            11.537
split lines and words, join            7.400
4 byte word scan                       2.988
byte scan, whole buffer, ES module     2.336
byte scan, whole buffer, CommonJS      2.033
byte scan, 64 KiB pieces               1.904
run scan, 64 KiB pieces                1.812
final program, 1 MiB pieces            1.771
```

Ten files shaped like the hidden pack in RULES, 42.4 MB together, largest 8.7 MB, mean of 7 runs:

```
copy baseline                          0.712
final program, whole buffer path       0.951
final program beyond the baseline      0.239
```

For context, RULES publish 0.53 s net of the null control for the regex reference over the ten hidden tests and 0.24 s net for a pass over the bytes of a Buffer into an output Buffer. My synthetic set is not the hidden pack, so the comparison is indicative only.

## Tests

The program passed 27 of 27 local cases: the six public examples from the kit with their published answers, fifteen edge cases and six 50 MB synthetic mixes. The edge cases cover an empty file, a single LF, blanks with no newline, blanks at both ends, a missing final newline, a leading byte order mark, 200,000 character runs, quoted blanks, a written out backslash t, a single space, a carriage return, mixed blank runs, Unicode spaces beside blanks, and several empty lines in a row. Two runs on the same input wrote the same bytes, exit code was 0 and nothing was written to stdout or stderr. The synthetic mixes lean to long lines, many empty lines, tab heavy text, no trailing newline, all whitespace and multibyte Unicode.

## Run it

```
node main.ts
```

Node 22.18 or later runs the TypeScript as it is. The run reads /input and writes /output, needs no network, starts no other program and is deterministic.

## Layout

```
main.ts             the entry point
.makefun/owner.json  entry wallet claim
LICENSE             MIT
```
