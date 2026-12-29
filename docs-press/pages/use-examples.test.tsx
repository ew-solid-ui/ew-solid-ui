import { describe, expect, it } from 'vitest'
import { assetUrl, htmlWithBase } from './use-examples'

describe('use-examples 资源地址', () => {
  it('保留带协议的地址，协议名大小写不敏感', () => {
    expect(assetUrl('https://example.org/a.png')).toBe('https://example.org/a.png')
    expect(assetUrl('HTTPS://example.org/a.png')).toBe('HTTPS://example.org/a.png')
    expect(assetUrl('http://example.org/a.png')).toBe('http://example.org/a.png')
  })

  it('相对地址按站点 base 补全', () => {
    expect(assetUrl('./images/a.png')).toBe('/images/a.png')
    expect(assetUrl('images/a.png')).toBe('/images/a.png')
  })

  it('正文里的本地图片补 base，外链与绝对路径保持原样', () => {
    expect(htmlWithBase('<img src="./images/a.png">')).toContain('src="/images/a.png"')
    expect(htmlWithBase('<img src="images/a.png">')).toContain('src="/images/a.png"')
    expect(htmlWithBase('<img src="https://example.org/a.png">')).toContain(
      'src="https://example.org/a.png"',
    )
    expect(htmlWithBase('<img src="/images/a.png">')).toContain('src="/images/a.png"')
  })
})
