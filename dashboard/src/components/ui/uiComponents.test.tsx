import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './Button';
import { Checkbox } from './Checkbox';
import { Dialog } from './Dialog';
import { FormField } from './FormField';
import { Input } from './Input';
import { SearchInput } from './SearchInput';
import { Select } from './Select';
import { Tabs } from './Tabs';

describe('reusable UI components', () => {
  it('wires FormField label, hint, and error message to the input via ARIA attributes', () => {
    render(
      <FormField
        label="Systolic pressure"
        required
        hint="Measured in mmHg"
        error="Enter a valid systolic value"
      >
        {(controlProps) => <Input {...controlProps} defaultValue="" />}
      </FormField>,
    );

    const input = screen.getByLabelText(/Systolic pressure/i);
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Measured in mmHg Enter a valid systolic value');
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a valid systolic value');
  });

  it('supports Select, Checkbox, and SearchInput clear interaction', async () => {
    const user = userEvent.setup();

    function Wrapper() {
      const [query, setQuery] = useState('PC-2026');
      const [checked, setChecked] = useState(false);
      return (
        <div>
          <Select
            aria-label="Measurement arm"
            defaultValue="left"
            options={[
              { value: 'left', label: 'Left arm' },
              { value: 'right', label: 'Right arm' },
            ]}
          />
          <Checkbox
            label="External cuff used"
            checked={checked}
            onChange={(event) => setChecked(event.target.checked)}
          />
          <SearchInput value={query} onChange={setQuery} ariaLabel="Search wearables" />
        </div>
      );
    }

    render(<Wrapper />);

    const select = screen.getByLabelText('Measurement arm');
    await user.selectOptions(select, 'right');
    expect(select).toHaveValue('right');

    const checkbox = screen.getByRole('checkbox', { name: 'External cuff used' });
    await user.click(checkbox);
    expect(checkbox).toBeChecked();

    const search = screen.getByRole('searchbox', { name: 'Search wearables' });
    expect(search).toHaveValue('PC-2026');
    await user.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(search).toHaveValue('');
  });

  it('closes Dialog on Escape key and restores focus to the trigger button', async () => {
    const user = userEvent.setup();

    function DialogHarness() {
      const [open, setOpen] = useState(false);
      return (
        <div>
          <Button onClick={() => setOpen(true)}>Open modal</Button>
          <Dialog
            open={open}
            onClose={() => setOpen(false)}
            title="Confirm SOS cancellation"
            description="Press Escape to dismiss."
          >
            <Button onClick={() => setOpen(false)}>Inside action</Button>
          </Dialog>
        </div>
      );
    }

    render(<DialogHarness />);

    const trigger = screen.getByRole('button', { name: 'Open modal' });
    await user.click(trigger);

    const dialog = screen.getByRole('dialog', { name: 'Confirm SOS cancellation' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('supports keyboard navigation across Tabs', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    function TabsHarness() {
      const [active, setActive] = useState('one');
      return (
        <Tabs
          ariaLabel="Demo tabs"
          activeTabId={active}
          onChange={(next) => {
            setActive(next);
            onChange(next);
          }}
          items={[
            { id: 'one', label: 'Overview', content: <p>Panel one</p> },
            { id: 'two', label: 'History', content: <p>Panel two</p> },
            { id: 'three', label: 'Settings', content: <p>Panel three</p> },
          ]}
        />
      );
    }

    render(<TabsHarness />);

    const firstTab = screen.getByRole('tab', { name: 'Overview' });
    firstTab.focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'History' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Panel two')).toBeInTheDocument();

    await user.keyboard('{End}');
    expect(screen.getByRole('tab', { name: 'Settings' })).toHaveAttribute('aria-selected', 'true');
    expect(onChange).toHaveBeenLastCalledWith('three');
  });
});
