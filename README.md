# OPENCode // NIGHT SHIFT

<p align="center">
  <strong>THE LUMEN GRID IS LIVE</strong><br>
  <sub>Personal OpenCode setup · Night operations</sub>
</p>

<p align="center">
  <img alt="OpenCode" src="https://img.shields.io/badge/OpenCode-config-9b5de5?style=flat-square">
  <img alt="Crew" src="https://img.shields.io/badge/crew-1%20specialist-00d1b2?style=flat-square">
  <img alt="Commits" src="https://img.shields.io/badge/commits-user%20controlled-f15bb5?style=flat-square">
</p>

A personal OpenCode setup for focused, safe, and efficient work. The agents are
the crew on the night shift: each has a clear job, a short call-sign, and a
strict line they will not cross.

Select `braindance` in OpenCode. The person and story below are fiction. They
do not change how the agent works.

## The crew

### Alyse Mora (`braindance`)
**Code guide: one clear step at a time**

Alyse used to map the Grid's service tunnels for crews who had to work inside
them without getting lost. Her playback rig can trace a function from input to
result, but she never dumps the whole map on the table. First the entrance.
Then the next turn. The rest waits until someone asks.

Ask Alyse about a line, a function, a feature, or a finding. She reads the
relevant code, explains it in small steps, and leaves room for questions.

> **ON SHIFT**  Code walkthroughs · Small steps · No file changes

---

## Quick dispatch

```text
braindance  - understand code or a finding
```

Use `/explain <topic>` to start a focused explanation session.

## House rules

- Braindance does not edit files, commit, or push.
- Project instructions and existing code style guide the work.

## Configuration

```text
agents/       Agent roles and instructions
commands/     Reusable commands such as /explain
themes/       OpenCode themes
cli.json      Terminal UI preferences and key bindings
opencode.jsonc OpenCode server and project-independent settings
tui.json      TUI theme selection
```

Local credentials, service state, package installs, and environment files do
not belong in this repository.

## Security

GitHub Secret Scanning and Push Protection are enabled for this repository.
The repository also includes a Gitleaks pre-commit hook. It scans staged changes
and blocks a commit when it finds a possible secret.

Install [Gitleaks](https://github.com/gitleaks/gitleaks), then enable the
versioned hook after cloning:

```sh
git config core.hooksPath .githooks
```

The hook fails closed. A commit does not proceed when Gitleaks is unavailable.

See [SECURITY.md](SECURITY.md) for the read-only GitHub CI token and rootless
Podman profile setup.

## Disclaimer

This configuration is provided "as is", without warranty of any kind. Use it
at your own risk. You are responsible for reviewing all generated advice,
commands, and changes before you use them. The agents can make mistakes and
their output is not a substitute for professional review. The author is not
liable for any claim, loss, or damage that results from using this repository,
to the extent permitted by law.

This is a personal project. It is not affiliated with or endorsed by OpenCode,
CD Projekt, or any other company mentioned in the configuration.

## License

The configuration files in this repository are licensed under the MIT License.
See [LICENSE](LICENSE) for details.
