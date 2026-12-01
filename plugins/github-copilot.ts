// Loads GitHub Copilot customizations from the repository, if present:
//   .github/agents/<id>.agent.md  -> OpenCode agent <id>
//   .github/skills/**/SKILL.md    -> OpenCode skill (directory name = ID)
// Directories are searched from the current location up to the filesystem root;
// closer directories override farther ones. Copilot-specific frontmatter
// (tools, model, target, ...) is ignored because it does not map to OpenCode.
import { Plugin, Skill } from "@opencode/plugin"
import { readdir, readFile } from "node:fs/promises"
import path from "node:path"

type Doc = { meta: Record<string, unknown>; body: string }

function parse(text: string): Doc {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text)
  if (!match) return { meta: {}, body: text }
  const meta = Bun.YAML.parse(match[1])
  return {
    meta: meta && typeof meta === "object" ? (meta as Record<string, unknown>) : {},
    body: text.slice(match[0].length),
  }
}

const str = (value: unknown) => (typeof value === "string" && value.trim() ? value.trim() : undefined)

async function entries(dir: string) {
  return readdir(dir, { withFileTypes: true }).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT" || error.code === "ENOTDIR") return []
    throw error
  })
}

// Farthest first, so closer directories are applied later and win.
function ancestors(start: string) {
  const dirs: string[] = []
  for (let dir = path.resolve(start); ; dir = path.dirname(dir)) {
    dirs.unshift(dir)
    if (dir === path.dirname(dir)) return dirs
  }
}

// Same rules as OpenCode's skill discovery: a directory containing SKILL.md is
// one skill; hidden directories and node_modules are skipped; max depth 6.
async function findSkills(dir: string, depth = 0): Promise<string[]> {
  if (depth > 6) return []
  const found: string[] = []
  for (const entry of await entries(dir)) {
    if (!entry.isDirectory() || entry.name.startsWith(".") || entry.name === "node_modules") continue
    const sub = path.join(dir, entry.name)
    if ((await entries(sub)).some((e) => e.isFile() && e.name === "SKILL.md")) found.push(path.join(sub, "SKILL.md"))
    else found.push(...(await findSkills(sub, depth + 1)))
  }
  return found
}

export default Plugin.define({
  id: "local.github-copilot",
  async setup(ctx) {
    const agents = new Map<string, { name: string; description?: string; system: string }>()
    const skills = new Map<string, { name: string; description?: string; path: string; content: string }>()

    for (const dir of ancestors(ctx.location.directory)) {
      const agentDir = path.join(dir, ".github", "agents")
      for (const entry of await entries(agentDir)) {
        if (!entry.isFile() || !entry.name.endsWith(".agent.md")) continue
        const id = entry.name.slice(0, -".agent.md".length)
        const doc = parse(await readFile(path.join(agentDir, entry.name), "utf8"))
        agents.set(id, { name: str(doc.meta.name) ?? id, description: str(doc.meta.description), system: doc.body })
      }

      for (const file of await findSkills(path.join(dir, ".github", "skills"))) {
        const id = path.basename(path.dirname(file))
        const doc = parse(await readFile(file, "utf8"))
        skills.set(id, {
          name: str(doc.meta.name) ?? id,
          description: str(doc.meta.description),
          path: file,
          content: doc.body,
        })
      }
    }

    if (agents.size > 0) {
      await ctx.agent.transform((editor) => {
        for (const [id, info] of agents) {
          editor.update(id, (agent) => {
            agent.name = info.name
            agent.description = info.description
            agent.system = info.system
            agent.mode = "all"
          })
        }
      })
    }

    if (skills.size > 0) {
      await ctx.skill.transform((editor) => {
        for (const [id, info] of skills) {
          editor.remove(id)
          editor.add({
            id: Skill.ID.make(id),
            name: Skill.Name.make(info.name),
            description: info.description,
            path: Skill.Info.fields.path.make(info.path),
            content: info.content,
          })
        }
      })
    }
  },
})
