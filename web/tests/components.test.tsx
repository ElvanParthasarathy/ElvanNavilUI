import React, { useState } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  ThemeProvider,
  useTheme,
  Button,
  SegmentedControl,
  SearchField,
  FormField,
  TextField,
  Tabs,
  Dialog,
  DropdownMenu,
  SidebarShell,
  NavigationGroup,
  NavigationItem,
  Pagination,
  NavilIcon,
} from '../src';

describe('Elvan Navil UI — React Primitives & Accessibility', () => {
  it('ThemeProvider switches modes and updates document attributes', async () => {
    const user = userEvent.setup();
    function Demo() {
      const { mode, resolvedTheme, setMode } = useTheme();
      return (
        <div>
          <span data-testid="mode">{mode}</span>
          <span data-testid="resolved">{resolvedTheme}</span>
          <Button onClick={() => setMode('dark')}>Dark</Button>
        </div>
      );
    }

    render(
      <ThemeProvider defaultMode="light" storageKey="test-theme">
        <Demo />
      </ThemeProvider>,
    );

    expect(screen.getByTestId('mode')).toHaveTextContent('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');

    await user.click(screen.getByRole('button', { name: 'Dark' }));
    expect(screen.getByTestId('mode')).toHaveTextContent('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('SegmentedControl supports arrow-key navigation and Tamil/English labels', async () => {
    const user = userEvent.setup();
    function Demo() {
      const [val, setVal] = useState('ta');
      return (
        <SegmentedControl
          aria-label="Language"
          value={val}
          onChange={setVal}
          options={[
            { value: 'ta', label: 'தமிழ்' },
            { value: 'en', label: 'English' },
          ]}
        />
      );
    }

    render(<Demo />);
    const taRadio = screen.getByRole('radio', { name: 'தமிழ்' });
    const enRadio = screen.getByRole('radio', { name: 'English' });
    expect(taRadio).toHaveAttribute('aria-checked', 'true');

    taRadio.focus();
    await user.keyboard('{ArrowRight}');
    expect(enRadio).toHaveAttribute('aria-checked', 'true');
    expect(enRadio).toHaveFocus();
  });

  it('SearchField clears text via button or Escape key', async () => {
    const user = userEvent.setup();
    function Demo() {
      const [q, setQ] = useState('Navil');
      return <SearchField value={q} onChange={setQ} aria-label="Search writings" clearLabel="Clear" />;
    }

    render(<Demo />);
    const input = screen.getByRole('searchbox', { name: 'Search writings' });
    expect(input).toHaveValue('Navil');

    await user.click(input);
    await user.keyboard('{Escape}');
    expect(input).toHaveValue('');

    await user.type(input, 'Tamil');
    expect(input).toHaveValue('Tamil');
    await user.click(screen.getByRole('button', { name: 'Clear' }));
    expect(input).toHaveValue('');
  });

  it('FormField wires aria-describedby and aria-invalid', () => {
    render(
      <FormField label="Email" hint="Use studio address" error="Invalid email" required>
        {(props) => <TextField {...props} />}
      </FormField>,
    );
    const input = screen.getByLabelText(/Email/);
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Invalid email');
  });

  it('Tabs support Left/Right arrow navigation and panel association', async () => {
    const user = userEvent.setup();
    function Demo() {
      const [tab, setTab] = useState('poems');
      return (
        <Tabs
          ariaLabel="Categories"
          value={tab}
          onChange={setTab}
          items={[
            { id: 'poems', label: 'கவிதைகள்', content: <div>Poems panel</div> },
            { id: 'stories', label: 'Stories', content: <div>Stories panel</div> },
          ]}
        />
      );
    }

    render(<Demo />);
    const poemsTab = screen.getByRole('tab', { name: 'கவிதைகள்' });
    poemsTab.focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Stories' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Stories panel');
  });

  it('Dialog opens, dismisses with close button, and restores focus', async () => {
    const user = userEvent.setup();
    function Demo() {
      const [open, setOpen] = useState(false);
      return (
        <div>
          <Button onClick={() => setOpen(true)}>Open Dialog</Button>
          <Dialog open={open} onClose={() => setOpen(false)} title="Confirm Action" closeLabel="Close">
            <p>Modal body</p>
          </Dialog>
        </div>
      );
    }

    render(<Demo />);
    const trigger = screen.getByRole('button', { name: 'Open Dialog' });
    await user.click(trigger);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('DropdownMenu navigates with ArrowDown and closes on Escape', async () => {
    const user = userEvent.setup();
    const onFirst = vi.fn();
    const onSecond = vi.fn();
    render(
      <DropdownMenu
        ariaLabel="Options"
        trigger={(props) => (
          <Button {...props}>Menu</Button>
        )}
        items={[
          { id: 'one', label: 'First', onSelect: onFirst },
          { id: 'two', label: 'Second', onSelect: onSecond },
        ]}
      />,
    );

    const trigger = screen.getByRole('button', { name: 'Menu' });
    await user.click(trigger);
    const menu = screen.getByRole('menu', { name: 'Options' });
    const items = within(menu).getAllByRole('menuitem');
    expect(items[0]).toHaveFocus();

    await user.keyboard('{ArrowDown}');
    expect(items[1]).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('SidebarShell toggles collapsed state and expands/collapses NavigationGroup', async () => {
    const user = userEvent.setup();
    render(
      <SidebarShell
        brand={<span>Elvan</span>}
        navigation={({ collapsed }) => (
          <NavigationGroup label="Studio" collapsible defaultOpen collapsedSidebar={collapsed}>
            <NavigationItem
              href="/writings"
              label="Writings"
              icon={<NavilIcon name="Feather" size={18} />}
              collapsed={collapsed}
              active
            />
          </NavigationGroup>
        )}
      >
        <div>Content</div>
      </SidebarShell>,
    );

    const groupBtn = screen.getByRole('button', { name: /Studio/ });
    expect(groupBtn).toHaveAttribute('aria-expanded', 'true');
    await user.click(groupBtn);
    expect(groupBtn).toHaveAttribute('aria-expanded', 'false');

    const collapseBtn = screen.getByRole('button', { name: 'Collapse sidebar' });
    await user.click(collapseBtn);
    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('Pagination calls onPageChange cleanly', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<Pagination page={2} totalPages={5} onPageChange={onPageChange} />);
    await user.click(screen.getByRole('button', { name: '4' }));
    expect(onPageChange).toHaveBeenCalledWith(4);
  });
});
