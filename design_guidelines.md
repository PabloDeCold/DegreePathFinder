# Design Guidelines for Universal Degree Audit System

## Design Approach: Design System (Utility-Focused)
**Justification**: This is a productivity/educational tool where efficiency, clarity, and data comprehension are paramount. Using **Fluent Design System** principles for information-dense applications with educational context.

## Core Design Elements

### Color Palette
**Light Mode:**
- Primary: 217 91% 60% (Microsoft Blue - trustworthy, academic)
- Secondary: 220 14% 96% (Light gray backgrounds)
- Success: 142 76% 36% (Progress completion)
- Warning: 38 92% 50% (Missing requirements)
- Error: 0 84% 60% (Academic issues)

**Dark Mode:**
- Primary: 217 91% 70% (Lighter blue for contrast)
- Secondary: 220 13% 18% (Dark gray backgrounds)
- Surface: 220 13% 14% (Card backgrounds)
- Text: 220 9% 89% (High contrast text)

### Typography
- **Primary**: Inter (Google Fonts) - excellent readability for data-heavy interfaces
- **Monospace**: JetBrains Mono - for course codes, GPAs, credit hours
- **Sizes**: text-sm, text-base, text-lg, text-xl for clear hierarchy

### Layout System
**Spacing Units**: Consistent use of Tailwind units 2, 4, 6, 8, 12
- `p-4, m-6, gap-8` for standard component spacing
- `p-2, gap-4` for dense data tables
- `p-8, m-12` for section separation

### Component Library

**Navigation:**
- Top navigation with program selector (AA/BA/MA/PhD dropdown)
- Sidebar with: Dashboard, Transcript, Requirements, Reports, Settings
- Breadcrumb navigation for deep sections

**Data Display:**
- **Progress Cards**: Circular progress indicators for degree completion
- **Course Tables**: Sortable, filterable tables with status indicators
- **Requirement Trees**: Expandable hierarchical view of degree requirements
- **GPA Calculator**: Clean numerical displays with trend indicators

**Forms:**
- Course entry forms with autocomplete
- Transcript upload with drag-and-drop
- Grade input with validation

**Dashboard Widgets:**
- Credit hour counters
- Semester planning calendar
- Academic timeline visualization
- Quick action buttons for common tasks

### Key Screens

**Dashboard:**
- Overview cards showing overall progress percentage
- Current semester courses
- Upcoming deadlines
- Quick actions (add course, view requirements)

**Degree Requirements:**
- Hierarchical tree view (Core → Electives → Specialization)
- Color-coded completion status
- Course substitution options

**Transcript View:**
- Semester-by-semester course history
- Filterable by course type, grade, year
- Export functionality

**Audit Report:**
- Clean, printable format
- Missing courses highlighted
- Estimated completion timeline
- Academic advisor notes section

### Visual Hierarchy
- Use card-based layouts with subtle shadows
- Clear section dividers
- Status indicators (completed ✓, in-progress ⏳, required ⚠️)
- Consistent icon usage from Heroicons

### Accessibility
- High contrast ratios in both modes
- Keyboard navigation for all tables
- Screen reader friendly progress indicators
- Clear error states and validation messages

### Performance Considerations
- Minimal animations - subtle hover states only
- Fast table rendering for large course catalogs
- Efficient filtering and search functionality

This design prioritizes clarity and efficiency while maintaining a professional academic aesthetic suitable for institutional use.