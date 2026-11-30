// @vitest-environment jsdom
/** The feedback settings section exposes one accessible external-form action. */
import { cleanup, fireEvent, render } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { FeedbackSection } from '../src/client/FeedbackSection.tsx'

afterEach(() => { cleanup() })

it('renders the feedback copy and opens the configured destination', () => {
  const open = vi.fn()
  const t = (key: string): string => key
  const view = render(<FeedbackSection open={open} t={t} />)
  expect(view.getByText('section.title')).toBeTruthy()
  const button = view.getByRole('button', { name: 'section.open' })
  fireEvent.click(button)
  expect(open).toHaveBeenCalledOnce()
})
