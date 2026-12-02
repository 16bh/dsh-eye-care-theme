# Eye-care tint

![Warm paper and soft green, light and dark](assets/preview.png)

Adds two eye-care color tones to the DeepSeek Harness Web GUI on top of the built-in light and dark appearance:

- **Warm paper (米黄)** — a warm, low-saturation paper palette.
- **Soft green (豆沙绿)** — a soft green-gray palette.

Choose one in **Settings → General → Eye-care tint** (right below Appearance). Both tones supply their own light and dark values, so switching Appearance between light, dark, and system stays coherent. Code syntax colors are intentionally left alone so code keeps its semantic colors.

Scope and behavior:

- Applies to the Web GUI only; native window chrome and other applications keep their own colors.
- The choice is stored in this browser's `localStorage` (`dsh.eye-care-theme`), not in the profile settings document, so it does not travel to other browsers or machines.
- Turning the bundle off restores the default palette; the saved choice stays so re-enabling brings it back.
- The Host boot script paints the canvas with the default background before client plugins load, so a reload can briefly show the default background before the tint applies. The delay depends on client load time.

Implementation: the client half overrides the neutral color ramps (`--dsw-static-neutral-*`) through `ctx.theme.overrideTokens()`, so every `--dsw-alias-*` token derived from them follows, plus the few tokens whose colors are written literally (menu surfaces, user bubble, glass sidebar, dark-mode borders).

## Install

```bash
dsh plugin --profile desktop add github:16bh/dsh-eye-care-theme
```

Then add `dsh-eye-care-theme` to the profile's `dsh.profile.bundles` list in `~/.dsh/profiles/desktop/package.json` and restart DSH. For local development, install it as a link instead, so edits take effect without reinstalling:

```bash
dsh plugin --profile desktop add link:$HOME/Documents/deepseek-harness/plugins/dsh-eye-care-theme
```

## License

MIT
