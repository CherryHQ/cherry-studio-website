import type { DemoLocale } from './chat'

export type RemoteSceneKey = 'agent' | 'ssh' | 'tools'

export interface RemoteScene {
  key: RemoteSceneKey
  tab: string
  /** Where the work runs, as its window title. */
  target: string
  prompt: string
  steps: string[]
  approval: { tool: string; call: string }
  /** Terminal-style output lines; `tone` colours a line. */
  output?: { text: string; tone?: 'pass' | 'fail' | 'muted' }[]
  /** A created item, for scenes whose result is a record rather than output. */
  record?: { title: string; meta: string }
  result: string
}

export interface RemoteHeroCopy {
  phone: string
  paired: string
  sent: string
  approval: string
  deny: string
  continue: string
  approved: string
  waiting: string
  running: string
  done: string
  scenes: RemoteScene[]
}

// Scenes follow /mobile's own claims: desktop agents, SSH commands after confirmation, connected tools with approvals.
export const remoteHero: Record<DemoLocale, RemoteHeroCopy> = {
  en: {
    phone: 'iPhone',
    paired: 'Paired',
    sent: 'Sent from your phone',
    approval: 'Needs your approval',
    deny: 'Deny',
    continue: 'Continue',
    approved: 'Approved',
    waiting: 'Waiting for approval on phone',
    running: 'Running',
    done: 'Done',
    scenes: [
      {
        key: 'agent',
        tab: 'Desktop agents',
        target: 'MacBook Pro · PC Agent',
        prompt: 'Run the test suite and tell me what fails',
        steps: ['Read package.json', 'Search tests for importProviders'],
        approval: { tool: 'Bash', call: 'pnpm test' },
        output: [
          { text: '✓ chat/streaming (24)', tone: 'pass' },
          { text: '✓ knowledge/search (18)', tone: 'pass' },
          { text: '✗ sync/importProviders › keeps provider order', tone: 'fail' },
          { text: '✗ sync/importProviders › merges duplicates', tone: 'fail' }
        ],
        result: 'Two tests fail, both still asserting the old provider order. The import itself is fine.'
      },
      {
        key: 'ssh',
        tab: 'SSH servers',
        target: 'deploy@prod-01',
        prompt: 'Why did the API restart last night?',
        steps: ['Connect to prod-01', 'List logs/'],
        approval: { tool: 'SSH', call: 'tail -n 200 logs/api.log' },
        output: [
          { text: '02:14:07 WARN heap 92% of limit', tone: 'muted' },
          { text: '02:14:31 ERROR worker exited (OOM)', tone: 'fail' },
          { text: '02:14:32 INFO restarting api (attempt 1)', tone: 'muted' },
          { text: '02:14:40 INFO api ready on :8080', tone: 'pass' }
        ],
        result: 'A worker ran out of memory at 02:14 and the API restarted cleanly 9 seconds later.'
      },
      {
        key: 'tools',
        tab: 'Skills and MCP',
        target: 'Calendar',
        prompt: 'Set up a design review with the team tomorrow at 10',
        steps: ['Check tomorrow’s calendar', 'Find the design team'],
        approval: { tool: 'Calendar', call: 'create_event("Design review", 10:00)' },
        record: { title: 'Design review', meta: 'Tomorrow · 10:00–10:45 · 5 people' },
        result: 'Added to your calendar for tomorrow at 10:00, with the design team invited.'
      }
    ]
  },
  zh: {
    phone: 'iPhone',
    paired: '已配对',
    sent: '从手机发出',
    approval: '需要你的批准',
    deny: '拒绝',
    continue: '继续',
    approved: '已批准',
    waiting: '等待手机批准',
    running: '运行中',
    done: '完成',
    scenes: [
      {
        key: 'agent',
        tab: '遥控电脑 Agent',
        target: 'MacBook Pro · PC Agent',
        prompt: '跑一遍测试，告诉我哪些没通过',
        steps: ['读取 package.json', '搜索 importProviders 相关测试'],
        approval: { tool: 'Bash', call: 'pnpm test' },
        output: [
          { text: '✓ chat/streaming (24)', tone: 'pass' },
          { text: '✓ knowledge/search (18)', tone: 'pass' },
          { text: '✗ sync/importProviders › 保持服务商顺序', tone: 'fail' },
          { text: '✗ sync/importProviders › 合并重复项', tone: 'fail' }
        ],
        result: '有两个测试没通过，都还在断言旧的服务商顺序。导入逻辑本身没问题。'
      },
      {
        key: 'ssh',
        tab: 'SSH 远程服务器',
        target: 'deploy@prod-01',
        prompt: '昨晚 API 为什么重启了？',
        steps: ['连接 prod-01', '列出 logs/ 目录'],
        approval: { tool: 'SSH', call: 'tail -n 200 logs/api.log' },
        output: [
          { text: '02:14:07 WARN heap 92% of limit', tone: 'muted' },
          { text: '02:14:31 ERROR worker exited (OOM)', tone: 'fail' },
          { text: '02:14:32 INFO restarting api (attempt 1)', tone: 'muted' },
          { text: '02:14:40 INFO api ready on :8080', tone: 'pass' }
        ],
        result: '02:14 一个 worker 内存溢出退出，API 在 9 秒后正常重启。'
      },
      {
        key: 'tools',
        tab: '技能与 MCP 插件',
        target: '日历',
        prompt: '明天上午 10 点约设计组开个评审会',
        steps: ['查看明天的日程', '找到设计组成员'],
        approval: { tool: '日历', call: 'create_event("设计评审", 10:00)' },
        record: { title: '设计评审', meta: '明天 · 10:00–10:45 · 5 人' },
        result: '已加到你明天 10:00 的日程，并邀请了设计组。'
      }
    ]
  }
}
