import {h, type VNode} from 'vue'

export function formatterHtml(html: string): VNode {
  const parser = new DOMParser()
  const txt: string = parser.parseFromString(html, 'text/html').body.textContent

  const style = {
    'white-space': 'nowrap',
    'overflow': 'hidden',
    'text-overflow': 'ellipsis',
    'max-width': '100%'
  }
  const attr = {
    style: style,
    onclick: () => {
      console.info('点击', html)
    }
  }
  return h('div', attr, txt)
}
