// textNode.test.js
// Tests for Part 3: auto-resize + dynamic {{variable}} handles

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ReactFlowProvider } from 'reactflow';
import { TextNode } from './nodes/textNode';
import '@testing-library/jest-dom';

// userEvent v14 requires setup() for each test
const setup = (jsx) => ({
  user: userEvent.setup(),
  ...render(<ReactFlowProvider>{jsx}</ReactFlowProvider>),
});

describe('TextNode', () => {
  // ── Render ──────────────────────────────────────────────────────
  it('renders correctly with default values', () => {
    setup(<TextNode id="test-1" data={{}} />);

    // Header title is present
    expect(screen.getByText('Text')).toBeInTheDocument();

    // Textarea contains the default {{input}} template
    const textarea = screen.getByRole('textbox');
    expect(textarea).toBeInTheDocument();
    expect(textarea.value).toBe('{{input}}');
  });

  // ── Variable extraction on initial data ──────────────────────────
  it('extracts variables from initial data and displays handle labels', () => {
    setup(
      <TextNode id="test-2" data={{ text: 'Hello {{name}} and {{age}}' }} />
    );

    // Labels for both handles should be visible
    expect(screen.getByText('name')).toBeInTheDocument();
    expect(screen.getByText('age')).toBeInTheDocument();

    // Badge shows variable count
    expect(screen.getByText('2 vars')).toBeInTheDocument();
  });

  // ── Dynamic variable detection on user input ─────────────────────
  it('creates a new handle label when user types a valid {{variable}}', async () => {
    const { user } = setup(<TextNode id="test-3" data={{ text: '' }} />);

    const textarea = screen.getByRole('textbox');

    // No variables initially
    expect(screen.queryByText('test_var')).not.toBeInTheDocument();

    // User types text containing a {{variable}}
    await user.clear(textarea);
    await user.type(textarea, 'My name is {{test_var}}');

    // Handle label and count badge should now appear
    expect(screen.getByText('test_var')).toBeInTheDocument();
    expect(screen.getByText('1 var')).toBeInTheDocument();
  });

  // ── Invalid variable names are ignored ───────────────────────────
  it('ignores invalid JS identifiers like {{123bad}} and {{has space}}', async () => {
    const { user } = setup(<TextNode id="test-4" data={{ text: '' }} />);

    const textarea = screen.getByRole('textbox');
    await user.clear(textarea);
    await user.type(textarea, '{{123bad}} and {{has space}}');

    // Neither is a valid JS identifier — no handles created
    expect(screen.queryByText('123bad')).not.toBeInTheDocument();
    expect(screen.queryByText('has space')).not.toBeInTheDocument();
    expect(screen.queryByText('1 var')).not.toBeInTheDocument();
  });

  // ── Duplicate variables are deduplicated ─────────────────────────
  it('deduplicates repeated variables — shows only one handle per unique name', () => {
    setup(
      <TextNode
        id="test-5"
        data={{ text: '{{city}} is in {{city}} and {{city}}' }}
      />
    );

    // "city" appears three times in text but only one handle label
    const labels = screen.getAllByText('city');
    expect(labels).toHaveLength(1);
    expect(screen.getByText('1 var')).toBeInTheDocument();
  });
});
