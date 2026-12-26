import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { Checkbox } from './Checkbox'

describe('Checkbox', () => {
  it('渲染 label 并反映受控选中态', () => {
    const { getByRole, getByText } = render(() => (
      <Checkbox checked label="记住我" onChange={() => {}} />
    ))
    expect(getByText('记住我')).toBeTruthy()
    expect((getByRole('checkbox') as HTMLInputElement).checked).toBe(true)
    expect(getByRole('checkbox').getAttribute('aria-checked')).toBe('true')
  })

  it('点击时回调取反后的选中态', () => {
    const onChange = vi.fn()
    const { getByRole } = render(() => <Checkbox checked={false} onChange={onChange} />)
    fireEvent.click(getByRole('checkbox'))
    expect(onChange).toHaveBeenCalledWith(true)
  })

  it('indeterminate 半选态写到原生 input 并透出 aria-checked=mixed', () => {
    const { getByRole } = render(() => (
      <Checkbox checked={false} indeterminate onChange={() => {}} />
    ))
    const input = getByRole('checkbox') as HTMLInputElement
    expect(input.indeterminate).toBe(true)
    expect(input.getAttribute('aria-checked')).toBe('mixed')
  })

  it('disabled 时不触发 onChange', () => {
    const onChange = vi.fn()
    const { getByRole } = render(() => <Checkbox checked={false} disabled onChange={onChange} />)
    const input = getByRole('checkbox') as HTMLInputElement
    expect(input.disabled).toBe(true)
    fireEvent.click(input)
    expect(onChange).not.toHaveBeenCalled()
  })

  it('id / name / value / required 透传到原生 input', () => {
    const { getByRole } = render(() => (
      <Checkbox id="agree" name="agree" value="yes" required checked={false} onChange={() => {}} />
    ))
    const input = getByRole('checkbox') as HTMLInputElement
    expect(input.id).toBe('agree')
    expect(input.name).toBe('agree')
    expect(input.value).toBe('yes')
    expect(input.required).toBe(true)
  })

  it('inputProps 写到隐藏 input，data-* / aria-* 同时镜像到根节点', () => {
    const { container, getByRole } = render(() => (
      <Checkbox label="同意" inputProps={{ 'data-view': 'box', 'aria-describedby': 'hint' }} />
    ))
    const input = getByRole('checkbox')
    const root = container.querySelector('.ew-checkbox') as HTMLElement

    expect(input.getAttribute('data-view')).toBe('box')
    expect(input.getAttribute('aria-describedby')).toBe('hint')
    // vendor 会把 aria-* / data-* 镜像到根节点 / The vendor mirrors aria-* and data-* onto the root
    expect(root.getAttribute('data-view')).toBe('box')
    expect(root.getAttribute('aria-describedby')).toBe('hint')
  })

  it('inputProps 的显式 id / aria-label 优先级低于同名 props', () => {
    const { getByRole } = render(() => (
      <Checkbox
        id="agree"
        ariaLabel="同意条款"
        inputProps={{ id: 'ignored', 'aria-label': 'ignored' }}
      />
    ))
    const input = getByRole('checkbox')

    expect(input.id).toBe('agree')
    expect(input.getAttribute('aria-label')).toBe('同意条款')
  })

  it('ref 暴露原生 input，可直接命令式读写 checked', () => {
    let input: HTMLInputElement | undefined
    render(() => (
      <Checkbox
        label="同意"
        ref={el => {
          input = el
        }}
      />
    ))

    expect(input).toBeInstanceOf(HTMLInputElement)
    input!.checked = true
    expect(input!.checked).toBe(true)
  })
})
