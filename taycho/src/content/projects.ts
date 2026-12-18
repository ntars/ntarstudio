import github from "./github.json"

type Group = "应用" | "开发工具"
type Story = {
  title: string
  shortTitle?: string
  subject: string
  group: Group
  intro: string
  note: string
  tags: string[]
  site?: string
}

// Short original introductions, reviewed against the public repository listings.
// Keep the editorial text separate from changing GitHub counts.
const stories = {
  Ondra: {
    title: "空谷", subject: "AI 陪伴应用", group: "应用",
    intro: "给一个角色起好名字，写下彼此的关系。昨天聊过的事、相处时的情绪，都可以留到下一次对话。",
    note: "角色、记忆和聊天记录保存在自己的设备里。模型和语音可以单独配置，选择在线模型时，推理请求会交给相应的服务商。",
    tags: ["Flutter", "Dart", "长期记忆", "本地优先"], site: "https://ai.ntars.cn/"
  },
  Serica: {
    title: "行简", subject: "中文编程语言", group: "开发工具",
    intro: "用中文给变量取名、写下判断和循环，连标点也可以用中文。行简把这些文字编译成多种目标语言的代码。",
    note: "源程序经过三层中间表示，分别交给不同的代码生成器。项目用 Go 编写种子编译器，并记录了用行简编译自身的过程。",
    tags: ["Go", "编译器", "中文语法", "LLVM IR"]
  },
  Xael: {
    title: "玄玖灵犀", subject: "传统历法与典籍", group: "应用",
    intro: "选一个日子，查看它对应的农历与节气，再从相关典籍里找出这些说法的出处。",
    note: "历法部分在设备上推算日月位置与节气交接时刻。项目同时整理传统术数文献，为算法和原文提供可对照的入口。",
    tags: ["JavaScript", "农历", "文献库", "离线"], site: "https://x.ntars.cn/"
  }
} satisfies Record<string, Story>

export type Project = Story & typeof github.repos[number] & {
  name: keyof typeof stories
  version?: { tag: string; date: string }
}
export const featuredNames = ["Ondra", "Serica", "Xael"]
export const snapshot = github
export const total = github.contributions.reduce((a, b) => a + b, 0)
const releases: Record<string, Project["version"]> = github.versions

export const projects: Project[] = github.repos
  .filter(repo => Object.hasOwn(stories, repo.name))
  .map(repo => {
    const name = repo.name as Project["name"]
    return { ...repo, ...stories[name], name, version: releases[name] }
  })
  .sort((a, b) => b.pushed.localeCompare(a.pushed))

export const stars = projects.reduce((sum, repo) => sum + (repo.fork ? 0 : repo.stars), 0)

export function projectNamed(name: string) {
  return projects.find(item => item.name.toLowerCase() === name.toLowerCase())
}

export const featured = featuredNames.map(name => {
  const item = projectNamed(name)
  if (!item) throw new Error("重点项目不在资料库中 " + name)
  return item
})
export const catalog = [...featured, ...projects.filter(p => !featuredNames.includes(p.name) && !p.fork)]

export function matches(item: Project, query: string) {
  const text = [item.name, item.subject, item.title, item.group, item.intro, item.language, ...item.tags].join(" ").toLowerCase()
  return query.trim().toLowerCase().split(/\s+/).every(phrase => text.includes(phrase))
}

export function projectLabel(item: Project) {
  return item.name === item.title ? item.title : item.title + " " + item.name
}
