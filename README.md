# jwt-generator

A console app that generates JWT signing secrets without storing them.

- Uses Node's cryptographically secure random generator
- Writes no files or logs and makes no network requests
- Has no dependencies

## Requirements

Node.js 20 or newer.

## Usage

```bash
git clone https://github.com/bit-rec98/jwt-generator.git
cd jwt-generator
node src/cli.js
```

The secret appears on a temporary screen. Copy it, then press any key to clear it.

| Option | Description |
|---|---|
| `-a`, `--alg <name>` | `HS256` (default), `HS384` or `HS512` |
| `-f`, `--format <name>` | `base64url` (default), `base64` or `hex` |
| `-p`, `--print` | Print only the secret, for piping to another program |
| `-h`, `--help` | Show help |

### Examples

```bash
# A 64-byte secret in hex
node src/cli.js --alg HS512 --format hex

# Copy straight to the clipboard (Wayland, requires wl-copy)
node src/cli.js --print | wl-copy
```

## Secret sizes

Each secret has the minimum key size required by
[RFC 7518, section 3.2](https://www.rfc-editor.org/rfc/rfc7518#section-3.2).

| Algorithm | Random bytes |
|---|---|
| HS256 | 32 |
| HS384 | 48 |
| HS512 | 64 |

The secret is encoded text. Some JWT libraries use that text directly as the
key, while others expect you to decode it first. Use the same approach for
signing and verifying.

## Limitations

- Copied secrets stay in your clipboard, and a clipboard manager may save them.
- Output from `--print` stays in your terminal history unless you pipe it elsewhere.
- The screen can't be cleared if the process is force-killed (`kill -9`).
- The secret is in memory while the app runs, and Node can't guarantee that every
  copy is erased.

## Tests

```bash
npm test
```
