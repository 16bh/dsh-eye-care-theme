/**
 * 护眼主题（Eye-care themes）的浏览器半边。
 *
 * 主题插件本身只提供 light/dark/system 三档外观，第三方主题通过
 * `ctx.theme.overrideTokens()` 在同名令牌上叠加覆盖层：覆盖层自带
 * light/dark 两组值，因此用户切换亮暗或跟随系统时不会失配。
 *
 * 本插件把整条中性色阶（--dsw-static-neutral-*）替换成暖色/绿色阶，
 * 所有 `--dsw-alias-*` 语义令牌都由这些静态色阶派生，因此整个界面
 * （底色、侧栏、菜单、气泡、代码块、边框、文字）会一起变色。
 * 选择结果存在 localStorage，按浏览器持久化。
 */
window.__ModuleLoader__.load({
  id: 'dsh-eye-care-theme',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    /** 覆盖层来源标识（同一 source 重复调用会替换该层）。 */
    const PACKAGE_NAME = 'dsh-eye-care-theme'
    /** 设置行文案的 locale 命名空间。 */
    const NS = 'eye-care-theme'
    /** 选择结果的 localStorage 键。 */
    const STORAGE_KEY = 'dsh.eye-care-theme'
    /** 关闭护眼色调的选项 id。 */
    const OFF = 'off'

    /** light 调色板用到的全部 neutral-bluish 色阶。 */
    const BLUISH_STEPS = [
      '00', '50', '55', '60', '75', '90', '100', '150', '200', '300', '310',
      '400', '500', '550', '600', '700', '750', '800', '850', '875', '900', '950', '1000',
    ]
    /** light/dark 调色板用到的全部 neutral 色阶。 */
    const NEUTRAL_STEPS = [
      '00', '50', '100', '150', '200', '250', '300', '400', '500', '550', '600', '700', '800', '850', '900', '1000',
    ]

    /** 把一组色阶值展开成 `--dsw-static-<prefix>-<step>` 变量表。 */
    function ramp(prefix, steps, values) {
      const tokens = {}
      for (let index = 0; index < steps.length; index += 1) {
        tokens[`--dsw-static-${prefix}-${steps[index]}`] = values[index]
      }
      return tokens
    }

    /**
     * 米黄（暖纸）色调。`bluish` 与 `neutral` 各自 23/16 个色阶，
     * `extra` 补上写死颜色（菜单半透明底、用户气泡、玻璃侧栏、边框等）。
     */
    const SEPIA = {
      light: {
        bluish: [
          '#FCF7E8', '#F9F2DE', '#F6EFD8', '#F4EDD4', '#F0E8CA', '#ECE3BF', '#E9DFB8', '#E6DBB2',
          '#DED1A6', '#D2C49C', '#CBBB92', '#B0A078', '#9A8A64', '#8E7E5B', '#7E6F4D', '#65573C',
          '#564830', '#473B27', '#3B311F', '#332A1A', '#2B2315', '#231D12', '#19140D',
        ],
        neutral: [
          '#FFFDF7', '#FAF4E4', '#F6EFDC', '#F1E9D2', '#EBE2C7', '#E5DBBC', '#DED2B0', '#C0B18C',
          '#A29370', '#958664', '#877857', '#6E6144', '#524833', '#463D2B', '#3A3223', '#19140D',
        ],
        extra: {
          '--dsw-alias-interactive-bg-hover': 'rgba(120, 96, 44, 0.06)',
          '--dsw-alias-interactive-bg-active': 'rgba(120, 96, 44, 0.1)',
          '--dsw-alias-interactive-bg-hover-accent': 'rgba(120, 96, 44, 0.14)',
          '--dsw-alias-bg-mask-drop': 'rgba(255, 252, 245, 0.7)',
          '--dsw-menu-surface-fill': 'rgba(252, 247, 233, 0.72)',
          '--dsw-alias-menu-group-header-fill': 'rgba(248, 241, 221, 0.94)',
          '--dsw-specific-menu': 'rgba(250, 245, 231, 0.94)',
          '--dsw-specific-bubble': '#F1E7CD',
          '--dsw-specific-bubble-highlight': '#E6D6B0',
          '--dsw-specific-sidebar-glass-fill': 'rgba(255, 252, 242, 0.55)',
          '--dsw-specific-sidebar-glass-hover': 'rgba(255, 252, 242, 0.3)',
        },
      },
      dark: {
        bluish: [
          '#FDF8EC', '#F3EBD9', '#EFE6D2', '#EBE1CB', '#E2D5BC', '#D8CAB0', '#D3C4A9', '#C6B697',
          '#BBA98A', '#AE9B7D', '#A59273', '#96835F', '#7F6D4E', '#736245', '#66563B', '#554733',
          '#45392A', '#382F24', '#302820', '#29221B', '#231D16', '#1B1611', '#0E0B08',
        ],
        neutral: [
          '#FBF6EA', '#F0E7D3', '#E4DAC5', '#DAD0B9', '#D0C5AD', '#C6BAA1', '#BCB096', '#A79B82',
          '#8F846C', '#83785F', '#766C54', '#5F5642', '#453E2E', '#3A3427', '#2C271D', '#12100B',
        ],
        extra: {
          '--dsw-alias-border-inverted': 'rgba(255, 246, 226, 0.06)',
          '--dsw-alias-border-inverted2': 'rgba(255, 246, 226, 0.08)',
          '--dsw-alias-border-l1': 'rgba(255, 246, 226, 0.06)',
          '--dsw-alias-border-l2-darkmode-thin': 'rgba(255, 246, 226, 0.06)',
          '--dsw-alias-border-l2': 'rgba(255, 246, 226, 0.12)',
          '--dsw-alias-border-l3': 'rgba(255, 246, 226, 0.16)',
          '--dsw-alias-border-l4': 'rgba(255, 246, 226, 0.2)',
          '--dsw-alias-interactive-bg-hover': 'rgba(255, 246, 226, 0.08)',
          '--dsw-alias-interactive-bg-active': 'rgba(255, 246, 226, 0.14)',
          '--dsw-alias-interactive-bg-hover-accent': 'rgba(255, 246, 226, 0.22)',
          '--dsw-alias-bg-mask-drop': 'rgba(39, 34, 28, 0.7)',
          '--dsw-menu-surface-fill': 'rgba(43, 37, 29, 0.64)',
          '--dsw-alias-menu-group-header-fill': 'rgba(43, 37, 29, 0.94)',
          '--dsw-specific-menu': 'rgba(43, 37, 29, 0.94)',
          '--dsw-specific-bubble': '#302820',
          '--dsw-specific-bubble-highlight': '#3E3527',
          '--dsw-specific-sidebar-glass-fill': 'rgba(255, 246, 226, 0.14)',
          '--dsw-specific-sidebar-glass-hover': 'rgba(255, 246, 226, 0.2)',
        },
      },
    }

    /** 豆沙绿（护眼绿）色调。 */
    const GREEN = {
      light: {
        bluish: [
          '#F4F9F1', '#EFF6E9', '#ECF4E5', '#EAF2E2', '#E6EFDC', '#E3EDD7', '#DFE9D4', '#DDE8D2',
          '#D5E1C8', '#C7D6B8', '#C1D0B1', '#A6B795', '#8FA07D', '#849574', '#768566', '#5F6E52',
          '#526044', '#455239', '#3B472F', '#333E28', '#2B3521', '#232C1A', '#1A2113',
        ],
        neutral: [
          '#FBFDF8', '#F4F8EE', '#EFF4E8', '#EAF0E2', '#E4EBDC', '#DEE6D5', '#D6DFCD', '#B9C7B0',
          '#99A98F', '#8C9C82', '#7D8D74', '#657459', '#4B5841', '#404B38', '#35402E', '#1A2113',
        ],
        extra: {
          '--dsw-alias-interactive-bg-hover': 'rgba(74, 104, 56, 0.06)',
          '--dsw-alias-interactive-bg-active': 'rgba(74, 104, 56, 0.1)',
          '--dsw-alias-interactive-bg-hover-accent': 'rgba(74, 104, 56, 0.14)',
          '--dsw-alias-bg-mask-drop': 'rgba(250, 255, 245, 0.7)',
          '--dsw-menu-surface-fill': 'rgba(243, 249, 237, 0.72)',
          '--dsw-alias-menu-group-header-fill': 'rgba(236, 243, 228, 0.94)',
          '--dsw-specific-menu': 'rgba(238, 245, 231, 0.94)',
          '--dsw-specific-bubble': '#E3EDD8',
          '--dsw-specific-bubble-highlight': '#D6E3C7',
          '--dsw-specific-sidebar-glass-fill': 'rgba(250, 255, 245, 0.55)',
          '--dsw-specific-sidebar-glass-hover': 'rgba(250, 255, 245, 0.3)',
        },
      },
      dark: {
        bluish: [
          '#F7FBF3', '#EEF6E8', '#EAF2E3', '#E6EFDE', '#DCE7D2', '#D1E0C6', '#CCDCC0', '#BFD1B0',
          '#B4C7A4', '#A6BA96', '#9FB28F', '#8DA17C', '#788B68', '#6D805E', '#617352', '#4F5F43',
          '#3F4C35', '#343F2B', '#2B3524', '#252D1F', '#1F2619', '#181E13', '#0D120A',
        ],
        neutral: [
          '#F7FBF3', '#E9F1E3', '#DFE9D7', '#D6E1CD', '#CCD8C2', '#C2D0B8', '#B8C6AE', '#A3B298',
          '#8B997F', '#7F8D74', '#738169', '#5B6853', '#404B38', '#374130', '#2A3323', '#10150D',
        ],
        extra: {
          '--dsw-alias-border-inverted': 'rgba(238, 250, 228, 0.06)',
          '--dsw-alias-border-inverted2': 'rgba(238, 250, 228, 0.08)',
          '--dsw-alias-border-l1': 'rgba(238, 250, 228, 0.06)',
          '--dsw-alias-border-l2-darkmode-thin': 'rgba(238, 250, 228, 0.06)',
          '--dsw-alias-border-l2': 'rgba(238, 250, 228, 0.12)',
          '--dsw-alias-border-l3': 'rgba(238, 250, 228, 0.16)',
          '--dsw-alias-border-l4': 'rgba(238, 250, 228, 0.2)',
          '--dsw-alias-interactive-bg-hover': 'rgba(238, 250, 228, 0.08)',
          '--dsw-alias-interactive-bg-active': 'rgba(238, 250, 228, 0.14)',
          '--dsw-alias-interactive-bg-hover-accent': 'rgba(238, 250, 228, 0.22)',
          '--dsw-alias-bg-mask-drop': 'rgba(34, 40, 29, 0.7)',
          '--dsw-menu-surface-fill': 'rgba(40, 49, 34, 0.64)',
          '--dsw-alias-menu-group-header-fill': 'rgba(40, 49, 34, 0.94)',
          '--dsw-specific-menu': 'rgba(40, 49, 34, 0.94)',
          '--dsw-specific-bubble': '#2A3323',
          '--dsw-specific-bubble-highlight': '#38422F',
          '--dsw-specific-sidebar-glass-fill': 'rgba(238, 250, 228, 0.14)',
          '--dsw-specific-sidebar-glass-hover': 'rgba(238, 250, 228, 0.2)',
        },
      },
    }

    /** 把一份调色板展开成 `overrideTokens` 需要的 `{ 令牌: { light, dark } }`。 */
    function buildTokens(spec) {
      const light = {
        ...ramp('neutral-bluish', BLUISH_STEPS, spec.light.bluish),
        ...ramp('neutral', NEUTRAL_STEPS, spec.light.neutral),
        ...spec.light.extra,
      }
      const dark = {
        ...ramp('neutral-bluish', BLUISH_STEPS, spec.dark.bluish),
        ...ramp('neutral', NEUTRAL_STEPS, spec.dark.neutral),
        ...spec.dark.extra,
      }
      const tokens = {}
      const names = new Set([...Object.keys(light), ...Object.keys(dark)])
      for (const name of names) {
        // 两边都缺值的情况不会出现：extra 与色阶都在两个模式里各写一份。
        tokens[name] = { light: light[name] ?? dark[name], dark: dark[name] ?? light[name] }
      }
      return tokens
    }

    /**
     * 可选色调：关闭 + 米黄 + 豆沙绿。`swatch` 是「浅色半 / 深色半」两个取值，
     * 由设置行画成对半渐变圆点，让人看出该色调在两种亮暗下的大致底色。
     */
    const THEMES = [
      { id: OFF, swatch: undefined, tokens: undefined },
      { id: 'sepia', swatch: ['#F0E8CA', '#231D16'], tokens: buildTokens(SEPIA) },
      { id: 'green', swatch: ['#DFEAD6', '#1F2619'], tokens: buildTokens(GREEN) },
    ]

    /** 设置行文案：扁平点分键，至少提供 zh/en，其余语言沿 fallback 链取英文。 */
    const DICTS = {
      zh: {
        'row.title': '护眼色调',
        'row.description': '在不改变亮暗选择的前提下叠加色调，记住在本浏览器。',
        'option.off': '关闭',
        'option.sepia': '米黄',
        'option.green': '豆沙绿',
      },
      en: {
        'row.title': 'Eye-care tint',
        'row.description': 'Tints the current appearance without changing the light/dark choice; remembered in this browser.',
        'option.off': 'Off',
        'option.sepia': 'Warm paper',
        'option.green': 'Soft green',
      },
    }

    /** locale 座位缺席时的兜底文案（正常路径不会用到）。 */
    function fallbackText(key) {
      return DICTS.en[key] ?? DICTS.zh[key] ?? key
    }

    /** 读取上次选择的色调；不可用或值非法时回退到关闭。 */
    function readTint() {
      try {
        const stored = window.localStorage.getItem(STORAGE_KEY)
        return THEMES.some(theme => theme.id === stored) ? stored : OFF
      } catch {
        return OFF
      }
    }

    /** 持久化当前色调；localStorage 不可用（隐私模式等）时静默跳过。 */
    function writeTint(id) {
      try {
        window.localStorage.setItem(STORAGE_KEY, id)
      } catch {
        // 存不下也不影响本次会话的效果。
      }
    }

    /** 设置行与插件共享的选择状态（订阅式，避免整页重渲染）。 */
    function createStore() {
      let value = readTint()
      const listeners = new Set()
      return {
        get: () => value,
        set(next) {
          if (next === value) return
          value = next
          writeTint(next)
          for (const listener of listeners) listener()
        },
        subscribe(listener) {
          listeners.add(listener)
          return () => { listeners.delete(listener) }
        },
      }
    }

    /** 设置行的样式；只使用 --dsw-alias-* 令牌，跟随亮暗主题。 */
    const CSS = `
.dsh-eyecare-group{display:flex;flex-direction:column;gap:8px;padding:16px 0;border-bottom:0.5px solid var(--dsw-alias-border-l2)}
.dsh-eyecare-text{display:flex;flex-direction:column;gap:4px}
.dsh-eyecare-title{font-size:14px;font-weight:400;line-height:22px;color:var(--dsw-alias-label-primary)}
.dsh-eyecare-desc{font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary)}
.dsh-eyecare-cubes{display:flex;align-items:stretch;flex-wrap:wrap;gap:8px}
.dsh-eyecare-cube{box-sizing:border-box;flex:1 1 130px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:20px 32px;border:0.5px solid var(--dsw-alias-border-l4);border-radius:var(--dsw-radius-xl);background:transparent;font:inherit;font-size:14px;line-height:22px;color:var(--dsw-alias-label-primary);cursor:pointer}
@media (hover:hover){.dsh-eyecare-cube:hover:not(.dsh-eyecare-selected){background:var(--dsw-alias-interactive-bg-hover)}}
.dsh-eyecare-selected{background:var(--dsw-alias-bg-module-platform);border-color:var(--dsw-alias-border-selected)}
.dsh-eyecare-swatch{display:block;width:18px;height:18px;border-radius:50%;box-shadow:inset 0 0 0 0.5px var(--dsw-alias-border-l3)}
.dsh-eyecare-swatch-off{color:var(--dsw-alias-label-tertiary);box-shadow:none}
@media (max-width:767px){html:not([data-windows-titlebar]):not([data-platform='darwin']) .dsh-eyecare-cube{flex:1 1 0;padding:12px 6px}}
`

    return {
      inject: ['slots', 'theme', 'locale'],
      apply(ctx) {
        const store = createStore()

        /** 当前生效的覆盖层 disposer；关闭时清空。 */
        let disposeLayer
        /**
         * 换色：同一 source 再次覆盖会整层替换（旧层的 disposer 自动失效），
         * 因此换色只需一次调用；只有「关闭」才显式撤层。
         */
        const applyTint = (id) => {
          const theme = THEMES.find(item => item.id === id)
          if (theme === undefined || theme.tokens === undefined) {
            if (disposeLayer !== undefined) {
              disposeLayer()
              disposeLayer = undefined
            }
            return
          }
          disposeLayer = ctx.theme.overrideTokens(PACKAGE_NAME, theme.tokens)
        }
        /** 设置行写入入口：更新共享状态并立即生效。 */
        const selectTint = (id) => {
          store.set(id)
          applyTint(id)
        }

        ctx.effect(() => {
          const tag = document.createElement('style')
          tag.dataset.plugin = PACKAGE_NAME
          tag.textContent = CSS
          document.head.append(tag)
          return () => { tag.remove() }
        }, 'eye-care-theme: row styles')

        ctx.effect(() => ctx.locale.register(NS, DICTS), 'eye-care-theme: dictionaries')

        // 启动即恢复上次的色调；插件卸载时撤掉覆盖层。
        ctx.effect(() => {
          applyTint(store.get())
          return () => {
            if (disposeLayer !== undefined) {
              disposeLayer()
              disposeLayer = undefined
            }
          }
        }, 'eye-care-theme: palette layer')

        /**
         * 色点：「关闭」画成空心斜杠（表示无色调），其余画成浅色半 / 深色半的
         * 对半渐变圆，避免三个圆点看起来一模一样。
         */
        function renderSwatch(theme) {
          if (theme.swatch === undefined) {
            return h('svg', {
              className: 'dsh-eyecare-swatch dsh-eyecare-swatch-off',
              viewBox: '0 0 18 18',
              'aria-hidden': true,
            },
            h('circle', { cx: 9, cy: 9, r: 6.6, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.4 }),
            h('line', {
              x1: 4.4, y1: 13.6, x2: 13.6, y2: 4.4, stroke: 'currentColor', 'stroke-width': 1.4, 'stroke-linecap': 'round',
            }))
          }
          return h('span', {
            className: 'dsh-eyecare-swatch',
            'aria-hidden': true,
            style: { background: `linear-gradient(135deg, ${theme.swatch[0]} 0 50%, ${theme.swatch[1]} 50% 100%)` },
          })
        }

        /** 设置行组件：标题 + 说明 + 三个色块。 */
        function EyeCareRow(props) {
          const t = typeof props.t === 'function' ? props.t : fallbackText
          const [tint, setTint] = React.useState(store.get())
          React.useEffect(() => store.subscribe(() => setTint(store.get())), [])
          return h('div', { className: 'dsh-eyecare-group' },
            h('div', { className: 'dsh-eyecare-text' },
              h('div', { className: 'dsh-eyecare-title' }, t('row.title')),
              h('div', { className: 'dsh-eyecare-desc' }, t('row.description'))),
            h('div', { className: 'dsh-eyecare-cubes' },
              THEMES.map(theme => h('button', {
                key: theme.id,
                type: 'button',
                className: `dsh-eyecare-cube${tint === theme.id ? ' dsh-eyecare-selected' : ''}`,
                'aria-pressed': tint === theme.id,
                onClick: () => { selectTint(theme.id) },
              },
              renderSwatch(theme),
              t(`option.${theme.id}`)))))
        }

        ctx.slots.inject('settings.general.item', () => ctx.slots.register({
          name: 'settings.general.item',
          id: 'eye-care-theme',
          order: 10.5,
          locale: NS,
        }, EyeCareRow))
      },
    }
  },
})
