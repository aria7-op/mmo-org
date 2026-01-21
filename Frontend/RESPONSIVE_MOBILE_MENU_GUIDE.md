# Mobile Menu & Responsive Design Guide

## Mobile Menu Behavior

### Hamburger Button (Mobile < 992px)
- Located at top-right of header
- Blue background (#0A4F9D) with hover effect
- Shows three horizontal bars icon
- Toggles the offcanvas menu

### Offcanvas Menu Structure

```
┌─────────────────────────────────────┐
│  LOGO  [Close Button X]             │  ← Header
├─────────────────────────────────────┤
│ Main Menu Item 1                  > │  ← Can expand
│ Main Menu Item 2                  > │
│ Main Menu Item 3                  > │
├─────────────────────────────────────┤
│                                     │
│   Submenu 1                         │  ← Expanded items
│   Submenu 2                         │
│   Submenu 3                         │
│                                     │
├─────────────────────────────────────┤
│ [Contact Info Box]                  │  ← Footer
│ [Donate] [Volunteer]                │
└─────────────────────────────────────┘
```

## Menu Depth Styling

### Level 1 (Main Menu Items)
- **Padding**: 14px horizontal, 16px horizontal
- **Font Size**: 15px
- **Font Weight**: 500 (normal) / 600 (active)
- **Background**: White (#fff) on normal, Light Blue (#f0f8ff) on active

### Level 2 (Submenus)
- **Padding**: 12px vertical, 28px horizontal (16px + 12px offset)
- **Font Size**: 14px
- **Background**: Light Gray (#f8f9fa) section background
- **Color**: Dark gray (#2d3436) on normal, Blue (#0A4F9D) on active

### Level 3+ (Nested Items)
- **Padding**: Increases by 12px for each level
- **Font Size**: 14px
- **Indentation**: Visual hierarchy through padding
- **Border**: Left/Right border indicator (RTL-aware)

## Interactive Elements

### Expand/Collapse Button
```
Menu Item with Children    [v] ← Down chevron (collapsed)
  └─ Submenu 1
  └─ Submenu 2          [^] ← Up chevron (expanded)
```

### Active State Indicator
```
┌─── Active Item (Blue text)
│    Left border: 4px solid #0A4F9D
│    Background: #f0f8ff (Light blue)
└─── Regular Item
     Left border: 4px solid transparent
     Background: transparent
```

### Hover State
```
Regular Item
  → Background changes to: #f5f6f7
  → Text color changes to: #0A4F9D
  → Smooth transition: 0.3s
```

## Responsive Breakpoints

### Desktop (≥ 992px)
```
┌──────────────────────────────────────────────────────┐
│ HOME [ABOUT] [WHAT WE DO] ... [DONATE] [LANGUAGE]   │
│          ↓ (Hover)                                   │
│      Dropdown Menu appears                           │
└──────────────────────────────────────────────────────┘
```

### Tablet (768px - 991px)
```
┌──────────────────────────────────────────────────────┐
│ LOGO                    [SEARCH] [LANGUAGE] [MENU]   │
├──────────────────────────────────────────────────────┤
│ ☰ Hamburger activates offcanvas menu               │
└──────────────────────────────────────────────────────┘
```

### Mobile (< 768px)
```
┌──────────────────────────────────────────────────────┐
│ [LOGO]                      [SEARCH] [☰] [X]        │
├──────────────────────────────────────────────────────┤
│                                                      │
│  Menu items stack vertically                         │
│  Full width offcanvas overlay                        │
│                                                      │
└──────────────────────────────────────────────────────┘
```

## Color Scheme

| Element | Color | Usage |
|---------|-------|-------|
| Navbar Background | #0A4F9D | Header bar |
| Active State BG | #f0f8ff | Highlighted items |
| Hover State BG | #f5f6f7 | Mouseover effect |
| Text - Normal | #2d3436 | Regular text |
| Text - Active | #0A4F9D | Active menu item |
| Border/Accent | #0f68bb | Category titles, icons |
| Divider | #e9ecef | Section separators |
| Light BG | #f8f9fa | Nested menu background |

## RTL (Right-to-Left) Support

The menu automatically handles RTL layouts for:
- **Dari** (dr)
- **Pashto** (ps)

### RTL Changes:
```
LTR (English):                RTL (Dari/Pashto):
[Text] >                      < [Text]
Left border indicator         Right border indicator
Text align: left              Text align: right
```

## Keyboard Navigation (Coming Soon)

Planned keyboard shortcuts:
- `Tab` - Navigate menu items
- `Enter` - Expand/collapse submenu
- `Escape` - Close menu
- Arrow Keys - Navigate between items

## Accessibility Features

✓ Semantic HTML structure
✓ ARIA labels and roles
✓ Proper heading hierarchy
✓ Color contrast ratios meet WCAG AA
✓ Touch-friendly button sizes (44px minimum)
✓ Clear focus indicators

## Performance Optimizations

- Recursive rendering avoids prop drilling
- Efficient state management with React hooks
- CSS transitions use GPU acceleration
- Lazy menu expansion on demand
- No external animation libraries

## Troubleshooting

### Submenu Not Displaying
- Check if menu item has `children` array
- Verify `toggleMenu` function is working
- Check browser console for errors

### RTL Not Working
- Confirm language is set to 'dr' or 'ps' in i18n
- Check direction CSS property
- Verify menu structure in menu.config.js

### Menu Not Closing
- Verify click-outside handler is attached
- Check if data-bs-dismiss="offcanvas" is present
- Clear browser cache

## Testing Checklist

- [ ] Test on mobile (375px width)
- [ ] Test on tablet (768px width)
- [ ] Test on desktop (1024px+ width)
- [ ] Test all menu expansion/collapse
- [ ] Test active route highlighting
- [ ] Test RTL language switching
- [ ] Test on touch devices
- [ ] Test keyboard navigation
- [ ] Test with slow network
- [ ] Verify no console errors
