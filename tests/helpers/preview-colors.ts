// Production CSS may omit leading zeros that are present in the stored theme.
export function previewColors(element: Element) {
  const style = getComputedStyle(element)
  return ['--ui-primary', '--ui-bg', '--ui-color-primary-500', '--ui-color-neutral-500']
    .map(name => style.getPropertyValue(name).trim().replace(/(?<=[ (])\.(?=\d)/g, '0.'))
}
